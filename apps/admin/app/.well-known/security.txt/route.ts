import { NextResponse } from "next/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function formatSecurityTxt(
  env: Record<string, string | undefined> = process.env,
  now: Date = new Date(),
): string | null {
  const rawContact = env.SECURITY_CONTACT_EMAIL?.trim() ?? "";
  if (!rawContact) return null;

  let contactUri: string | null = null;
  if (rawContact.startsWith("mailto:") && EMAIL_PATTERN.test(rawContact.slice("mailto:".length))) {
    contactUri = rawContact;
  } else if (rawContact.startsWith("https://")) {
    try {
      contactUri = new URL(rawContact).toString();
    } catch {
      contactUri = null;
    }
  } else if (EMAIL_PATTERN.test(rawContact)) {
    contactUri = `mailto:${rawContact}`;
  }

  if (!contactUri) return null;

  const baseUrl = (env.APP_BASE_URL?.trim() || env.NEXT_PUBLIC_APP_URL?.trim() || "https://app.ringtoz.com").replace(/\/+$/, "");
  const expires = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000).toISOString();

  return [
    `Contact: ${contactUri}`,
    `Expires: ${expires}`,
    "Preferred-Languages: en",
    `Canonical: ${baseUrl}/.well-known/security.txt`,
    "",
  ].join("\n");
}

export async function GET() {
  const body = formatSecurityTxt();
  if (!body) {
    return new NextResponse("Not found.", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "private, no-store",
      },
    });
  }

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
