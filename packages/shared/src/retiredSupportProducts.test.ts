import { expect, it } from "vitest";

import * as shared from "./index";
import { retiredSupportProduct } from "./retiredSupportProducts";

it("matches a retired support product only when the deployment names that product id", () => {
  const premiumMonthly = "11111111-1111-4111-8111-111111111111";
  const enterpriseAnnual = "22222222-2222-4222-8222-222222222222";
  const env = {
    SELF_HOSTED_SUPPORT_BUSINESS_PREMIUM_MONTHLY_PRODUCT_ID: premiumMonthly,
    SELF_HOSTED_SUPPORT_WHITE_LABEL_ENTERPRISE_ANNUAL_PRODUCT_ID: ` ${enterpriseAnnual} `,
  };
  expect(retiredSupportProduct(premiumMonthly, {})).toBeNull();
  expect(retiredSupportProduct(undefined, env)).toBeNull();
  expect(retiredSupportProduct(premiumMonthly, env)).toEqual({ audience: "business", tier: "premium", billingInterval: "monthly" });
  expect(retiredSupportProduct(enterpriseAnnual, env)).toEqual({ audience: "white_label", tier: "enterprise", billingInterval: "annual" });
  expect(retiredSupportProduct("2dc10b8c-7288-4c85-a915-c78e69a13af9", env)).toBeNull();
});

it("sells no support subscription: no catalog or checkout link is exported", () => {
  const names = Object.keys(shared);
  expect(names.filter(name => /selfHostedSupport/i.test(name))).toEqual([]);
  expect(names.filter(name => /supportCheckout|supportCatalog/i.test(name))).toEqual([]);
});
