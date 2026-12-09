/**
 * Default IANA timezone for each supported state, territory, or province.
 *
 * States with multiple timezones use their most common zone here, with
 * per-area-code exceptions below.
 *
 * @type {Record<string, string>}
 */
export const STATE_TIMEZONES = {
  Alabama: 'America/Chicago',
  Alaska: 'America/Anchorage',
  'American Samoa': 'Pacific/Pago_Pago',
  Arizona: 'America/Phoenix',
  Arkansas: 'America/Chicago',
  California: 'America/Los_Angeles',
  Colorado: 'America/Denver',
  Connecticut: 'America/New_York',
  Delaware: 'America/New_York',
  Florida: 'America/New_York',
  Georgia: 'America/New_York',
  Guam: 'Pacific/Guam',
  Grenada: 'America/Grenada',
  Hawaii: 'Pacific/Honolulu',
  Idaho: 'America/Denver',
  Illinois: 'America/Chicago',
  Indiana: 'America/Indiana/Indianapolis',
  Iowa: 'America/Chicago',
  Kansas: 'America/Chicago',
  Kentucky: 'America/New_York',
  Louisiana: 'America/Chicago',
  Maine: 'America/New_York',
  Maryland: 'America/New_York',
  Massachusetts: 'America/New_York',
  Michigan: 'America/Detroit',
  Minnesota: 'America/Chicago',
  Mississippi: 'America/Chicago',
  Missouri: 'America/Chicago',
  Montana: 'America/Denver',
  Nebraska: 'America/Chicago',
  Nevada: 'America/Los_Angeles',
  'New Hampshire': 'America/New_York',
  'New Jersey': 'America/New_York',
  'New Mexico': 'America/Denver',
  'New York': 'America/New_York',
  'North Carolina': 'America/New_York',
  'North Dakota': 'America/Chicago',
  'Northern Mariana Islands': 'Pacific/Guam',
  Ohio: 'America/New_York',
  Oklahoma: 'America/Chicago',
  Oregon: 'America/Los_Angeles',
  Pennsylvania: 'America/New_York',
  'Puerto Rico': 'America/Puerto_Rico',
  'Rhode Island': 'America/New_York',
  'South Carolina': 'America/New_York',
  'South Dakota': 'America/Chicago',
  Tennessee: 'America/Chicago',
  Texas: 'America/Chicago',
  Utah: 'America/Denver',
  Vermont: 'America/New_York',
  'Virgin Islands': 'America/St_Thomas',
  Virginia: 'America/New_York',
  Washington: 'America/Los_Angeles',
  'Washington, DC': 'America/New_York',
  'West Virginia': 'America/New_York',
  Wisconsin: 'America/Chicago',
  Wyoming: 'America/Denver',
  // Canadian Provinces
  Alberta: 'America/Edmonton',
  'British Columbia': 'America/Vancouver',
  Manitoba: 'America/Winnipeg',
  'New Brunswick': 'America/Moncton',
  'Newfoundland and Labrador': 'America/St_Johns',
  'Northwest Territories': 'America/Yellowknife',
  'Nova Scotia': 'America/Halifax',
  Nunavut: 'America/Iqaluit',
  Ontario: 'America/Toronto',
  'Nova Scotia and Prince Edward Island': 'America/Halifax',
  Quebec: 'America/Toronto',
  Saskatchewan: 'America/Regina',
  Yukon: 'America/Whitehorse',
};

/**
 * Per-area-code timezone overrides for states or provinces that span multiple
 * timezones.
 *
 * @type {Record<string, Record<string, string[]>>}
 */
export const AREA_CODE_TIMEZONES = {
  Arizona: {
    928: ['America/Denver', 'America/Phoenix'],
  },
  Alaska: {
    907: ['America/Anchorage', 'America/Adak'],
  },
  Florida: {
    448: ['America/Chicago', 'America/New_York'],
    850: ['America/Chicago', 'America/New_York'],
  },
  Idaho: {
    208: ['America/Denver', 'America/Los_Angeles'],
    986: ['America/Denver', 'America/Los_Angeles'],
  },
  Indiana: {
    219: ['America/New_York', 'America/Chicago'],
    574: ['America/New_York', 'America/Chicago'],
    812: ['America/New_York', 'America/Chicago'],
    930: ['America/New_York', 'America/Chicago'],
  },
  Kansas: {
    620: ['America/Chicago', 'America/Denver'],
    785: ['America/Chicago', 'America/Denver'],
  },
  Kentucky: {
    270: ['America/New_York', 'America/Chicago'],
    364: ['America/New_York', 'America/Chicago'],
    606: ['America/New_York', 'America/Chicago'],
  },
  Michigan: {
    906: ['America/New_York', 'America/Chicago'],
  },
  Nebraska: {
    308: ['America/Chicago', 'America/Denver'],
    402: ['America/Chicago', 'America/Denver'],
    531: ['America/Chicago', 'America/Denver'],
  },
  Nevada: {
    // West Wendover observes Mountain time.
    775: ['America/Los_Angeles', 'America/Denver'],
  },
  'North Dakota': {
    701: ['America/Chicago', 'America/Denver'],
  },
  Oregon: {
    458: ['America/Los_Angeles', 'America/Denver'],
    541: ['America/Los_Angeles', 'America/Denver'],
  },
  'South Dakota': {
    605: ['America/Chicago', 'America/Denver'],
  },
  Tennessee: {
    423: ['America/New_York', 'America/Chicago'],
    729: ['America/New_York', 'America/Chicago'],
    931: ['America/Chicago', 'America/New_York'],
  },
  Texas: {
    432: ['America/Chicago', 'America/Denver'],
    915: ['America/Denver', 'America/Chicago'],
  },
  // Canadian Provinces
  'British Columbia': {
    236: ['America/Edmonton', 'America/Vancouver', 'America/Dawson_Creek'],
    250: ['America/Edmonton', 'America/Vancouver', 'America/Dawson_Creek'],
    257: ['America/Edmonton', 'America/Vancouver', 'America/Dawson_Creek'],
    672: ['America/Edmonton', 'America/Vancouver', 'America/Dawson_Creek'],
    778: ['America/Edmonton', 'America/Vancouver', 'America/Dawson_Creek'],
  },
  Ontario: {
    807: ['America/Toronto', 'America/Winnipeg'],
  },
  Quebec: {
    367: ['America/Toronto', 'America/Blanc-Sablon', 'America/Halifax'],
    418: ['America/Toronto', 'America/Blanc-Sablon', 'America/Halifax'],
    581: ['America/Toronto', 'America/Blanc-Sablon', 'America/Halifax'],
  },
  Saskatchewan: {
    306: ['America/Regina', 'America/Edmonton'],
    474: ['America/Regina', 'America/Edmonton'],
    639: ['America/Regina', 'America/Edmonton'],
  },
  'Newfoundland and Labrador': {
    709: ['America/St_Johns', 'America/Goose_Bay'],
    879: ['America/St_Johns', 'America/Goose_Bay'],
  },
};

/**
 * Permanent Canadian offsets from the 2026 transitions. Apply them even when
 * the runtime still ships older IANA timezone data.
 * Source: https://data.iana.org/time-zones/tzdb/NEWS
 *
 * @type {Record<string, { from: number, offset: string }>}
 */
export const PERMANENT_TIMEZONE_OFFSETS = {
  // Most of B.C. kept its spring-forward offset indefinitely.
  'America/Vancouver': {
    from: Date.parse('2026-03-08T10:00:00Z'),
    offset: '-07:00',
  },
  // Alberta and Manitoba retained their summer offsets at the autumn change.
  'America/Edmonton': {
    from: Date.parse('2026-11-01T08:00:00Z'),
    offset: '-06:00',
  },
  'America/Winnipeg': {
    from: Date.parse('2026-11-01T07:00:00Z'),
    offset: '-05:00',
  },
};
