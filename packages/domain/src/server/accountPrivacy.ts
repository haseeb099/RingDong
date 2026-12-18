import { eq, sql } from "drizzle-orm";

import { accounts, passkeys, sessions, users, withBusinessTransaction, type Database } from "@lobbystack/db";

import type { DomainContext } from "./context";
import { deleteBusiness } from "./businessDeletion";

export type AccountOwnership = { id: string; name: string; partnerId: string | null };

export type AccountDeletionPlan =
  | { ok: true; deleteBusinessIds: string[] }
  | { ok: false; code: "sole_partner_owner"; partners: Array<{ id: string; name: string }> }
  | { ok: false; code: "partner_business"; businesses: Array<{ id: string; name: string }> }
  | { ok: false; code: "sole_business_owner"; businesses: Array<{ id: string; name: string }> };

/**
 * What deleting this login is allowed to do. A partner with no other owner,
 * and a business a partner runs that has no other owner, block the delete.
 * A direct business with no other owner is deleted only when the person
 * confirms that, and the ids come back for that step.
 */
export function planAccountDeletion(input: {
  businesses: AccountOwnership[];
  partners: Array<{ id: string; name: string }>;
  deleteOwnedBusinesses: boolean;
}): AccountDeletionPlan {
  if (input.partners.length) return { ok: false, code: "sole_partner_owner", partners: input.partners.map(({ id, name }) => ({ id, name })) };
  const partnerBusinesses = input.businesses.filter((business) => business.partnerId);
  if (partnerBusinesses.length) return { ok: false, code: "partner_business", businesses: partnerBusinesses.map(({ id, name }) => ({ id, name })) };
  if (input.businesses.length && !input.deleteOwnedBusinesses) return { ok: false, code: "sole_business_owner", businesses: input.businesses.map(({ id, name }) => ({ id, name })) };
  return { ok: true, deleteBusinessIds: input.businesses.map((business) => business.id) };
}

export function emailsMatch(stored: string, confirm: string): boolean {
  return stored.trim().toLowerCase() === confirm.trim().toLowerCase();
}

export type PersonalDataExport = {
  exportedAt: string;
  account: {
    id: string;
    name: string | null;
    email: string;
    phone: string | null;
    emailVerified: boolean;
    preferredLocale: string;
    createdAt: string;
    marketingEmailsUnsubscribedAt: string | null;
  };
  linkedAccounts: Array<{ provider: string; createdAt: string }>;
  sessions: Array<{ id: string; createdAt: string; expiresAt: string; ipAddress: string | null; userAgent: string | null }>;
  passkeys: Array<{ id: string; name: string | null; deviceType: string; createdAt: string | null }>;
  businesses: Array<{ id: string; name: string; role: string }>;
};

type ExportRows = {
  user: {
    id: string;
    name: string | null;
    email: string;
    phone: string | null;
    emailVerified: boolean;
    preferredLocale: string;
    createdAt: Date;
    marketingEmailsUnsubscribedAt: Date | null;
  };
  linkedAccounts: Array<{ provider: string; createdAt: Date }>;
  sessions: Array<{ id: string; createdAt: Date; expiresAt: Date; ipAddress: string | null; userAgent: string | null }>;
  passkeys: Array<{ id: string; name: string | null; deviceType: string; createdAt: Date | null }>;
  businesses: Array<{ businessId: string; name: string; role: string }>;
  exportedAt: string;
};

/** The download. Tokens, password hashes, and passkey secrets are not fields of this shape. */
export function assemblePersonalData(rows: ExportRows): PersonalDataExport {
  const at = (value: Date | null) => value ? value.toISOString() : null;
  return {
    exportedAt: rows.exportedAt,
    account: {
      id: rows.user.id,
      name: rows.user.name,
      email: rows.user.email,
      phone: rows.user.phone,
      emailVerified: rows.user.emailVerified,
      preferredLocale: rows.user.preferredLocale,
      createdAt: rows.user.createdAt.toISOString(),
      marketingEmailsUnsubscribedAt: at(rows.user.marketingEmailsUnsubscribedAt),
    },
    linkedAccounts: rows.linkedAccounts.map((account) => ({ provider: account.provider, createdAt: account.createdAt.toISOString() })),
    sessions: rows.sessions.map((session) => ({
      id: session.id,
      createdAt: session.createdAt.toISOString(),
      expiresAt: session.expiresAt.toISOString(),
      ipAddress: session.ipAddress,
      userAgent: session.userAgent,
    })),
    passkeys: rows.passkeys.map((passkey) => ({ id: passkey.id, name: passkey.name, deviceType: passkey.deviceType, createdAt: at(passkey.createdAt) })),
    businesses: rows.businesses.map((business) => ({ id: business.businessId, name: business.name, role: business.role })),
  };
}

function failure(message: string, status: number, code: string, extra?: Record<string, unknown>): Error {
  return Object.assign(new Error(message), { status, code, ...extra });
}

type BlockerRow = { kind: string; id: string; name: string; partnerId: string | null };

async function loadBlockers(db: Database, userId: string): Promise<{ businesses: AccountOwnership[]; partners: Array<{ id: string; name: string }> }> {
  const result = await withBusinessTransaction(db, { userId, actorType: "operator" }, async (tx) =>
    await tx.execute<BlockerRow>(sql`select kind, id, name, partner_id as "partnerId" from app.account_deletion_blockers(${userId}::uuid)`));
  const businesses: AccountOwnership[] = [];
  const partners: Array<{ id: string; name: string }> = [];
  for (const row of result.rows) {
    if (row.kind === "partner") partners.push({ id: row.id, name: row.name });
    else businesses.push({ id: row.id, name: row.name, partnerId: row.partnerId });
  }
  return { businesses, partners };
}

/**
 * The signed-in person's account, sessions, and the businesses they belong to.
 * `userId` is the session's user. Secrets stay in the database.
 */
export async function exportPersonalData(input: { auth: Database; app: Database; userId: string }): Promise<PersonalDataExport> {
  const [user] = await input.auth.select({
    id: users.id,
    name: users.name,
    email: users.email,
    phone: users.phone,
    emailVerified: users.emailVerified,
    preferredLocale: users.preferredLocale,
    createdAt: users.createdAt,
    marketingEmailsUnsubscribedAt: users.marketingEmailsUnsubscribedAt,
  }).from(users).where(eq(users.id, input.userId)).limit(1);
  if (!user) throw failure("Account not found.", 404, "not_found");
  const [linkedAccounts, loginSessions, loginPasskeys, memberships] = await Promise.all([
    input.auth.select({ provider: accounts.providerId, createdAt: accounts.createdAt }).from(accounts).where(eq(accounts.userId, input.userId)),
    input.auth.select({ id: sessions.id, createdAt: sessions.createdAt, expiresAt: sessions.expiresAt, ipAddress: sessions.ipAddress, userAgent: sessions.userAgent }).from(sessions).where(eq(sessions.userId, input.userId)),
    input.auth.select({ id: passkeys.id, name: passkeys.name, deviceType: passkeys.deviceType, createdAt: passkeys.createdAt }).from(passkeys).where(eq(passkeys.userId, input.userId)),
    withBusinessTransaction(input.app, { userId: input.userId, actorType: "operator" }, async (tx) => {
      const rows = await tx.execute<{ businessId: string; name: string; role: string }>(sql`select business_id as "businessId", name, role from app.list_user_businesses(${input.userId}::uuid)`);
      return rows.rows;
    }),
  ]);
  return assemblePersonalData({ user, linkedAccounts, sessions: loginSessions, passkeys: loginPasskeys, businesses: memberships, exportedAt: new Date().toISOString() });
}

/**
 * Deletes the signed-in person's login. The email they type has to match the
 * account. When they are the only owner of a direct business, nothing is
 * deleted until `deleteOwnedBusinesses` is set, and then those businesses go
 * first. A partner they alone own, or a business that partner runs, stops
 * the delete.
 */
export async function deleteAccount(
  context: DomainContext,
  input: { auth: Database; userId: string; confirmEmail: string; deleteOwnedBusinesses: boolean; revokeSubscription: (subscriptionId: string) => Promise<void> },
): Promise<void> {
  const [user] = await input.auth.select({ email: users.email }).from(users).where(eq(users.id, input.userId)).limit(1);
  if (!user) throw failure("Account not found.", 404, "not_found");
  if (!emailsMatch(user.email, input.confirmEmail)) throw failure("Type your email to confirm.", 400, "confirmation_mismatch");

  const blockers = await loadBlockers(context.db, input.userId);
  const plan = planAccountDeletion({ ...blockers, deleteOwnedBusinesses: input.deleteOwnedBusinesses });
  if (!plan.ok) {
    if (plan.code === "sole_partner_owner") throw failure("This account can't be deleted.", 409, plan.code, { partners: plan.partners });
    throw failure("This account can't be deleted.", 409, plan.code, { businesses: plan.businesses });
  }
  const names = new Map(blockers.businesses.map((business) => [business.id, business.name]));
  for (const businessId of plan.deleteBusinessIds) {
    await deleteBusiness(context, { userId: input.userId, businessId, confirmName: names.get(businessId) ?? "", revokeSubscription: input.revokeSubscription });
  }
  try {
    await withBusinessTransaction(context.db, { userId: input.userId, actorType: "operator" }, async (tx) => {
      await tx.execute(sql`select app.erase_user_login(${input.userId}::uuid)`);
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("account_still_owns")) throw failure("This account can't be deleted.", 409, "sole_business_owner");
    if (message.includes("forbidden")) throw failure("This account can't be deleted.", 403, "forbidden");
    throw error;
  }
}
