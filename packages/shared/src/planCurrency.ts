import { currencyFractionDigits, currencyMinorUnitsPerMajor, formatMinorCurrency } from "./currency";

/** Initial commercial multi-currency launch set (UK, Europe, and US fallback). */
export const initialCheckoutCurrencies = ["GBP", "EUR", "USD"] as const;
export type InitialCheckoutCurrency = (typeof initialCheckoutCurrencies)[number];

/**
 * Full extensible multi-currency catalog supported across RINGTOZ and Polar 2026-10:
 * UK, Europe, North America, Australia/NZ, Middle East, and Asia.
 */
export const supportedBillingCurrencies = [
  "GBP",
  "EUR",
  "USD",
  "CAD",
  "AUD",
  "NZD",
  "CHF",
  "SEK",
  "NOK",
  "DKK",
  "PLN",
  "AED",
  "SAR",
  "INR",
  "JPY",
  "SGD",
] as const;

export type BillingCurrency = (typeof supportedBillingCurrencies)[number];

export const planCurrencies = supportedBillingCurrencies;
export type PlanCurrency = BillingCurrency;

export function isBillingCurrency(value: unknown): value is BillingCurrency {
  return (
    typeof value === "string"
    && (supportedBillingCurrencies as readonly string[]).includes(value.trim().toUpperCase())
  );
}

export function isPlanCurrency(value: unknown): value is PlanCurrency {
  return (
    typeof value === "string"
    && (planCurrencies as readonly string[]).includes(value)
  );
}

export function normalizeBillingCurrency(value: unknown): BillingCurrency | null {
  if (typeof value !== "string") return null;
  const upper = value.trim().toUpperCase();
  return (supportedBillingCurrencies as readonly string[]).includes(upper)
    ? (upper as BillingCurrency)
    : null;
}

export type RegionalPlanPrice = {
  /** Monthly recurring charge in integer minor units of the currency (0 decimals for JPY, 2 for GBP/EUR/USD). */
  monthlyChargeMinor: number;
  /** Effective monthly charge when billed annually (20% discount rounded down to whole major unit; whole ¥100 for JPY). */
  annualEffectiveMonthlyChargeMinor: number;
  /** Annual recurring charge (`annualEffectiveMonthlyChargeMinor * 12`) in integer minor units. */
  annualChargeMinor: number;
  /** Metered voice overage per minute in minor units of the currency. */
  voiceOverageRatePerMinuteMinor: number;
  /** Metered alert SMS overage per segment in minor units of the currency. */
  alertSmsOverageRatePerSegmentMinor: number;
  /** Metered outbound transfer call attempt overage in minor units of the currency. */
  outboundCallAttemptOverageRateMinor: number;
};

export type RegionalPaidPlans = Record<"starter" | "pro", RegionalPlanPrice>;

/**
 * Computes the 20% annual discount rounded down to a whole major unit
 * (or whole 100 units for zero-decimal currencies such as JPY).
 */
export function computeAnnualEffectiveMonthlyMinor(
  monthlyChargeMinor: number,
  currency: BillingCurrency,
): number {
  const step = currencyFractionDigits(currency) === 0
    ? 100
    : currencyMinorUnitsPerMajor(currency);
  return Math.floor((monthlyChargeMinor * 0.8) / step) * step;
}

function buildPlanPrice(
  currency: BillingCurrency,
  monthlyChargeMinor: number,
  overage: {
    voiceMinute: number;
    alertSms: number;
    outboundAttempt: number;
  },
): RegionalPlanPrice {
  const annualEffectiveMonthlyChargeMinor = computeAnnualEffectiveMonthlyMinor(monthlyChargeMinor, currency);
  return {
    monthlyChargeMinor,
    annualEffectiveMonthlyChargeMinor,
    annualChargeMinor: annualEffectiveMonthlyChargeMinor * 12,
    voiceOverageRatePerMinuteMinor: overage.voiceMinute,
    alertSmsOverageRatePerSegmentMinor: overage.alertSms,
    outboundCallAttemptOverageRateMinor: overage.outboundAttempt,
  };
}

/**
 * Proposed regional SaaS plan & metered overage catalog.
 * IMPORTANT: Proposed non-USD prices require owner approval and matching Polar product
 * configuration before activating `NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED=true`.
 */
export const REGIONAL_CATALOG_REQUIRES_OWNER_APPROVAL = true as const;

export const regionalPlanPrices: Record<PlanCurrency, RegionalPaidPlans> = {
  GBP: {
    starter: buildPlanPrice("GBP", 2_500, { voiceMinute: 16, alertSms: 4, outboundAttempt: 2 }),
    pro: buildPlanPrice("GBP", 8_500, { voiceMinute: 15, alertSms: 4, outboundAttempt: 2 }),
  },
  EUR: {
    starter: buildPlanPrice("EUR", 2_900, { voiceMinute: 19, alertSms: 6, outboundAttempt: 2 }),
    pro: buildPlanPrice("EUR", 9_900, { voiceMinute: 17, alertSms: 6, outboundAttempt: 2 }),
  },
  USD: {
    starter: buildPlanPrice("USD", 3_000, { voiceMinute: 20, alertSms: 2, outboundAttempt: 2 }),
    pro: buildPlanPrice("USD", 10_000, { voiceMinute: 18, alertSms: 2, outboundAttempt: 2 }),
  },
  CAD: {
    starter: buildPlanPrice("CAD", 4_200, { voiceMinute: 28, alertSms: 3, outboundAttempt: 3 }),
    pro: buildPlanPrice("CAD", 13_900, { voiceMinute: 25, alertSms: 3, outboundAttempt: 3 }),
  },
  AUD: {
    starter: buildPlanPrice("AUD", 4_500, { voiceMinute: 30, alertSms: 6, outboundAttempt: 3 }),
    pro: buildPlanPrice("AUD", 14_900, { voiceMinute: 27, alertSms: 6, outboundAttempt: 3 }),
  },
  NZD: {
    starter: buildPlanPrice("NZD", 4_900, { voiceMinute: 33, alertSms: 7, outboundAttempt: 4 }),
    pro: buildPlanPrice("NZD", 16_500, { voiceMinute: 30, alertSms: 7, outboundAttempt: 4 }),
  },
  CHF: {
    starter: buildPlanPrice("CHF", 2_900, { voiceMinute: 19, alertSms: 7, outboundAttempt: 3 }),
    pro: buildPlanPrice("CHF", 9_900, { voiceMinute: 17, alertSms: 7, outboundAttempt: 3 }),
  },
  SEK: {
    starter: buildPlanPrice("SEK", 32_900, { voiceMinute: 220, alertSms: 65, outboundAttempt: 25 }),
    pro: buildPlanPrice("SEK", 109_900, { voiceMinute: 195, alertSms: 65, outboundAttempt: 25 }),
  },
  NOK: {
    starter: buildPlanPrice("NOK", 33_900, { voiceMinute: 225, alertSms: 70, outboundAttempt: 25 }),
    pro: buildPlanPrice("NOK", 112_900, { voiceMinute: 200, alertSms: 70, outboundAttempt: 25 }),
  },
  DKK: {
    starter: buildPlanPrice("DKK", 21_900, { voiceMinute: 145, alertSms: 45, outboundAttempt: 18 }),
    pro: buildPlanPrice("DKK", 73_900, { voiceMinute: 130, alertSms: 45, outboundAttempt: 18 }),
  },
  PLN: {
    starter: buildPlanPrice("PLN", 11_900, { voiceMinute: 80, alertSms: 22, outboundAttempt: 10 }),
    pro: buildPlanPrice("PLN", 39_900, { voiceMinute: 72, alertSms: 22, outboundAttempt: 10 }),
  },
  AED: {
    starter: buildPlanPrice("AED", 11_000, { voiceMinute: 90, alertSms: 40, outboundAttempt: 15 }),
    pro: buildPlanPrice("AED", 36_900, { voiceMinute: 80, alertSms: 40, outboundAttempt: 15 }),
  },
  SAR: {
    starter: buildPlanPrice("SAR", 11_500, { voiceMinute: 95, alertSms: 42, outboundAttempt: 16 }),
    pro: buildPlanPrice("SAR", 37_500, { voiceMinute: 85, alertSms: 42, outboundAttempt: 16 }),
  },
  INR: {
    starter: buildPlanPrice("INR", 250_000, { voiceMinute: 1_800, alertSms: 450, outboundAttempt: 250 }),
    pro: buildPlanPrice("INR", 840_000, { voiceMinute: 1_600, alertSms: 450, outboundAttempt: 250 }),
  },
  // Zero-decimal currency: 4_500 = ¥4,500; 15_000 = ¥15,000; overage 30 = ¥30/min.
  JPY: {
    starter: buildPlanPrice("JPY", 4_500, { voiceMinute: 30, alertSms: 12, outboundAttempt: 6 }),
    pro: buildPlanPrice("JPY", 15_000, { voiceMinute: 27, alertSms: 12, outboundAttempt: 6 }),
  },
  SGD: {
    starter: buildPlanPrice("SGD", 4_000, { voiceMinute: 27, alertSms: 7, outboundAttempt: 3 }),
    pro: buildPlanPrice("SGD", 13_500, { voiceMinute: 24, alertSms: 7, outboundAttempt: 3 }),
  },
};

/**
 * Resolves the regional plan & overage catalog with optional runtime JSON overrides
 * (`REGIONAL_PRICING_OVERRIDES_JSON`) so prices remain centrally configurable.
 */
export function resolveRegionalPlanPrices(
  env: Record<string, string | undefined> = process.env,
): Record<PlanCurrency, RegionalPaidPlans> {
  const raw = env.REGIONAL_PRICING_OVERRIDES_JSON?.trim();
  if (!raw) return regionalPlanPrices;
  try {
    const parsed = JSON.parse(raw) as Partial<
      Record<PlanCurrency, Partial<Record<"starter" | "pro", Partial<RegionalPlanPrice>>>>
    >;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return regionalPlanPrices;
    const merged: Record<PlanCurrency, RegionalPaidPlans> = { ...regionalPlanPrices };
    for (const currency of supportedBillingCurrencies) {
      const override = parsed[currency];
      if (!override || typeof override !== "object") continue;
      const base = merged[currency];
      const patchPlan = (slug: "starter" | "pro"): RegionalPlanPrice => {
        const patch = override[slug];
        if (!patch || typeof patch !== "object") return base[slug];
        const monthly = typeof patch.monthlyChargeMinor === "number" && Number.isInteger(patch.monthlyChargeMinor) && patch.monthlyChargeMinor > 0
          ? patch.monthlyChargeMinor
          : base[slug].monthlyChargeMinor;
        const annualEffective = typeof patch.annualEffectiveMonthlyChargeMinor === "number" && Number.isInteger(patch.annualEffectiveMonthlyChargeMinor) && patch.annualEffectiveMonthlyChargeMinor > 0
          ? patch.annualEffectiveMonthlyChargeMinor
          : computeAnnualEffectiveMonthlyMinor(monthly, currency);
        const annualTotal = typeof patch.annualChargeMinor === "number" && Number.isInteger(patch.annualChargeMinor) && patch.annualChargeMinor > 0
          ? patch.annualChargeMinor
          : annualEffective * 12;
        return {
          monthlyChargeMinor: monthly,
          annualEffectiveMonthlyChargeMinor: annualEffective,
          annualChargeMinor: annualTotal,
          voiceOverageRatePerMinuteMinor: typeof patch.voiceOverageRatePerMinuteMinor === "number"
            ? patch.voiceOverageRatePerMinuteMinor
            : base[slug].voiceOverageRatePerMinuteMinor,
          alertSmsOverageRatePerSegmentMinor: typeof patch.alertSmsOverageRatePerSegmentMinor === "number"
            ? patch.alertSmsOverageRatePerSegmentMinor
            : base[slug].alertSmsOverageRatePerSegmentMinor,
          outboundCallAttemptOverageRateMinor: typeof patch.outboundCallAttemptOverageRateMinor === "number"
            ? patch.outboundCallAttemptOverageRateMinor
            : base[slug].outboundCallAttemptOverageRateMinor,
        };
      };
      merged[currency] = {
        starter: patchPlan("starter"),
        pro: patchPlan("pro"),
      };
    }
    return merged;
  } catch {
    return regionalPlanPrices;
  }
}

/**
 * Currencies enabled for commercial selection and checkout in the current environment.
 * Locked to `["USD"]` unless `NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED === "true"`
 * (owner approval gate). Defaults to `["GBP", "EUR", "USD"]` once enabled, and expands
 * via `NEXT_PUBLIC_BILLING_ENABLED_CURRENCIES` / `BILLING_ENABLED_CURRENCIES`.
 */
export function enabledBillingCurrenciesFromEnv(
  env: Record<string, string | undefined> = process.env,
): BillingCurrency[] {
  if (env.NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED !== "true") {
    return ["USD"];
  }
  const configured = (env.NEXT_PUBLIC_BILLING_ENABLED_CURRENCIES ?? env.BILLING_ENABLED_CURRENCIES ?? "").trim();
  if (!configured) {
    return [...initialCheckoutCurrencies];
  }
  const list: BillingCurrency[] = [];
  for (const part of configured.split(",")) {
    const normalized = normalizeBillingCurrency(part);
    if (normalized && !list.includes(normalized)) {
      list.push(normalized);
    }
  }
  if (!list.includes("USD")) list.push("USD");
  return list;
}

/** Formats an amount in the currency's minor unit (zero-decimal safe for JPY): £25, 29 €, CA$42, ¥4,500. */
export function formatPlanMoney(
  locale: string,
  currency: PlanCurrency,
  minor: number,
  fractionDigits: 0 | 2 = 0,
): string {
  const digits = currencyFractionDigits(currency) === 0 ? 0 : fractionDigits;
  return formatMinorCurrency(minor, currency, locale, {
    display: "auto",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** The symbol a currency picker shows beside the code. */
export function planCurrencySymbol(currency: PlanCurrency): string {
  return formatPlanMoney("en", currency, 0).replace(/[\d.,\s]/g, "");
}

const euroRegions = new Set([
  "AT", "BE", "BG", "HR", "CY", "EE", "FI", "FR", "DE", "GR", "IE", "IT",
  "LV", "LT", "LU", "MT", "NL", "PT", "SK", "SI", "ES",
  "AD", "MC", "SM", "VA", "ME", "XK",
  "GF", "GP", "MQ", "RE", "YT", "PM", "BL", "MF", "AX",
]);

const directCountryCurrencyMap: Record<string, BillingCurrency> = {
  GB: "GBP",
  UK: "GBP",
  GG: "GBP",
  JE: "GBP",
  IM: "GBP",
  GI: "GBP",
  US: "USD",
  PR: "USD",
  VI: "USD",
  GU: "USD",
  AS: "USD",
  MP: "USD",
  CA: "CAD",
  AU: "AUD",
  CX: "AUD",
  CC: "AUD",
  NF: "AUD",
  NZ: "NZD",
  CK: "NZD",
  NU: "NZD",
  TK: "NZD",
  CH: "CHF",
  LI: "CHF",
  SE: "SEK",
  NO: "NOK",
  SJ: "NOK",
  DK: "DKK",
  FO: "DKK",
  GL: "DKK",
  PL: "PLN",
  AE: "AED",
  SA: "SAR",
  IN: "INR",
  JP: "JPY",
  SG: "SGD",
};

/**
 * Centrally managed ISO 3166-1 alpha-2 country-to-currency mapping across all 16
 * supported currencies, with USD fallback for unmapped countries.
 */
export function countryToSupportedCurrency(countryCode: string | null | undefined): BillingCurrency {
  const code = countryCode?.trim().toUpperCase();
  if (!code || code === "ZZ" || code === "XX" || code === "T1") return "USD";
  if (directCountryCurrencyMap[code]) return directCountryCurrencyMap[code]!;
  if (euroRegions.has(code)) return "EUR";
  return "USD";
}

/**
 * Maps an ISO 3166 region code to an enabled `PlanCurrency`, falling back to `"USD"`
 * when the country's native currency is not in `enabledCurrencies`.
 */
export function planCurrencyForRegion(
  region: string | null | undefined,
  enabledCurrencies: readonly PlanCurrency[] = supportedBillingCurrencies,
): PlanCurrency {
  const mapped = countryToSupportedCurrency(region);
  return enabledCurrencies.includes(mapped)
    ? mapped
    : (enabledCurrencies.includes("USD") ? "USD" : (enabledCurrencies[0] ?? "USD"));
}

const timeZoneRegions: Record<string, string> = {
  "Europe/London": "GB", "Europe/Belfast": "GB", "Europe/Guernsey": "GG", "Europe/Jersey": "JE", "Europe/Isle_of_Man": "IM", "Europe/Gibraltar": "GI",
  "Europe/Dublin": "IE", "Europe/Paris": "FR", "Europe/Berlin": "DE", "Europe/Busingen": "DE", "Europe/Vienna": "AT",
  "Europe/Brussels": "BE", "Europe/Sofia": "BG", "Europe/Zagreb": "HR", "Asia/Nicosia": "CY", "Europe/Nicosia": "CY",
  "Asia/Famagusta": "CY", "Europe/Tallinn": "EE", "Europe/Helsinki": "FI", "Europe/Mariehamn": "AX", "Europe/Athens": "GR",
  "Europe/Rome": "IT", "Europe/Riga": "LV", "Europe/Vilnius": "LT", "Europe/Luxembourg": "LU", "Europe/Malta": "MT",
  "Europe/Amsterdam": "NL", "Europe/Lisbon": "PT", "Atlantic/Madeira": "PT", "Atlantic/Azores": "PT", "Europe/Bratislava": "SK",
  "Europe/Ljubljana": "SI", "Europe/Madrid": "ES", "Atlantic/Canary": "ES", "Africa/Ceuta": "ES", "Europe/Andorra": "AD",
  "Europe/Monaco": "MC", "Europe/San_Marino": "SM", "Europe/Vatican": "VA", "Europe/Podgorica": "ME",
  "Europe/Zurich": "CH", "Europe/Vaduz": "LI",
  "Europe/Stockholm": "SE", "Europe/Oslo": "NO", "Arctic/Longyearbyen": "SJ",
  "Europe/Copenhagen": "DK", "Atlantic/Faroe": "FO", "Europe/Warsaw": "PL",
  "America/Toronto": "CA", "America/Montreal": "CA", "America/Vancouver": "CA", "America/Edmonton": "CA", "America/Winnipeg": "CA",
  "America/Halifax": "CA", "America/St_Johns": "CA", "America/Regina": "CA", "America/Moncton": "CA", "America/Glace_Bay": "CA",
  "America/Goose_Bay": "CA", "America/Whitehorse": "CA", "America/Yellowknife": "CA", "America/Iqaluit": "CA", "America/Dawson": "CA",
  "America/Dawson_Creek": "CA", "America/Fort_Nelson": "CA", "America/Creston": "CA", "America/Rankin_Inlet": "CA",
  "America/Resolute": "CA", "America/Cambridge_Bay": "CA", "America/Inuvik": "CA", "America/Swift_Current": "CA",
  "America/Atikokan": "CA", "America/Blanc-Sablon": "CA", "America/Nipigon": "CA", "America/Thunder_Bay": "CA",
  "America/Rainy_River": "CA", "America/Pangnirtung": "CA",
  "Antarctica/Macquarie": "AU",
  "Pacific/Auckland": "NZ", "Pacific/Chatham": "NZ",
  "Asia/Dubai": "AE", "Asia/Riyadh": "SA",
  "Asia/Kolkata": "IN", "Asia/Calcutta": "IN",
  "Asia/Tokyo": "JP", "Asia/Singapore": "SG",
};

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
 * Detects a visitor's currency on the client when no server geolocation header is present.
 * Filters against `enabledCurrencies` (defaults to all supported currencies).
 */
export function detectPlanCurrency({
  timeZone,
  languages,
  enabledCurrencies = supportedBillingCurrencies,
}: {
  timeZone?: string | null;
  languages?: readonly string[];
  enabledCurrencies?: readonly PlanCurrency[];
}): PlanCurrency {
  const zoneRegion = regionForTimeZone(timeZone);
  if (zoneRegion) return planCurrencyForRegion(zoneRegion, enabledCurrencies);
  for (const tag of languages ?? []) {
    if (!/-[a-z]{2}\b|-\d{3}\b/i.test(tag)) continue;
    const region = regionForLanguage(tag);
    if (region) return planCurrencyForRegion(region, enabledCurrencies);
  }
  return enabledCurrencies.includes("USD") ? "USD" : (enabledCurrencies[0] ?? "USD");
}

/**
 * Resolves the visitor's active currency in strict priority order:
 * 1. Explicit manual currency selection (validated against `enabledCurrencies`; unsupported codes fall back to USD)
 * 2. Persisted currency preference (cookie / account preference, if still in `enabledCurrencies`)
 * 3. Trusted edge geolocation country header (e.g. Cloudflare `cf-ipcountry`)
 * 4. Timezone / Accept-Language fallback
 * 5. `"USD"`
 */
export function resolveVisitorCurrency(input: {
  manualCurrency?: string | null;
  persistedCurrency?: string | null;
  countryCode?: string | null;
  timeZone?: string | null;
  languages?: readonly string[];
  enabledCurrencies?: readonly BillingCurrency[];
}): BillingCurrency {
  const enabled = input.enabledCurrencies && input.enabledCurrencies.length > 0
    ? input.enabledCurrencies
    : supportedBillingCurrencies;
  const fallback: BillingCurrency = enabled.includes("USD") ? "USD" : enabled[0]!;

  if (typeof input.manualCurrency === "string" && input.manualCurrency.trim().length > 0) {
    const manual = normalizeBillingCurrency(input.manualCurrency);
    return manual && enabled.includes(manual) ? manual : fallback;
  }

  if (typeof input.persistedCurrency === "string" && input.persistedCurrency.trim().length > 0) {
    const persisted = normalizeBillingCurrency(input.persistedCurrency);
    if (persisted && enabled.includes(persisted)) return persisted;
  }

  if (typeof input.countryCode === "string" && input.countryCode.trim().length > 0) {
    return planCurrencyForRegion(input.countryCode, enabled);
  }

  if (input.timeZone || (input.languages && input.languages.length > 0)) {
    return detectPlanCurrency({
      timeZone: input.timeZone ?? null,
      ...(input.languages ? { languages: input.languages } : {}),
      enabledCurrencies: enabled,
    });
  }

  return fallback;
}

export type TaxPresentationMode = "inclusive" | "exclusive" | "checkout_calculated";

const TAX_EXCLUSIVE_COUNTRIES = new Set(["US", "CA", "PR", "VI", "GU", "AS", "MP", "IN"]);

/**
 * Determines how tax is presented on pricing cards and checkout summaries from Polar's
 * authoritative `tax_behavior` ("inclusive", "exclusive", or "location") and visitor country.
 */
export function resolveTaxPresentationMode(input: {
  taxBehavior?: "location" | "inclusive" | "exclusive" | null;
  countryCode?: string | null;
}): TaxPresentationMode {
  if (input.taxBehavior === "inclusive") return "inclusive";
  if (input.taxBehavior === "exclusive") return "exclusive";
  if (input.taxBehavior === "location") {
    const country = input.countryCode?.trim().toUpperCase();
    if (!country || country === "ZZ" || country === "XX") return "checkout_calculated";
    return TAX_EXCLUSIVE_COUNTRIES.has(country) ? "exclusive" : "inclusive";
  }
  return "checkout_calculated";
}

export const CURRENCY_PREFERENCE_COOKIE = "ringtoz_currency" as const;
export const CURRENCY_PREFERENCE_STORAGE_KEY = "ringtoz.currency:v2" as const;
