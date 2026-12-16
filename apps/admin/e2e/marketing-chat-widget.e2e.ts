import { expect, test, type Page } from "@playwright/test";

import { COOKIE_CONSENT_STORAGE_KEY, COOKIE_CONSENT_VERSION } from "../src/marketing/lib/cookie-consent";
import { MARKETING_CHAT_WIDGET_KEY } from "../src/marketing/lib/chat-widget";

// The marketing site loads its chat widget only after the widget key is set.
// Until then the homepage must not request the loader. The dashboard never loads it.

const app = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:13000";
const site = `http://ringdong.localhost:${new URL(app).port || "13000"}`;
const PRODUCTION_LOADER = "https://app.ringdong.example/embed.js**";

async function serveLoaderLocally(page: Page): Promise<string[]> {
  const requested: string[] = [];
  const loader = await (await page.request.get(`${app}/embed.js`)).text();
  await page.route(PRODUCTION_LOADER, async (route) => {
    requested.push(route.request().url());
    await route.fulfill({ status: 200, contentType: "application/javascript", body: loader });
  });
  await page.addInitScript(([key, value]) => localStorage.setItem(key as string, value as string), [
    COOKIE_CONSENT_STORAGE_KEY,
    JSON.stringify({ analytics: false, decidedAt: "2026-11-01T00:00:00.000Z", version: COOKIE_CONSENT_VERSION }),
  ]);
  return requested;
}

test("the marketing homepage does not load the chat widget while its key is still a placeholder", async ({ page }) => {
  const requested = await serveLoaderLocally(page);
  await page.goto(`${site}/`);
  await page.waitForLoadState("load");
  await page.evaluate(() => new Promise((resolve) => requestIdleCallback(() => resolve(null), { timeout: 3000 })));
  expect(requested).toEqual([]);
  await expect(page.getByRole("button", { name: "Open chat" })).toHaveCount(0);
  await expect(page.locator(`script[data-widget-key="${MARKETING_CHAT_WIDGET_KEY}"]`)).toHaveCount(0);
});

test("the dashboard doesn't load the marketing chat widget", async ({ page }) => {
  const requested = await serveLoaderLocally(page);
  await page.goto(`${app}/login`);
  await page.waitForLoadState("load");
  // The marketing pages add the loader once the browser is idle after load; give the dashboard the same chance.
  await page.evaluate(() => new Promise((resolve) => requestIdleCallback(() => resolve(null), { timeout: 3000 })));
  expect(requested).toEqual([]);
  await expect(page.locator("script[data-widget-key]")).toHaveCount(0);
  await expect(page.locator(".lobby-widget-bubble")).toHaveCount(0);
});
