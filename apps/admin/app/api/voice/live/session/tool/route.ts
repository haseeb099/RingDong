import { NextResponse } from "next/server";

import { answerGeminiReceptionistRequest } from "@lobbystack/agent-core/gemini/receptionist";
import { finishLiveCall, getBusinessSnapshotForAgent } from "@lobbystack/domain";
import { snapshotWithSpokenOpening } from "@lobbystack/shared";

import { asApiResponse, readJson } from "@/lib/api-helpers";
import { createWorkerDomainContext } from "@/lib/domain-context";
import { getGeminiLiveCall, takeGeminiLiveCall } from "@/lib/gemini-live";
import { requireLivePrototype } from "@/lib/live-prototype";
import { publicCallCorsHeaders, verifyLiveSessionEndToken } from "@/lib/live-web-call";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function OPTIONS(request: Request) {
  return new NextResponse(null, { status: 204, headers: publicCallCorsHeaders(request.headers.get("origin")) });
}

/** Runs a Gemini consult_receptionist call with the receptionist agent tools. */
export async function POST(request: Request) {
  const cors = publicCallCorsHeaders(request.headers.get("origin"));
  try {
    requireLivePrototype();
    const body = await readJson(request);
    const values = body && typeof body === "object" ? body as Record<string, unknown> : {};
    const field = (key: string, max = 4_000) => typeof values[key] === "string" && values[key].length > 0 && values[key].length <= max ? values[key] : undefined;
    const sessionId = field("sessionId", 255);
    const endToken = field("endToken", 255);
    const toolRequest = field("request");
    if (!sessionId || !endToken || !toolRequest) return NextResponse.json({ code: "invalid_request", error: "A sessionId, endToken and request are required." }, { status: 400, headers: cors });
    if (!verifyLiveSessionEndToken(sessionId, endToken)) return NextResponse.json({ code: "forbidden", error: "That call can't run this request." }, { status: 403, headers: cors });
    const call = getGeminiLiveCall(sessionId);
    if (!call) return NextResponse.json({ code: "not_found", error: "That call is no longer open." }, { status: 404, headers: cors });
    const domain = createWorkerDomainContext();
    const loaded = await getBusinessSnapshotForAgent(domain, { businessId: call.businessId, ...(call.agentId ? { agentId: call.agentId } : {}) });
    if (!loaded) return NextResponse.json({ code: "snapshot_missing", error: "The call couldn't complete that request." }, { status: 409, headers: cors });
    const snapshot = snapshotWithSpokenOpening(loaded);
    const result = await answerGeminiReceptionistRequest({
      domain,
      snapshot,
      channel: "web_voice",
      request: toolRequest,
      callId: call.callId,
      ...(call.conversationId ? { conversationId: call.conversationId } : {}),
      ...(call.intakeOnly ? { intakeOnly: true } : {}),
    });
    if (result.hangup) {
      const open = takeGeminiLiveCall(sessionId);
      if (open) {
        const seconds = Math.max(0, (Date.now() - open.startedAt) / 1_000);
        await finishLiveCall(domain, { businessId: open.businessId, callId: open.callId, seconds, measuredSeconds: seconds, end: result.hangup, channel: "web_voice" }).catch(() => undefined);
      }
    }
    return NextResponse.json(result, { headers: cors });
  } catch (error) {
    const response = asApiResponse(error);
    for (const [name, value] of Object.entries(cors)) response.headers.set(name, value);
    return response;
  }
}
