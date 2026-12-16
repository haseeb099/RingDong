import { describe, expect, it } from "vitest";

import {
  isSelfHostedSupportProduct,
  selfHostedSupportAudiences,
  selfHostedSupportCatalog,
  selfHostedSupportCheckoutUrls,
  selfHostedSupportProduct,
  selfHostedSupportTiers,
} from "./selfHostedSupport";

const plans = selfHostedSupportAudiences.flatMap((audience) =>
  selfHostedSupportTiers.map((tier) => ({ audience, tier, plan: selfHostedSupportCatalog[audience][tier] })),
);

describe("self-hosted support catalog", () => {
  it.each(plans)("bills $audience $tier annually at twelve times its effective monthly price", ({ plan }) => {
    expect(plan.annualChargeCents).toBe(plan.annualEffectiveMonthlyChargeCents * 12);
    expect(plan.annualEffectiveMonthlyChargeCents).toBe(Math.round(plan.monthlyChargeCents * 0.8 / 100) * 100);
  });

  it("charges plain self-hosters per business and agencies one price", () => {
    expect(plans.filter(({ plan }) => plan.perBusiness).map(({ audience }) => audience)).toEqual(["business", "business"]);
  });

  it("keeps a distinct product id for every plan", () => {
    const ids = plans.flatMap(({ plan }) => Object.values(plan.productIds));
    expect(new Set(ids).size).toBe(8);
  });

  it("hides checkout links until the deployment sets its own https URLs", () => {
    expect(selfHostedSupportCheckoutUrls("business", "premium", {})).toEqual({ monthly: "", annual: "" });
    expect(selfHostedSupportCheckoutUrls("white_label", "enterprise", {
      SELF_HOSTED_SUPPORT_WHITE_LABEL_ENTERPRISE_MONTHLY_CHECKOUT_URL: " http://billing.example.com/month ",
      SELF_HOSTED_SUPPORT_WHITE_LABEL_ENTERPRISE_ANNUAL_CHECKOUT_URL: "https://billing.example.com/year",
    })).toEqual({ monthly: "", annual: "https://billing.example.com/year" });
  });

  it("recognizes a deployment's product id in place of the built-in one", () => {
    const builtin = selfHostedSupportCatalog.business.premium.productIds.monthly;
    const env = { SELF_HOSTED_SUPPORT_BUSINESS_PREMIUM_MONTHLY_PRODUCT_ID: "11111111-1111-4111-8111-111111111111" };
    expect(selfHostedSupportProduct("11111111-1111-4111-8111-111111111111", env)).toEqual({ audience: "business", tier: "premium", billingInterval: "monthly" });
    expect(selfHostedSupportProduct(builtin, env)).toBeNull();
    expect(isSelfHostedSupportProduct(builtin)).toBe(true);
  });

  it("recognizes its own products and nothing else", () => {
    expect(isSelfHostedSupportProduct(selfHostedSupportCatalog.white_label.enterprise.productIds.annual)).toBe(true);
    expect(isSelfHostedSupportProduct("fc07b74d-3dc7-4efb-9270-be74de48e187")).toBe(false);
    expect(isSelfHostedSupportProduct(undefined)).toBe(false);
  });

  it("names the plan and interval a product sells", () => {
    expect(selfHostedSupportProduct(selfHostedSupportCatalog.business.enterprise.productIds.monthly)).toEqual({ audience: "business", tier: "enterprise", billingInterval: "monthly" });
    expect(selfHostedSupportProduct("prod_pro_monthly")).toBeNull();
  });
});
