import { findNumbersInString, getPhoneParts } from '@yext/phonenumber-util';
import type { PhoneParts } from '@yext/phonenumber-util';
import {
  findAllNumbersInfoInString,
  findRegionFromRegionCode,
  findTimeFromAreaCode,
  shiftTimeOffset,
} from '@yext/phonenumber-util/geo';
import { isStrictlyValidPhoneNumber } from '@yext/phonenumber-util/strict';

export const emptyParts: PhoneParts = {
  ...getPhoneParts(null),
  rawNumber: null,
};
export const rawNumber: string =
  findNumbersInString('310-555-0123')[0].rawNumber;
export const offset: string = shiftTimeOffset('-05:00', 1);
export const areaCodeOffset: string | null =
  findTimeFromAreaCode(310).timezoneOffset;
export const country = findRegionFromRegionCode('1', 206);
export const internationalName: string | undefined =
  findAllNumbersInfoInString('+442079460123')[0].name;
export const valid: boolean = isStrictlyValidPhoneNumber('020 7946 0123', 'GB');
