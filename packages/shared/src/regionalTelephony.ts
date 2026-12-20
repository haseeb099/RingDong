import { currencyMinorUnitsPerMajor, normalizeIsoCurrency } from "./currency";
import { regionalPlanPrices, supportedBillingCurrencies, type BillingCurrency } from "./planCurrency";

export type TelephonyNumberKind = "local" | "mobile" | "toll_free";

export type RegionalTelephonyMarketCost = {
  countryCode: string;
  regionGroup: "uk" | "europe" | "north_america" | "oceania" | "middle_east" | "asia";
  /** Carrier wholesale monthly rental in USD cents by number kind (Twilio/Telnyx baseline). */
  wholesaleMonthlyRentalUsdCents: Partial<Record<TelephonyNumberKind, number>>;
  /** Carrier wholesale inbound voice cost per minute in USD cents. */
  wholesaleInboundVoicePerMinuteUsdCents: number;
  /** Carrier wholesale outbound transfer voice cost per minute in USD cents. */
  wholesaleOutboundVoicePerMinuteUsdCents: number;
  /** Carrier wholesale outbound alert SMS cost per segment in USD cents. */
  wholesaleSmsPerSegmentUsdCents: number;
  /** Estimated AI realtime voice model cost per minute in USD cents for margin checks. */
  estimatedAiVoicePerMinuteUsdCents: number;
  /**
   * Customer-facing monthly extra-number charge by currency (integer minor units).
   * Currencies not listed explicitly derive cleanly from the USD retail baseline and currency catalog scale.
   */
  extraNumberRetailMinorByCurrency?: Partial<
    Record<BillingCurrency, Partial<Record<TelephonyNumberKind, number>>>
  >;
};

const DEFAULT_AI_VOICE_COST_USD_CENTS = 6;

/**
 * Centrally managed regional telephony cost & extra-number pricing catalog.
 * Covers UK, Europe, North America, Australia/NZ, Middle East, and Asia.
 * Can be overridden at runtime via `REGIONAL_TELEPHONY_COSTS_JSON`.
 */
export const defaultRegionalTelephonyCatalog: Record<string, RegionalTelephonyMarketCost> = {
  GB: {
    countryCode: "GB",
    regionGroup: "uk",
    wholesaleMonthlyRentalUsdCents: { local: 115, mobile: 250, toll_free: 270 },
    wholesaleInboundVoicePerMinuteUsdCents: 1.5,
    wholesaleOutboundVoicePerMinuteUsdCents: 2.8,
    wholesaleSmsPerSegmentUsdCents: 4.6,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 115, mobile: 250, toll_free: 270 },
      GBP: { local: 100, mobile: 200, toll_free: 220 },
      EUR: { local: 110, mobile: 240, toll_free: 260 },
    },
  },
  IE: {
    countryCode: "IE",
    regionGroup: "europe",
    wholesaleMonthlyRentalUsdCents: { local: 150, mobile: 400, toll_free: 1_500 },
    wholesaleInboundVoicePerMinuteUsdCents: 1.6,
    wholesaleOutboundVoicePerMinuteUsdCents: 4.5,
    wholesaleSmsPerSegmentUsdCents: 6.5,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 150, mobile: 400, toll_free: 1_500 },
      EUR: { local: 145, mobile: 380, toll_free: 1_450 },
      GBP: { local: 125, mobile: 330, toll_free: 1_250 },
    },
  },
  FR: {
    countryCode: "FR",
    regionGroup: "europe",
    wholesaleMonthlyRentalUsdCents: { local: 150, mobile: 350, toll_free: 1_500 },
    wholesaleInboundVoicePerMinuteUsdCents: 1.5,
    wholesaleOutboundVoicePerMinuteUsdCents: 4.2,
    wholesaleSmsPerSegmentUsdCents: 6.8,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 150, mobile: 350, toll_free: 1_500 },
      EUR: { local: 145, mobile: 340, toll_free: 1_450 },
    },
  },
  DE: {
    countryCode: "DE",
    regionGroup: "europe",
    wholesaleMonthlyRentalUsdCents: { local: 150, mobile: 600, toll_free: 2_000 },
    wholesaleInboundVoicePerMinuteUsdCents: 1.5,
    wholesaleOutboundVoicePerMinuteUsdCents: 4.5,
    wholesaleSmsPerSegmentUsdCents: 8.5,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 150, mobile: 600, toll_free: 2_000 },
      EUR: { local: 145, mobile: 580, toll_free: 1_900 },
    },
  },
  ES: {
    countryCode: "ES",
    regionGroup: "europe",
    wholesaleMonthlyRentalUsdCents: { local: 200, mobile: 450, toll_free: 1_600 },
    wholesaleInboundVoicePerMinuteUsdCents: 1.5,
    wholesaleOutboundVoicePerMinuteUsdCents: 4.2,
    wholesaleSmsPerSegmentUsdCents: 7.2,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 200, mobile: 450, toll_free: 1_600 },
      EUR: { local: 190, mobile: 430, toll_free: 1_550 },
    },
  },
  IT: {
    countryCode: "IT",
    regionGroup: "europe",
    wholesaleMonthlyRentalUsdCents: { local: 250, mobile: 600, toll_free: 2_500 },
    wholesaleInboundVoicePerMinuteUsdCents: 1.6,
    wholesaleOutboundVoicePerMinuteUsdCents: 4.8,
    wholesaleSmsPerSegmentUsdCents: 7.5,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 250, mobile: 600, toll_free: 2_500 },
      EUR: { local: 240, mobile: 580, toll_free: 2_400 },
    },
  },
  NL: {
    countryCode: "NL",
    regionGroup: "europe",
    wholesaleMonthlyRentalUsdCents: { local: 150, mobile: 600, toll_free: 2_500 },
    wholesaleInboundVoicePerMinuteUsdCents: 1.6,
    wholesaleOutboundVoicePerMinuteUsdCents: 4.6,
    wholesaleSmsPerSegmentUsdCents: 8.5,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 150, mobile: 600, toll_free: 2_500 },
      EUR: { local: 145, mobile: 580, toll_free: 2_400 },
    },
  },
  CH: {
    countryCode: "CH",
    regionGroup: "europe",
    wholesaleMonthlyRentalUsdCents: { local: 200, toll_free: 2_500 },
    wholesaleInboundVoicePerMinuteUsdCents: 2.0,
    wholesaleOutboundVoicePerMinuteUsdCents: 6.0,
    wholesaleSmsPerSegmentUsdCents: 7.5,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 200, toll_free: 2_500 },
      CHF: { local: 185, toll_free: 2_300 },
      EUR: { local: 190, toll_free: 2_400 },
    },
  },
  SE: {
    countryCode: "SE",
    regionGroup: "europe",
    wholesaleMonthlyRentalUsdCents: { local: 150, mobile: 350, toll_free: 2_000 },
    wholesaleInboundVoicePerMinuteUsdCents: 1.5,
    wholesaleOutboundVoicePerMinuteUsdCents: 4.0,
    wholesaleSmsPerSegmentUsdCents: 5.5,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 150, mobile: 350, toll_free: 2_000 },
      SEK: { local: 1_600, mobile: 3_800, toll_free: 21_500 },
      EUR: { local: 145, mobile: 340, toll_free: 1_900 },
    },
  },
  NO: {
    countryCode: "NO",
    regionGroup: "europe",
    wholesaleMonthlyRentalUsdCents: { local: 150, mobile: 500 },
    wholesaleInboundVoicePerMinuteUsdCents: 1.6,
    wholesaleOutboundVoicePerMinuteUsdCents: 4.5,
    wholesaleSmsPerSegmentUsdCents: 6.0,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 150, mobile: 500 },
      NOK: { local: 1_650, mobile: 5_500 },
      EUR: { local: 145, mobile: 480 },
    },
  },
  DK: {
    countryCode: "DK",
    regionGroup: "europe",
    wholesaleMonthlyRentalUsdCents: { local: 200, mobile: 400 },
    wholesaleInboundVoicePerMinuteUsdCents: 1.6,
    wholesaleOutboundVoicePerMinuteUsdCents: 4.2,
    wholesaleSmsPerSegmentUsdCents: 5.2,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 200, mobile: 400 },
      DKK: { local: 1_450, mobile: 2_900 },
      EUR: { local: 190, mobile: 380 },
    },
  },
  PL: {
    countryCode: "PL",
    regionGroup: "europe",
    wholesaleMonthlyRentalUsdCents: { local: 200, mobile: 400 },
    wholesaleInboundVoicePerMinuteUsdCents: 1.6,
    wholesaleOutboundVoicePerMinuteUsdCents: 4.2,
    wholesaleSmsPerSegmentUsdCents: 4.5,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 200, mobile: 400 },
      PLN: { local: 800, mobile: 1_600 },
      EUR: { local: 190, mobile: 380 },
    },
  },
  US: {
    countryCode: "US",
    regionGroup: "north_america",
    wholesaleMonthlyRentalUsdCents: { local: 115, toll_free: 215 },
    wholesaleInboundVoicePerMinuteUsdCents: 1.0,
    wholesaleOutboundVoicePerMinuteUsdCents: 1.4,
    wholesaleSmsPerSegmentUsdCents: 0.85,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 115, toll_free: 215 },
      GBP: { local: 95, toll_free: 175 },
      EUR: { local: 110, toll_free: 205 },
      CAD: { local: 160, toll_free: 300 },
      AUD: { local: 175, toll_free: 325 },
    },
  },
  CA: {
    countryCode: "CA",
    regionGroup: "north_america",
    wholesaleMonthlyRentalUsdCents: { local: 115, toll_free: 215 },
    wholesaleInboundVoicePerMinuteUsdCents: 1.0,
    wholesaleOutboundVoicePerMinuteUsdCents: 1.4,
    wholesaleSmsPerSegmentUsdCents: 0.85,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 115, toll_free: 215 },
      CAD: { local: 160, toll_free: 300 },
    },
  },
  PR: {
    countryCode: "PR",
    regionGroup: "north_america",
    wholesaleMonthlyRentalUsdCents: { local: 325 },
    wholesaleInboundVoicePerMinuteUsdCents: 1.4,
    wholesaleOutboundVoicePerMinuteUsdCents: 2.0,
    wholesaleSmsPerSegmentUsdCents: 1.2,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 325 },
    },
  },
  AU: {
    countryCode: "AU",
    regionGroup: "oceania",
    wholesaleMonthlyRentalUsdCents: { local: 300, mobile: 825, toll_free: 2_000 },
    wholesaleInboundVoicePerMinuteUsdCents: 1.8,
    wholesaleOutboundVoicePerMinuteUsdCents: 4.5,
    wholesaleSmsPerSegmentUsdCents: 5.2,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 300, mobile: 825, toll_free: 2_000 },
      AUD: { local: 450, mobile: 1_250, toll_free: 3_000 },
    },
  },
  NZ: {
    countryCode: "NZ",
    regionGroup: "oceania",
    wholesaleMonthlyRentalUsdCents: { local: 315, toll_free: 4_000 },
    wholesaleInboundVoicePerMinuteUsdCents: 2.0,
    wholesaleOutboundVoicePerMinuteUsdCents: 5.0,
    wholesaleSmsPerSegmentUsdCents: 6.5,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 315, toll_free: 4_000 },
      NZD: { local: 525, toll_free: 6_600 },
      AUD: { local: 475, toll_free: 6_000 },
    },
  },
  AE: {
    countryCode: "AE",
    regionGroup: "middle_east",
    wholesaleMonthlyRentalUsdCents: { local: 1_800, toll_free: 3_500 },
    wholesaleInboundVoicePerMinuteUsdCents: 4.5,
    wholesaleOutboundVoicePerMinuteUsdCents: 14.0,
    wholesaleSmsPerSegmentUsdCents: 9.5,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 1_800, toll_free: 3_500 },
      AED: { local: 6_600, toll_free: 12_900 },
    },
  },
  SA: {
    countryCode: "SA",
    regionGroup: "middle_east",
    wholesaleMonthlyRentalUsdCents: { local: 2_000, toll_free: 4_000 },
    wholesaleInboundVoicePerMinuteUsdCents: 5.0,
    wholesaleOutboundVoicePerMinuteUsdCents: 15.0,
    wholesaleSmsPerSegmentUsdCents: 10.0,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 2_000, toll_free: 4_000 },
      SAR: { local: 7_500, toll_free: 15_000 },
    },
  },
  SG: {
    countryCode: "SG",
    regionGroup: "asia",
    wholesaleMonthlyRentalUsdCents: { local: 450, toll_free: 2_500 },
    wholesaleInboundVoicePerMinuteUsdCents: 2.0,
    wholesaleOutboundVoicePerMinuteUsdCents: 4.5,
    wholesaleSmsPerSegmentUsdCents: 4.8,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 450, toll_free: 2_500 },
      SGD: { local: 610, toll_free: 3_400 },
    },
  },
  JP: {
    countryCode: "JP",
    regionGroup: "asia",
    wholesaleMonthlyRentalUsdCents: { local: 500, toll_free: 3_000 },
    wholesaleInboundVoicePerMinuteUsdCents: 2.5,
    wholesaleOutboundVoicePerMinuteUsdCents: 8.0,
    wholesaleSmsPerSegmentUsdCents: 7.5,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 500, toll_free: 3_000 },
      // JPY is zero-decimal: 750 = ¥750, 4_500 = ¥4,500
      JPY: { local: 750, toll_free: 4_500 },
    },
  },
  IN: {
    countryCode: "IN",
    regionGroup: "asia",
    wholesaleMonthlyRentalUsdCents: { local: 600, toll_free: 2_500 },
    wholesaleInboundVoicePerMinuteUsdCents: 2.2,
    wholesaleOutboundVoicePerMinuteUsdCents: 5.5,
    wholesaleSmsPerSegmentUsdCents: 4.5,
    estimatedAiVoicePerMinuteUsdCents: DEFAULT_AI_VOICE_COST_USD_CENTS,
    extraNumberRetailMinorByCurrency: {
      USD: { local: 600, toll_free: 2_500 },
      INR: { local: 50_000, toll_free: 210_000 },
    },
  },
};

export function resolveRegionalTelephonyCatalog(
  env: Record<string, string | undefined> = process.env,
): Record<string, RegionalTelephonyMarketCost> {
  const raw = env.REGIONAL_TELEPHONY_COSTS_JSON?.trim();
  if (!raw) return defaultRegionalTelephonyCatalog;
  try {
    const parsed = JSON.parse(raw) as Record<string, Partial<RegionalTelephonyMarketCost>>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return defaultRegionalTelephonyCatalog;
    }
    const merged: Record<string, RegionalTelephonyMarketCost> = { ...defaultRegionalTelephonyCatalog };
    for (const [country, patch] of Object.entries(parsed)) {
      const code = country.trim().toUpperCase();
      if (!/^[A-Z]{2}$/.test(code) || !patch || typeof patch !== "object") continue;
      const base = merged[code];
      if (base) {
        merged[code] = {
          ...base,
          ...patch,
          countryCode: code,
          wholesaleMonthlyRentalUsdCents: {
            ...base.wholesaleMonthlyRentalUsdCents,
            ...(patch.wholesaleMonthlyRentalUsdCents ?? {}),
          },
          extraNumberRetailMinorByCurrency: {
            ...base.extraNumberRetailMinorByCurrency,
            ...(patch.extraNumberRetailMinorByCurrency ?? {}),
          },
        };
      }
    }
    return merged;
  } catch {
    return defaultRegionalTelephonyCatalog;
  }
}

/**
 * Resolves the monthly extra-number charge in integer minor units of `currency`.
 * Uses an explicit market/currency retail override when defined; otherwise scales
 * the market's USD monthly price cleanly using the Starter plan's regional ratio
 * and rounds up to an integer minor unit so provider rental cost is always covered.
 */
export function resolveExtraNumberMonthlyMinor(
  countryCode: string,
  kind: TelephonyNumberKind,
  currency = "USD",
  env: Record<string, string | undefined> = process.env,
): number | undefined {
  const country = countryCode.trim().toUpperCase();
  const catalog = resolveRegionalTelephonyCatalog(env);
  const market = catalog[country];
  if (!market) return undefined;

  const usdCents = market.extraNumberRetailMinorByCurrency?.USD?.[kind]
    ?? market.wholesaleMonthlyRentalUsdCents[kind];
  if (usdCents === undefined) return undefined;

  const normalizedCurrency = normalizeIsoCurrency(currency) ?? "USD";
  if (normalizedCurrency === "USD") return usdCents;

  if ((supportedBillingCurrencies as readonly string[]).includes(normalizedCurrency)) {
    const billingCurrency = normalizedCurrency as BillingCurrency;
    const explicit = market.extraNumberRetailMinorByCurrency?.[billingCurrency]?.[kind];
    if (explicit !== undefined) return explicit;

    const usdMajor = usdCents / 100;
    const usdStarterMajor = regionalPlanPrices.USD.starter.monthlyChargeMinor / 100;
    const targetStarterMajor = regionalPlanPrices[billingCurrency].starter.monthlyChargeMinor
      / currencyMinorUnitsPerMajor(billingCurrency);
    const ratio = targetStarterMajor / usdStarterMajor;
    return Math.max(1, Math.ceil(usdMajor * ratio * currencyMinorUnitsPerMajor(billingCurrency)));
  }

  return undefined;
}
