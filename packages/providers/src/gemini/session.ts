import { randomUUID } from "node:crypto";

import { GEMINI_RECEPTIONIST_TOOL, geminiBrowserTransport, geminiLiveModel, geminiSpeechLanguage, type GeminiLiveModel, type GeminiLiveTransport } from "./config";
import { geminiLiveFetch } from "./http";

export const GEMINI_BIDI_WS = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent";
export const GEMINI_BIDI_CONSTRAINED_WS = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained";
export const GEMINI_INTERACTIONS_WS = "wss://generativelanguage.googleapis.com/v1beta/interactions/live";

function geminiInteractionId(sessionId: string): string {
  return sessionId.startsWith("interactions/") ? sessionId.slice("interactions/".length) : sessionId;
}

function thinkingLevel(model: GeminiLiveModel): "low" | "medium" {
  return model === "gemini-live-duplex-1" ? "low" : "low";
}

export function geminiBidiSetup(input: { model: GeminiLiveModel; instructions: string; language?: string }) {
  return {
    setup: {
      model: `models/${input.model}`,
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: { languageCode: input.language ?? "en-US" },
      },
      systemInstruction: { parts: [{ text: input.instructions }] },
      tools: [{ functionDeclarations: [{ name: GEMINI_RECEPTIONIST_TOOL.name, description: GEMINI_RECEPTIONIST_TOOL.description, parameters: GEMINI_RECEPTIONIST_TOOL.parameters }] }],
      inputAudioTranscription: {},
      outputAudioTranscription: {},
    },
  };
}

export function geminiBidiAudioMessage(pcm16le: Buffer | Uint8Array): { realtimeInput: { audio: { data: string; mimeType: string } } } {
  return { realtimeInput: { audio: { data: Buffer.from(pcm16le).toString("base64"), mimeType: "audio/pcm;rate=16000" } } };
}

export async function mintGeminiBidiAuthToken(model: GeminiLiveModel): Promise<string> {
  const expire = new Date(Date.now() + 30 * 60_000).toISOString();
  const created = await geminiLiveFetch("/auth_tokens", {
    uses: 1,
    expireTime: expire,
    newSessionExpireTime: new Date(Date.now() + 60_000).toISOString(),
    liveConnectConstraints: {
      model: `models/${model}`,
      config: { responseModalities: ["AUDIO"] },
    },
  }) as { name?: unknown } | null;
  const name = typeof created?.name === "string" ? created.name : "";
  if (!name) throw new Error("Gemini Live did not return an ephemeral token.");
  return name;
}

export async function createGeminiInteraction(input: { instructions: string; language?: string; model?: GeminiLiveModel }): Promise<{ sessionId: string; model: GeminiLiveModel }> {
  const model = input.model ?? geminiLiveModel();
  const created = await geminiLiveFetch("/interactions", {
    model,
    store: false,
    system_instruction: input.instructions,
    tools: [GEMINI_RECEPTIONIST_TOOL],
    generation_config: {
      thinking_level: thinkingLevel(model),
      speech_config: [{ voice: "Fola", language: input.language ?? "en-US" }],
      audio_config: { input_stream: "audio/pcm;rate=16000", vad_mode: "auto" },
    },
  }) as { id?: unknown } | null;
  const sessionId = typeof created?.id === "string" ? created.id : "";
  if (!sessionId) throw new Error("Gemini Live did not return a session.");
  return { sessionId, model };
}

export async function answerGeminiWebrtcOffer(sessionId: string, offerSdp: string): Promise<string> {
  const negotiated = await geminiLiveFetch(`/interactions/${encodeURIComponent(geminiInteractionId(sessionId))}:webrtc`, { offer_sdp: offerSdp }) as { answer_sdp?: unknown } | null;
  const answerSdp = typeof negotiated?.answer_sdp === "string" ? negotiated.answer_sdp : "";
  if (!answerSdp) throw new Error("Gemini Live did not return a WebRTC answer.");
  return answerSdp;
}

export type GeminiBrowserSession =
  | { transport: "webrtc"; sessionId: string; model: GeminiLiveModel; answerSdp: string }
  | { transport: "bidi"; sessionId: string; model: GeminiLiveModel; token: string; wsUrl: string; setup: ReturnType<typeof geminiBidiSetup> };

export async function startGeminiBrowserSession(input: { instructions: string; offerSdp?: string; language?: string }): Promise<GeminiBrowserSession> {
  const model = geminiLiveModel();
  const language = input.language ?? geminiSpeechLanguage(undefined);
  const transport: GeminiLiveTransport = geminiBrowserTransport(model);
  if (transport === "bidi") {
    const token = await mintGeminiBidiAuthToken(model);
    return {
      transport: "bidi",
      sessionId: `gemini_bidi_${randomUUID()}`,
      model,
      token,
      wsUrl: `${GEMINI_BIDI_CONSTRAINED_WS}?access_token=${encodeURIComponent(token)}`,
      setup: geminiBidiSetup({ model, instructions: input.instructions, language }),
    };
  }
  if (!input.offerSdp) throw new Error("A WebRTC offer is required for this Gemini model.");
  const created = await createGeminiInteraction({ instructions: input.instructions, language, model });
  const answerSdp = await answerGeminiWebrtcOffer(created.sessionId, input.offerSdp);
  return { transport: "webrtc", sessionId: created.sessionId, model, answerSdp };
}

export async function cancelGeminiInteraction(sessionId: string): Promise<void> {
  if (sessionId.startsWith("gemini_bidi_")) return;
  await geminiLiveFetch(`/interactions/${encodeURIComponent(geminiInteractionId(sessionId))}/cancel`, {}).catch(() => undefined);
}
