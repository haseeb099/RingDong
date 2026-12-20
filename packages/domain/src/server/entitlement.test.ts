import { describe, expect, it } from "vitest";
import { suspendedEntitlement } from "@lobbystack/shared";

import { effectiveBillingPlan } from "./entitlement";

describe("effectiveBillingPlan", () => {
  it("never gives a production business unlimited use because of its stored deployment mode", () => {
    const production = { NODE_ENV: "production" };
    expect(effectiveBillingPlan({ deploymentMode: "self_hosted_standard", accountPlan: null, subscriptionState: null }, production)).toBe("free_cloud");
    expect(effectiveBillingPlan({ deploymentMode: "development", accountPlan: "self_hosted_standard", subscriptionState: "active" }, production)).toBe("free_cloud");
    expect(effectiveBillingPlan({ deploymentMode: "cloud", accountPlan: "self_host", subscriptionState: "active" }, production)).toBe("free_cloud");
    expect(effectiveBillingPlan({ deploymentMode: "self_hosted_standard", accountPlan: "starter", subscriptionState: "active" }, production)).toBe("starter");
  });

  it("keeps local and test businesses outside cloud unlimited", () => {
    expect(effectiveBillingPlan({ deploymentMode: "self_hosted_standard", accountPlan: null, subscriptionState: null }, { NODE_ENV: "test" })).toBe("self_host");
    expect(effectiveBillingPlan({ deploymentMode: "cloud", accountPlan: null, subscriptionState: null }, { NODE_ENV: "test" })).toBe("free_cloud");
  });

  it("zeroes all allowances, concurrency, and overage when a business is suspended", () => {
    const entitlement = suspendedEntitlement();
    expect(entitlement.live).toBe(false);
    expect(entitlement.allowance).toEqual({
      voiceSeconds: 0,
      chats: 0,
      alertSms: 0,
      outboundAttempts: 0,
    });
    expect(entitlement.overage.enabled).toBe(false);
    expect(entitlement.includedNumbers).toBe(0);
    expect(entitlement.includedAgents).toBe(0);
    expect(entitlement.concurrentCalls).toBe(0);
  });
});
