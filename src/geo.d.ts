import type { PhoneNumberInText } from './base.js';

export interface RegionInfo {
  name: string;
  code: string;
  flag?: string;
}

export interface StateInfo {
  name: string;
  code?: string;
}

export interface TimeDetails {
  localTimeReadable: string;
  localTime24Hour: string;
  isTCPAQuietHours?: boolean;
  isCRTCQuietHours?: boolean;
  isQuietHours: boolean;
}

export interface AreaCodeTimeInfo {
  timezoneOffset: string | null;
  daylightSavings: boolean | null;
  stateHasMultipleTimezones: boolean | null;
  areaCodeHasMultipleTimezones: boolean | null;
  estimatedTime: boolean;
  state?: StateInfo | undefined;
  region?: RegionInfo | undefined;
  localTimeReadable?: string;
  localTime24Hour?: string;
  isTCPAQuietHours?: boolean;
  isCRTCQuietHours?: boolean;
  isQuietHours?: boolean;
}

export interface PhoneNumberWithGeoInfo
  extends PhoneNumberInText, Partial<AreaCodeTimeInfo>, Partial<RegionInfo> {}

export function isDaylightSavingTime(date?: Date): boolean;

export function formatTimeOffset(offset: string): string;

export function shiftTimeOffset(offset: string, hours: number): string;
export function offsetTieBreaker(
  timezones: string[],
  date: Date,
): string | undefined;

export function findTimeDetails(
  offset: string,
  date: Date,
  stateName: string,
): TimeDetails;

export function findTimeFromAreaCode(
  areaCode: string | number,
  date?: Date,
): AreaCodeTimeInfo;

export function findRegionFromRegionCode(
  regionCode: string | number,
  areaCode?: string | number,
): RegionInfo | undefined;

export function findAllNumbersInfoInString(
  text?: string | null,
  date?: Date,
): PhoneNumberWithGeoInfo[];
