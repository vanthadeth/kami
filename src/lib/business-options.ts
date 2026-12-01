// Choices offered when creating a business. The database accepts the same values (see the
// business_setup_fields migration), so change both together.

export const BUSINESS_TYPES = ["food", "retail", "beauty", "service", "wholesale", "other"] as const;
export type BusinessType = (typeof BUSINESS_TYPES)[number];

export const TIME_ZONES: { id: string; label: string }[] = [
  { id: "Asia/Phnom_Penh", label: "Phnom Penh (GMT+7)" },
  { id: "Asia/Bangkok", label: "Bangkok (GMT+7)" },
  { id: "Asia/Ho_Chi_Minh", label: "Ho Chi Minh City (GMT+7)" },
  { id: "Asia/Singapore", label: "Singapore (GMT+8)" },
  { id: "Asia/Shanghai", label: "Shanghai (GMT+8)" },
];

// [code, name, shown first]
export const CURRENCIES: [string, string, boolean][] = [
  ["USD", "US Dollar", true], ["KHR", "Cambodian Riel", true], ["THB", "Thai Baht", true],
  ["VND", "Vietnamese Dong", true], ["CNY", "Chinese Yuan", true],
  ["EUR", "Euro", false], ["GBP", "British Pound", false], ["JPY", "Japanese Yen", false],
  ["KRW", "South Korean Won", false], ["LAK", "Lao Kip", false], ["MYR", "Malaysian Ringgit", false],
  ["SGD", "Singapore Dollar", false], ["AUD", "Australian Dollar", false],
];
