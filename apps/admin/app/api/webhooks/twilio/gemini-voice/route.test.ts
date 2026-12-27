import { beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ valid: vi.fn(), execute: vi.fn(), enabled: vi.fn(), streamUrl: vi.fn(), token: vi.fn() }));
vi.mock("@lobbystack/providers/gemini", () => ({ geminiLiveEnabled: mocks.enabled }));
vi.mock("@lobbystack/providers/twilio/webhookSecurity", () => ({
  resolveTwilioWebhookUrl: (url: string, publicEndpoint?: string) => publicEndpoint ?? url,
  validateTwilioSignature: mocks.valid,
}));
vi.mock("@/lib/api-helpers", () => ({ getAppDatabase: () => ({ db: { execute: mocks.execute } }) }));
vi.mock("@/lib/gemini-stream-token", () => ({ geminiMediaStreamUrl: mocks.streamUrl, geminiMediaStreamToken: mocks.token }));
import { POST } from "./route";

const NUMBER = "+17755490924";
const BUSINESS = "11111111-1111-4111-8111-111111111111";
const request = (fields: Record<string, string> = {}) =>
  new Request("http://localhost:23000/api/webhooks/twilio/gemini-voice", {
    method: "POST",
    body: new URLSearchParams({ CallSid: "CAfixture", From: "+14165550134", To: NUMBER, ...fields }),
  });

beforeEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
  vi.stubEnv("APP_BASE_URL", "http://localhost:23000");
  vi.stubEnv("TWILIO_AUTH_TOKEN", "token");
  mocks.enabled.mockReturnValue(true);
  mocks.valid.mockReturnValue(true);
  mocks.streamUrl.mockReturnValue("wss://worker.example/voice/gemini/media");
  mocks.token.mockReturnValue("stream-token");
  mocks.execute.mockResolvedValue({ rows: [{ business_id: BUSINESS }] });
});

it("returns 404 while Gemini Live is off", async () => {
  mocks.enabled.mockReturnValue(false);
  expect((await POST(request())).status).toBe(404);
});

it("checks the Twilio signature against the SMS webhook host when a tunnel URL is set", async () => {
  vi.stubEnv("TWILIO_SMS_WEBHOOK_URL", "https://admin.trycloudflare.com/api/webhooks/twilio/sms");
  await POST(request());
  expect(mocks.valid).toHaveBeenCalledWith(expect.objectContaining({
    url: "https://admin.trycloudflare.com/api/webhooks/twilio/gemini-voice",
  }));
});

it("returns Stream TwiML for a call to a business number", async () => {
  const response = await POST(request());
  expect(response.status).toBe(200);
  expect(await response.text()).toContain('url="wss://worker.example/voice/gemini/media"');
  expect(mocks.execute).toHaveBeenCalled();
});
