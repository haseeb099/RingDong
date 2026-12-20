import { currencyMinorUnitsPerMajor, normalizeIsoCurrency } from "./currency";
import type { BillingCurrency } from "./planCurrency";

export type CurrencyRevenueBucket = {
  /** Uppercase ISO 4217 currency code. */
  currency: string;
  /** Gross order charges in integer minor units of `currency`. */
  grossMinor: number;
  /** Refunded amounts in integer minor units of `currency`. */
  refundedMinor: number;
  /** Collected tax amounts in integer minor units of `currency` (when itemized by Polar). */
  taxMinor: number;
  /** Net revenue (`grossMinor - refundedMinor`) in integer minor units of `currency`. */
  netMinor: number;
  /** Paid order count in this currency. */
  orderCount: number;
};

export type FxReferenceRateTable = {
  /** Reporting currency into which consolidated figures are converted (never used at checkout). */
  reportingCurrency: "USD";
  /** ISO date when static baseline rates were reviewed, or "env_override" when configured via env. */
  effectiveDate: string;
  source: string;
  /** Major units of `USD` per 1 major unit of each source currency (e.g. 1 GBP = 1.27 USD). */
  usdPerMajorUnit: Record<string, number>;
};

/**
 * Documented FX reference rates for consolidated super-admin reporting ONLY.
 * Customer checkout NEVER converts currencies using these rates; Polar charges
 * authoritative fixed/metered prices per currency.
 * Override at runtime via `PLATFORM_FX_RATES_JSON` (`{"effectiveDate":"...","usdPerMajorUnit":{"GBP":1.28,...}}`).
 */
export const DEFAULT_FX_REFERENCE_RATES: FxReferenceRateTable = {
  reportingCurrency: "USD",
  effectiveDate: "2026-12-01",
  source: "ECB / Bank of England / Federal Reserve reference baseline",
  usdPerMajorUnit: {
    USD: 1.0,
    GBP: 1.27,
    EUR: 1.06,
    CAD: 0.71,
    AUD: 0.65,
    NZD: 0.59,
    CHF: 1.13,
    SEK: 0.092,
    NOK: 0.090,
    DKK: 0.142,
    PLN: 0.246,
    AED: 0.2723,
    SAR: 0.2666,
    INR: 0.0118,
    JPY: 0.0066,
    SGD: 0.745,
  } satisfies Record<BillingCurrency, number>,
};

export function resolveFxReferenceRates(
  env: Record<string, string | undefined> = process.env,
): FxReferenceRateTable {
  const raw = env.PLATFORM_FX_RATES_JSON?.trim();
  if (!raw) return DEFAULT_FX_REFERENCE_RATES;
  try {
    const parsed = JSON.parse(raw) as {
      effectiveDate?: unknown;
      source?: unknown;
      usdPerMajorUnit?: Record<string, unknown>;
    };
    if (!parsed || typeof parsed !== "object") return DEFAULT_FX_REFERENCE_RATES;
    const nextRates: Record<string, number> = { ...DEFAULT_FX_REFERENCE_RATES.usdPerMajorUnit };
    if (parsed.usdPerMajorUnit && typeof parsed.usdPerMajorUnit === "object") {
      for (const [key, val] of Object.entries(parsed.usdPerMajorUnit)) {
        const code = normalizeIsoCurrency(key);
        if (code && typeof val === "number" && Number.isFinite(val) && val > 0) {
          nextRates[code] = val;
        }
      }
    }
    nextRates.USD = 1.0;
    return {
      reportingCurrency: "USD",
      effectiveDate: typeof parsed.effectiveDate === "string" && parsed.effectiveDate.trim()
        ? parsed.effectiveDate.trim()
        : DEFAULT_FX_REFERENCE_RATES.effectiveDate,
      source: typeof parsed.source === "string" && parsed.source.trim()
        ? parsed.source.trim()
        : "PLATFORM_FX_RATES_JSON override",
      usdPerMajorUnit: nextRates,
    };
  } catch {
    return DEFAULT_FX_REFERENCE_RATES;
  }
}

export type ConsolidatedRevenueReport = {
  reportingCurrency: "USD";
  grossReportingMinor: number;
  refundedReportingMinor: number;
  taxReportingMinor: number;
  netReportingMinor: number;
  effectiveDate: string;
  source: string;
  appliedRates: Array<{ currency: string; usdPerMajorUnit: number }>;
  /** Currencies present in revenue buckets that had no documented FX rate and were excluded from consolidation. */
  unconvertibleCurrencies: string[];
};

/**
 * Computes a separate consolidated reporting summary in USD minor units using documented FX rates.
 * NEVER adds raw minor units across currencies directly, and handles zero-decimal currencies (e.g. JPY)
 * accurately via `currencyMinorUnitsPerMajor(currency)`.
 */
export function consolidateRevenueBuckets(
  buckets: ReadonlyArray<CurrencyRevenueBucket>,
  rateTable: FxReferenceRateTable = DEFAULT_FX_REFERENCE_RATES,
): ConsolidatedRevenueReport {
  const reportingScale = currencyMinorUnitsPerMajor(rateTable.reportingCurrency);
  let grossMajorUsd = 0;
  let refundedMajorUsd = 0;
  let taxMajorUsd = 0;
  let netMajorUsd = 0;

  const appliedMap = new Map<string, number>();
  const unconvertible = new Set<string>();

  for (const bucket of buckets) {
    const code = normalizeIsoCurrency(bucket.currency) ?? bucket.currency.trim().toUpperCase();
    const rate = rateTable.usdPerMajorUnit[code];
    if (typeof rate !== "number" || !Number.isFinite(rate) || rate <= 0) {
      unconvertible.add(code);
      continue;
    }
    appliedMap.set(code, rate);
    const sourceScale = currencyMinorUnitsPerMajor(code);
    grossMajorUsd += (bucket.grossMinor / sourceScale) * rate;
    refundedMajorUsd += (bucket.refundedMinor / sourceScale) * rate;
    taxMajorUsd += (bucket.taxMinor / sourceScale) * rate;
    netMajorUsd += (bucket.netMinor / sourceScale) * rate;
  }

  return {
    reportingCurrency: rateTable.reportingCurrency,
    grossReportingMinor: Math.round(grossMajorUsd * reportingScale),
    refundedReportingMinor: Math.round(refundedMajorUsd * reportingScale),
    taxReportingMinor: Math.round(taxMajorUsd * reportingScale),
    netReportingMinor: Math.round(netMajorUsd * reportingScale),
    effectiveDate: rateTable.effectiveDate,
    source: rateTable.source,
    appliedRates: [...appliedMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([currency, usdPerMajorUnit]) => ({ currency, usdPerMajorUnit })),
    unconvertibleCurrencies: [...unconvertible].sort(),
  };
}
