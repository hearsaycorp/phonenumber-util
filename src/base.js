import { AREA_CODE_LIST } from './areaCodeList.js';
import { PHONE_FORMATS } from './phoneFormats.js';

/**
 * @typedef {Object} PhoneParts
 * @property {string | null} areaCode
 * @property {string | null} e164
 * @property {string | null} format
 * @property {string | null} formattedNumber
 * @property {string | null} href
 * @property {string | null} localNumber
 * @property {string | null | undefined} rawNumber
 * @property {string | null} regionCode
 */

/**
 * @typedef {Object} PhoneValidationResult
 * @property {'NOT_A_NUMBER' | 'VALID_NUMBER' | 'UNKNOWN_NUMBER' | 'UNKNOWN_AREA_CODE' | 'UNKNOWN_FORMAT'} description
 * @property {boolean} isValid
 */

/**
 * @typedef {PhoneParts & {
 *   rawNumber: string,
 *   index: number,
 *   lastIndex: number,
 * }} PhoneNumberInText
 */

/** Unicode dash characters accepted when parsing formatted numbers. */
const DASHES = '-\u2010-\u2015\u2212\u30FC\uFF0D';
/** Slash characters accepted inside phone-number formatting. */
const SLASHES = '\uFF0F/';
/** Dot characters accepted inside phone-number formatting. */
const DOTS = '\uFF0E.';
/** Space-like characters accepted inside phone-number formatting. */
const WHITESPACE = ' \u00A0\u00AD\u200B\u2060\u3000';
/** Bracket characters accepted around area codes. */
const BRACKETS = '()\\[\\]\uFF08\uFF09\uFF3B\uFF3D';
/** Tilde-like characters accepted as separators. */
const TILDES = '~\u2053\u223C\uFF5E';
/** Numeric characters accepted in parsed numbers. */
const VALID_DIGITS = '0-9';
/** Plus signs accepted at the start of a number. */
const PLUS_CHARS = '\\+';

// Phone number length constants
const MIN_PHONE_LENGTH = 7;
const MAX_PHONE_LENGTH = 15;
const US_PHONE_LENGTH = 10;
const US_PHONE_WITH_COUNTRY_LENGTH = 11;
const INTL_PHONE_WITH_PLUS_LENGTH = 12;
const LOCAL_PHONE_LENGTH = 7;

/** Punctuation characters tolerated between digit groups. */
const VALID_PUNCTUATION = `${DASHES}${SLASHES}${DOTS}${WHITESPACE}${BRACKETS}${TILDES}`;

/** Broad matcher used to find phone-like text before deeper validation. */
const VALID_PHONE_NUMBER = new RegExp(
  `(?:(?:${PLUS_CHARS}?[${VALID_DIGITS}]{1,3}[${VALID_PUNCTUATION}]*)?` + // Country code (optional)
    `(?:\\(?[${VALID_DIGITS}]{1,4}\\)?[${VALID_PUNCTUATION}]*)?` + // Area code (optional)
    `(?:[${VALID_DIGITS}]{1,4}[${VALID_PUNCTUATION}]*){1,5}` + // Phone number segments
    `[${VALID_DIGITS}]{1,4})`, // Final segment
);

/**
 * Formats a phone number into the E.164 international standard.
 *
 * This function takes the components of a phone number and formats it into the
 * E.164 standard, which includes the region code and the local number. The format
 * is +[country code][area code][local number] for US numbers or +[country code][local number] for international numbers.
 *
 * @param {Pick<PhoneParts, 'regionCode' | 'areaCode' | 'localNumber'>} phoneParts - Parsed number parts.
 * @returns {string|null} The formatted phone number in E.164 format, or null if the region code or local number is not present.
 */
export const formatPhoneNumberForE164 = ({
  regionCode,
  areaCode,
  localNumber,
}) => {
  if (!regionCode || !localNumber || (regionCode === '1' && !areaCode)) {
    return null;
  }

  // NANP callers can pass either the seven-digit local number with a separate
  // area code or the complete ten-digit national number.
  const nationalNumber =
    regionCode === '1' && localNumber.length === LOCAL_PHONE_LENGTH
      ? areaCode + localNumber
      : localNumber;
  return `+${regionCode}${nationalNumber}`;
};

/**
 * Formats a phone number into a tel: link format.
 *
 * This function takes the components of a phone number and formats it into a
 * `tel:` link, which can be used in HTML for clickable phone numbers.
 *
 * @param {Pick<PhoneParts, 'regionCode' | 'areaCode' | 'localNumber'>} phoneParts - Parsed number parts.
 * @returns {string|null} The formatted phone number link, or null if the local number is not present.
 */
export const formatPhoneNumberLink = ({
  regionCode,
  areaCode,
  localNumber,
}) => {
  const dialableNumber =
    formatPhoneNumberForE164({ regionCode, areaCode, localNumber }) ??
    (regionCode === '1' ? localNumber : null);
  return dialableNumber ? `tel:${dialableNumber}` : null;
};

/**
 * Validates a phone number based on a regex pattern and the ability to extract useful parts.
 *
 * This function first checks the phone number against a predefined regular expression pattern
 * to determine its validity. It then uses the `getPhoneParts` function to extract relevant parts
 * of the phone number and further confirms its validity based on the presence of these parts.
 *
 * @param {string | null | undefined} phoneNumber - The phone number to validate.
 * @returns {PhoneValidationResult} Validation details and a reason code.
 */
export const isValidPhoneNumberWithDescription = (phoneNumber) => {
  let isValid = { description: '', isValid: false };

  // Input validation
  if (!phoneNumber || typeof phoneNumber !== 'string') {
    isValid.description = 'NOT_A_NUMBER';
    return isValid;
  }

  // Check the big chunky regex for phone validity (reuse existing regex)
  if (VALID_PHONE_NUMBER.test(phoneNumber)) {
    const phoneParts = getPhoneParts(phoneNumber);

    // Check for phone validity by ability to extract useful parts.
    // This will also confirm area codes / region codes are valid.
    //
    // The localNumber value is just used here to validate correct parsing of the larger number.
    // This can commonly be null if the regionCode is undefined.
    if (!phoneParts.localNumber) {
      isValid.description = 'UNKNOWN_NUMBER';
    } else if (phoneParts.regionCode === '1' && !phoneParts.areaCode) {
      isValid.description = 'UNKNOWN_AREA_CODE';
    } else {
      isValid.description = 'VALID_NUMBER';
      isValid.isValid = true;
    }
    return isValid;
  }

  isValid.description = 'UNKNOWN_FORMAT';

  return isValid;
};

/**
 * Validates a phone number based on a regex pattern and the ability to extract useful parts.
 *
 * This function uses the `isValidPhoneNumberWithDescription` function to check the phone number's validity and simply returns the boolean without any description.
 *
 * @param {string | null | undefined} phoneNumber - The phone number to validate.
 * @returns {boolean} Returns true if the phone number is valid, otherwise false.
 */
export const isValidPhoneNumber = (phoneNumber) => {
  return isValidPhoneNumberWithDescription(phoneNumber).isValid;
};

/**
 * Extracts and formats parts of a phone number, including area code, region code, and local number.
 *
 * This function takes a phone number, then processes it to extract
 * relevant parts like the area code, region code, and local number. It also validates the phone
 * number and ensures it conforms to specific formats, particularly for US numbers.
 *
 * @param {string | null | undefined} phoneNumber - The phone number to process.
 * @returns {PhoneParts} Parsed number parts plus derived display values.
 */
export const getPhoneParts = (phoneNumber) => {
  const regionCodeLengths = [1, 2, 3];
  let phoneParts = {
    areaCode: null,
    e164: null,
    format: null,
    formattedNumber: null,
    href: null,
    localNumber: null,
    rawNumber: phoneNumber,
    regionCode: null,
  };

  if (!phoneNumber || typeof phoneNumber !== 'string') {
    return phoneParts;
  }

  // Remove all non-digit characters except the leading '+'
  const strippedPhoneNumber = sanitizeRawNumber(phoneNumber.trim());
  const hasCallingCode = strippedPhoneNumber.startsWith('+');
  const digitCount = strippedPhoneNumber.length - Number(hasCallingCode);

  // The shortest length for a phone number (that we care about) is 7 digits.
  // The longest phone number is 15 digits.
  if (digitCount >= MIN_PHONE_LENGTH && digitCount <= MAX_PHONE_LENGTH) {
    // Extract the region code if not explicitly provided and it is part of the
    // phone number
    if (hasCallingCode) {
      // US number formatted with +12065551234
      if (
        strippedPhoneNumber.length === INTL_PHONE_WITH_PLUS_LENGTH &&
        strippedPhoneNumber.startsWith('+1')
      ) {
        phoneParts.regionCode = '1';
        phoneParts.areaCode = strippedPhoneNumber.slice(2, 5);
        phoneParts.localNumber = strippedPhoneNumber.slice(5);
      }
      // Otherwise, an intl number which may have 1, 2 or 3 digit region
      else if (
        strippedPhoneNumber.length >= 7 &&
        strippedPhoneNumber.length <= 14
      ) {
        // Try to match the phone number with each possible region code length
        for (let length of regionCodeLengths) {
          let match = strippedPhoneNumber.match(
            new RegExp(`^\\+(\\d{${length}})(\\d+)`),
          );
          if (match && PHONE_FORMATS[match[1]]) {
            phoneParts.regionCode = match[1];
            phoneParts.localNumber = match[2];
            break;
          }
        }
      }
    }
    // If no region code is provided, assume US with the format 3109309000 after being stripped of non-numeric values.
    // We'll try and derive the area code by looking it up against the known area codes.
    else if (strippedPhoneNumber.length === US_PHONE_LENGTH) {
      if (AREA_CODE_LIST.has(strippedPhoneNumber.substring(0, 3))) {
        phoneParts.regionCode = '1';
        phoneParts.areaCode = strippedPhoneNumber.substring(0, 3);
        phoneParts.localNumber = strippedPhoneNumber.substring(3);
      }
    }
    // If no region code is provided, assume US with the format 9309000 after being stripped of non-numeric values.
    // This is not able to be validated or formatted since it lacks an area code.
    else if (strippedPhoneNumber.length === LOCAL_PHONE_LENGTH) {
      phoneParts.regionCode = '1';
      phoneParts.localNumber = strippedPhoneNumber;
    }

    // Default to region code 1 for US numbers if none is provided
    if (
      strippedPhoneNumber.length === US_PHONE_WITH_COUNTRY_LENGTH &&
      strippedPhoneNumber.startsWith('1')
    ) {
      phoneParts.regionCode = '1';
      phoneParts.localNumber = strippedPhoneNumber.slice(1);
      phoneParts.areaCode = phoneParts.localNumber.slice(0, 3);
    }

    // US likes a format that isn't as common
    if (phoneParts.localNumber && phoneParts.regionCode === '1') {
      // Specific format for US numbers with areaCode (206-930-9000).
      if (phoneParts.localNumber.length === US_PHONE_LENGTH) {
        phoneParts.areaCode = phoneParts.localNumber.slice(0, 3);
      }
    }
  }

  // Unset any known invalid area codes. We only care about region 1 (USA).
  if (
    phoneParts.regionCode === '1' &&
    phoneParts.areaCode &&
    !AREA_CODE_LIST.has(phoneParts.areaCode)
  ) {
    phoneParts.areaCode = null;
  }

  if (phoneParts.localNumber && phoneParts.regionCode) {
    phoneParts.href = formatPhoneNumberLink(phoneParts);
    phoneParts.e164 = formatPhoneNumberForE164(phoneParts);
    phoneParts.format = findPhoneFormat(phoneParts);
    phoneParts.formattedNumber = formatPhoneNumber(phoneParts);
  }

  return phoneParts;
};

/**
 * Sanitizes a phone number by removing all non-numeric characters
 * except for the leading plus sign (+) if it exists.
 *
 * @param {string | null | undefined} phoneNumber - The raw phone number input.
 * @returns {string} The sanitized phone number containing only digits and an optional leading plus sign.
 */
export const sanitizeRawNumber = (phoneNumber) => {
  if (!phoneNumber || typeof phoneNumber !== 'string') {
    return '';
  }
  return phoneNumber.replace(/(?!^\+)\D/g, '');
};

/**
 * Finds valid phone numbers in a given text string.
 *
 * This function uses a regular expression to locate potential phone numbers in the text.
 * Valid matches are then processed to extract relevant information.
 *
 * @param {string | null | undefined} text - The text string to search for phone numbers.
 * @returns {PhoneNumberInText[]} Valid phone numbers with their source indexes.
 */
export const findNumbersInString = (text) => {
  if (!text || typeof text !== 'string') {
    return [];
  }

  const regex = new RegExp(`(?<!\\d)${VALID_PHONE_NUMBER.source}(?!\\d)`, 'g');
  const spaceBetweenGroups = new RegExp(`[${WHITESPACE}]+`, 'g');
  const matches = [];
  let match;

  while ((match = regex.exec(text)) !== null) {
    const [candidate] = match;
    const index = match.index;
    let phoneParts = getPhoneParts(candidate);

    if (!phoneParts.formattedNumber) {
      // Only split overlong candidates. Otherwise a malformed international
      // number could be reinterpreted as a valid number after its calling code.
      if (candidate.replace(/\D/g, '').length <= MAX_PHONE_LENGTH) continue;

      // A greedy candidate can contain multiple numbers. Prefer the longest
      // valid prefix ending before a space, then scan the remaining text again.
      const spaces = [...candidate.matchAll(spaceBetweenGroups)];
      for (let i = spaces.length - 1; i >= 0; i--) {
        const space = spaces[i];
        phoneParts = getPhoneParts(candidate.slice(0, space.index));
        if (phoneParts.formattedNumber) {
          regex.lastIndex = index + space.index + space[0].length;
          break;
        }
      }

      if (!phoneParts.formattedNumber) {
        // A non-phone prefix such as a date can also mask a following number.
        const firstSpace = spaces[0];
        if (firstSpace) {
          regex.lastIndex = index + firstSpace.index + firstSpace[0].length;
        }
        continue;
      }
    }

    matches.push({
      index,
      lastIndex: index + phoneParts.rawNumber.length,
      ...phoneParts,
    });
  }

  return matches;
};

/**
 * Finds the phone number format for a given region code.
 *
 * This function retrieves the phone number format corresponding to the provided
 * region code from the PHONE_FORMATS object. If the region code is not found,
 * it defaults to the format for region code '1' (US).
 *
 * @param {{ regionCode?: string | null, e164?: string | null }} params - Values used to select a formatting template.
 * @returns {string} The phone number format for the given region code in the format of "(xxx) xxx-xxxx".
 */
export const findPhoneFormat = ({ regionCode, e164 }) => {
  const formatRaw = PHONE_FORMATS[regionCode];
  const numberLength = e164 && e164.replace(/\D/g, '').length;
  // If the region isn't defined or no matching length is found in the PHONE_FORMATS, we'll fall back to the US format.
  let format = PHONE_FORMATS[1];

  if (formatRaw && numberLength) {
    // The PHONE_FORMATS will have arrays for regions with inconsistent number lengths / formats.
    if (Array.isArray(formatRaw)) {
      for (const value of formatRaw) {
        const templateLength = value.split('x').length - 1;
        if (numberLength === templateLength) {
          format = value;
          break;
        }
      }
    }
    // Some region (such as the US) will have a consistent format, so we expect a string.
    else {
      format = formatRaw;
    }
  }

  return format;
};

/**
 * Formats a phone number according to a specified format.
 *
 * This function takes a desired format string and an E.164 formatted phone number,
 * then formats the phone number according to the provided format. The format string
 * uses 'x' characters to represent digits from the phone number.
 *
 * @param {{ format?: string | null, e164?: string | null, regionCode?: string | null }} params - Values used to render the final display string.
 * @returns {string|null} The formatted phone number, or null if the E.164 number or format is not provided.
 */
export const formatPhoneNumber = ({ format, e164, regionCode }) => {
  let formattedNumber = '';

  if (e164 && format) {
    // Remove the leading '+' and let the format handle it.
    const strippedPhone = e164.replace(/\+/g, '');
    let phoneIndex = strippedPhone.length - 1;

    // The US / NANP rarely includes region code prefix when sharing numbers.  Other regions often do, so we'll have a special condition to allow ignoring of the region code for region 1.
    // For other regions, we'll return the stripped number to safely display the presumed good number that may be in a safe but not-ideal format.
    if (
      regionCode !== '1' &&
      strippedPhone.length !== format.split('x').length - 1
    ) {
      return e164;
    }

    // Traverse backward so we can omit country code in some formats (like US).
    for (let i = format.length; i >= 0; i--) {
      if (format[i]) {
        if (format[i].toLowerCase() === 'x' && strippedPhone[phoneIndex]) {
          formattedNumber = strippedPhone[phoneIndex] + formattedNumber;
          phoneIndex -= 1;
        } else {
          formattedNumber = format[i] + formattedNumber;
        }
      }
    }
  }

  return formattedNumber || null;
};
