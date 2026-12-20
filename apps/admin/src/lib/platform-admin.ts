import { getPlatformAdminSnapshot, requirePlatformAdminAccess, resolvePlatformAdminAccess, setBusinessSuspensionByPlatformAdmin, type PlatformAdminSnapshot } from "@lobbystack/domain";

import { getAppDatabase, requireApiSession } from "./api-helpers";
import { type Session } from "./auth";
import { getDatabase } from "./databases";

function getAuthDatabase() {
  return getDatabase("lobbystack_auth");
}

export async function isRequestUserPlatformAdmin(userId: string): Promise<boolean> {
  try {
    return await resolvePlatformAdminAccess({
      auth: getAuthDatabase().db,
      userId,
    });
  } catch {
    return false;
  }
}

export async function requireApiPlatformAdmin(request: Request): Promise<NonNullable<Session>> {
  const session = await requireApiSession(request);
  await requirePlatformAdminAccess({
    auth: getAuthDatabase().db,
    userId: session.user.id,
  });
  return session;
}

export async function loadPlatformConsoleSnapshot(userId: string, search?: string | null): Promise<PlatformAdminSnapshot> {
  return await getPlatformAdminSnapshot({
    auth: getAuthDatabase().db,
    app: getAppDatabase().db,
    userId,
    ...(search !== undefined ? { search } : {}),
  });
}

export async function updatePlatformBusinessSuspension(input: {
  userId: string;
  businessId: string;
  suspended: boolean;
  reason?: string | null;
}) {
  return await setBusinessSuspensionByPlatformAdmin({
    auth: getAuthDatabase().db,
    app: getAppDatabase().db,
    ...input,
  });
}
