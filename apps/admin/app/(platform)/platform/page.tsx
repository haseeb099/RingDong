import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { PlatformConsoleSurface } from "@/components/platform-console-surface";
import { getSession } from "@/lib/auth";
import { localizePublicPath } from "@/lib/locale-path";
import { localeFromRequestHeaders } from "@/lib/locale-request";
import { isRequestUserPlatformAdmin } from "@/lib/platform-admin";
import { readResolvedBrand } from "@/lib/request-brand";

export default async function PlatformConsolePage() {
  const requestHeaders = await headers();
  const resolved = readResolvedBrand(requestHeaders);
  if (resolved?.kind === "partner") notFound();

  const { locale } = localeFromRequestHeaders(requestHeaders);
  const session = await getSession(new Headers(requestHeaders));
  if (!session) redirect(localizePublicPath("/login", locale));

  const allowed = await isRequestUserPlatformAdmin(session.user.id);
  if (!allowed) notFound();

  return <PlatformConsoleSurface />;
}
