import { cancelGeminiInteraction, geminiLiveEnabled, geminiSpeechLanguage, GeminiLiveHttpError, startGeminiBrowserSession, type GeminiBrowserSession } from "@lobbystack/providers/gemini";

import { jsonError } from "./api-helpers";

export { geminiSpeechLanguage };

type GeminiCallRecord = {
  businessId: string;
  callId: string;
  startedAt: number;
  conversationId?: string;
  agentId?: string;
  intakeOnly?: boolean;
  language?: string;
};

const geminiCalls: Map<string, GeminiCallRecord> = ((globalThis as { __geminiLiveCalls?: Map<string, GeminiCallRecord> }).__geminiLiveCalls ??= new Map());

export function requireGeminiLive(): void {
  if (!geminiLiveEnabled()) throw jsonError("Gemini Live is not enabled.", 503, "gemini_unconfigured");
}

function throwGeminiError(error: unknown): never {
  if (error instanceof GeminiLiveHttpError) {
    console.error("[gemini] live request failed", { status: error.status, message: error.message });
    throw jsonError("The call couldn't start.", error.rateLimited ? 429 : 503, error.rateLimited ? "voice_unavailable" : "gemini_live_failed");
  }
  console.error("[gemini] live request failed", error instanceof Error ? error.message : error);
  throw jsonError("The call couldn't start.", 503, "gemini_live_failed");
}

export function rememberGeminiLiveCall(sessionId: string, record: Omit<GeminiCallRecord, "startedAt"> & { startedAt?: number }): void {
  geminiCalls.set(sessionId, { ...record, startedAt: record.startedAt ?? Date.now() });
}

export function getGeminiLiveCall(sessionId: string): GeminiCallRecord | undefined {
  return geminiCalls.get(sessionId);
}

export function takeGeminiLiveCall(sessionId: string): GeminiCallRecord | undefined {
  const record = geminiCalls.get(sessionId);
  if (record) geminiCalls.delete(sessionId);
  return record;
}

export async function startGeminiLiveBrowserSession(input: { instructions: string; offerSdp?: string; language?: string }): Promise<GeminiBrowserSession> {
  requireGeminiLive();
  try {
    return await startGeminiBrowserSession(input);
  } catch (error) {
    throwGeminiError(error);
  }
}

export async function endGeminiLiveSession(sessionId: string): Promise<void> {
  await cancelGeminiInteraction(sessionId);
}
