import { NextResponse } from "next/server";

import { changeSubscriptionPlan, type BillingCheckoutTarget, type BillingInterval } from "@lobbystack/domain";
import { PolarBillingProvider } from "@lobbystack/providers";
import { errorCode } from "@lobbystack/shared";
import { jsonError } from "@/lib/api-helpers";
import { operatorRoute } from "@/lib/operator-request";

export const dynamic = "force-dynamic";

const targets = ["starter", "pro"] as const;
const intervals = ["monthly", "annual"] as const;
const prorationBehaviors = ["invoice", "prorate", "next_period"] as const;

export const POST = operatorRoute(async ({ userId, businessId, body, domain }) => {
  if (typeof body.target !== "string" || !targets.includes(body.target as BillingCheckoutTarget)) {
    return jsonError("target is invalid.", 400);
  }
  if (typeof body.billingInterval !== "string" || !intervals.includes(body.billingInterval as BillingInterval)) {
    return jsonError("billingInterval is invalid.", 400);
  }
  const proration = typeof body.prorationBehavior === "string" && (prorationBehaviors as readonly string[]).includes(body.prorationBehavior)
    ? (body.prorationBehavior as (typeof prorationBehaviors)[number])
    : "prorate";

  const token = process.env.POLAR_ACCESS_TOKEN?.trim();
  const organizationId = process.env.POLAR_ORGANIZATION_ID?.trim();
  if (!token || !organizationId) {
    return jsonError("Billing provider is not configured.", 503, "billing_unconfigured");
  }

  const provider = new PolarBillingProvider({
    accessToken: token,
    organizationId,
    ...(process.env.POLAR_API_BASE_URL?.trim() ? { baseUrl: process.env.POLAR_API_BASE_URL.trim() } : {}),
  });

  try {
    const result = await changeSubscriptionPlan(
      domain,
      {
        userId,
        businessId,
        target: body.target as BillingCheckoutTarget,
        billingInterval: body.billingInterval as BillingInterval,
        prorationBehavior: proration,
      },
      provider,
      (target, interval) => {
        const key = `POLAR_${target.toUpperCase()}_${interval.toUpperCase()}_PRODUCT_ID`;
        const productId = process.env[key]?.trim();
        if (!productId) {
          throw Object.assign(new Error(`${key} is not configured.`), { status: 503, code: "billing_unconfigured" });
        }
        return productId;
      },
    );
    return NextResponse.json(result);
  } catch (error) {
    const status = typeof (error as { status?: unknown })?.status === "number" ? (error as { status: number }).status : 500;
    const code = errorCode(error);
    return jsonError(error instanceof Error ? error.message : "Plan change failed.", status, code ?? undefined);
  }
});
