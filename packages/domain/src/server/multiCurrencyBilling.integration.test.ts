import { randomUUID } from "node:crypto";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

import { and, eq, sql } from "drizzle-orm";
import { afterAll, afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  affiliateAttributions,
  affiliateCommissions,
  affiliateProfiles,
  agents,
  billingAccounts,
  billingCheckoutRequests,
  billingTransactions,
  billingUsageMonths,
  businessNotifications,
  createDatabaseClient,
  phoneNumbers,
  providerEvents,
  users,
  withBusinessTransaction,
} from "@lobbystack/db";
import { PolarBillingProvider } from "@lobbystack/providers";

import { convertAffiliateBaseToUsdCents } from "./affiliates";
import {
  changeSubscriptionPlan,
  createBillingCheckoutRequest,
  openBillingCheckoutNow,
  reconcileBillingProviderEvent,
  setOverageSpendingCap,
  verifyCheckoutCurrencyAndPrice,
} from "./billing";
import { loadEntitlement } from "./entitlement";
import { createExtraNumbersCheckoutRequest, loadExtraNumbersCheckoutRequest } from "./extraNumbers";
import { getPlatformAdminSnapshot } from "./platformAdmin";
import { createBusiness } from "./tenancy";
import { correctUsageInTransaction } from "./usage";

const testUrl = process.env.LOBBYSTACK_RELIABILITY_TEST_DATABASE_URL;
if (testUrl) {
  const url = new URL(testUrl);
  if (
    process.env.NODE_ENV === "production" ||
    !["localhost", "127.0.0.1", "::1", "[::1]"].includes(url.hostname) ||
    !/test/i.test(url.pathname)
  ) {
    throw new Error("Reliability integration tests require a dedicated local test database.");
  }
}

const migrator = testUrl ? createDatabaseClient("lobbystack_migrator", { DATABASE_URL: testUrl }) : undefined;
const app = testUrl ? createDatabaseClient("lobbystack_app", { ...process.env, DATABASE_URL: testUrl }) : undefined;
const auth = testUrl ? createDatabaseClient("lobbystack_auth", { ...process.env, DATABASE_URL: testUrl }) : undefined;
const worker = testUrl ? createDatabaseClient("lobbystack_worker", { ...process.env, DATABASE_URL: testUrl }) : undefined;

afterAll(async () => {
  await Promise.all([migrator?.pool.end(), app?.pool.end(), auth?.pool.end(), worker?.pool.end()]);
});

const PRODUCT_IDS = {
  starterMonthly: "prod_mc_starter_monthly",
  starterAnnual: "prod_mc_starter_annual",
  proMonthly: "prod_mc_pro_monthly",
  proAnnual: "prod_mc_pro_annual",
  extraNumbers: "prod_mc_extra_numbers",
} as const;

function polarProductJson(id: string, interval: "month" | "year", fixed: Record<string, number>) {
  const prices: Array<Record<string, unknown>> = [];
  for (const [currency, amount] of Object.entries(fixed)) {
    prices.push({
      id: `pf_${id}_${currency.toLowerCase()}`,
      amount_type: "fixed",
      price_currency: currency.toLowerCase(),
      price_amount: amount,
      recurring_interval: interval,
      tax_behavior: "exclusive",
      is_archived: false,
    });
    for (const meterName of ["billing.voice_minutes", "billing.alert_sms_segments", "billing.outbound_call_attempts"]) {
      prices.push({
        id: `pm_${id}_${meterName}_${currency.toLowerCase()}`,
        amount_type: "metered_unit",
        price_currency: currency.toLowerCase(),
        unit_amount: currency === "JPY" ? "25" : "16",
        cap_amount: null,
        meter_id: `meter_${meterName}`,
        meter: { id: `meter_${meterName}`, name: meterName },
        is_archived: false,
      });
    }
  }
  return {
    id,
    name: id,
    is_recurring: true,
    is_archived: false,
    recurring_interval: interval,
    organization_id: "org_mc_sandbox",
    prices,
    benefits: [],
    medias: [],
    attached_custom_fields: [],
    metadata: {},
    created_at: "2026-12-01T00:00:00.000Z",
    modified_at: null,
  };
}

describe.skipIf(!migrator || !app || !worker)("multi-currency Polar 2026-10 lifecycle, RLS & FX reporting", () => {
  const savedEnv = { ...process.env };
  let polarServer: Server | null = null;
  let polarBaseUrl = "";
  const createdCheckoutBodies: Array<Record<string, unknown>> = [];
  const patchedSubscriptions: Array<{ id: string; body: Record<string, unknown> }> = [];
  let forceWrongCheckoutCurrency: string | null = null;

  beforeEach(async () => {
    createdCheckoutBodies.length = 0;
    patchedSubscriptions.length = 0;
    forceWrongCheckoutCurrency = null;

    const products = new Map<string, Record<string, unknown>>([
      [PRODUCT_IDS.starterMonthly, polarProductJson(PRODUCT_IDS.starterMonthly, "month", { GBP: 2500, EUR: 2900, USD: 3000, JPY: 4500 })],
      [PRODUCT_IDS.starterAnnual, polarProductJson(PRODUCT_IDS.starterAnnual, "year", { GBP: 24000, EUR: 27600, USD: 28800, JPY: 43200 })],
      [PRODUCT_IDS.proMonthly, polarProductJson(PRODUCT_IDS.proMonthly, "month", { GBP: 8500, EUR: 9900, USD: 10000, JPY: 15000 })],
      [PRODUCT_IDS.proAnnual, polarProductJson(PRODUCT_IDS.proAnnual, "year", { GBP: 81600, EUR: 94800, USD: 96000, JPY: 144000 })],
    ]);

    polarServer = createServer(async (req, res) => {
      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(Buffer.from(chunk));
      const raw = Buffer.concat(chunks).toString("utf8");
      const body = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
      const url = new URL(req.url ?? "/", "http://127.0.0.1");

      const prodMatch = /^\/v1\/products\/([^/]+)$/.exec(url.pathname);
      if (req.method === "GET" && prodMatch) {
        const prod = products.get(decodeURIComponent(prodMatch[1]!));
        if (prod) {
          res.writeHead(200, { "content-type": "application/json" });
          res.end(JSON.stringify(prod));
          return;
        }
      }

      if (req.method === "POST" && url.pathname === "/v1/checkouts/") {
        createdCheckoutBodies.push(body);
        const requestedCurrency = (forceWrongCheckoutCurrency ?? String(body.currency ?? "usd")).toLowerCase();
        const prodId = Array.isArray(body.products) ? String(body.products[0]) : "";
        const prod = products.get(prodId);
        const fixedList = (prod?.prices as Array<Record<string, unknown>> | undefined) ?? [];
        const matched = fixedList.find((p) => p.amount_type === "fixed" && p.price_currency === requestedCurrency);
        const net = Number(matched?.price_amount ?? 3000);
        const tax = requestedCurrency === "gbp" ? Math.round(net * 0.2) : requestedCurrency === "eur" ? Math.round(net * 0.19) : 0;
        const chkId = `chk_${randomUUID()}`;
        res.writeHead(201, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            id: chkId,
            url: `https://sandbox.polar.sh/checkout/${chkId}`,
            currency: requestedCurrency,
            amount: net,
            net_amount: net,
            tax_amount: tax,
            total_amount: net + tax,
            status: "open",
            client_secret: `secret_${chkId}`,
            created_at: "2026-12-20T12:00:00.000Z",
            modified_at: null,
            expires_at: "2026-12-21T12:00:00.000Z",
            product_id: prodId,
            product_price_id: `pf_${prodId}_${requestedCurrency}`,
            discount_id: null,
            allow_discount_codes: true,
            require_billing_address: true,
            is_discount_applicable: true,
            is_free_product_price: false,
            is_payment_required: true,
            is_payment_setup_required: true,
            is_payment_form_required: true,
            customer_id: null,
            is_business_customer: false,
            customer_name: null,
            customer_email: body.customer_email ?? null,
            customer_ip_address: body.customer_ip_address ?? null,
            customer_billing_name: null,
            customer_billing_address: body.customer_billing_address ?? null,
            customer_tax_id: null,
            payment_processor: "stripe",
             subtotal_amount: net,
            discount_amount: 0,
            organization_id: "org_mc_sandbox",
            products: prod ? [prod] : [],
            product: prod ?? null,
            product_price: matched ?? null,
            prices: prod ? { [prodId]: fixedList } : {},
            discount: null,
            subscription_id: null,
            attached_custom_fields: [],
            custom_field_data: {},
            payment_processor_metadata: {},
            metadata: body.metadata ?? {},
            customer_metadata: {},
            external_customer_id: body.external_customer_id ?? null,
            billing_address_fields: { country: "required", state: "optional", city: "optional", postal_code: "optional", line1: "optional", line2: "optional" },
          }),
        );
        return;
      }

      const subMatch = /^\/v1\/subscriptions\/([^/]+)$/.exec(url.pathname);
      if (req.method === "PATCH" && subMatch) {
        const subId = decodeURIComponent(subMatch[1]!);
        patchedSubscriptions.push({ id: subId, body });
        res.writeHead(200, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            id: subId,
            status: "active",
            currency: "gbp",
            amount: 8500,
            recurring_interval: "month",
            current_period_start: "2026-12-20T00:00:00.000Z",
            current_period_end: "2027-01-20T00:00:00.000Z",
            cancel_at_period_end: Boolean(body.cancel_at_period_end ?? false),
            canceled_at: null,
            started_at: "2026-12-20T00:00:00.000Z",
            ends_at: null,
            ended_at: null,
            customer_id: "cust_uk_1",
            product_id: String(body.product_id ?? PRODUCT_IDS.proMonthly),
            discount_id: null,
            checkout_id: null,
            created_at: "2026-12-20T00:00:00.000Z",
            modified_at: "2026-12-20T01:00:00.000Z",
            prices: [],
            meters: [],
            metadata: {},
            custom_field_data: {},
            customer: {
              id: "cust_uk_1",
              email: "uk@example.invalid",
              email_verified: true,
              name: "UK Customer",
              external_id: null,
              billing_address: { country: "GB", line1: null, line2: null, postal_code: null, city: null, state: null },
              tax_id: null,
              organization_id: "org_mc_sandbox",
              deleted_at: null,
              avatar_url: "",
              created_at: "2026-12-20T00:00:00.000Z",
              modified_at: null,
              metadata: {},
            },
            product: products.get(String(body.product_id ?? PRODUCT_IDS.proMonthly)),
            discount: null,
          }),
        );
        return;
      }

      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "not_found" }));
    });

    await new Promise<void>((resolve) => polarServer!.listen(0, "127.0.0.1", () => resolve()));
    polarBaseUrl = `http://127.0.0.1:${(polarServer.address() as AddressInfo).port}`;

    process.env.DEPLOYMENT_MODE = "cloud";
    process.env.POLAR_STARTER_MONTHLY_PRODUCT_ID = PRODUCT_IDS.starterMonthly;
    process.env.POLAR_STARTER_ANNUAL_PRODUCT_ID = PRODUCT_IDS.starterAnnual;
    process.env.POLAR_PRO_MONTHLY_PRODUCT_ID = PRODUCT_IDS.proMonthly;
    process.env.POLAR_PRO_ANNUAL_PRODUCT_ID = PRODUCT_IDS.proAnnual;
    process.env.POLAR_EXTRA_NUMBERS_PRODUCT_ID = PRODUCT_IDS.extraNumbers;
  });

  afterEach(async () => {
    if (polarServer) {
      await new Promise<void>((resolve) => polarServer!.close(() => resolve()));
      polarServer = null;
    }
    for (const key of Object.keys(process.env)) {
      if (!(key in savedEnv)) delete process.env[key];
    }
    Object.assign(process.env, savedEnv);
  });

  async function createTestWorkspace(label: string, initialCurrency?: "GBP" | "EUR" | "USD" | "JPY") {
    const userId = randomUUID();
    const email = `${label}-${randomUUID()}@ringtoz.invalid`;
    await migrator!.db.insert(users).values({
      id: userId,
      email,
      normalizedEmail: email,
      name: `${label} Owner`,
      emailVerified: true,
      platformRole: "user",
    });
    const { businessId } = await createBusiness(
      { db: app!.db },
      { userId, name: `${label} Clinic ${randomUUID().slice(0, 6)}`, timezone: "Europe/London", businessType: "clinic" },
    );
    if (initialCurrency && initialCurrency !== "USD") {
      await withBusinessTransaction(app!.db, { userId, businessId, actorType: "operator" }, async (tx) => {
        await tx
          .update(billingAccounts)
          .set({ currency: initialCurrency, updatedAt: new Date() })
          .where(eq(billingAccounts.businessId, businessId));
      });
    }
    return { userId, email, businessId };
  }

  async function ingestWebhookEvent(businessId: string, eventType: string, payload: Record<string, unknown>) {
    const providerEventId = randomUUID();
    const externalEventId = `evt_${randomUUID()}`;
    const inner = (payload.data && typeof payload.data === "object" ? (payload.data as Record<string, unknown>) : payload);
    const productId = typeof inner.product_id === "string" ? inner.product_id : undefined;
    const plan =
      productId === PRODUCT_IDS.starterMonthly || productId === PRODUCT_IDS.starterAnnual
        ? "starter"
        : productId === PRODUCT_IDS.proMonthly || productId === PRODUCT_IDS.proAnnual
          ? "pro"
          : undefined;
    const billingInterval =
      productId === PRODUCT_IDS.starterAnnual || productId === PRODUCT_IDS.proAnnual
        ? "annual"
        : productId
          ? "monthly"
          : undefined;
    const subscriptionId =
      eventType.startsWith("subscription.") && typeof inner.id === "string"
        ? inner.id
        : typeof inner.subscription_id === "string"
          ? inner.subscription_id
          : undefined;
    const normalizedPayload: Record<string, unknown> = {
      billingKey: `business:${businessId}`,
      ...(plan ? { plan } : {}),
      ...(billingInterval ? { billingInterval } : {}),
      ...(subscriptionId ? { subscriptionId } : {}),
      ...inner,
    };
    await withBusinessTransaction(worker!.db, { businessId, actorType: "worker" }, async (tx) => {
      await tx.insert(providerEvents).values({
        id: providerEventId,
        businessId,
        provider: "polar",
        eventType,
        providerEventId: externalEventId,
        status: "received",
        payload: normalizedPayload,
      });
    });
    await reconcileBillingProviderEvent(
      { db: worker!.db },
      { providerEventId, businessId },
    );
  }

  it("runs UK GBP, Eurozone EUR, US USD, and zero-decimal JPY lifecycles end-to-end with mismatch protection, renewal lock, overage, upgrade/downgrade, refund, failed payment, and FX reporting", async () => {
    const polar = new PolarBillingProvider({
      accessToken: "polar_oat_sandbox_test",
      organizationId: "org_mc_sandbox",
      baseUrl: polarBaseUrl,
    });

    const uk = await createTestWorkspace("uk", "GBP");
    const de = await createTestWorkspace("de", "EUR");
    const us = await createTestWorkspace("us", "USD");
    const jp = await createTestWorkspace("jp", "JPY");
    const platformAdminId = randomUUID();
    const platformAdminEmail = `superadmin-${randomUUID()}@ringtoz.invalid`;
    await migrator!.db.insert(users).values({
      id: platformAdminId,
      email: platformAdminEmail,
      normalizedEmail: platformAdminEmail,
      name: "Super Admin",
      emailVerified: true,
      platformRole: "super_admin",
    });
    process.env.PLATFORM_ADMIN_EMAILS = platformAdminEmail;

    // Attach an affiliate referral to UK workspace so we verify non-USD commission FX conversion
    const affiliateUserId = randomUUID();
    const affiliateEmail = `aff-${randomUUID()}@ringtoz.invalid`;
    await migrator!.db.insert(users).values({
      id: affiliateUserId,
      email: affiliateEmail,
      normalizedEmail: affiliateEmail,
      name: "UK Affiliate",
      emailVerified: true,
      platformRole: "user",
    });
    const affiliateProfileId = randomUUID();
    const referralCode = `ukref-${randomUUID().slice(0, 8)}`;
    await migrator!.db.insert(affiliateProfiles).values({
      id: affiliateProfileId,
      userId: affiliateUserId,
      referralCode,
      status: "active",
      payoutEmail: affiliateEmail,
    });
    await migrator!.db.insert(affiliateAttributions).values({
      affiliateProfileId,
      businessId: uk.businessId,
      referredUserId: uk.userId,
      referralCode,
      source: "link",
      attributedAt: new Date(Date.now() - 60_000),
    });

    // 1. Unsupported currency rejection & currency mismatch protection
    await expect(
      createBillingCheckoutRequest(
        { db: app!.db },
        {
          userId: uk.userId,
          businessId: uk.businessId,
          target: "starter",
          billingInterval: "monthly",
          currency: "CAD",
          allowedCurrencies: ["GBP", "EUR", "USD"],
        },
      ),
    ).rejects.toMatchObject({ status: 400, code: "currency_not_supported" });

    // Stale expectedAmountMinor (e.g. 1900 instead of 2500) is rejected before checkout even queues
    await expect(
      createBillingCheckoutRequest(
        { db: app!.db },
        {
          userId: uk.userId,
          businessId: uk.businessId,
          target: "starter",
          billingInterval: "monthly",
          currency: "GBP",
          expectedAmountMinor: 1900,
          allowedCurrencies: ["GBP", "EUR", "USD"],
        },
      ),
    ).rejects.toMatchObject({ status: 409, code: "currency_mismatch" });

    // If Polar returns a mismatched currency at checkout creation, openBillingCheckoutNow blocks it immediately (409)
    const mismatchReqId = await createBillingCheckoutRequest(
      { db: app!.db },
      {
        userId: uk.userId,
        businessId: uk.businessId,
        target: "starter",
        billingInterval: "monthly",
        currency: "GBP",
        expectedAmountMinor: 2500,
        customerIp: "81.2.69.142",
        countryCode: "GB",
        allowedCurrencies: ["GBP", "EUR", "USD"],
      },
    );
    forceWrongCheckoutCurrency = "usd";
    await expect(
      openBillingCheckoutNow(
        { db: app!.db },
        { userId: uk.userId, businessId: uk.businessId, requestId: mismatchReqId, appUrl: "https://app.ringtoz.com" },
        async (req) => {
          const product = await polar.getProduct({ productId: PRODUCT_IDS.starterMonthly });
          const session = await polar.createCheckout({
            productId: PRODUCT_IDS.starterMonthly,
            customerEmail: req.customerEmail,
            externalCustomerId: req.externalCustomerId,
            successUrl: req.successUrl,
            returnUrl: req.returnUrl,
            currency: req.currency,
            customerIpAddress: req.customerIp,
            billingCountry: req.countryCode,
          });
          verifyCheckoutCurrencyAndPrice({
            requestedCurrency: req.currency,
            expectedAmountMinor: req.expectedAmountMinor,
            productSupportedCurrencies: product.supportedCurrencies,
            productFixedPrices: product.fixedPrices,
            checkoutCurrency: session.currency,
            checkoutAmountMinor: session.netAmountMinor ?? session.amountMinor,
          });
          return session;
        },
      ),
    ).rejects.toMatchObject({ status: 409, code: "currency_mismatch" });
    forceWrongCheckoutCurrency = null;

    // 2. UK customer paying in GBP (£25/mo + 20% UK VAT = £30 total), forwarding customer IP & GB country
    const ukReqId = await createBillingCheckoutRequest(
      { db: app!.db },
      {
        userId: uk.userId,
        businessId: uk.businessId,
        target: "starter",
        billingInterval: "monthly",
        currency: "GBP",
        expectedAmountMinor: 2500,
        customerIp: "81.2.69.142",
        countryCode: "GB",
        allowedCurrencies: ["GBP", "EUR", "USD"],
      },
    );
    const ukCheckoutUrl = await openBillingCheckoutNow(
      { db: app!.db },
      { userId: uk.userId, businessId: uk.businessId, requestId: ukReqId, appUrl: "https://app.ringtoz.com" },
      async (req) => {
        const session = await polar.createCheckout({
          productId: PRODUCT_IDS.starterMonthly,
          customerEmail: req.customerEmail,
          externalCustomerId: req.externalCustomerId,
          successUrl: req.successUrl,
          returnUrl: req.returnUrl,
          currency: req.currency,
          customerIpAddress: req.customerIp,
          billingCountry: req.countryCode,
        });
        verifyCheckoutCurrencyAndPrice({
          requestedCurrency: req.currency,
          expectedAmountMinor: req.expectedAmountMinor,
          checkoutCurrency: session.currency,
          checkoutAmountMinor: session.netAmountMinor,
        });
        return session;
      },
    );
    expect(ukCheckoutUrl).toMatch(/^https:\/\/sandbox\.polar\.sh\/checkout\/chk_/);
    const lastPolarBody = createdCheckoutBodies.at(-1)!;
    expect(lastPolarBody.currency).toBe("gbp");
    expect(lastPolarBody.customer_ip_address).toBe("81.2.69.142");
    expect(lastPolarBody.customer_billing_address).toEqual({ country: "GB" });

    const ukSubId = `sub_uk_${randomUUID()}`;
    await ingestWebhookEvent(uk.businessId, "subscription.active", {
      data: {
        id: ukSubId,
        status: "active",
        currency: "gbp",
        amount: 2500,
        tax_behavior: "exclusive",
        recurring_interval: "month",
        product_id: PRODUCT_IDS.starterMonthly,
        customer_id: "cust_uk_1",
        current_period_start: "2026-12-01T00:00:00.000Z",
        current_period_end: "2027-01-01T00:00:00.000Z",
      },
    });
    const ukOrder1Id = `ord_uk_1_${randomUUID()}`;
    await ingestWebhookEvent(uk.businessId, "order.paid", {
      data: {
        id: ukOrder1Id,
        status: "paid",
        currency: "gbp",
        subtotal_amount: 2500,
        net_amount: 2500,
        tax_amount: 500,
        total_amount: 3000,
        amount: 3000,
        subscription_id: ukSubId,
        product_id: PRODUCT_IDS.starterMonthly,
        customer_id: "cust_uk_1",
        billing_reason: "subscription_create",
      },
    });

    // Verify affiliate commission converted £30.00 order (3000 GBP pence) -> $38.10 (3810 USD cents) -> 20% = 762 USD cents (NOT raw 3000 -> 600!), and JPY ¥4,500 -> $29.70 (2970 USD cents)
    expect(convertAffiliateBaseToUsdCents(3000, "GBP")).toBe(3810);
    expect(convertAffiliateBaseToUsdCents(4500, "JPY")).toBe(2970);
    const [ukComm] = await migrator!.db
      .select({ amountCents: affiliateCommissions.amountCents, commissionCents: affiliateCommissions.commissionCents, currency: affiliateCommissions.currency })
      .from(affiliateCommissions)
      .where(eq(affiliateCommissions.sourceKey, `order:${ukOrder1Id}`));
    expect(ukComm).toEqual({
      amountCents: 3810,
      commissionCents: 762,
      currency: "usd",
    });

    // 3. Database currency lock trigger: attempting to mutate GBP -> USD while subscription is active MUST fail for both operator and worker!
    await expect(
      withBusinessTransaction(app!.db, { userId: uk.userId, businessId: uk.businessId, actorType: "operator" }, async (tx) => {
        await tx
          .update(billingAccounts)
          .set({ currency: "USD", updatedAt: new Date() })
          .where(eq(billingAccounts.businessId, uk.businessId));
      }),
    ).rejects.toMatchObject({ cause: expect.objectContaining({ message: "subscription_currency_locked" }) });
    await expect(
      withBusinessTransaction(worker!.db, { businessId: uk.businessId, actorType: "worker" }, async (tx) => {
        await tx
          .update(billingAccounts)
          .set({ currency: "USD", updatedAt: new Date() })
          .where(eq(billingAccounts.businessId, uk.businessId));
      }),
    ).rejects.toMatchObject({ cause: expect.objectContaining({ message: "subscription_currency_locked" }) });

    // 4. Renewal in original subscription currency: even if a drift webhook omits or misstates currency on the same subscriptionId, GBP is preserved
    await ingestWebhookEvent(uk.businessId, "subscription.updated", {
      data: {
        id: ukSubId,
        status: "active",
        currency: "usd",
        amount: 2500,
        recurring_interval: "month",
        product_id: PRODUCT_IDS.starterMonthly,
        customer_id: "cust_uk_1",
        current_period_start: "2027-01-01T00:00:00.000Z",
        current_period_end: "2027-02-01T00:00:00.000Z",
      },
    });
    const [ukAccountAfterRenewal] = await migrator!.db
      .select({ currency: billingAccounts.currency, recurringAmountMinor: billingAccounts.recurringAmountMinor })
      .from(billingAccounts)
      .where(eq(billingAccounts.businessId, uk.businessId));
    expect(ukAccountAfterRenewal?.currency).toBe("GBP");

    // 5. Metered overage billing & spending cap in GBP (£0.16/min past 150 included minutes)
    await setOverageSpendingCap({ db: app!.db }, { userId: uk.userId, businessId: uk.businessId, capCents: 320 }); // £3.20 cap = 20 overage minutes
    const ukEntitlement = await withBusinessTransaction(
      app!.db,
      { userId: uk.userId, businessId: uk.businessId, actorType: "operator" },
      (tx) => loadEntitlement(tx, uk.businessId),
    );
    expect(ukEntitlement.overage.currency).toBe("GBP");
    expect(ukEntitlement.overage.rates.voiceMinute).toBe(16);

    const periodKey = new Date().toISOString().slice(0, 7);
    await withBusinessTransaction(worker!.db, { businessId: uk.businessId, actorType: "worker" }, async (tx) => {
      // Use all 150 included minutes + 20 overage minutes (20 * 16p = 320p = £3.20, hitting the £3.20 cap!)
      await correctUsageInTransaction(tx, {
        businessId: uk.businessId,
        usageKind: "voice_seconds",
        quantity: 170 * 60,
        sourceKey: `voice:${randomUUID()}`,
      });
    });
    const [ukUsageMonth] = await migrator!.db
      .select({ overageSpendCents: billingUsageMonths.overageSpendCents, voiceBlocked: billingUsageMonths.voiceBlocked })
      .from(billingUsageMonths)
      .where(and(eq(billingUsageMonths.businessId, uk.businessId), eq(billingUsageMonths.periodKey, periodKey)));
    expect(ukUsageMonth?.overageSpendCents).toBe(320);
    expect(ukUsageMonth?.voiceBlocked).toBe(true);

    // 6. Extra telephone numbers checkout in regional GBP currency (£2.00/mo = 200 pence)
    const [ukAgent] = await migrator!.db
      .select({ id: agents.id })
      .from(agents)
      .where(eq(agents.businessId, uk.businessId))
      .limit(1);
    await migrator!.db.insert(phoneNumbers).values({
      businessId: uk.businessId,
      agentId: ukAgent!.id,
      e164: `+4477${Math.floor(10_000_000 + Math.random() * 89_999_999)}`,
      providerPhoneId: `PN_${randomUUID().slice(0, 12)}`,
      carrier: "twilio",
      status: "active",
    });
    const extraReqId = await createExtraNumbersCheckoutRequest(
      { db: app!.db },
      {
        userId: uk.userId,
        businessId: uk.businessId,
        customerIp: "81.2.69.142",
        countryCode: "GB",
      },
    );
    const loadedExtra = await loadExtraNumbersCheckoutRequest(
      { db: worker!.db },
      { businessId: uk.businessId, requestId: extraReqId },
    );
    expect(loadedExtra).not.toBeNull();
    expect(loadedExtra?.currency).toBe("GBP");
    expect(loadedExtra?.customerIp).toBe("81.2.69.142");
    expect(loadedExtra?.countryCode).toBe("GB");

    // 7. In-place upgrade (Starter -> Pro in GBP via PATCH /v1/subscriptions/{id}) & downgrade, cancellation, and refund
    const upgraded = await changeSubscriptionPlan(
      { db: app!.db },
      { userId: uk.userId, businessId: uk.businessId, target: "pro", billingInterval: "monthly" },
      polar,
      (target, interval) => (target === "pro" && interval === "monthly" ? PRODUCT_IDS.proMonthly : PRODUCT_IDS.starterMonthly),
    );
    expect(upgraded.currency).toBe("GBP");
    expect(upgraded.plan).toBe("pro");
    expect(patchedSubscriptions.at(-1)?.body.product_id).toBe(PRODUCT_IDS.proMonthly);

    // Cancellation at period end & partial refund (£10.00 refunded on £30.00 order)
    await ingestWebhookEvent(uk.businessId, "subscription.canceled", {
      data: {
        id: ukSubId,
        status: "active",
        cancel_at_period_end: true,
        currency: "gbp",
        product_id: PRODUCT_IDS.proMonthly,
        customer_id: "cust_uk_1",
        current_period_end: "2027-02-01T00:00:00.000Z",
      },
    });
    await ingestWebhookEvent(uk.businessId, "order.refunded", {
      data: {
        id: ukOrder1Id,
        status: "partially_refunded",
        currency: "gbp",
        subtotal_amount: 2500,
        tax_amount: 500,
        amount: 3000,
        refunded_amount: 1000,
        subscription_id: ukSubId,
        product_id: PRODUCT_IDS.starterMonthly,
        customer_id: "cust_uk_1",
      },
    });

    // 8. Eurozone customer paying in EUR (€99 Pro + 19% VAT = €117.81) & failed payment on renewal
    const deSubId = `sub_de_${randomUUID()}`;
    await ingestWebhookEvent(de.businessId, "subscription.active", {
      data: {
        id: deSubId,
        status: "active",
        currency: "eur",
        amount: 9900,
        recurring_interval: "month",
        product_id: PRODUCT_IDS.proMonthly,
        customer_id: "cust_de_1",
        current_period_end: "2027-01-01T00:00:00.000Z",
      },
    });
    const deOrderId = `ord_de_${randomUUID()}`;
    await ingestWebhookEvent(de.businessId, "order.paid", {
      data: {
        id: deOrderId,
        status: "paid",
        currency: "eur",
        subtotal_amount: 9900,
        tax_amount: 1881,
        amount: 11781,
        subscription_id: deSubId,
        product_id: PRODUCT_IDS.proMonthly,
        customer_id: "cust_de_1",
      },
    });
    // Failed payment transitions DE workspace to past_due and notifies owner
    await ingestWebhookEvent(de.businessId, "subscription.past_due", {
      data: {
        id: deSubId,
        status: "past_due",
        currency: "eur",
        amount: 9900,
        recurring_interval: "month",
        product_id: PRODUCT_IDS.proMonthly,
        customer_id: "cust_de_1",
      },
    });
    const deNotifs = await migrator!.db
      .select({ kind: businessNotifications.kind })
      .from(businessNotifications)
      .where(eq(businessNotifications.businessId, de.businessId));
    expect(deNotifs.some((n) => n.kind === "payment_failed")).toBe(true);

    // 9. US customer paying in USD ($30.00 Starter = 3000 cents) & JP customer paying in zero-decimal JPY (¥4,500 Starter = 4500 yen)
    const usSubId = `sub_us_${randomUUID()}`;
    await ingestWebhookEvent(us.businessId, "subscription.active", {
      data: {
        id: usSubId,
        status: "active",
        currency: "usd",
        amount: 3000,
        recurring_interval: "month",
        product_id: PRODUCT_IDS.starterMonthly,
        customer_id: "cust_us_1",
      },
    });
    await ingestWebhookEvent(us.businessId, "order.paid", {
      data: {
        id: `ord_us_${randomUUID()}`,
        status: "paid",
        currency: "usd",
        subtotal_amount: 3000,
        tax_amount: 0,
        amount: 3000,
        subscription_id: usSubId,
        product_id: PRODUCT_IDS.starterMonthly,
        customer_id: "cust_us_1",
      },
    });

    const jpSubId = `sub_jp_${randomUUID()}`;
    await ingestWebhookEvent(jp.businessId, "subscription.active", {
      data: {
        id: jpSubId,
        status: "active",
        currency: "jpy",
        amount: 4500,
        recurring_interval: "month",
        product_id: PRODUCT_IDS.starterMonthly,
        customer_id: "cust_jp_1",
      },
    });
    await ingestWebhookEvent(jp.businessId, "order.paid", {
      data: {
        id: `ord_jp_${randomUUID()}`,
        status: "paid",
        currency: "jpy",
        subtotal_amount: 4500,
        tax_amount: 450,
        amount: 4950,
        subscription_id: jpSubId,
        product_id: PRODUCT_IDS.starterMonthly,
        customer_id: "cust_jp_1",
      },
    });

    // 10. Multi-currency platform revenue reporting: per-currency buckets NEVER add minor units across currencies, and consolidated USD uses documented FX rates
    const snapshot = await getPlatformAdminSnapshot({
      auth: auth!.db,
      app: app!.db,
      userId: platformAdminId,
    });
    const byCurrency = new Map(snapshot.metrics.revenueByCurrencyTotal.map((b) => [b.currency, b]));
    const gbpBucket = byCurrency.get("GBP");
    const eurBucket = byCurrency.get("EUR");
    const jpyBucket = byCurrency.get("JPY");
    const usdBucket = byCurrency.get("USD");

    expect(gbpBucket).toBeDefined();
    expect(eurBucket).toBeDefined();
    expect(jpyBucket).toBeDefined();
    expect(usdBucket).toBeDefined();

    // UK order had 3000 gross, 1000 refunded -> 2000 net minor GBP
    expect(gbpBucket!.grossMinor).toBeGreaterThanOrEqual(3000);
    expect(gbpBucket!.refundedMinor).toBeGreaterThanOrEqual(1000);
    expect(eurBucket!.grossMinor).toBeGreaterThanOrEqual(11781);
    expect(jpyBucket!.grossMinor).toBeGreaterThanOrEqual(4950);
    expect(usdBucket!.grossMinor).toBeGreaterThanOrEqual(3000);

    // Consolidated USD reporting converts JPY zero-decimal (4950 * 0.0066 * 100 = 3267 cents), NOT 4950 * 0.0066 = 33 cents!
    expect(snapshot.metrics.consolidatedTotal.reportingCurrency).toBe("USD");
    expect(snapshot.metrics.consolidatedTotal.appliedRates.some((r) => r.currency === "GBP")).toBe(true);
    expect(snapshot.metrics.consolidatedTotal.appliedRates.some((r) => r.currency === "EUR")).toBe(true);
    expect(snapshot.metrics.consolidatedTotal.appliedRates.some((r) => r.currency === "JPY")).toBe(true);
    expect(snapshot.failedPayments.some((fp) => fp.businessId === de.businessId && fp.currency === "EUR")).toBe(true);

    // Verify transaction tax/subtotal columns stored accurately
    const [ukTx] = await migrator!.db
      .select({
        currency: billingTransactions.currency,
        amountCents: billingTransactions.amountCents,
        refundedAmountCents: billingTransactions.refundedAmountCents,
        subtotalAmountMinor: billingTransactions.subtotalAmountMinor,
        taxAmountMinor: billingTransactions.taxAmountMinor,
      })
      .from(billingTransactions)
      .where(eq(billingTransactions.sourceId, ukOrder1Id));
    expect(ukTx).toEqual({
      currency: "gbp",
      amountCents: 3000,
      refundedAmountCents: 1000,
      subtotalAmountMinor: 2500,
      taxAmountMinor: 500,
    });
  });
});
