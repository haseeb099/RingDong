import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { eq } from "drizzle-orm";

import { billingAccounts, billingTransactions, businesses } from "@lobbystack/db";

import adminCopy from "../public/locales/en/admin.json" with { type: "json" };

import { completeSignupEmailVerification, isolateAuthRateLimit } from "./fixtures/email-verification";
import { migrator, password, removeFixtures, signUpOwner } from "./fixtures/full-stack";

const PLATFORM_ADMIN_EMAILS = [
  "platform-admin-e2e-0@example.invalid",
  "platform-admin-e2e-1@example.invalid",
  "platform-admin-e2e-2@example.invalid",
];

test("platform super-admin console lists customer workspaces, enforces authorization, suspends and reactivates a workspace, and serves security.txt", async ({ browser, request, baseURL }, testInfo) => {
  test.setTimeout(120_000);
  const platformAdminEmail = PLATFORM_ADMIN_EMAILS[testInfo.retry] ?? PLATFORM_ADMIN_EMAILS[0]!;
  const database = migrator();
  const fixtures = { emails: [platformAdminEmail] as string[], businessIds: [] as string[] };

  // Clean up any stale platform-admin user from an interrupted local run first.
  await removeFixtures(database, { emails: [platformAdminEmail], businessIds: [] });

  const customerContext = await browser.newContext({ locale: "en" });
  const adminContext = await browser.newContext({ locale: "en" });

  try {
    // 1. RFC 9116 /.well-known/security.txt is served with the configured contact.
    const securityTxt = await request.get(`${baseURL}/.well-known/security.txt`);
    expect(securityTxt.status()).toBe(200);
    expect(await securityTxt.text()).toContain("Contact: mailto:security@ringtoz.test");

    // 2. Ordinary customer owner creates a workspace and is denied access to /api/platform/*.
    const customerPage = await customerContext.newPage();
    const customer = await signUpOwner(database, customerPage, testInfo, "platform-customer");
    fixtures.emails.push(customer.email);
    fixtures.businessIds.push(customer.businessId);

    // Seed GBP subscription + GBP and EUR settled orders so /platform verifies per-currency & FX reporting.
    await database.db
      .insert(billingAccounts)
      .values({
        businessId: customer.businessId,
        billingKey: `business:${customer.businessId}`,
        plan: "starter",
        currency: "GBP",
        recurringAmountMinor: 2500,
        billingInterval: "monthly",
        subscriptionState: "active",
      })
      .onConflictDoUpdate({
        target: billingAccounts.businessId,
        set: {
          plan: "starter",
          currency: "GBP",
          recurringAmountMinor: 2500,
          billingInterval: "monthly",
          subscriptionState: "active",
        },
      });
    await database.db.insert(billingTransactions).values([
      {
        businessId: customer.businessId,
        kind: "order",
        sourceId: `ord_e2e_gbp_${randomUUID()}`,
        status: "paid",
        amountCents: 2500,
        refundedAmountCents: 0,
        subtotalAmountMinor: 2500,
        taxAmountMinor: 0,
        currency: "gbp",
        occurredAt: new Date(),
      },
      {
        businessId: customer.businessId,
        kind: "order",
        sourceId: `ord_e2e_eur_${randomUUID()}`,
        status: "paid",
        amountCents: 9900,
        refundedAmountCents: 0,
        subtotalAmountMinor: 9900,
        taxAmountMinor: 0,
        currency: "eur",
        occurredAt: new Date(),
      },
    ]);

    const customerOverviewRes = await customerPage.request.get(`${baseURL}/api/platform/overview`);
    expect(customerOverviewRes.status()).toBe(403);

    const customerSuspendRes = await customerPage.request.post(
      `${baseURL}/api/platform/businesses/${customer.businessId}/suspension`,
      {
        headers: {
          "content-type": "application/json",
          origin: baseURL!,
          "sec-fetch-site": "same-origin",
        },
        data: { suspended: true, reason: "Unauthorized attempt" },
      },
    );
    expect(customerSuspendRes.status()).toBe(403);

    const activeResBefore = await customerPage.request.get(`${baseURL}/api/team`, {
      headers: { "x-business-id": customer.businessId },
    });
    expect(activeResBefore.status()).toBe(200);

    // 3. Verified allowlisted platform super-admin signs up and opens /platform.
    const adminPage = await adminContext.newPage();
    await adminPage.addInitScript(() => localStorage.setItem("ringtoz.locale", "en"));
    await isolateAuthRateLimit(adminPage, platformAdminEmail, testInfo);
    await adminPage.goto("/en/signup");
    await adminPage.locator('input[type="email"]').fill(platformAdminEmail);
    await adminPage.locator('input[type="password"]').fill(password);
    const signedUp = adminPage.waitForResponse(
      (res) => res.url().endsWith("/api/auth/sign-up/email") && res.request().method() === "POST",
    );
    await adminPage.locator('button[type="submit"]').click();
    expect((await signedUp).ok()).toBe(true);
    await completeSignupEmailVerification(adminPage, platformAdminEmail, password);

    await adminPage.goto("/platform");
    await expect(adminPage.getByRole("heading", { level: 1, name: adminCopy.title, exact: true })).toBeVisible();

    // Verify Billing tab shows separate native GBP and EUR buckets plus consolidated FX reporting.
    await adminPage.getByRole("tab", { name: adminCopy.tabs.billing, exact: true }).click();
    await expect(adminPage.getByRole("heading", { name: adminCopy.sections.revenueByCurrency, exact: true })).toBeVisible();
    await expect(adminPage.getByRole("heading", { name: adminCopy.sections.consolidatedRevenue, exact: true })).toBeVisible();
    await expect(adminPage.getByRole("cell", { name: "GBP", exact: true })).toBeVisible();
    await expect(adminPage.getByRole("cell", { name: "EUR", exact: true })).toBeVisible();
    await adminPage.getByRole("tab", { name: adminCopy.tabs.businesses, exact: true }).click();

    // Filter to the newly created customer workspace and suspend it through the UI.
    await adminPage.getByPlaceholder(adminCopy.search.placeholder).fill(customer.businessName);
    const row = adminPage.locator("tr", { hasText: customer.businessName });
    await expect(row).toBeVisible();
    await row.getByRole("button", { name: adminCopy.actions.suspend, exact: true }).click();

    const dialog = adminPage.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.locator("input").fill("Automated E2E suspension check");
    await dialog.getByRole("button", { name: adminCopy.actions.confirmSuspend, exact: true }).click();
    await expect(dialog).toBeHidden();

    await expect.poll(async () => {
      const [biz] = await database.db.select({ status: businesses.status }).from(businesses).where(eq(businesses.id, customer.businessId));
      return biz?.status;
    }).toBe("suspended");

    // Suspended customer workspace is blocked from workspace APIs immediately.
    const blockedRes = await customerPage.request.get(`${baseURL}/api/team`, {
      headers: { "x-business-id": customer.businessId },
    });
    expect([400, 403]).toContain(blockedRes.status());

    // Reactivate the workspace from /platform and verify status returns to active.
    await expect(row.getByRole("button", { name: adminCopy.actions.reactivate, exact: true })).toBeVisible();
    await row.getByRole("button", { name: adminCopy.actions.reactivate, exact: true }).click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: adminCopy.actions.confirmReactivate, exact: true }).click();
    await expect(dialog).toBeHidden();

    await expect.poll(async () => {
      const [biz] = await database.db.select({ status: businesses.status }).from(businesses).where(eq(businesses.id, customer.businessId));
      return biz?.status;
    }).toBe("active");

    const activeResAfter = await customerPage.request.get(`${baseURL}/api/team`, {
      headers: { "x-business-id": customer.businessId },
    });
    expect(activeResAfter.status()).toBe(200);
  } finally {
    await Promise.all([customerContext.close(), adminContext.close()]);
    await removeFixtures(database, fixtures);
    await database.pool.end();
  }
});
