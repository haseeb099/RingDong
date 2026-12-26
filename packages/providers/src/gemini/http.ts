import { requireGeminiApiKey } from "./config";

export const GEMINI_LIVE_BASE = "https://generativelanguage.googleapis.com/v1beta";

export class GeminiLiveHttpError extends Error {
  readonly status: number;
  readonly rateLimited: boolean;

  constructor(message: string, status: number) {
    super(message);
    this.name = "GeminiLiveHttpError";
    this.status = status;
    this.rateLimited = status === 429;
  }
}

const RATE_LIMIT_DELAYS_MS = [250, 750];

function geminiErrorMessage(payload: unknown, status: number): string {
  if (payload && typeof payload === "object" && "error" in payload) {
    const error = (payload as { error?: unknown }).error;
    if (error && typeof error === "object" && "message" in error && typeof error.message === "string") return error.message;
  }
  return `Gemini Live request failed with status ${status}.`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Posts JSON to Gemini and retries a rate-limit response before giving up. */
export async function geminiLiveFetch(path: string, body: unknown, init: { method?: string; apiKey?: string } = {}): Promise<unknown> {
  const apiKey = init.apiKey ?? requireGeminiApiKey();
  const method = init.method ?? "POST";
  let lastError: GeminiLiveHttpError | undefined;
  for (let attempt = 0; attempt <= RATE_LIMIT_DELAYS_MS.length; attempt += 1) {
    const response = await fetch(`${GEMINI_LIVE_BASE}${path}`, {
      method,
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      ...(method === "GET" || method === "DELETE" ? {} : { body: JSON.stringify(body) }),
    });
    const payload = await response.json().catch(() => null);
    if (response.ok) return payload;
    lastError = new GeminiLiveHttpError(geminiErrorMessage(payload, response.status), response.status);
    if (!lastError.rateLimited || attempt === RATE_LIMIT_DELAYS_MS.length) break;
    console.warn("[gemini] rate limited, retrying", { path, attempt: attempt + 1 });
    await sleep(RATE_LIMIT_DELAYS_MS[attempt] ?? 750);
  }
  throw lastError ?? new GeminiLiveHttpError("Gemini Live request failed.", 503);
}
