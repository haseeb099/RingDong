import { NextResponse } from "next/server";

import { deleteAccount, listUserBusinesses } from "@lobbystack/domain";
import { PolarBillingProvider } from "@lobbystack/providers";
import { getAuthDatabase } from "@/lib/auth";
import { signedInRoute } from "@/lib/operator-request";
import { requestBrandScope } from "@/lib/request-brand";

export const dynamic = "force-dynamic";

export const GET = signedInRoute(async ({ request, session, userId, domain }) => NextResponse.json({
  user: session.user,
  session: { id: session.session.id, expiresAt: session.session.expiresAt.toISOString() },
  businesses: await listUserBusinesses(domain.db, userId, requestBrandScope(request.headers)),
}));

function revokeSubscription(): (subscriptionId: string) => Promise<void> {
  const token = process.env.POLAR_ACCESS_TOKEN;
  const organizationId = process.env.POLAR_ORGANIZATION_ID;
  const provider = token && organizationId ? new PolarBillingProvider({ accessToken: token, organizationId, ...(process.env.POLAR_API_BASE_URL ? { baseUrl: process.env.POLAR_API_BASE_URL } : {}) }) : null;
  return async (subscriptionId) => {
    if (!provider) throw Object.assign(new Error("Billing is not configured."), { status: 503, code: "billing_unconfigured" });
    await provider.revokeSubscription({ subscriptionId });
  };
}

/** A refusal from deleteAccount, including the businesses or partners the person still owns. */
function privacyError(error: unknown): NextResponse | null {
  if (!(error instanceof Error)) return null;
  const extra = error as Error & { status?: number; code?: string; businesses?: unknown; partners?: unknown };
  if (typeof extra.status !== "number" || extra.status >= 500) return null;
  return NextResponse.json({
    error: extra.message,
    ...(typeof extra.code === "string" ? { code: extra.code } : {}),
    ...(extra.businesses ? { businesses: extra.businesses } : {}),
    ...(extra.partners ? { partners: extra.partners } : {}),
  }, { status: extra.status });
}

/** Deletes the signed-in person's login. The body cannot name a different user. */
export const DELETE = signedInRoute(async ({ userId, body, domain }) => {
  if (typeof body.confirmEmail !== "string" || !body.confirmEmail.trim()) {
    return NextResponse.json({ error: "Type your email to confirm.", code: "confirmation_mismatch" }, { status: 400 });
  }
  try {
    await deleteAccount(domain, {
      auth: getAuthDatabase().db,
      userId,
      confirmEmail: body.confirmEmail,
      deleteOwnedBusinesses: body.deleteOwnedBusinesses === true,
      revokeSubscription: revokeSubscription(),
    });
  } catch (error) {
    const response = privacyError(error);
    if (response) return response;
    throw error;
  }
  return NextResponse.json({ ok: true });
});
