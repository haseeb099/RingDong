import { PolarCatalogReader, type PolarProductSnapshot } from "@lobbystack/providers";
import {
  billingMeterEventNames,
  CURRENCY_PREFERENCE_COOKIE,
  enabledBillingCurrenciesFromEnv,
  normalizeBillingCurrency,
  resolveRegionalPlanPrices,
  resolveTaxPresentationMode,
  resolveVisitorCurrency,
  type BillingCurrency,
  type RegionalPaidPlans,
  type TaxPresentationMode,
} from "@lobbystack/shared";

import { trustedClientCountry } from "./trusted-client-ip";

export type AuthoritativePricingCatalog = {
  multiCurrencyEnabled: boolean;
  availableCurrencies: BillingCurrency[];
  pricesByCurrency: Record<BillingCurrency, RegionalPaidPlans>;
  taxBehaviorByCurrency: Partial<Record<BillingCurrency, "location" | "inclusive" | "exclusive" | null>>;
  authoritativeFromPolar: boolean;
};

type CachedCatalog = {
  expiresAtMs: number;
  key: string;
  value: AuthoritativePricingCatalog;
};

const CATALOG_CACHE_TTL_MS = 60_000;
let cachedCatalog: CachedCatalog | null = null;

export function clearPolarPricingCache(): void {
  cachedCatalog = null;
}

function parseCookieHeader(cookieHeader: string | null, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(";")) {
    const eqIdx = part.indexOf("=");
    if (eqIdx <= 0) continue;
    const rawName = part.slice(0, eqIdx).trim();
    if (rawName !== name) continue;
    try {
      return decodeURIComponent(part.slice(eqIdx + 1).trim());
    } catch {
      return part.slice(eqIdx + 1).trim();
    }
  }
  return undefined;
}

export function readCurrencyCookie(request: Request): BillingCurrency | null {
  return normalizeBillingCurrency(parseCookieHeader(request.headers.get("cookie"), CURRENCY_PREFERENCE_COOKIE));
}

export function parseAcceptLanguageHeader(header: string | null): string[] {
  if (!header) return [];
  return header
    .split(",")
    .map((entry) => entry.split(";")[0]?.trim() ?? "")
    .filter((entry) => entry.length > 0);
}

type ConfiguredPlanProducts = {
  starterMonthly?: string;
  starterAnnual?: string;
  proMonthly?: string;
  proAnnual?: string;
};

function readConfiguredPlanProducts(env: Record<string, string | undefined>): ConfiguredPlanProducts {
  const clean = (key: string) => {
    const val = env[key]?.trim();
    return val ? val : undefined;
  };
  const starterMonthly = clean("POLAR_STARTER_MONTHLY_PRODUCT_ID");
  const starterAnnual = clean("POLAR_STARTER_ANNUAL_PRODUCT_ID");
  const proMonthly = clean("POLAR_PRO_MONTHLY_PRODUCT_ID");
  const proAnnual = clean("POLAR_PRO_ANNUAL_PRODUCT_ID");
  return {
    ...(starterMonthly ? { starterMonthly } : {}),
    ...(starterAnnual ? { starterAnnual } : {}),
    ...(proMonthly ? { proMonthly } : {}),
    ...(proAnnual ? { proAnnual } : {}),
  };
}

function catalogCacheKey(env: Record<string, string | undefined>): string {
  return JSON.stringify({
    multi: env.NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED ?? "",
    enabled: env.NEXT_PUBLIC_BILLING_ENABLED_CURRENCIES ?? env.BILLING_ENABLED_CURRENCIES ?? "",
    overrides: env.REGIONAL_PRICING_OVERRIDES_JSON ?? "",
    org: env.POLAR_ORGANIZATION_ID ?? "",
    base: env.POLAR_API_BASE_URL ?? "",
    sm: env.POLAR_STARTER_MONTHLY_PRODUCT_ID ?? "",
    sa: env.POLAR_STARTER_ANNUAL_PRODUCT_ID ?? "",
    pm: env.POLAR_PRO_MONTHLY_PRODUCT_ID ?? "",
    pa: env.POLAR_PRO_ANNUAL_PRODUCT_ID ?? "",
  });
}

function meteredRateForEvent(
  snapshot: PolarProductSnapshot,
  currency: BillingCurrency,
  eventName: string,
): number | undefined {
  const match = snapshot.meteredPrices.find(
    (price) => price.currency === currency && price.meterName === eventName,
  );
  if (!match) return undefined;
  const rounded = Math.round(match.unitAmountMinor);
  return Number.isSafeInteger(rounded) && rounded >= 0 ? rounded : undefined;
}

/**
 * Resolves the authoritative pricing catalog. When Polar credentials and plan
 * product IDs are configured, fetches Polar's live/sandbox product definitions,
 * intersects `enabledCurrencies` with currencies actually configured across the
 * active Polar products, and overrides displayed fixed & metered prices with
 * Polar's exact minor-unit amounts so the UI never displays a currency or price
 * that cannot be charged at checkout.
 */
export async function resolveAuthoritativePricingCatalog(
  options: {
    env?: Record<string, string | undefined>;
    catalogReader?: Pick<PolarCatalogReader, "getProduct"> | null;
    bypassCache?: boolean;
  } = {},
): Promise<AuthoritativePricingCatalog> {
  const env = options.env ?? process.env;
  const key = catalogCacheKey(env);
  if (!options.bypassCache && !options.catalogReader && cachedCatalog && cachedCatalog.key === key && cachedCatalog.expiresAtMs > Date.now()) {
    return cachedCatalog.value;
  }

  const multiCurrencyEnabled = env.NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED === "true";
  const configuredCurrencies = enabledBillingCurrenciesFromEnv(env);
  const baseCatalog = resolveRegionalPlanPrices(env);
  const pricesByCurrency: Record<BillingCurrency, RegionalPaidPlans> = structuredClone(baseCatalog);
  const taxBehaviorByCurrency: Partial<Record<BillingCurrency, "location" | "inclusive" | "exclusive" | null>> = {};

  const products = readConfiguredPlanProducts(env);
  const configuredIds = Object.values(products);
  const reader = options.catalogReader !== undefined
    ? options.catalogReader
    : env.POLAR_ACCESS_TOKEN?.trim() && env.POLAR_ORGANIZATION_ID?.trim() && configuredIds.length > 0
      ? new PolarCatalogReader({
          accessToken: env.POLAR_ACCESS_TOKEN.trim(),
          organizationId: env.POLAR_ORGANIZATION_ID.trim(),
          ...(env.POLAR_API_BASE_URL?.trim() ? { baseUrl: env.POLAR_API_BASE_URL.trim() } : {}),
        })
      : null;

  let availableCurrencies: BillingCurrency[] = [...configuredCurrencies];
  let authoritativeFromPolar = false;

  if (reader && configuredIds.length > 0) {
    try {
      const entries = await Promise.all(
        (Object.entries(products) as Array<[keyof ConfiguredPlanProducts, string]>).map(
          async ([slot, productId]) => [slot, await reader.getProduct({ productId, timeoutMs: 3_500 })] as const,
        ),
      );
      const snapshots = Object.fromEntries(entries) as Partial<Record<keyof ConfiguredPlanProducts, PolarProductSnapshot>>;
      const allSnapshots = Object.values(snapshots);
      if (allSnapshots.length > 0) {
        authoritativeFromPolar = true;
        // A currency is offered commercially only if EVERY configured paid product supports it in Polar.
        const verified = configuredCurrencies.filter((currency) =>
          allSnapshots.every((snapshot) => !snapshot.isArchived && snapshot.supportedCurrencies.includes(currency)),
        );
        availableCurrencies = verified.length > 0 ? verified : ["USD"];

        for (const currency of availableCurrencies) {
          const starterMonthly = snapshots.starterMonthly?.fixedPrices.find((p) => p.currency === currency);
          const starterAnnual = snapshots.starterAnnual?.fixedPrices.find((p) => p.currency === currency);
          const proMonthly = snapshots.proMonthly?.fixedPrices.find((p) => p.currency === currency);
          const proAnnual = snapshots.proAnnual?.fixedPrices.find((p) => p.currency === currency);

          const starterEntry = pricesByCurrency[currency].starter;
          if (starterMonthly) {
            starterEntry.monthlyChargeMinor = starterMonthly.amountMinor;
            if (!starterAnnual) {
              // Keep annual consistent if only monthly product is configured.
            }
          }
          if (starterAnnual) {
            starterEntry.annualChargeMinor = starterAnnual.amountMinor;
            starterEntry.annualEffectiveMonthlyChargeMinor = Math.round(starterAnnual.amountMinor / 12);
          }
          const starterMeterSource = snapshots.starterMonthly ?? snapshots.starterAnnual;
          if (starterMeterSource) {
            const voice = meteredRateForEvent(starterMeterSource, currency, billingMeterEventNames.voiceMinutes);
            const sms = meteredRateForEvent(starterMeterSource, currency, billingMeterEventNames.alertSmsSegments);
            const outbound = meteredRateForEvent(starterMeterSource, currency, billingMeterEventNames.outboundCallAttempts);
            if (voice !== undefined) starterEntry.voiceOverageRatePerMinuteMinor = voice;
            if (sms !== undefined) starterEntry.alertSmsOverageRatePerSegmentMinor = sms;
            if (outbound !== undefined) starterEntry.outboundCallAttemptOverageRateMinor = outbound;
          }

          const proEntry = pricesByCurrency[currency].pro;
          if (proMonthly) {
            proEntry.monthlyChargeMinor = proMonthly.amountMinor;
          }
          if (proAnnual) {
            proEntry.annualChargeMinor = proAnnual.amountMinor;
            proEntry.annualEffectiveMonthlyChargeMinor = Math.round(proAnnual.amountMinor / 12);
          }
          const proMeterSource = snapshots.proMonthly ?? snapshots.proAnnual;
          if (proMeterSource) {
            const voice = meteredRateForEvent(proMeterSource, currency, billingMeterEventNames.voiceMinutes);
            const sms = meteredRateForEvent(proMeterSource, currency, billingMeterEventNames.alertSmsSegments);
            const outbound = meteredRateForEvent(proMeterSource, currency, billingMeterEventNames.outboundCallAttempts);
            if (voice !== undefined) proEntry.voiceOverageRatePerMinuteMinor = voice;
            if (sms !== undefined) proEntry.alertSmsOverageRatePerSegmentMinor = sms;
            if (outbound !== undefined) proEntry.outboundCallAttemptOverageRateMinor = outbound;
          }

          const taxSource = starterMonthly ?? proMonthly ?? starterAnnual ?? proAnnual;
          taxBehaviorByCurrency[currency] = taxSource?.taxBehavior ?? allSnapshots[0]?.fixedPrices[0]?.taxBehavior ?? null;
        }
      }
    } catch (error) {
      // Fail safe during transient Polar catalog read failures: fall back to USD-only if multi-currency cannot be verified against Polar.
      console.warn("[polar-pricing] Falling back to safe catalog after Polar read error:", error instanceof Error ? error.message : error);
      availableCurrencies = ["USD"];
    }
  }

  const result: AuthoritativePricingCatalog = {
    multiCurrencyEnabled: multiCurrencyEnabled && availableCurrencies.length > 1,
    availableCurrencies,
    pricesByCurrency,
    taxBehaviorByCurrency,
    authoritativeFromPolar,
  };

  if (!options.catalogReader) {
    cachedCatalog = {
      expiresAtMs: Date.now() + CATALOG_CACHE_TTL_MS,
      key,
      value: result,
    };
  }
  return result;
}

export async function resolveRequestPricingContext(
  request: Request,
  options: {
    manualCurrency?: string | null;
    accountCurrency?: string | null;
    env?: Record<string, string | undefined>;
    catalogReader?: Pick<PolarCatalogReader, "getProduct"> | null;
  } = {},
): Promise<{
  catalog: AuthoritativePricingCatalog;
  selectedCurrency: BillingCurrency;
  detectedCountry: string | null;
  taxPresentation: TaxPresentationMode;
}> {
  const env = options.env ?? process.env;
  const catalog = await resolveAuthoritativePricingCatalog({
    env,
    ...(options.catalogReader !== undefined ? { catalogReader: options.catalogReader } : {}),
  });
  const detectedCountry = trustedClientCountry(request, env) ?? null;
  const cookieCurrency = readCurrencyCookie(request);
  const urlCurrency = new URL(request.url).searchParams.get("currency");
  const acceptLanguages = parseAcceptLanguageHeader(request.headers.get("accept-language"));

  const selectedCurrency = resolveVisitorCurrency({
    manualCurrency: options.manualCurrency ?? urlCurrency,
    persistedCurrency: options.accountCurrency ?? cookieCurrency,
    countryCode: detectedCountry,
    languages: acceptLanguages,
    enabledCurrencies: catalog.availableCurrencies,
  });

  const taxBehavior = catalog.taxBehaviorByCurrency[selectedCurrency] ?? "location";
  const taxPresentation = resolveTaxPresentationMode({
    taxBehavior,
    countryCode: detectedCountry,
  });

  return {
    catalog,
    selectedCurrency,
    detectedCountry,
    taxPresentation,
  };
}
