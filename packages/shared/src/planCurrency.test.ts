import { describe, expect, it } from "vitest";

import { billingPlanCatalog } from "./billing";
import { planCards } from "./planCards";
import { detectPlanCurrency, formatPlanMoney, planCurrencies, planCurrencyForRegion, planCurrencySymbol, regionalPlanPrices } from "./planCurrency";

describe("plan currency", () => {
  it("takes US prices from the billing catalog", () => {
    expect(regionalPlanPrices.USD.starter.monthlyChargeMinor).toBe(billingPlanCatalog.starter.monthlyChargeCents);
    expect(regionalPlanPrices.USD.pro.annualEffectiveMonthlyChargeMinor).toBe(billingPlanCatalog.pro.annualEffectiveMonthlyChargeCents);
  });

  it("takes 20% off annual in every currency, rounded down to a whole unit", () => {
    for (const currency of planCurrencies) {
      for (const plan of Object.values(regionalPlanPrices[currency])) {
        expect(plan.annualEffectiveMonthlyChargeMinor).toBe(Math.floor((plan.monthlyChargeMinor * 0.8) / 100) * 100);
      }
    }
  });

  it("maps regions to currencies", () => {
    expect(planCurrencyForRegion("GB")).toBe("GBP");
    expect(planCurrencyForRegion("je")).toBe("GBP");
    expect(planCurrencyForRegion("FR")).toBe("EUR");
    expect(planCurrencyForRegion("IE")).toBe("EUR");
    expect(planCurrencyForRegion("CA")).toBe("CAD");
    expect(planCurrencyForRegion("AU")).toBe("AUD");
    expect(planCurrencyForRegion("US")).toBe("USD");
    expect(planCurrencyForRegion("JP")).toBe("USD");
    expect(planCurrencyForRegion(null)).toBe("USD");
  });

  it("detects the currency from the time zone first, then the browser languages", () => {
    expect(detectPlanCurrency({ timeZone: "Europe/London", languages: ["en-US"] })).toBe("GBP");
    expect(detectPlanCurrency({ timeZone: "Europe/Paris" })).toBe("EUR");
    expect(detectPlanCurrency({ timeZone: "America/Toronto" })).toBe("CAD");
    expect(detectPlanCurrency({ timeZone: "Australia/Sydney" })).toBe("AUD");
    expect(detectPlanCurrency({ timeZone: "America/New_York", languages: ["en-GB"] })).toBe("USD");
    expect(detectPlanCurrency({ timeZone: "UTC", languages: ["en-GB"] })).toBe("GBP");
    expect(detectPlanCurrency({ timeZone: "Etc/UTC", languages: ["fr", "de-DE"] })).toBe("EUR");
    expect(detectPlanCurrency({ languages: ["en"] })).toBe("USD");
  });

  it("formats amounts for the page's language", () => {
    expect(formatPlanMoney("en", "GBP", 2_400)).toBe("£24");
    expect(formatPlanMoney("en", "EUR", 2_800)).toBe("€28");
    expect(formatPlanMoney("fr", "EUR", 2_800)).toMatch(/^28\s€$/);
    expect(formatPlanMoney("en", "CAD", 3_900)).toBe("CA$39");
    expect(formatPlanMoney("en", "GBP", 16, 2)).toBe("£0.16");
    expect(planCurrencySymbol("GBP")).toBe("£");
    expect(planCurrencySymbol("AUD")).toBe("A$");
  });

  it("shows plan cards in the requested currency", () => {
    const [free, starter, pro] = planCards("en", "GBP");
    expect(free!.price.monthly).toBe("£0");
    expect(starter!.price).toEqual({ monthly: "£24", annual: "£19" });
    expect(pro!.price).toEqual({ monthly: "£79", annual: "£63" });
    expect(starter!.lines[0]!.sublabel).toBe("Then £0.16/min");
    expect(planCards("fr", "EUR")[1]!.lines[0]!.sublabel).toMatch(/^Puis 0,18\s€\/min$/);
    expect(planCards("en", "USD")).toEqual(planCards("en"));
  });
});
