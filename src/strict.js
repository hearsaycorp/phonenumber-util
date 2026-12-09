import { isValidPhoneNumber } from 'libphonenumber-js/max';

/**
 * Checks the entire input against the numbering plan for its country.
 *
 * @param {string | null} [phoneNumber] - The number to validate.
 * @param {import('libphonenumber-js').CountryCode} [defaultCountry='US'] - Country for national numbers.
 * @returns {boolean} Whether the number matches the numbering plan.
 */
export function isStrictlyValidPhoneNumber(phoneNumber, defaultCountry = 'US') {
  return (
    typeof phoneNumber === 'string' &&
    isValidPhoneNumber(phoneNumber.trim(), defaultCountry)
  );
}
