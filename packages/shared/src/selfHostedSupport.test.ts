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

  it("hides checkout links until the deployment sets its own https URLs", () => {
    expect(selfHostedSupportCheckoutUrls("business", "premium", {})).toEqual({ monthly: "", annual: "" });
    expect(selfHostedSupportCheckoutUrls("white_label", "enterprise", {
      SELF_HOSTED_SUPPORT_WHITE_LABEL_ENTERPRISE_MONTHLY_CHECKOUT_URL: " http://billing.example.com/month ",
      SELF_HOSTED_SUPPORT_WHITE_LABEL_ENTERPRISE_ANNUAL_CHECKOUT_URL: "https://billing.example.com/year",
    })).toEqual({ monthly: "", annual: "https://billing.example.com/year" });
  });

  it("matches a support product only when the deployment names that product id", () => {
    const premiumMonthly = "11111111-1111-4111-8111-111111111111";
    const enterpriseMonthly = "22222222-2222-4222-8222-222222222222";
    const env = {
      SELF_HOSTED_SUPPORT_BUSINESS_PREMIUM_MONTHLY_PRODUCT_ID: premiumMonthly,
      SELF_HOSTED_SUPPORT_BUSINESS_ENTERPRISE_MONTHLY_PRODUCT_ID: enterpriseMonthly,
    };
    expect(selfHostedSupportProduct(premiumMonthly, {})).toBeNull();
    expect(isSelfHostedSupportProduct(premiumMonthly, {})).toBe(false);
    expect(isSelfHostedSupportProduct(undefined, env)).toBe(false);
    expect(selfHostedSupportProduct(premiumMonthly, env)).toEqual({ audience: "business", tier: "premium", billingInterval: "monthly" });
    expect(selfHostedSupportProduct(enterpriseMonthly, env)).toEqual({ audience: "business", tier: "enterprise", billingInterval: "monthly" });
    expect(selfHostedSupportProduct("2dc10b8c-7288-4c85-a915-c78e69a13af9", env)).toBeNull();
  });
});
