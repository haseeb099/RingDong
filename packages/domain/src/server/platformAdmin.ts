import { eq, sql } from "drizzle-orm";

import { users, withBusinessTransaction, type Database } from "@lobbystack/db";
import { consolidateRevenueBuckets, enabledBillingCurrenciesFromEnv, enforcedDeploymentMode, resolveFxReferenceRates, type BillingCurrency, type ConsolidatedRevenueReport, type CurrencyRevenueBucket } from "@lobbystack/shared";

import { AuthorizationError } from "../authz";
import { periodKeyFor } from "./usage";

export type PlatformAdminMetrics = {
  totalBusinesses: number;
  activeBusinesses: number;
  suspendedBusinesses: number;
  onboardingBusinesses: number;
  totalUsers: number;
  verifiedUsers: number;
  activeSubscriptions: number;
  pastDueSubscriptions: number;
  revenue30dCents: number;
  totalNetRevenueCents: number;
  revenueByCurrency30d: CurrencyRevenueBucket[];
  revenueByCurrencyTotal: CurrencyRevenueBucket[];
  consolidated30d: ConsolidatedRevenueReport;
  consolidatedTotal: ConsolidatedRevenueReport;
  periodVoiceSeconds: number;
  periodChats: number;
  activePhoneNumbers: number;
  deadLetterOutboxCount: number;
  failedWebhooksCount: number;
};

export type PlatformAdminBusinessRow = {
  id: string;
  name: string;
  slug: string;
  status: string;
  onboardingStage: string;
  deploymentMode: string;
  createdAt: string;
  ownerEmail: string | null;
  ownerEmailVerified: boolean;
  plan: string;
  billingCurrency?: string;
  billingInterval: string | null;
  subscriptionState: string | null;
  currentPeriodEnd: string | null;
  phoneNumbersCount: number;
  periodVoiceSeconds: number;
  periodChats: number;
};

export type PlatformAdminUserRow = {
  id: string;
  email: string;
  name: string | null;
  emailVerified: boolean;
  platformRole: string;
  createdAt: string;
  businessCount: number;
};

export type PlatformAdminPhoneRow = {
  id: string;
  e164: string;
  carrier: string;
  status: string;
  voiceEnabled: boolean;
  smsEnabled: boolean;
  voiceWebhookStatus: string | null;
  voiceWebhookLastError: string | null;
  businessId: string;
  businessName: string;
  createdAt: string;
};

export type PlatformAdminFailedPaymentRow = {
  businessId: string;
  businessName: string;
  plan: string | null;
  currency?: string;
  subscriptionState: string | null;
  currentPeriodEnd: string | null;
  updatedAt: string;
};

export type PlatformAdminTransactionRow = {
  id: string;
  businessId: string;
  businessName: string;
  kind: string;
  status: string;
  amountCents: number;
  refundedAmountCents: number;
  taxAmountMinor?: number | null;
  subtotalAmountMinor?: number | null;
  currency: string;
  occurredAt: string;
};

export type PlatformAdminWebhookIssueRow = {
  id: string;
  provider: string;
  providerEventId: string;
  eventType: string;
  status: string;
  businessId: string | null;
  createdAt: string;
};

export type PlatformAdminSystemErrorRow = {
  id: string;
  topic: string;
  aggregateType: string;
  businessId: string | null;
  attempts: number;
  deadLetteredAt: string | null;
  lastError: string | null;
  createdAt: string;
};

export type PlatformAdminSupportRow = {
  id: string;
  userEmail: string | null;
  businessId: string | null;
  businessName: string | null;
  message: string;
  pagePath: string | null;
  emailStatus: string;
  emailError: string | null;
  submittedAt: string;
};

export type PlatformAdminAuditLogRow = {
  id: string;
  businessId: string;
  businessName: string;
  actorUserId: string | null;
  actorEmail: string | null;
  eventType: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
};

export type PlatformProviderHealthItem = {
  id: "database" | "redis" | "openai" | "telephony" | "polar" | "smtp" | "turnstile" | "storage";
  status: "ready" | "unconfigured";
  detail: string;
};

export type PlatformRuntimeSummary = {
  deploymentMode: string;
  nodeEnv: string;
  appBaseUrl: string | null;
  multiCurrencyCheckoutEnabled: boolean;
  enabledBillingCurrencies: BillingCurrency[];
  securityContactConfigured: boolean;
  providers: PlatformProviderHealthItem[];
};

export type PlatformAdminSnapshot = {
  periodKey: string;
  metrics: PlatformAdminMetrics;
  businesses: PlatformAdminBusinessRow[];
  users: PlatformAdminUserRow[];
  phoneNumbers: PlatformAdminPhoneRow[];
  failedPayments: PlatformAdminFailedPaymentRow[];
  recentTransactions: PlatformAdminTransactionRow[];
  webhookIssues: PlatformAdminWebhookIssueRow[];
  systemErrors: PlatformAdminSystemErrorRow[];
  support: PlatformAdminSupportRow[];
  auditLogs: PlatformAdminAuditLogRow[];
  runtime: PlatformRuntimeSummary;
};

export function configuredPlatformAdminEmails(env: Record<string, string | undefined> = process.env): Set<string> {
  const raw = env.PLATFORM_ADMIN_EMAILS ?? "";
  return new Set(
    raw
      .split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter((entry) => entry.length > 0),
  );
}

export function isPlatformAdminAccount(
  input: {
    email: string | null | undefined;
    emailVerified: boolean;
    platformRole: string | null | undefined;
  },
  env: Record<string, string | undefined> = process.env,
): boolean {
  if (!input.emailVerified) return false;
  if (input.platformRole === "super_admin") return true;
  const normalized = input.email?.trim().toLowerCase() ?? "";
  return Boolean(normalized) && configuredPlatformAdminEmails(env).has(normalized);
}

export function summarizePlatformRuntime(env: Record<string, string | undefined> = process.env): PlatformRuntimeSummary {
  const hasValue = (...keys: string[]) => keys.some((key) => Boolean(env[key]?.trim()));
  const twilioReady = hasValue("TWILIO_ACCOUNT_SID") && hasValue("TWILIO_AUTH_TOKEN");
  const telnyxReady = hasValue("TELNYX_API_KEY");
  const storageBackend = (env.STORAGE_PROVIDER ?? env.STORAGE_BACKEND ?? "local").trim().toLowerCase();
  const storageReady = storageBackend === "s3" ? hasValue("S3_BUCKET") && hasValue("S3_ACCESS_KEY_ID") && hasValue("S3_SECRET_ACCESS_KEY") : storageBackend === "local";

  const providers: PlatformProviderHealthItem[] = [
    { id: "database", status: hasValue("DATABASE_URL") ? "ready" : "unconfigured", detail: "PostgreSQL" },
    { id: "redis", status: hasValue("REDIS_URL") ? "ready" : "unconfigured", detail: "Redis" },
    { id: "openai", status: hasValue("OPENAI_API_KEY", "AI_CHAT_API_KEY") ? "ready" : "unconfigured", detail: env.AI_CHAT_MODEL?.trim() || "OpenAI" },
    { id: "telephony", status: twilioReady || telnyxReady ? "ready" : "unconfigured", detail: twilioReady && telnyxReady ? "Twilio + Telnyx" : twilioReady ? "Twilio" : telnyxReady ? "Telnyx" : "Carrier" },
    { id: "polar", status: hasValue("POLAR_ACCESS_TOKEN") && hasValue("POLAR_WEBHOOK_SECRET") ? "ready" : "unconfigured", detail: env.POLAR_SERVER?.trim() || "production" },
    { id: "smtp", status: hasValue("RESEND_API_KEY", "SMTP_HOST") ? "ready" : "unconfigured", detail: hasValue("RESEND_API_KEY") ? "Resend" : hasValue("SMTP_HOST") ? "SMTP" : "Email" },
    { id: "turnstile", status: hasValue("TURNSTILE_SECRET_KEY") && hasValue("NEXT_PUBLIC_TURNSTILE_SITE_KEY") ? "ready" : "unconfigured", detail: "Cloudflare Turnstile" },
    { id: "storage", status: storageReady ? "ready" : "unconfigured", detail: storageBackend.toUpperCase() },
  ];

  return {
    deploymentMode: enforcedDeploymentMode(env.DEPLOYMENT_MODE, env),
    nodeEnv: env.NODE_ENV ?? "development",
    appBaseUrl: env.APP_BASE_URL?.trim() || env.NEXT_PUBLIC_APP_URL?.trim() || null,
    multiCurrencyCheckoutEnabled: env.NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED === "true",
    enabledBillingCurrencies: enabledBillingCurrenciesFromEnv(env),
    securityContactConfigured: hasValue("SECURITY_CONTACT_EMAIL"),
    providers,
  };
}

/**
 * Checks whether the signed-in user is a verified platform super-admin.
 * When a verified user matches `PLATFORM_ADMIN_EMAILS`, promotes their stored
 * `platform_role` to `super_admin` via `lobbystack_auth` so PostgreSQL
 * `app.require_platform_admin()` enforces the exact same decision.
 */
export async function resolvePlatformAdminAccess(
  input: { auth: Database; userId: string },
  env: Record<string, string | undefined> = process.env,
): Promise<boolean> {
  const [user] = await input.auth
    .select({
      id: users.id,
      email: users.email,
      emailVerified: users.emailVerified,
      platformRole: users.platformRole,
    })
    .from(users)
    .where(eq(users.id, input.userId))
    .limit(1);
  if (!user || !isPlatformAdminAccount(user, env)) return false;
  if (user.platformRole !== "super_admin") {
    await input.auth
      .update(users)
      .set({ platformRole: "super_admin", updatedAt: new Date() })
      .where(eq(users.id, user.id));
  }
  return true;
}

export async function requirePlatformAdminAccess(
  input: { auth: Database; userId: string },
  env: Record<string, string | undefined> = process.env,
): Promise<void> {
  const allowed = await resolvePlatformAdminAccess(input, env);
  if (!allowed) {
    throw new AuthorizationError("Platform super-admin access is required.");
  }
}

function mapPlatformRpcError(error: unknown): never {
  const causeMessage =
    error && typeof error === "object" && "cause" in error && error.cause instanceof Error
      ? error.cause.message
      : "";
  const message = `${error instanceof Error ? error.message : ""} ${causeMessage}`;
  if (message.includes("forbidden")) {
    throw new AuthorizationError("Platform super-admin access is required.");
  }
  if (message.includes("not_found")) {
    throw Object.assign(new Error("Workspace not found."), { status: 404, code: "not_found" });
  }
  throw error;
}

export async function getPlatformAdminSnapshot(
  input: { auth: Database; app: Database; userId: string; search?: string | null },
  env: Record<string, string | undefined> = process.env,
): Promise<PlatformAdminSnapshot> {
  await requirePlatformAdminAccess(input, env);
  const periodKey = periodKeyFor();
  const cleanSearch = input.search?.trim() ? input.search.trim().slice(0, 120) : null;
  try {
    const raw = await withBusinessTransaction(input.app, { userId: input.userId, actorType: "operator" }, async (tx) => {
      const rows = await tx.execute<{ snapshot: Omit<PlatformAdminSnapshot, "runtime"> }>(
        sql`select app.platform_admin_snapshot(${periodKey}, ${cleanSearch}) as snapshot`,
      );
      return rows.rows[0]?.snapshot;
    });
    if (!raw) throw new Error("Platform snapshot returned no payload.");
    const fxRates = resolveFxReferenceRates(env);
    const revenueByCurrency30d = Array.isArray(raw.metrics.revenueByCurrency30d) ? raw.metrics.revenueByCurrency30d : [];
    const revenueByCurrencyTotal = Array.isArray(raw.metrics.revenueByCurrencyTotal) ? raw.metrics.revenueByCurrencyTotal : [];
    const consolidated30d = consolidateRevenueBuckets(revenueByCurrency30d, fxRates);
    const consolidatedTotal = consolidateRevenueBuckets(revenueByCurrencyTotal, fxRates);
    return {
      ...raw,
      metrics: {
        ...raw.metrics,
        revenueByCurrency30d,
        revenueByCurrencyTotal,
        consolidated30d,
        consolidatedTotal,
        // Consolidated USD reporting minor units converted per currency via FX reference rates; never raw cross-currency sums.
        revenue30dCents: consolidated30d.netReportingMinor,
        totalNetRevenueCents: consolidatedTotal.netReportingMinor,
      },
      runtime: summarizePlatformRuntime(env),
    };
  } catch (error) {
    mapPlatformRpcError(error);
  }
}

export async function setBusinessSuspensionByPlatformAdmin(
  input: {
    auth: Database;
    app: Database;
    userId: string;
    businessId: string;
    suspended: boolean;
    reason?: string | null;
  },
  env: Record<string, string | undefined> = process.env,
): Promise<{ businessId: string; previousStatus: string; status: string }> {
  await requirePlatformAdminAccess(input, env);
  const cleanReason = input.reason?.trim() ? input.reason.trim().slice(0, 280) : null;
  try {
    return await withBusinessTransaction(input.app, { userId: input.userId, actorType: "operator" }, async (tx) => {
      const rows = await tx.execute<{ result: { businessId: string; previousStatus: string; status: string } }>(
        sql`select app.set_business_suspension(${input.businessId}::uuid, ${input.suspended}, ${cleanReason}) as result`,
      );
      if (!rows.rows[0]?.result) throw new Error("Workspace suspension returned no payload.");
      return rows.rows[0].result;
    });
  } catch (error) {
    mapPlatformRpcError(error);
  }
}
