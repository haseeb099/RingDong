import { GEMINI_LIVE_CALL_PROVIDER, geminiBrowserTransport, geminiLiveEnabled, geminiLiveModel, liveVoiceProvider as selectLiveVoiceProvider } from "@lobbystack/providers/gemini";

export type LiveVoiceProvider = "openai" | "gemini";

export { GEMINI_LIVE_CALL_PROVIDER };

/** Gemini runs only when a testing environment sets VOICE_PROVIDER and GEMINI_LIVE_ENABLED. Production stays on GPT-Live. */
export function liveVoiceProvider(): LiveVoiceProvider {
  return selectLiveVoiceProvider();
}

export function geminiLiveBrowserConfig(): { model: string; transport: "bidi" | "webrtc" } | undefined {
  if (!geminiLiveEnabled()) return undefined;
  const model = geminiLiveModel();
  const transport = geminiBrowserTransport(model);
  return { model, transport: transport === "bidi" ? "bidi" : "webrtc" };
}
