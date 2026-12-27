import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";

import { geminiLiveEnabled } from "@lobbystack/providers/gemini";
import { resolveTwilioWebhookUrl, validateTwilioSignature } from "@lobbystack/providers/twilio/webhookSecurity";
import { getAppDatabase } from "@/lib/api-helpers";
import { geminiMediaStreamToken, geminiMediaStreamUrl } from "@/lib/gemini-stream-token";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const E164_PATTERN = /^\+[1-9]\d{7,14}$/;

/** Twilio signs the public URL it called. Local tunnels set that host on the SMS webhook URL. */
function geminiVoicePublicUrl(): string | undefined {
  const sms = process.env.TWILIO_SMS_WEBHOOK_URL?.trim();
  if (sms) {
    try {
      return `${new URL(sms).origin}/api/webhooks/twilio/gemini-voice`;
    } catch {
      // Fall through to APP_BASE_URL when the SMS URL is not a valid absolute URL.
    }
  }
  const base = process.env.APP_BASE_URL?.trim();
  return base ? `${base.replace(/\/$/, "")}/api/webhooks/twilio/gemini-voice` : undefined;
}

function twiml(verb: string): NextResponse {
  return new NextResponse(`<?xml version="1.0" encoding="UTF-8"?><Response>${verb}</Response>`, { status: 200, headers: { "content-type": "text/xml" } });
}

function xmlEscape(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

/**
 * Testing-only Twilio entry for Gemini Live. Production numbers stay on the
 * SIP trunk and never hit this webhook unless a tester points a Voice URL here.
 */
export async function POST(request: Request) {
  try {
    if (!geminiLiveEnabled()) return new NextResponse("Not found", { status: 404 });
    const rawBody = await request.text();
    const params = Object.fromEntries(new URLSearchParams(rawBody));
    const authToken = request.headers.get("x-twilio-signature-key-sid") ? undefined : process.env.TWILIO_AUTH_TOKEN;
    const publicUrl = geminiVoicePublicUrl();
    if (!validateTwilioSignature({ authToken, signatureHeader: request.headers.get("x-twilio-signature"), url: resolveTwilioWebhookUrl(request.url, publicUrl), params })) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    const streamUrl = geminiMediaStreamUrl();
    const callSid = params.CallSid;
    if (!streamUrl || !callSid) {
      console.error("[gemini] media stream URL or CallSid missing");
      return twiml('<Reject reason="busy"/>');
    }
    const dialled = [...new Set([params.To, params.Called].filter((phone): phone is string => Boolean(phone && E164_PATTERN.test(phone))))];
    let businessId: string | undefined;
    let to: string | undefined;
    for (const phone of dialled) {
      businessId = (await getAppDatabase().db.execute<{ business_id: string | null }>(sql`select app.resolve_business_by_phone(${phone}) as business_id`)).rows[0]?.business_id ?? undefined;
      if (businessId) { to = phone; break; }
    }
    if (!businessId || !to) return twiml('<Reject reason="busy"/>');
    const token = geminiMediaStreamToken(callSid);
    const from = params.From && E164_PATTERN.test(params.From) ? params.From : "";
    return twiml(`<Connect><Stream url="${xmlEscape(streamUrl)}"><Parameter name="token" value="${xmlEscape(token)}"/><Parameter name="callSid" value="${xmlEscape(callSid)}"/><Parameter name="businessId" value="${xmlEscape(businessId)}"/><Parameter name="to" value="${xmlEscape(to)}"/><Parameter name="from" value="${xmlEscape(from)}"/></Stream></Connect>`);
  } catch (error) {
    console.error("[gemini] Twilio webhook failed", error instanceof Error ? error.message : error);
    return new NextResponse("Temporary webhook failure.", { status: 500 });
  }
}
