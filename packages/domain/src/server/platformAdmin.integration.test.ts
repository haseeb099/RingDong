import { randomUUID } from "node:crypto";

import { eq, sql } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";

import {
  auditLogs,
  billingAccounts,
  businesses,
  businessMemberships,
  contacts,
  createDatabaseClient,
  outboxMessages,
  users,
  withBusinessTransaction,
} from "@lobbystack/db";

import { AuthorizationError, requireBusinessMembership } from "../authz";
import { loadEntitlement } from "./entitlement";
import { getPlatformAdminSnapshot, setBusinessSuspensionByPlatformAdmin } from "./platformAdmin";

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

afterAll(async () => {
  await Promise.all([migrator?.pool.end(), app?.pool.end(), auth?.pool.end()]);
});

describe.skipIf(!migrator || !app || !auth)("platformAdmin & cross-tenant RLS security", () => {
  it("enforces cross-tenant RLS isolation, rejects ordinary/unverified users from platform RPCs, and enforces emergency suspension", async () => {
    const suffix = randomUUID();
    const adminUserId = randomUUID();
    const unverifiedAdminId = randomUUID();
    const ownerAId = randomUUID();
    const ownerBId = randomUUID();
    const bizAId = randomUUID();
    const bizBId = randomUUID();
    const contactBId = randomUUID();

    const adminEmail = `ops-${suffix}@ringtoz.invalid`;
    const unverifiedEmail = `unverified-${suffix}@ringtoz.invalid`;
    const ownerAEmail = `owner-a-${suffix}@customer.invalid`;
    const ownerBEmail = `owner-b-${suffix}@customer.invalid`;

    try {
      await migrator!.db.insert(users).values([
        { id: adminUserId, email: adminEmail, normalizedEmail: adminEmail, name: "Platform Ops", emailVerified: true, platformRole: "user" },
        { id: unverifiedAdminId, email: unverifiedEmail, normalizedEmail: unverifiedEmail, name: "Unverified Ops", emailVerified: false, platformRole: "super_admin" },
        { id: ownerAId, email: ownerAEmail, normalizedEmail: ownerAEmail, name: "Owner A", emailVerified: true, platformRole: "user" },
        { id: ownerBId, email: ownerBEmail, normalizedEmail: ownerBEmail, name: "Owner B", emailVerified: true, platformRole: "user" },
      ]);

      await migrator!.db.insert(businesses).values([
        { id: bizAId, slug: `tenant-a-${suffix}`, name: `Tenant Alpha ${suffix}`, timezone: "UTC", businessType: "service_company", status: "active" },
        { id: bizBId, slug: `tenant-b-${suffix}`, name: `Tenant Bravo ${suffix}`, timezone: "UTC", businessType: "service_company", status: "active" },
      ]);

      await migrator!.db.insert(businessMemberships).values([
        { businessId: bizAId, userId: ownerAId, role: "business_owner" },
        { businessId: bizBId, userId: ownerBId, role: "business_owner" },
      ]);

      await migrator!.db.insert(billingAccounts).values({
        businessId: bizBId,
        billingKey: `business:${bizBId}`,
        plan: "starter",
        billingInterval: "month",
        subscriptionState: "active",
      });

      await migrator!.db.insert(contacts).values({
        id: contactBId,
        businessId: bizBId,
        name: "Private Bravo Caller",
        phone: `+1555${Math.floor(1_000_000 + Math.random() * 8_999_999)}`,
      });

      // 1. Cross-tenant RLS check: Owner A cannot read Tenant B's contacts or memberships, nor call platform RPCs directly
      await expect(
        withBusinessTransaction(app!.db, { businessId: bizBId, userId: ownerAId, actorType: "operator" }, async (tx) => {
          return tx.select({ id: contacts.id }).from(contacts).where(eq(contacts.businessId, bizBId));
        }),
      ).resolves.toEqual([]);

      await expect(
        withBusinessTransaction(app!.db, { businessId: bizAId, userId: ownerAId, actorType: "operator" }, async (tx) => {
          return tx.select({ id: contacts.id }).from(contacts).where(eq(contacts.id, contactBId));
        }),
      ).resolves.toEqual([]);

      // Direct PostgreSQL RPC invocation by a non-super-admin operator fails with forbidden inside PostgreSQL
      await expect(
        withBusinessTransaction(app!.db, { userId: ownerAId, actorType: "operator" }, async (tx) => {
          return tx.execute(sql`select app.platform_admin_snapshot('2026-12', null)`);
        }),
      ).rejects.toMatchObject({ cause: { message: expect.stringMatching(/forbidden/) } });

      // Unverified super_admin is rejected at both domain and PostgreSQL levels
      await expect(
        getPlatformAdminSnapshot({ auth: auth!.db, app: app!.db, userId: unverifiedAdminId }, { PLATFORM_ADMIN_EMAILS: unverifiedEmail }),
      ).rejects.toBeInstanceOf(AuthorizationError);

      await expect(
        withBusinessTransaction(app!.db, { userId: unverifiedAdminId, actorType: "operator" }, async (tx) => {
          return tx.execute(sql`select app.platform_admin_snapshot('2026-12', null)`);
        }),
      ).rejects.toMatchObject({ cause: { message: expect.stringMatching(/forbidden/) } });

      // Ordinary customer owner is rejected from platform console
      await expect(
        getPlatformAdminSnapshot({ auth: auth!.db, app: app!.db, userId: ownerAId }, { PLATFORM_ADMIN_EMAILS: adminEmail }),
      ).rejects.toBeInstanceOf(AuthorizationError);

      // 2. Verified allowlisted platform admin gets promoted via lobbystack_auth and receives filtered snapshot
      const snapshot = await getPlatformAdminSnapshot(
        { auth: auth!.db, app: app!.db, userId: adminUserId, search: suffix },
        { PLATFORM_ADMIN_EMAILS: adminEmail, DEPLOYMENT_MODE: "cloud", NODE_ENV: "production" },
      );
      expect(snapshot.businesses.map((row) => row.id)).toEqual(expect.arrayContaining([bizAId, bizBId]));
      expect(snapshot.runtime.deploymentMode).toBe("cloud");

      // Before suspension, Tenant B owner has active membership and paid Starter entitlement
      const beforeEntitlement = await withBusinessTransaction(
        app!.db,
        { businessId: bizBId, userId: ownerBId, actorType: "operator" },
        async (tx) => {
          await requireBusinessMembership(tx, { businessId: bizBId, userId: ownerBId, minimumRole: "viewer" });
          return loadEntitlement(tx, bizBId);
        },
      );
      expect(beforeEntitlement.live).toBe(true);
      expect(beforeEntitlement.allowance.voiceSeconds).toBeGreaterThan(0);

      // 3. Emergency suspension blocks Tenant B membership, zeroes live entitlements, and writes audit + outbox records
      const suspended = await setBusinessSuspensionByPlatformAdmin(
        {
          auth: auth!.db,
          app: app!.db,
          userId: adminUserId,
          businessId: bizBId,
          suspended: true,
          reason: "Abuse investigation",
        },
        { PLATFORM_ADMIN_EMAILS: adminEmail },
      );
      expect(suspended).toEqual({ businessId: bizBId, previousStatus: "active", status: "suspended" });

      await expect(
        withBusinessTransaction(app!.db, { businessId: bizBId, userId: ownerBId, actorType: "operator" }, async (tx) =>
          requireBusinessMembership(tx, { businessId: bizBId, userId: ownerBId, minimumRole: "viewer" }),
        ),
      ).rejects.toBeInstanceOf(AuthorizationError);

      const duringSuspensionEntitlement = await withBusinessTransaction(
        migrator!.db,
        { businessId: bizBId, actorType: "worker" },
        async (tx) => loadEntitlement(tx, bizBId),
      );
      expect(duringSuspensionEntitlement.live).toBe(false);
      expect(duringSuspensionEntitlement.allowance.voiceSeconds).toBe(0);
      expect(duringSuspensionEntitlement.allowance.chats).toBe(0);
      expect(duringSuspensionEntitlement.concurrentCalls).toBe(0);

      const suspensionAudits = await migrator!.db
        .select({ eventType: auditLogs.eventType })
        .from(auditLogs)
        .where(eq(auditLogs.businessId, bizBId));
      expect(suspensionAudits.map((row) => row.eventType)).toContain("platform.business_suspended");

      const refreshOutbox = await migrator!.db
        .select({ topic: outboxMessages.topic })
        .from(outboxMessages)
        .where(eq(outboxMessages.businessId, bizBId));
      expect(refreshOutbox.map((row) => row.topic)).toContain("agentSnapshot.refresh");

      // 4. Reactivating Tenant B restores operator access and Starter entitlement immediately
      const reactivated = await setBusinessSuspensionByPlatformAdmin(
        {
          auth: auth!.db,
          app: app!.db,
          userId: adminUserId,
          businessId: bizBId,
          suspended: false,
          reason: "Investigation cleared",
        },
        { PLATFORM_ADMIN_EMAILS: adminEmail },
      );
      expect(reactivated).toEqual({ businessId: bizBId, previousStatus: "suspended", status: "active" });

      const afterReactivation = await withBusinessTransaction(
        app!.db,
        { businessId: bizBId, userId: ownerBId, actorType: "operator" },
        async (tx) => {
          await requireBusinessMembership(tx, { businessId: bizBId, userId: ownerBId, minimumRole: "viewer" });
          return loadEntitlement(tx, bizBId);
        },
      );
      expect(afterReactivation.live).toBe(true);
      expect(afterReactivation.allowance.voiceSeconds).toBeGreaterThan(0);
    } finally {
      await migrator!.db.delete(outboxMessages).where(eq(outboxMessages.businessId, bizAId)).catch(() => undefined);
      await migrator!.db.delete(outboxMessages).where(eq(outboxMessages.businessId, bizBId)).catch(() => undefined);
      await migrator!.db.delete(auditLogs).where(eq(auditLogs.businessId, bizBId)).catch(() => undefined);
      await migrator!.db.delete(contacts).where(eq(contacts.id, contactBId)).catch(() => undefined);
      await migrator!.db.delete(billingAccounts).where(eq(billingAccounts.businessId, bizBId)).catch(() => undefined);
      await migrator!.db.delete(businesses).where(eq(businesses.id, bizAId)).catch(() => undefined);
      await migrator!.db.delete(businesses).where(eq(businesses.id, bizBId)).catch(() => undefined);
      for (const uid of [adminUserId, unverifiedAdminId, ownerAId, ownerBId]) {
        await migrator!.db.delete(users).where(eq(users.id, uid)).catch(() => undefined);
      }
    }
  });
});
