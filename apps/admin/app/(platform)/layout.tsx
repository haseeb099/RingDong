import { headers } from "next/headers";

import { RootDocument } from "@/app/root-document";
import { localeFromRequestHeaders } from "@/lib/locale-request";
import { PLATFORM_NAMESPACES } from "@/lib/route-namespaces";
import "../globals.css";

export const dynamic = "force-dynamic";
export { generateBrandingMetadata as generateMetadata } from "@/app/root-document";

export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  const { locale, source } = localeFromRequestHeaders(await headers());
  return (
    <RootDocument locale={locale} localeSource={source} namespaces={PLATFORM_NAMESPACES}>
      {children}
    </RootDocument>
  );
}
