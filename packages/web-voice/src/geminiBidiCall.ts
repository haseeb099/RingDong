type GeminiBidiSetup = Record<string, unknown>;

export type GeminiBidiSession = {
  sessionId: string;
  endToken: string;
  wsUrl: string;
  setup: GeminiBidiSetup;
};

function floatTo16BitPcm(input: Float32Array, inputRate: number, outputRate: number): ArrayBuffer {
  const ratio = inputRate / outputRate;
  const length = Math.max(1, Math.round(input.length / ratio));
  const buffer = new ArrayBuffer(length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < length; i += 1) {
    const sample = input[Math.min(input.length - 1, Math.floor(i * ratio))] ?? 0;
    const clipped = Math.max(-1, Math.min(1, sample));
    view.setInt16(i * 2, clipped < 0 ? clipped * 0x8000 : clipped * 0x7fff, true);
  }
  return buffer;
}

function pcm16ToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64ToPcm16(data: string): Int16Array {
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Int16Array(bytes.buffer);
}

export function readGeminiFunctionCall(data: unknown): { id: string; name: string; request: string; transport: "bidi" | "interactions" } | undefined {
  if (typeof data !== "string" || (!data.includes("consult_receptionist") && !data.includes("function_call") && !data.includes("toolCall"))) return undefined;
  try {
    const event = JSON.parse(data) as Record<string, unknown>;
    if (event.event_type === "function_call" && event.name === "consult_receptionist") {
      const args = event.arguments && typeof event.arguments === "object" ? event.arguments as Record<string, unknown> : {};
      const request = typeof args.request === "string" ? args.request : "";
      const id = typeof event.call_id === "string" ? event.call_id : "";
      if (!id || !request) return undefined;
      return { id, name: "consult_receptionist", request, transport: "interactions" };
    }
    const toolCall = event.toolCall && typeof event.toolCall === "object" ? event.toolCall as { functionCalls?: unknown } : undefined;
    const first = Array.isArray(toolCall?.functionCalls) ? toolCall.functionCalls[0] : undefined;
    if (first && typeof first === "object" && (first as { name?: unknown }).name === "consult_receptionist") {
      const call = first as { id?: unknown; args?: { request?: unknown } };
      const id = typeof call.id === "string" ? call.id : "";
      const request = typeof call.args?.request === "string" ? call.args.request : "";
      if (!id || !request) return undefined;
      return { id, name: "consult_receptionist", request, transport: "bidi" };
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function geminiFunctionResultMessage(call: { id: string; name: string; transport: "bidi" | "interactions" }, answer: string): string {
  if (call.transport === "interactions") return JSON.stringify({ event_type: "function_result", call_id: call.id, name: call.name, is_error: false, result: { answer } });
  return JSON.stringify({ toolResponse: { functionResponses: [{ id: call.id, name: call.name, response: { result: answer } }] } });
}

export async function consultGeminiReceptionist(endpoint: string, session: { sessionId: string; endToken: string }, request: string): Promise<{ answer: string; hangup?: string }> {
  const url = new URL(endpoint, window.location.href);
  url.pathname = `${url.pathname.replace(/\/$/, "")}/tool`;
  url.search = "";
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId: session.sessionId, endToken: session.endToken, request }),
  });
  const payload = await response.json().catch(() => null) as { answer?: unknown; hangup?: unknown } | null;
  return { answer: typeof payload?.answer === "string" ? payload.answer : "I couldn't complete that just now.", ...(typeof payload?.hangup === "string" ? { hangup: payload.hangup } : {}) };
}

/** Browser WebSocket session for gemini-4-live, which has no WebRTC transport. */
export async function startGeminiBidiBrowserCall(input: {
  stream: MediaStream;
  session: GeminiBidiSession;
  endpoint: string;
  onTranscript: (speaker: "caller" | "assistant", text: string) => void;
  onSpeaking: () => void;
  onClosed: () => void;
  onError: () => void;
}): Promise<{ close: () => void; setMuted: (muted: boolean) => void }> {
  const socket = new WebSocket(input.session.wsUrl);
  const context = new AudioContext();
  const source = context.createMediaStreamSource(input.stream);
  const processor = context.createScriptProcessor(4096, 1, 1);
  let muted = false;
  let playAt = context.currentTime;
  let closed = false;

  const close = () => {
    if (closed) return;
    closed = true;
    processor.disconnect();
    source.disconnect();
    input.stream.getAudioTracks().forEach((track) => { track.enabled = false; });
    if (socket.readyState === WebSocket.OPEN) socket.close();
    void context.close();
  };

  await new Promise<void>((resolve, reject) => {
    socket.addEventListener("open", () => resolve(), { once: true });
    socket.addEventListener("error", () => reject(new Error("The voice connection dropped.")), { once: true });
  });
  socket.send(JSON.stringify(input.session.setup));

  processor.onaudioprocess = (event) => {
    if (muted || socket.readyState !== WebSocket.OPEN) return;
    const pcm = floatTo16BitPcm(event.inputBuffer.getChannelData(0), context.sampleRate, 16_000);
    socket.send(JSON.stringify({ realtimeInput: { audio: { data: pcm16ToBase64(pcm), mimeType: "audio/pcm;rate=16000" } } }));
  };
  source.connect(processor);
  processor.connect(context.destination);

  const playPcm = (pcm: Int16Array) => {
    const buffer = context.createBuffer(1, pcm.length, 24_000);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < pcm.length; i += 1) channel[i] = (pcm[i] ?? 0) / 0x8000;
    const node = context.createBufferSource();
    node.buffer = buffer;
    node.connect(context.destination);
    const startAt = Math.max(context.currentTime, playAt);
    node.start(startAt);
    playAt = startAt + buffer.duration;
    input.onSpeaking();
  };

  socket.addEventListener("message", (event) => {
    const raw = typeof event.data === "string" ? event.data : "";
    const call = readGeminiFunctionCall(raw);
    if (call) {
      void consultGeminiReceptionist(input.endpoint, input.session, call.request).then((result) => {
        if (socket.readyState === WebSocket.OPEN) socket.send(geminiFunctionResultMessage(call, result.answer));
        if (result.hangup) {
          close();
          input.onClosed();
        }
      });
      return;
    }
    try {
      const message = JSON.parse(raw) as { serverContent?: { modelTurn?: { parts?: Array<{ inlineData?: { data?: string } }> }; inputTranscription?: { text?: string }; outputTranscription?: { text?: string }; turnComplete?: boolean }; toolCall?: unknown };
      const inputText = message.serverContent?.inputTranscription?.text;
      const outputText = message.serverContent?.outputTranscription?.text;
      if (inputText) input.onTranscript("caller", inputText);
      if (outputText) {
        input.onTranscript("assistant", outputText);
        input.onSpeaking();
      }
      for (const part of message.serverContent?.modelTurn?.parts ?? []) {
        if (part.inlineData?.data) playPcm(base64ToPcm16(part.inlineData.data));
      }
    } catch {
      // Ignore frames that are not JSON session events.
    }
  });
  socket.addEventListener("close", () => {
    if (!closed) input.onClosed();
  });
  socket.addEventListener("error", () => input.onError());

  return {
    close,
    setMuted: (value: boolean) => {
      muted = value;
      input.stream.getAudioTracks().forEach((track) => { track.enabled = !value; });
    },
  };
}
