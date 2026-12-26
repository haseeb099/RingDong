import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { geminiSpeechLanguage, rememberGeminiLiveCall, startGeminiLiveBrowserSession, takeGeminiLiveCall } from "./gemini-live";
import { liveVoiceProvider } from "./live-voice-provider";

beforeEach(() => {
  vi.stubEnv("GEMINI_API_KEY", "test-gemini-key");
  vi.stubEnv("GEMINI_LIVE_MODEL", "gemini-live-duplex-1");
  vi.stubEnv("VOICE_PROVIDER", "");
  vi.stubEnv("GEMINI_LIVE_ENABLED", "");
  vi.stubEnv("NODE_ENV", "test");
  vi.stubEnv("OPENAI_API_KEY", "");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("liveVoiceProvider", () => {
  it("uses Gemini when testing is explicitly enabled", () => {
    vi.stubEnv("VOICE_PROVIDER", "gemini");
    vi.stubEnv("GEMINI_LIVE_ENABLED", "true");
    expect(liveVoiceProvider()).toBe("gemini");
  });

  it("keeps GPT-Live unless Gemini testing is enabled", () => {
    expect(liveVoiceProvider()).toBe("openai");
  });

  it("keeps GPT-Live when OpenAI is configured and Gemini is off", () => {
    vi.stubEnv("OPENAI_API_KEY", "sk-test");
    expect(liveVoiceProvider()).toBe("openai");
  });
});

describe("geminiSpeechLanguage", () => {
  it("maps a caller language to Gemini's speech tag", () => {
    expect(geminiSpeechLanguage("fr")).toBe("fr-FR");
    expect(geminiSpeechLanguage("en")).toBe("en-US");
    expect(geminiSpeechLanguage(undefined)).toBe("en-US");
  });
});

describe("startGeminiLiveBrowserSession", () => {
  it("creates a duplex session and exchanges the browser offer", async () => {
    vi.stubEnv("VOICE_PROVIDER", "gemini");
    vi.stubEnv("GEMINI_LIVE_ENABLED", "true");
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      void init;
      if (String(url).endsWith("/interactions")) return Response.json({ id: "v1_abc" });
      return Response.json({ answer_sdp: "answer-sdp" });
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(startGeminiLiveBrowserSession({ instructions: "Greet the caller.", offerSdp: "offer-sdp", language: "fr-FR" })).resolves.toEqual({
      transport: "webrtc",
      sessionId: "v1_abc",
      answerSdp: "answer-sdp",
      model: "gemini-live-duplex-1",
    });
    expect(fetchMock).toHaveBeenNthCalledWith(1, "https://generativelanguage.googleapis.com/v1beta/interactions", expect.objectContaining({ method: "POST" }));
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toMatchObject({ model: "gemini-live-duplex-1", store: false, system_instruction: "Greet the caller.", generation_config: { speech_config: [{ language: "fr-FR" }] } });
    expect(fetchMock).toHaveBeenNthCalledWith(2, "https://generativelanguage.googleapis.com/v1beta/interactions/v1_abc:webrtc", expect.objectContaining({ method: "POST" }));
    expect(JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body))).toEqual({ offer_sdp: "offer-sdp" });
  });
});

describe("gemini live call records", () => {
  it("returns a remembered call once", () => {
    rememberGeminiLiveCall("sess_1", { businessId: "biz_1", callId: "call_1", startedAt: 1_000 });
    expect(takeGeminiLiveCall("sess_1")).toEqual({ businessId: "biz_1", callId: "call_1", startedAt: 1_000 });
    expect(takeGeminiLiveCall("sess_1")).toBeUndefined();
  });
});
