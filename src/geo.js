import { AREA_CODES, REGION_CODES } from './phoneCodes.js';
import {
  TCPA_QUIET_HOURS,
  CRTC_QUIET_HOURS,
  CRTC_STATES,
} from './compliance.js';
import {
  AREA_CODE_TIMEZONES,
  PERMANENT_TIMEZONE_OFFSETS,
  STATE_TIMEZONES,
} from './timezones.js';
import { findNumbersInString } from './base.js';

/**
 * @typedef {Object} RegionInfo
 * @property {string} name
 * @property {string} code
 * @property {string} [flag]
 */

/**
 * @typedef {Object} StateInfo
 * @property {string} name
 * @property {string} [code]
 */

/**
 * @typedef {Object} TimeDetails
 * @property {string} localTimeReadable
 * @property {string} localTime24Hour
 * @property {boolean} [isTCPAQuietHours]
 * @property {boolean} [isCRTCQuietHours]
 * @property {boolean} isQuietHours
 */

/**
 * @typedef {Object} AreaCodeTimeInfo
 * @property {string | null} timezoneOffset
 * @property {boolean | null} daylightSavings
 * @property {boolean | null} stateHasMultipleTimezones
 * @property {boolean | null} areaCodeHasMultipleTimezones
 * @property {boolean} estimatedTime
 * @property {StateInfo} [state]
 * @property {RegionInfo} [region]
 * @property {string} [localTimeReadable]
 * @property {string} [localTime24Hour]
 * @property {boolean} [isTCPAQuietHours]
 * @property {boolean} [isCRTCQuietHours]
 * @property {boolean} [isQuietHours]
 */

/**
 * @typedef {import('./base.js').PhoneNumberInText & Partial<AreaCodeTimeInfo & RegionInfo>} PhoneNumberWithGeoInfo
 */

/**
 * Determines whether the given date is within daylight saving time for the local time zone.
 *
 * This function compares the timezone offsets of January 1st and July 1st of the given year.
 * If the current date's timezone offset is less than the maximum of these offsets,
 * it indicates that daylight saving time is in effect.
 *
 * @param {Date} [date=new Date()] - The date to check. Defaults to the current date if not provided.
 * @returns {boolean} - Returns true if the date is within daylight saving time, false otherwise.
 */
export function isDaylightSavingTime(date = new Date()) {
  const jan = new Date(date.getFullYear(), 0, 1);
  const jul = new Date(date.getFullYear(), 6, 1);
  const stdTimezoneOffset = Math.max(
    jan.getTimezoneOffset(),
    jul.getTimezoneOffset(),
  );
  return date.getTimezoneOffset() < stdTimezoneOffset;
}

/**
 * Formats a time offset string to ensure it complies with ISO 8601 by padding the hour component with leading zeros if necessary.
 *
 * This function takes a time offset string (e.g., "-8:00" or "+8:00") and ensures the hour part is always two digits (e.g., "-08:00" or "+08:00").
 *
 * @param {string} offset - The time offset string to format, in the format "±H:MM".
 * @returns {string} - The formatted time offset string in the format "±HH:MM".
 */
export function formatTimeOffset(offset) {
  const offsetParts = offset.split(':');
  const sign = offsetParts[0].startsWith('-') ? '-' : '+';
  const hour = offsetParts[0].replace(sign, '');

  return sign + [hour.padStart(2, '0'), offsetParts[1]].join(':');
}

/**
 * Shifts a UTC offset by a number of whole hours while preserving minute
 * precision for half-hour regions.
 *
 * @param {string} offset - The UTC offset in the format "+HH:MM" or "-HH:MM".
 * @param {number} hours - The number of hours to add to the offset.
 * @returns {string} - The shifted offset in ISO 8601-compatible format.
 */
export function shiftTimeOffset(offset, hours) {
  const sign = offset.startsWith('-') ? -1 : 1;
  const [offsetHours, offsetMinutes] = offset
    .replace(/^[+-]/, '')
    .split(':')
    .map((value) => parseInt(value, 10));
  const totalMinutes = sign * (offsetHours * 60 + offsetMinutes) + hours * 60;
  const shiftedSign = totalMinutes < 0 ? '-' : '+';
  const absoluteMinutes = Math.abs(totalMinutes);
  const shiftedHours = Math.floor(absoluteMinutes / 60);
  const shiftedRemainderMinutes = absoluteMinutes % 60;

  return formatTimeOffset(
    `${shiftedSign}${shiftedHours}:${String(shiftedRemainderMinutes).padStart(2, '0')}`,
  );
}

/**
 * Determines the appropriate timezone offset when there are multiple possibilities, based on the time of day.
 *
 * When given a list of timezones for an area code that spans multiple timezones, this function biases the selection
 * based on the time of day. If the time at the first offset is before noon, it selects the earlier timezone.
 * If the local time is in the afternoon or later (12:00 PM or later), it selects the later timezone.
 *
 * @param {Array<string>} timezones - An array of timezone offsets (e.g., ["-08:00", "-07:00"]).
 * @param {Date} date - The date object used to determine the local time.
 * @returns {string | undefined} - The selected offset, or undefined if no offsets are given.
 */
export function offsetTieBreaker(timezones, date) {
  const [earlier, later = earlier] = timezones;
  if (!earlier) return undefined;

  return dateAtOffset(earlier, date).getUTCHours() < 12 ? earlier : later;
}

function dateAtOffset(offset, date) {
  const sign = offset.startsWith('-') ? -1 : 1;
  const [offsetHours, offsetMinutes] = offset
    .replace(/^[+-]/, '')
    .split(':')
    .map((value) => parseInt(value, 10));
  return new Date(
    date.getTime() + sign * (offsetHours * 60 + offsetMinutes) * 60000,
  );
}

/**
 * Calculates local time details based on a given UTC offset and date.
 *
 * @param {string} offset - The UTC offset in the format "+HH:MM" or "-HH:MM".
 * @param {Date} date - The date object for which to calculate the local time.
 * @param {string} stateName - The state in which the area code is located.
 * @returns {TimeDetails} An object containing local time details and quiet-hours flags.
 */
export function findTimeDetails(offset, date, stateName) {
  const localTime = dateAtOffset(offset, date);
  const localDay = localTime.getUTCDay();
  const localMinutes = localTime.getUTCHours() * 60 + localTime.getUTCMinutes();
  // CRTC Info
  const isWeekend = localDay === 0 || localDay === 6;
  const isCRTCRegion = CRTC_STATES.indexOf(stateName) !== -1;

  let timeDetails = {
    localTimeReadable: localTime.toLocaleTimeString(undefined, {
      timeZone: 'UTC',
    }),
    localTime24Hour: localTime.toLocaleTimeString('en-US', {
      timeZone: 'UTC',
      hourCycle: 'h23',
    }),
  };

  if (isCRTCRegion) {
    if (isWeekend) {
      timeDetails.isCRTCQuietHours = !(
        localMinutes >= CRTC_QUIET_HOURS.weekends.start * 60 &&
        localMinutes < CRTC_QUIET_HOURS.weekends.end * 60
      );
    } else {
      timeDetails.isCRTCQuietHours = !(
        localMinutes >= CRTC_QUIET_HOURS.weekdays.start * 60 &&
        localMinutes < CRTC_QUIET_HOURS.weekdays.end * 60
      );
    }
  } else {
    timeDetails.isTCPAQuietHours = !(
      localMinutes >= TCPA_QUIET_HOURS.start * 60 &&
      localMinutes < TCPA_QUIET_HOURS.end * 60
    );
  }

  timeDetails.isQuietHours = !!(
    timeDetails.isTCPAQuietHours || timeDetails.isCRTCQuietHours
  );

  return timeDetails;
}

const timeZoneFormatters = new Map();

function formatTimeZoneName(timeZone, date, style) {
  const key = `${timeZone}:${style}`;
  if (!timeZoneFormatters.has(key)) {
    timeZoneFormatters.set(
      key,
      new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: style }),
    );
  }
  return timeZoneFormatters
    .get(key)
    .formatToParts(date)
    .find((part) => part.type === 'timeZoneName').value;
}

function getTimeZoneOffset(timeZone, date) {
  const offsetName = formatTimeZoneName(timeZone, date, 'longOffset');
  return offsetName === 'GMT' ? '+00:00' : offsetName.slice(3);
}

/**
 * Estimates the local time and quiet hours for an area code. If several
 * destinations are possible, a destination in quiet hours takes precedence.
 *
 * @param {string | number} areaCode - The area code to look up.
 * @param {Date} [date=new Date()] - The instant to evaluate.
 * @returns {AreaCodeTimeInfo} Timezone, daylight-saving, and quiet-hours details.
 */
export function findTimeFromAreaCode(areaCode, date = new Date()) {
  const result = {
    timezoneOffset: null,
    stateHasMultipleTimezones: null,
    areaCodeHasMultipleTimezones: null,
    daylightSavings: null,
    estimatedTime: false,
  };

  if (!Object.hasOwn(AREA_CODES, areaCode)) return result;
  const { name, code, region } = AREA_CODES[areaCode];
  result.state = { name, code };
  result.region = { ...region };

  // 867 serves three territories across several timezones.
  if (String(areaCode) === '867') {
    result.estimatedTime = true;
    return result;
  }

  const defaultZone = STATE_TIMEZONES[name];
  const instant = date.getTime();
  if (!defaultZone || Number.isNaN(instant)) return result;

  const overrides = AREA_CODE_TIMEZONES[name];
  const zones = overrides?.[areaCode] ?? [defaultZone];
  const candidates = new Map();
  for (const timeZone of zones) {
    const rule = PERMANENT_TIMEZONE_OFFSETS[timeZone];
    const hasPermanentOffset = !!rule && instant >= rule.from;
    const offset = hasPermanentOffset
      ? rule.offset
      : getTimeZoneOffset(timeZone, date);

    if (!candidates.has(offset)) {
      candidates.set(offset, {
        timeZone,
        offset,
        hasPermanentOffset,
        ...findTimeDetails(offset, date, name),
      });
    }
  }

  const times = [...candidates.values()];
  const { timeZone, offset, hasPermanentOffset, ...details } =
    times.find((candidate) => candidate.isQuietHours) ?? times[0];
  const areaCodeHasMultipleTimezones = times.length > 1;

  return {
    ...result,
    ...details,
    timezoneOffset: offset,
    stateHasMultipleTimezones: !!overrides,
    areaCodeHasMultipleTimezones,
    daylightSavings:
      !hasPermanentOffset &&
      /Daylight|Summer/.test(formatTimeZoneName(timeZone, date, 'long')),
    estimatedTime: areaCodeHasMultipleTimezones,
  };
}

/**
 * Finds and returns the region name corresponding to a given region code.
 *
 * @param {string | number} regionCode - The code representing the region.
 * @param {string | number} [areaCode] - Optional NANP area code used to disambiguate region `1`.
 * @returns {RegionInfo | undefined} Region details when the calling code exists.
 */
export function findRegionFromRegionCode(regionCode, areaCode) {
  if (!Object.hasOwn(REGION_CODES, regionCode)) return undefined;

  // The NANP calling code is shared by several countries and territories.
  if (String(regionCode) === '1' && Object.hasOwn(AREA_CODES, areaCode)) {
    const { name, code, flag } = AREA_CODES[areaCode].region;
    return { name, code, flag };
  }

  return REGION_CODES[regionCode];
}

/**
 * Finds all phone numbers in a string and adds in geographical and/or time zone information to that object.
 *
 * @param {string | null} [text] - The text to search for phone numbers.
 * @param {Date} [date=new Date()] - The date to use for determining time zone information. Defaults to the current date.
 * @returns {PhoneNumberWithGeoInfo[]} Matched phone numbers enriched with geography or timezone details.
 */
export function findAllNumbersInfoInString(text, date = new Date()) {
  const numbers = findNumbersInString(text);

  return numbers.map((item) => {
    const geo = item.areaCode
      ? findTimeFromAreaCode(item.areaCode, date)
      : findRegionFromRegionCode(item.regionCode);
    return { ...item, ...geo };
  });
}
