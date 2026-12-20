import { billingPlanCatalog } from "./billing";
import { intlLocale } from "./locales";

/** The currencies the plan cards show prices in. USD is the fallback for every other region. */
export const planCurrencies = ["GBP", "EUR", "USD", "CAD", "AUD"] as const;
export type PlanCurrency = (typeof planCurrencies)[number];

export function isPlanCurrency(value: unknown): value is PlanCurrency {
  return typeof value === "string" && (planCurrencies as readonly string[]).includes(value);
}

export type RegionalPlanPrice = {
  /** In the currency's minor unit, as every amount here is. */
  monthlyChargeMinor: number;
  annualEffectiveMonthlyChargeMinor: number;
  voiceOverageRatePerMinuteMinor: number;
};

type RegionalPaidPlans = Record<"starter" | "pro", RegionalPlanPrice>;

const usd = (slug: "starter" | "pro"): RegionalPlanPrice => ({
  monthlyChargeMinor: billingPlanCatalog[slug].monthlyChargeCents,
  annualEffectiveMonthlyChargeMinor: billingPlanCatalog[slug].annualEffectiveMonthlyChargeCents,
  voiceOverageRatePerMinuteMinor: billingPlanCatalog[slug].voiceOverageRatePerMinuteCents,
});

/**
 * Each paid plan's price in each currency. USD comes from billingPlanCatalog.
 * Annual takes 20% off the monthly price, rounded down to a whole unit, as it does in USD.
 */
export const regionalPlanPrices: Record<PlanCurrency, RegionalPaidPlans> = {
  USD: { starter: usd("starter"), pro: usd("pro") },
  GBP: {
    starter: { monthlyChargeMinor: 2_400, annualEffectiveMonthlyChargeMinor: 1_900, voiceOverageRatePerMinuteMinor: 16 },
    pro: { monthlyChargeMinor: 7_900, annualEffectiveMonthlyChargeMinor: 6_300, voiceOverageRatePerMinuteMinor: 14 },
  },
  EUR: {
    starter: { monthlyChargeMinor: 2_800, annualEffectiveMonthlyChargeMinor: 2_200, voiceOverageRatePerMinuteMinor: 18 },
    pro: { monthlyChargeMinor: 8_900, annualEffectiveMonthlyChargeMinor: 7_100, voiceOverageRatePerMinuteMinor: 16 },
  },
  CAD: {
    starter: { monthlyChargeMinor: 3_900, annualEffectiveMonthlyChargeMinor: 3_100, voiceOverageRatePerMinuteMinor: 27 },
    pro: { monthlyChargeMinor: 13_500, annualEffectiveMonthlyChargeMinor: 10_800, voiceOverageRatePerMinuteMinor: 25 },
  },
  AUD: {
    starter: { monthlyChargeMinor: 4_500, annualEffectiveMonthlyChargeMinor: 3_600, voiceOverageRatePerMinuteMinor: 30 },
    pro: { monthlyChargeMinor: 14_900, annualEffectiveMonthlyChargeMinor: 11_900, voiceOverageRatePerMinuteMinor: 27 },
  },
};

// CAD and AUD keep their prefix (CA$, A$) so they don't read as US dollars.
const narrowSymbol = new Set<PlanCurrency>(["GBP", "EUR", "USD"]);

/** An amount in the currency's minor unit, formatted for the locale: £24, 24 €, CA$39. */
export function formatPlanMoney(locale: string, currency: PlanCurrency, minor: number, fractionDigits: 0 | 2 = 0): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    style: "currency",
    currency,
    currencyDisplay: narrowSymbol.has(currency) ? "narrowSymbol" : "symbol",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(minor / 100);
}

/** The symbol a currency picker shows beside the code. */
export function planCurrencySymbol(currency: PlanCurrency): string {
  return formatPlanMoney("en", currency, 0).replace(/[\d.,\s]/g, "");
}

const euroRegions = new Set([
  "AT", "BE", "BG", "HR", "CY", "EE", "FI", "FR", "DE", "GR", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PT", "SK", "SI", "ES",
  "AD", "MC", "SM", "VA", "ME", "XK",
  "GF", "GP", "MQ", "RE", "YT", "PM", "BL", "MF", "AX",
]);

/** The currency for an ISO 3166 region code, USD for one without its own prices. */
export function planCurrencyForRegion(region: string | null | undefined): PlanCurrency {
  const code = region?.toUpperCase();
  if (!code || code === "ZZ") return "USD";
  if (code === "GB" || code === "UK" || code === "GG" || code === "JE" || code === "IM") return "GBP";
  if (code === "CA") return "CAD";
  if (code === "AU") return "AUD";
  return euroRegions.has(code) ? "EUR" : "USD";
}

const timeZoneRegions: Record<string, string> = {
  "Europe/London": "GB", "Europe/Belfast": "GB", "Europe/Guernsey": "GG", "Europe/Jersey": "JE", "Europe/Isle_of_Man": "IM",
  "Europe/Dublin": "IE", "Europe/Paris": "FR", "Europe/Berlin": "DE", "Europe/Busingen": "DE", "Europe/Vienna": "AT",
  "Europe/Brussels": "BE", "Europe/Sofia": "BG", "Europe/Zagreb": "HR", "Asia/Nicosia": "CY", "Europe/Nicosia": "CY",
  "Asia/Famagusta": "CY", "Europe/Tallinn": "EE", "Europe/Helsinki": "FI", "Europe/Mariehamn": "AX", "Europe/Athens": "GR",
  "Europe/Rome": "IT", "Europe/Riga": "LV", "Europe/Vilnius": "LT", "Europe/Luxembourg": "LU", "Europe/Malta": "MT",
  "Europe/Amsterdam": "NL", "Europe/Lisbon": "PT", "Atlantic/Madeira": "PT", "Atlantic/Azores": "PT", "Europe/Bratislava": "SK",
  "Europe/Ljubljana": "SI", "Europe/Madrid": "ES", "Atlantic/Canary": "ES", "Africa/Ceuta": "ES", "Europe/Andorra": "AD",
  "Europe/Monaco": "MC", "Europe/San_Marino": "SM", "Europe/Vatican": "VA", "Europe/Podgorica": "ME",
  "America/Toronto": "CA", "America/Montreal": "CA", "America/Vancouver": "CA", "America/Edmonton": "CA", "America/Winnipeg": "CA",
  "America/Halifax": "CA", "America/St_Johns": "CA", "America/Regina": "CA", "America/Moncton": "CA", "America/Glace_Bay": "CA",
  "America/Goose_Bay": "CA", "America/Whitehorse": "CA", "America/Yellowknife": "CA", "America/Iqaluit": "CA", "America/Dawson": "CA",
  "America/Dawson_Creek": "CA", "America/Fort_Nelson": "CA", "America/Creston": "CA", "America/Rankin_Inlet": "CA",
  "America/Resolute": "CA", "America/Cambridge_Bay": "CA", "America/Inuvik": "CA", "America/Swift_Current": "CA",
  "America/Atikokan": "CA", "America/Blanc-Sablon": "CA", "America/Nipigon": "CA", "America/Thunder_Bay": "CA",
  "America/Rainy_River": "CA", "America/Pangnirtung": "CA", "Antarctica/Macquarie": "AU",
};

/**
 * The region a time zone puts the device in. A zone outside the regions with
 * their own prices gives "ZZ", so it falls back to USD. UTC and Etc zones name
 * no place, so they give null.
 */
function regionForTimeZone(timeZone: string | null | undefined): string | null {
  if (!timeZone || timeZone === "UTC" || timeZone.startsWith("Etc/")) return null;
  if (timeZone.startsWith("Australia/")) return "AU";
  if (timeZone.startsWith("Canada/")) return "CA";
  return timeZoneRegions[timeZone] ?? (timeZone.includes("/") ? "ZZ" : null);
}

function regionForLanguage(tag: string): string | null {
  try {
    return new Intl.Locale(tag).maximize().region ?? null;
  } catch {
    return null;
  }
}

/**
 * The currency a visitor most likely pays in. The device's time zone names
 * where they are; their browser languages are the fallback.
 */
export function detectPlanCurrency({ timeZone, languages }: { timeZone?: string | null; languages?: readonly string[] }): PlanCurrency {
  const zoneRegion = regionForTimeZone(timeZone);
  if (zoneRegion) return planCurrencyForRegion(zoneRegion);
  for (const tag of languages ?? []) {
    // A bare language ("en", "fr") names no country, so only tags with a region count.
    if (!/-[a-z]{2}\b|-\d{3}\b/i.test(tag)) continue;
    const region = regionForLanguage(tag);
    if (region) return planCurrencyForRegion(region);
  }
  return "USD";
}
