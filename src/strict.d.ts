import type { CountryCode } from 'libphonenumber-js';

export function isStrictlyValidPhoneNumber(
  phoneNumber?: string | null,
  defaultCountry?: CountryCode,
): boolean;
