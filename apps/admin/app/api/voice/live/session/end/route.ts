import { NextResponse } from "next/server";

import { finishLiveCall } from "@lobbystack/domain";

import { asApiResponse, readJson } from "@/lib/api-helpers";
import { createWorkerDomainContext } from "@/lib/domain-context";
import { endGeminiLiveSession, takeGeminiLiveCall } from "@/lib/gemini-live";
import { endLiveBrowserSession, requireLivePrototype } from "@/lib/live-prototype";
import { publicCallCorsHeaders, verifyLiveSessionEndToken } from "@/lib/live-web-call";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function OPTIONS(request: Request) {
  return new NextResponse(null, { status: 204, headers: publicCallCorsHeaders(request.headers.get("origin")) });
}

/**
 * Ends a browser call whose audio channel never opened, so the browser can't
 * close it the usual way. The caller must present the end token from the start
 * response. The worker records the end when OpenAI reports the session closed.
 */
export async function POST(request: Request) {
  const cors = publicCallCorsHeaders(request.headers.get("origin"));
  try {
    requireLivePrototype();
    const body = await readJson(request);
    const values = body && typeof body === "object" ? body as Record<string, unknown> : {};
    const field = (key: string) => { const value = values[key]; return typeof value === "string" && value.length > 0 && value.length <= 255 ? value : undefined; };
    const sessionId = field("sessionId");
    const endToken = field("endToken");
    if (!sessionId || !endToken) return NextResponse.json({ code: "invalid_request", error: "A sessionId and endToken are required." }, { status: 400, headers: cors });
    if (!verifyLiveSessionEndToken(sessionId, endToken)) return NextResponse.json({ code: "forbidden", error: "That call can't be ended from here." }, { status: 403, headers: cors });
    const geminiCall = takeGeminiLiveCall(sessionId);
    if (geminiCall) {
      const seconds = Math.max(0, (Date.now() - geminiCall.startedAt) / 1_000);
      await endGeminiLiveSession(sessionId);
      await finishLiveCall(createWorkerDomainContext(), { businessId: geminiCall.businessId, callId: geminiCall.callId, seconds, measuredSeconds: seconds, end: "caller_hung_up", channel: "web_voice" }).catch((error: unknown) => console.error("[live] couldn't finish a Gemini browser session", error instanceof Error ? error.message : error));
      return new NextResponse(null, { status: 204, headers: cors });
    }
    await endLiveBrowserSession(sessionId).catch((error: unknown) => console.error("[live] couldn't end a browser session", error instanceof Error ? error.message : error));
    return new NextResponse(null, { status: 204, headers: cors });
  } catch (error) {
    const response = asApiResponse(error);
    for (const [name, value] of Object.entries(cors)) response.headers.set(name, value);
    return response;
  }
}
