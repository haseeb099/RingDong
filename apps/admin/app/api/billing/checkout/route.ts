import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { billingAccounts, billingCheckoutRequests } from "@lobbystack/db";
import { createBillingCheckoutRequest, type BillingCheckoutTarget, type BillingInterval } from "@lobbystack/domain";
import { billingErrorCodes, errorCode, isUuid, normalizeBillingCurrency } from "@lobbystack/shared";
import { jsonError } from "@/lib/api-helpers";
import { openCheckoutInRequest } from "@/lib/billing-checkout-now";
import { operatorRoute } from "@/lib/operator-request";
import { readCurrencyCookie, resolveAuthoritativePricingCatalog } from "@/lib/polar-pricing";
import { trustedClientCountry, trustedClientIp } from "@/lib/trusted-client-ip";

export const dynamic = "force-dynamic";

const targets = ["starter", "pro"] as const;
const intervals = ["monthly", "annual"] as const;

export const GET = operatorRoute(async ({ request, businessId, transaction }) => {
  const requestId = new URL(request.url).searchParams.get("requestId");
  if (!isUuid(requestId)) return jsonError("requestId must be a UUID.");
  return NextResponse.json(await transaction(async (tx) => {
    const row = (await tx.select({
      id: billingCheckoutRequests.id,
      status: billingCheckoutRequests.status,
      checkoutId: billingCheckoutRequests.checkoutId,
      checkoutUrl: billingCheckoutRequests.checkoutUrl,
      error: billingCheckoutRequests.error,
      target: billingCheckoutRequests.target,
      billingInterval: billingCheckoutRequests.billingInterval,
      currency: billingCheckoutRequests.currency,
    }).from(billingCheckoutRequests).where(and(eq(billingCheckoutRequests.id, requestId), eq(billingCheckoutRequests.businessId, businessId))).limit(1))[0];
    if (!row) throw jsonError("Checkout request not found.", 404);
    const account = (await tx.select({ plan: billingAccounts.plan, interval: billingAccounts.billingInterval, state: billingAccounts.subscriptionState, currency: billingAccounts.currency }).from(billingAccounts).where(eq(billingAccounts.businessId, businessId)).limit(1))[0];
    const synced = row.status === "ready" && account?.plan === row.target && account.interval === row.billingInterval && ["active", "trialing"].includes(account.state ?? "");
    return { ...row, synced };
  }, { minimumRole: "business_admin" }));
});

// The worker's job opens the checkout when this request can't: checkoutUrl is
// set only when Polar answered here, and the page polls GET otherwise.
export const POST = operatorRoute(async ({ request, userId, businessId, body, domain }) => {
  if (typeof body.target !== "string" || !targets.includes(body.target as BillingCheckoutTarget)) return jsonError("target is invalid.");
  if (typeof body.billingInterval !== "string" || !intervals.includes(body.billingInterval as BillingInterval)) return jsonError("billingInterval is invalid.");
  if (body.expectedAmountMinor !== undefined && body.expectedAmountMinor !== null && (typeof body.expectedAmountMinor !== "number" || !Number.isSafeInteger(body.expectedAmountMinor) || body.expectedAmountMinor < 0)) {
    return jsonError("expectedAmountMinor must be a non-negative integer.", 400, billingErrorCodes.currencyMismatch);
  }

  const target = body.target as BillingCheckoutTarget;
  const billingInterval = body.billingInterval as BillingInterval;
  const catalog = await resolveAuthoritativePricingCatalog();
  const explicitCurrency = typeof body.currency === "string" && body.currency.trim().length > 0 ? body.currency.trim() : null;
  const cookieCurrency = readCurrencyCookie(request);

  if (explicitCurrency !== null) {
    const normalizedExplicit = normalizeBillingCurrency(explicitCurrency);
    if (!normalizedExplicit || !catalog.availableCurrencies.includes(normalizedExplicit)) {
      return jsonError("Selected currency is not enabled for checkout.", 400, billingErrorCodes.currencyNotSupported);
    }
  }

  const resolvedRequestedCurrency = explicitCurrency
    ? normalizeBillingCurrency(explicitCurrency)!
    : cookieCurrency && catalog.availableCurrencies.includes(cookieCurrency)
      ? cookieCurrency
      : undefined;

  const authoritativePlanPrices = resolvedRequestedCurrency ? catalog.pricesByCurrency[resolvedRequestedCurrency][target] : undefined;
  const authoritativeAmountMinor = authoritativePlanPrices
    ? billingInterval === "annual"
      ? authoritativePlanPrices.annualChargeMinor
      : authoritativePlanPrices.monthlyChargeMinor
    : undefined;
  if (body.expectedAmountMinor !== undefined && body.expectedAmountMinor !== null && authoritativeAmountMinor !== undefined) {
    if (body.expectedAmountMinor !== authoritativeAmountMinor) {
      return jsonError("Displayed price no longer matches the active checkout price.", 409, billingErrorCodes.currencyMismatch);
    }
  }

  try {
    const requestId = await createBillingCheckoutRequest(domain, {
      userId,
      businessId,
      target,
      billingInterval,
      currency: resolvedRequestedCurrency,
      customerIp: trustedClientIp(request) ?? null,
      countryCode: trustedClientCountry(request) ?? null,
      expectedAmountMinor: typeof body.expectedAmountMinor === "number" ? body.expectedAmountMinor : null,
      ...(authoritativeAmountMinor !== undefined ? { authoritativeAmountMinor } : {}),
      allowedCurrencies: catalog.availableCurrencies,
    });
    const checkoutUrl = await openCheckoutInRequest(domain, { userId, businessId, requestId, origin: new URL(request.url).origin });
    return checkoutUrl ? NextResponse.json({ requestId, checkoutUrl }) : NextResponse.json({ requestId }, { status: 202 });
  } catch (error) {
    const code = errorCode(error);
    if (code === billingErrorCodes.currencyNotSupported) {
      return jsonError("Selected currency is not enabled for checkout.", 400, billingErrorCodes.currencyNotSupported);
    }
    if (code === billingErrorCodes.currencyMismatch) {
      return jsonError("Displayed price does not match the active checkout price.", 409, billingErrorCodes.currencyMismatch);
    }
    throw error;
  }
});
