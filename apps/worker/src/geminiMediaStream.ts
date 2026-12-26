import type { IncomingMessage } from "node:http";
import type { Duplex } from "node:stream";

import { answerGeminiReceptionistRequest, buildGeminiLiveInstructions } from "@lobbystack/agent-core";
import { finishLiveCall, getBusinessSnapshotForAgent, prepareLiveCallTransfer, recordLiveCallTransferResult, saveLiveCallTurn, startLivePhoneCall, type DomainContext } from "@lobbystack/domain";
import {
  GEMINI_BIDI_WS,
  GEMINI_INTERACTIONS_WS,
  GEMINI_LIVE_CALL_PROVIDER,
  GEMINI_SILENCE_16K_20MS,
  createGeminiInteraction,
  geminiBidiAudioMessage,
  geminiBidiSetup,
  geminiLiveEnabled,
  geminiLiveModel,
  geminiPhoneTransport,
  geminiPcmToTwilioMulaw,
  geminiSpeechLanguage,
  twilioMulawToGeminiPcm,
  verifyGeminiMediaStreamToken,
} from "@lobbystack/providers/gemini";
import { snapshotWithSpokenOpening } from "@lobbystack/shared";
import { WebSocket, WebSocketServer } from "ws";

export const GEMINI_MEDIA_STREAM_PATH = "/voice/gemini/media";

type StreamStart = { token: string; callSid: string; businessId: string; to: string; from?: string };

async function twilioCallUpdate(callSid: string, twiml: string): Promise<void> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!sid || !token) throw new Error("Twilio credentials are not set.");
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Calls/${encodeURIComponent(callSid)}.json`, {
    method: "POST",
    headers: { authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`, "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ Twiml: twiml }),
  });
  if (!response.ok) throw new Error(`Twilio call update failed with status ${response.status}.`);
}

function parseStart(message: Record<string, unknown>): StreamStart | undefined {
  const start = message.start && typeof message.start === "object" ? message.start as Record<string, unknown> : undefined;
  const custom = start?.customParameters && typeof start.customParameters === "object" ? start.customParameters as Record<string, unknown> : {};
  const text = (key: string) => typeof custom[key] === "string" && custom[key] ? custom[key] as string : undefined;
  const token = text("token");
  const callSid = text("callSid") ?? (typeof start?.callSid === "string" ? start.callSid : undefined);
  const businessId = text("businessId");
  const to = text("to");
  if (!token || !callSid || !businessId || !to) return undefined;
  const from = text("from");
  return { token, callSid, businessId, to, ...(from ? { from } : {}) };
}

function sendJson(socket: WebSocket, payload: unknown): void {
  if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(payload));
}

async function connectGeminiPhone(input: { instructions: string; language: string; onEvent: (event: Record<string, unknown>) => void }): Promise<{ sendAudio: (pcm16: Buffer) => void; sendToolResult: (result: Record<string, unknown>) => void; close: () => void }> {
  const model = geminiLiveModel();
  const transport = geminiPhoneTransport(model);
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set.");

  if (transport === "bidi") {
    const socket = new WebSocket(`${GEMINI_BIDI_WS}?key=${encodeURIComponent(apiKey)}`);
    await new Promise<void>((resolve, reject) => {
      socket.once("open", () => resolve());
      socket.once("error", reject);
    });
    sendJson(socket, geminiBidiSetup({ model, instructions: input.instructions, language: input.language }));
    socket.on("message", (raw) => {
      try { input.onEvent(JSON.parse(String(raw)) as Record<string, unknown>); } catch { /* ignore malformed frames */ }
    });
    return {
      sendAudio: (pcm16) => sendJson(socket, geminiBidiAudioMessage(pcm16)),
      sendToolResult: (result) => sendJson(socket, result),
      close: () => socket.close(),
    };
  }

  const created = await createGeminiInteraction({ instructions: input.instructions, language: input.language, model });
  const socket = new WebSocket(GEMINI_INTERACTIONS_WS, { headers: { "x-goog-api-key": apiKey } });
  await new Promise<void>((resolve, reject) => {
    socket.once("open", () => resolve());
    socket.once("error", reject);
  });
  sendJson(socket, { event_type: "interaction.connect", id: created.sessionId });
  socket.on("message", (raw) => {
    try { input.onEvent(JSON.parse(String(raw)) as Record<string, unknown>); } catch { /* ignore malformed frames */ }
  });
  return {
    sendAudio: (pcm16) => sendJson(socket, { event_type: "input.audio.append", data: pcm16.toString("base64") }),
    sendToolResult: (result) => sendJson(socket, result),
    close: () => {
      sendJson(socket, { event_type: "interaction.complete" });
      socket.close();
    },
  };
}

function consultRequestFromEvent(event: Record<string, unknown>): { id: string; name: string; request: string; transport: "bidi" | "interactions" } | undefined {
  if (event.event_type === "function_call" && event.name === "consult_receptionist") {
    const args = event.arguments && typeof event.arguments === "object" ? event.arguments as Record<string, unknown> : {};
    const request = typeof args.request === "string" ? args.request : JSON.stringify(args);
    const id = typeof event.call_id === "string" ? event.call_id : "";
    if (!id) return undefined;
    return { id, name: "consult_receptionist", request, transport: "interactions" };
  }
  const toolCall = event.toolCall && typeof event.toolCall === "object" ? event.toolCall as { functionCalls?: unknown } : undefined;
  const calls = Array.isArray(toolCall?.functionCalls) ? toolCall.functionCalls : [];
  const first = calls[0] && typeof calls[0] === "object" ? calls[0] as Record<string, unknown> : undefined;
  if (first?.name === "consult_receptionist") {
    const args = first.args && typeof first.args === "object" ? first.args as Record<string, unknown> : {};
    const request = typeof args.request === "string" ? args.request : JSON.stringify(args);
    const id = typeof first.id === "string" ? first.id : "";
    if (!id) return undefined;
    return { id, name: "consult_receptionist", request, transport: "bidi" };
  }
  return undefined;
}

function transcriptFromEvent(event: Record<string, unknown>): { speaker: "caller" | "assistant"; text: string } | undefined {
  if (event.event_type === "output.transcript.delta" && event.transcription_type !== "interim" && typeof event.text === "string" && event.text) {
    return { speaker: event.source === "user" ? "caller" : "assistant", text: event.text };
  }
  const server = event.serverContent && typeof event.serverContent === "object" ? event.serverContent as Record<string, unknown> : undefined;
  const input = server?.inputTranscription && typeof server.inputTranscription === "object" ? server.inputTranscription as { text?: unknown } : undefined;
  const output = server?.outputTranscription && typeof server.outputTranscription === "object" ? server.outputTranscription as { text?: unknown } : undefined;
  if (typeof input?.text === "string" && input.text) return { speaker: "caller", text: input.text };
  if (typeof output?.text === "string" && output.text) return { speaker: "assistant", text: output.text };
  return undefined;
}

function outputAudioFromEvent(event: Record<string, unknown>): Buffer | undefined {
  if (event.event_type === "output.audio.append" && typeof event.data === "string") return Buffer.from(event.data, "base64");
  const server = event.serverContent && typeof event.serverContent === "object" ? event.serverContent as Record<string, unknown> : undefined;
  const turn = server?.modelTurn && typeof server.modelTurn === "object" ? server.modelTurn as { parts?: unknown } : undefined;
  const parts = Array.isArray(turn?.parts) ? turn.parts : [];
  for (const part of parts) {
    if (!part || typeof part !== "object") continue;
    const inline = (part as { inlineData?: { data?: unknown } }).inlineData;
    if (typeof inline?.data === "string") return Buffer.from(inline.data, "base64");
  }
  return undefined;
}

export function attachGeminiMediaStream(server: { on: (event: "upgrade", listener: (request: IncomingMessage, socket: Duplex, head: Buffer) => void) => void }, domain: DomainContext): void {
  const wss = new WebSocketServer({ noServer: true });
  server.on("upgrade", (request, socket, head) => {
    const path = new URL(request.url ?? "/", "http://localhost").pathname;
    if (path !== GEMINI_MEDIA_STREAM_PATH) {
      socket.destroy();
      return;
    }
    if (!geminiLiveEnabled()) {
      socket.destroy();
      return;
    }
    wss.handleUpgrade(request, socket, head, (ws) => {
      void handleTwilioStream(ws, domain);
    });
  });
}

async function handleTwilioStream(twilio: WebSocket, domain: DomainContext): Promise<void> {
  let streamSid = "";
  let gemini: Awaited<ReturnType<typeof connectGeminiPhone>> | undefined;
  let callId: string | undefined;
  let businessId: string | undefined;
  let sequence = 0;
  let startedAt = Date.now();
  let finished = false;
  let lastMediaAt = Date.now();
  let silenceTimer: ReturnType<typeof setInterval> | undefined;
  const model = geminiLiveModel();

  const finish = async (end: "caller_hung_up" | "caller_finished" | "spam" | "abuse" | "transferred" | "setup_failed" | "connection_lost") => {
    if (finished) return;
    finished = true;
    if (silenceTimer) clearInterval(silenceTimer);
    gemini?.close();
    if (businessId && callId) {
      const seconds = Math.max(0, (Date.now() - startedAt) / 1_000);
      await finishLiveCall(domain, { businessId, callId, seconds, measuredSeconds: seconds, end, channel: "voice" }).catch((error: unknown) => console.error("[gemini] couldn't finish a phone call", error instanceof Error ? error.message : error));
    }
    if (twilio.readyState === WebSocket.OPEN) twilio.close();
  };

  twilio.on("message", (raw) => {
    void (async () => {
      let message: Record<string, unknown>;
      try { message = JSON.parse(String(raw)) as Record<string, unknown>; } catch { return; }
      if (message.event === "start") {
        const start = parseStart(message);
        const started = message.start && typeof message.start === "object" ? message.start as { streamSid?: unknown } : undefined;
        streamSid = typeof started?.streamSid === "string" ? started.streamSid : typeof message.streamSid === "string" ? message.streamSid : "";
        if (!start || !verifyGeminiMediaStreamToken(start.callSid, start.token)) {
          await finish("setup_failed");
          return;
        }
        businessId = start.businessId;
        startedAt = Date.now();
        try {
          const recorded = await startLivePhoneCall(domain, {
            businessId: start.businessId,
            sessionId: start.callSid,
            to: start.to,
            carrierCallId: start.callSid,
            provider: GEMINI_LIVE_CALL_PROVIDER,
            liveModel: model,
            ...(start.from ? { from: start.from } : {}),
          });
          callId = recorded.callId;
          const loaded = await getBusinessSnapshotForAgent(domain, { businessId: start.businessId, ...(recorded.agentId ? { agentId: recorded.agentId } : {}) });
          if (!loaded) throw new Error("snapshot missing");
          const snapshot = snapshotWithSpokenOpening(loaded);
          gemini = await connectGeminiPhone({
            instructions: buildGeminiLiveInstructions(snapshot, undefined, "voice"),
            language: geminiSpeechLanguage(snapshot.defaultLocale),
            onEvent: (event) => {
              const audio = outputAudioFromEvent(event);
              if (audio && streamSid) {
                const mulaw = geminiPcmToTwilioMulaw(audio);
                sendJson(twilio, { event: "media", streamSid, media: { payload: mulaw.toString("base64") } });
              }
              const caption = transcriptFromEvent(event);
              if (caption && callId && businessId) {
                sequence += 1;
                void saveLiveCallTurn(domain, { businessId, callId, sequence, speaker: caption.speaker, text: caption.text }).catch(() => undefined);
              }
              const consult = consultRequestFromEvent(event);
              if (consult && gemini && callId && businessId) {
                void answerGeminiReceptionistRequest({
                  domain,
                  snapshot,
                  channel: "voice",
                  request: consult.request,
                  callId,
                  ...(recorded.conversationId ? { conversationId: recorded.conversationId } : {}),
                  ...(start.from ? { callerPhone: start.from } : {}),
                  transfer: async (destination) => {
                    if (!(await prepareLiveCallTransfer(domain, { businessId: start.businessId, callId: callId!, destination }))) return false;
                    try {
                      await twilioCallUpdate(start.callSid, `<?xml version="1.0" encoding="UTF-8"?><Response><Dial>${destination.replaceAll(/[^\d+]/g, "")}</Dial></Response>`);
                      await recordLiveCallTransferResult(domain, { businessId: start.businessId, callId: callId!, state: "referred" });
                      return true;
                    } catch (error) {
                      console.error("[gemini] transfer failed", error instanceof Error ? error.message : error);
                      await recordLiveCallTransferResult(domain, { businessId: start.businessId, callId: callId!, state: "failed" }).catch(() => undefined);
                      return false;
                    }
                  },
                }).then(async (result) => {
                  if (consult.transport === "interactions") {
                    gemini?.sendToolResult({ event_type: "function_result", call_id: consult.id, name: consult.name, is_error: false, result: { answer: result.answer } });
                  } else {
                    gemini?.sendToolResult({ toolResponse: { functionResponses: [{ id: consult.id, name: consult.name, response: { result: result.answer } }] } });
                  }
                  if (result.hangup) await finish(result.hangup);
                  if (result.transfer) await finish("transferred");
                });
              }
            },
          });
          if (model === "gemini-live-duplex-1") {
            silenceTimer = setInterval(() => {
              if (Date.now() - lastMediaAt >= 20) gemini?.sendAudio(GEMINI_SILENCE_16K_20MS);
            }, 20);
          }
        } catch (error) {
          console.error("[gemini] couldn't start a phone call", error instanceof Error ? error.message : error);
          await finish("setup_failed");
        }
        return;
      }
      if (message.event === "media") {
        const payload = message.media && typeof message.media === "object" ? (message.media as { payload?: unknown }).payload : undefined;
        if (typeof payload === "string" && gemini) {
          lastMediaAt = Date.now();
          gemini.sendAudio(twilioMulawToGeminiPcm(Buffer.from(payload, "base64")));
        }
        return;
      }
      if (message.event === "stop") await finish("caller_hung_up");
    })();
  });
  twilio.on("close", () => { void finish("connection_lost"); });
}
