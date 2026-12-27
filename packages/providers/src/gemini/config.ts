export const GEMINI_LIVE_CALL_PROVIDER = "gemini_live";

export const GEMINI_LIVE_MODELS = ["gemini-4-live", "gemini-live-1", "gemini-live-duplex-1"] as const;
export type GeminiLiveModel = (typeof GEMINI_LIVE_MODELS)[number];

export const DEFAULT_GEMINI_LIVE_MODEL: GeminiLiveModel = "gemini-4-live";

export type GeminiLiveTransport = "bidi" | "webrtc" | "interactions_ws";

export type GeminiLiveEnv = {
  VOICE_PROVIDER?: string;
  GEMINI_LIVE_ENABLED?: string;
  GEMINI_API_KEY?: string;
  GEMINI_LIVE_MODEL?: string;
  NODE_ENV?: string;
  RAILWAY_ENVIRONMENT_NAME?: string;
  APP_BASE_URL?: string;
};

const GEMINI_SPEECH_LANGUAGE: Record<string, string> = {
  en: "en-US", fr: "fr-FR", es: "es-US", sr: "sr-RS", de: "de-DE", pt: "pt-BR", it: "it-IT", nl: "nl-NL", pl: "pl-PL", tr: "tr-TR", vi: "vi-VN", tl: "fil-PH", sv: "sv-SE", ru: "ru-RU", uk: "uk-UA",
};

export function geminiSpeechLanguage(locale: string | undefined): string {
  return (locale && GEMINI_SPEECH_LANGUAGE[locale]) || "en-US";
}

export function isGeminiLiveModel(value: string): value is GeminiLiveModel {
  return (GEMINI_LIVE_MODELS as readonly string[]).includes(value);
}

export function geminiLiveModel(env: GeminiLiveEnv = process.env): GeminiLiveModel {
  const requested = env.GEMINI_LIVE_MODEL?.trim() || DEFAULT_GEMINI_LIVE_MODEL;
  return isGeminiLiveModel(requested) ? requested : DEFAULT_GEMINI_LIVE_MODEL;
}

/** Browser transport for the selected model. Phone calls use a server WebSocket. */
export function geminiBrowserTransport(model: GeminiLiveModel = geminiLiveModel()): GeminiLiveTransport {
  return model === "gemini-4-live" ? "bidi" : "webrtc";
}

export function geminiPhoneTransport(model: GeminiLiveModel = geminiLiveModel()): GeminiLiveTransport {
  return model === "gemini-4-live" ? "bidi" : "interactions_ws";
}

/**
 * Gemini stays off unless a testing environment turns it on. Production keeps
 * GPT-Live even when the Gemini variables are present.
 */
export function geminiLiveTestingEnvironment(env: GeminiLiveEnv = process.env): boolean {
  const railway = env.RAILWAY_ENVIRONMENT_NAME?.trim().toLowerCase();
  if (railway === "production") return false;
  if (railway === "staging" || railway === "development" || railway === "preview") return true;
  if (env.NODE_ENV !== "production") return true;
  const base = env.APP_BASE_URL ?? "";
  return /localhost|127\.0\.0\.1|\.localhost/.test(base);
}

export function geminiLiveEnabled(env: GeminiLiveEnv = process.env): boolean {
  if (env.GEMINI_LIVE_ENABLED !== "true") return false;
  if (env.VOICE_PROVIDER?.trim().toLowerCase() !== "gemini") return false;
  if (!env.GEMINI_API_KEY?.trim()) return false;
  return geminiLiveTestingEnvironment(env);
}

export function liveVoiceProvider(env: GeminiLiveEnv = process.env): "openai" | "gemini" {
  return geminiLiveEnabled(env) ? "gemini" : "openai";
}

export function requireGeminiApiKey(env: GeminiLiveEnv = process.env): string {
  const key = env.GEMINI_API_KEY?.trim();
  if (!key) throw new Error("GEMINI_API_KEY is not set.");
  return key;
}

export const GEMINI_RECEPTIONIST_TOOL = {
  type: "function" as const,
  name: "consult_receptionist",
  description: "Ask the business receptionist to look up facts, book or change an appointment, save a message, transfer a phone call, or end the call. Wait for the result before telling the caller what happened.",
  parameters: {
    type: "object",
    properties: {
      request: { type: "string", description: "The caller's latest request, including names, times, phone numbers and emails they already confirmed." },
    },
    required: ["request"],
  },
};
