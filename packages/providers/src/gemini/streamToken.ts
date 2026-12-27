import { createHmac, timingSafeEqual } from "node:crypto";

function secret(env: NodeJS.ProcessEnv = process.env): string {
  const value = env.INTERNAL_SERVICE_SECRET;
  if (!value) throw new Error("INTERNAL_SERVICE_SECRET is required to sign Gemini media streams.");
  return value;
}

export function geminiMediaStreamToken(callSid: string, env: NodeJS.ProcessEnv = process.env): string {
  return createHmac("sha256", secret(env)).update(`gemini-media:${callSid}`).digest("base64url");
}

export function verifyGeminiMediaStreamToken(callSid: string, token: string, env: NodeJS.ProcessEnv = process.env): boolean {
  const expected = Buffer.from(geminiMediaStreamToken(callSid, env));
  const presented = Buffer.from(token);
  return presented.length === expected.length && timingSafeEqual(presented, expected);
}

export function geminiMediaStreamUrl(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const base = env.WORKER_PUBLIC_URL?.trim() || env.WORKER_INTERNAL_URL?.trim();
  if (!base) return undefined;
  return `${base.replace(/\/$/, "").replace(/^http/, "ws")}/voice/gemini/media`;
}
