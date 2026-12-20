import { describe, expect, it } from "vitest";

import { billingPlanCatalog, extraNumberMonthlyMinor, planEntitlement } from "./billing";
import {
  currencyFractionDigits,
  formatMinorCurrency,
  majorToMinorUnits,
  minorToMajorUnits,
  parseMajorInputToMinorUnits,
} from "./currency";
import { consolidateRevenueBuckets } from "./fxReporting";
import { planCards } from "./planCards";
import { planComparison } from "./planComparison";
import {
  computeAnnualEffectiveMonthlyMinor,
  countryToSupportedCurrency,
  detectPlanCurrency,
  enabledBillingCurrenciesFromEnv,
  formatPlanMoney,
  initialCheckoutCurrencies,
  planCurrencies,
  planCurrencyForRegion,
  planCurrencySymbol,
  regionalPlanPrices,
  resolveRegionalPlanPrices,
  resolveTaxPresentationMode,
  resolveVisitorCurrency,
  supportedBillingCurrencies,
} from "./planCurrency";

describe("plan currency and multi-currency catalog", () => {
  it("supports GBP, EUR, USD initially and all 16 extensible ISO 4217 currencies", () => {
    expect(initialCheckoutCurrencies).toEqual(["GBP", "EUR", "USD"]);
    expect(supportedBillingCurrencies).toEqual([
      "GBP", "EUR", "USD", "CAD", "AUD", "NZD", "CHF", "SEK",
      "NOK", "DKK", "PLN", "AED", "SAR", "INR", "JPY", "SGD",
    ]);
    expect(enabledBillingCurrenciesFromEnv({ NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED: "false" })).toEqual(["USD"]);
    expect(enabledBillingCurrenciesFromEnv({ NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED: "true" })).toEqual(["GBP", "EUR", "USD"]);
    expect(
      enabledBillingCurrenciesFromEnv({
        NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED: "true",
        NEXT_PUBLIC_BILLING_ENABLED_CURRENCIES: "gbp,eur,cad,aud,jpy",
      }),
    ).toEqual(["GBP", "EUR", "CAD", "AUD", "JPY", "USD"]);
  });

  it("matches the proposed initial price catalog and 20% annual discount across all 16 currencies", () => {
    expect(regionalPlanPrices.USD.starter.monthlyChargeMinor).toBe(billingPlanCatalog.starter.monthlyChargeCents);
    expect(regionalPlanPrices.USD.pro.annualEffectiveMonthlyChargeMinor).toBe(billingPlanCatalog.pro.annualEffectiveMonthlyChargeCents);

    expect(regionalPlanPrices.GBP.starter.monthlyChargeMinor).toBe(2_500);
    expect(regionalPlanPrices.GBP.pro.monthlyChargeMinor).toBe(8_500);
    expect(regionalPlanPrices.EUR.starter.monthlyChargeMinor).toBe(2_900);
    expect(regionalPlanPrices.EUR.pro.monthlyChargeMinor).toBe(9_900);
    expect(regionalPlanPrices.CAD.starter.monthlyChargeMinor).toBe(4_200);
    expect(regionalPlanPrices.CAD.pro.monthlyChargeMinor).toBe(13_900);
    expect(regionalPlanPrices.AUD.starter.monthlyChargeMinor).toBe(4_500);
    expect(regionalPlanPrices.AUD.pro.monthlyChargeMinor).toBe(14_900);

    for (const currency of planCurrencies) {
      for (const plan of Object.values(regionalPlanPrices[currency])) {
        expect(plan.annualEffectiveMonthlyChargeMinor).toBe(
          computeAnnualEffectiveMonthlyMinor(plan.monthlyChargeMinor, currency),
        );
        expect(plan.annualChargeMinor).toBe(plan.annualEffectiveMonthlyChargeMinor * 12);
      }
    }
  });

  it("handles zero-decimal currencies (JPY) and two-decimal currencies accurately without dividing JPY by 100", () => {
    expect(currencyFractionDigits("JPY")).toBe(0);
    expect(currencyFractionDigits("GBP")).toBe(2);
    expect(majorToMinorUnits(4_500, "JPY")).toBe(4_500);
    expect(minorToMajorUnits(4_500, "JPY")).toBe(4_500);
    expect(majorToMinorUnits(25, "GBP")).toBe(2_500);
    expect(minorToMajorUnits(2_500, "GBP")).toBe(25);

    expect(parseMajorInputToMinorUnits("5000", "JPY")).toBe(5_000);
    expect(parseMajorInputToMinorUnits("5000.50", "JPY")).toBeNull();
    expect(parseMajorInputToMinorUnits("25.50", "GBP")).toBe(2_550);

    expect(formatPlanMoney("en", "JPY", 4_500)).toBe("¥4,500");
    expect(formatPlanMoney("en", "JPY", 30, 2)).toBe("¥30");
    expect(formatMinorCurrency(4_500, "JPY", "en")).toBe("¥4,500");
  });

  it("maps countries to supported currencies and falls back to USD when a currency is not enabled", () => {
    expect(countryToSupportedCurrency("GB")).toBe("GBP");
    expect(countryToSupportedCurrency("je")).toBe("GBP");
    expect(countryToSupportedCurrency("FR")).toBe("EUR");
    expect(countryToSupportedCurrency("DE")).toBe("EUR");
    expect(countryToSupportedCurrency("IE")).toBe("EUR");
    expect(countryToSupportedCurrency("CA")).toBe("CAD");
    expect(countryToSupportedCurrency("AU")).toBe("AUD");
    expect(countryToSupportedCurrency("NZ")).toBe("NZD");
    expect(countryToSupportedCurrency("CH")).toBe("CHF");
    expect(countryToSupportedCurrency("SE")).toBe("SEK");
    expect(countryToSupportedCurrency("NO")).toBe("NOK");
    expect(countryToSupportedCurrency("DK")).toBe("DKK");
    expect(countryToSupportedCurrency("PL")).toBe("PLN");
    expect(countryToSupportedCurrency("AE")).toBe("AED");
    expect(countryToSupportedCurrency("SA")).toBe("SAR");
    expect(countryToSupportedCurrency("IN")).toBe("INR");
    expect(countryToSupportedCurrency("JP")).toBe("JPY");
    expect(countryToSupportedCurrency("SG")).toBe("SGD");
    expect(countryToSupportedCurrency("BR")).toBe("USD");
    expect(countryToSupportedCurrency(null)).toBe("USD");

    // With initial launch currencies only (GBP, EUR, USD), JP and CA fall back to USD.
    expect(planCurrencyForRegion("GB", initialCheckoutCurrencies)).toBe("GBP");
    expect(planCurrencyForRegion("DE", initialCheckoutCurrencies)).toBe("EUR");
    expect(planCurrencyForRegion("JP", initialCheckoutCurrencies)).toBe("USD");
    expect(planCurrencyForRegion("CA", initialCheckoutCurrencies)).toBe("USD");
  });

  it("resolves visitor currency with manual > persisted > geolocation country > timezone/language > USD fallback", () => {
    expect(
      resolveVisitorCurrency({
        manualCurrency: "EUR",
        persistedCurrency: "GBP",
        countryCode: "US",
        enabledCurrencies: initialCheckoutCurrencies,
      }),
    ).toBe("EUR");

    // Unsupported manual currency falls back deterministically to USD
    expect(
      resolveVisitorCurrency({
        manualCurrency: "BRL",
        countryCode: "GB",
        enabledCurrencies: initialCheckoutCurrencies,
      }),
    ).toBe("USD");

    // Geolocation header detection
    expect(
      resolveVisitorCurrency({
        countryCode: "GB",
        enabledCurrencies: initialCheckoutCurrencies,
      }),
    ).toBe("GBP");

    // Client timezone / language fallback
    expect(detectPlanCurrency({ timeZone: "Europe/London", languages: ["en-US"] })).toBe("GBP");
    expect(detectPlanCurrency({ timeZone: "Europe/Paris" })).toBe("EUR");
    expect(detectPlanCurrency({ timeZone: "America/Toronto" })).toBe("CAD");
    expect(detectPlanCurrency({ timeZone: "Australia/Sydney" })).toBe("AUD");
    expect(detectPlanCurrency({ timeZone: "Asia/Tokyo" })).toBe("JPY");
    expect(detectPlanCurrency({ timeZone: "America/New_York", languages: ["en-GB"] })).toBe("USD");
    expect(detectPlanCurrency({ timeZone: "UTC", languages: ["en-GB"] })).toBe("GBP");
    expect(detectPlanCurrency({ timeZone: "Etc/UTC", languages: ["fr", "de-DE"] })).toBe("EUR");
    expect(detectPlanCurrency({ languages: ["en"] })).toBe("USD");
  });

  it("formats amounts and renders plan cards & comparison tables in regional currencies", () => {
    expect(formatPlanMoney("en", "GBP", 2_500)).toBe("£25");
    expect(formatPlanMoney("en", "EUR", 2_900)).toBe("€29");
    expect(formatPlanMoney("fr", "EUR", 2_900)).toMatch(/^29\s€$/);
    expect(formatPlanMoney("en", "CAD", 4_200)).toBe("CA$42");
    expect(formatPlanMoney("en", "GBP", 16, 2)).toBe("£0.16");
    expect(planCurrencySymbol("GBP")).toBe("£");
    expect(planCurrencySymbol("AUD")).toBe("A$");

    const [free, starter, pro] = planCards("en", "GBP");
    expect(free!.price.monthly).toBe("£0");
    expect(starter!.price).toEqual({ monthly: "£25", annual: "£20" });
    expect(pro!.price).toEqual({ monthly: "£85", annual: "£68" });
    expect(starter!.lines[0]!.sublabel).toBe("Then £0.16/min");
    expect(planCards("fr", "EUR")[1]!.lines[0]!.sublabel).toMatch(/^Puis 0,19\s€\/min$/);
    expect(planCards("en", "USD")).toEqual(planCards("en"));

    const gbpRows = planComparison("en", "GBP")[0]!.rows;
    expect(gbpRows.find((r) => r.feature === "Voice minutes")?.starter).toEqual({
      included: "150 included",
      then: "then £0.16/min",
    });
  });

  it("supports runtime overrides, regional entitlements, telephony costs, tax presentation, and FX consolidation", () => {
    const overridden = resolveRegionalPlanPrices({
      REGIONAL_PRICING_OVERRIDES_JSON: JSON.stringify({
        GBP: { starter: { monthlyChargeMinor: 2_600, voiceOverageRatePerMinuteMinor: 18 } },
      }),
    });
    expect(overridden.GBP.starter.monthlyChargeMinor).toBe(2_600);
    expect(overridden.GBP.starter.voiceOverageRatePerMinuteMinor).toBe(18);

    const gbpEntitlement = planEntitlement("starter", { live: true, capMinor: 5_000, currency: "GBP" });
    expect(gbpEntitlement.overage.currency).toBe("GBP");
    expect(gbpEntitlement.overage.capMinor).toBe(5_000);
    expect(gbpEntitlement.overage.rates.voiceMinute).toBe(16);

    expect(extraNumberMonthlyMinor("GB", "mobile", "GBP")).toBe(200);
    expect(extraNumberMonthlyMinor("JP", "local", "JPY")).toBe(750);

    expect(resolveTaxPresentationMode({ taxBehavior: "location", countryCode: "GB" })).toBe("inclusive");
    expect(resolveTaxPresentationMode({ taxBehavior: "location", countryCode: "US" })).toBe("exclusive");
    expect(resolveTaxPresentationMode({ taxBehavior: "exclusive", countryCode: "GB" })).toBe("exclusive");

    const consolidated = consolidateRevenueBuckets([
      { currency: "GBP", grossMinor: 10_000, refundedMinor: 2_500, taxMinor: 2_000, netMinor: 7_500, orderCount: 4 },
      { currency: "EUR", grossMinor: 10_000, refundedMinor: 0, taxMinor: 1_900, netMinor: 10_000, orderCount: 3 },
      { currency: "JPY", grossMinor: 10_000, refundedMinor: 0, taxMinor: 1_000, netMinor: 10_000, orderCount: 2 },
    ]);
    // £100 * 1.27 ($127.00) + €100 * 1.06 ($106.00) + ¥10,000 * 0.0066 ($66.00) = $299.00 = 29,900 cents
    expect(consolidated.grossReportingMinor).toBe(29_900);
    expect(consolidated.unconvertibleCurrencies).toEqual([]);
  });
});
