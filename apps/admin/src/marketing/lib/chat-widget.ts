/**
 * RingDong's own website chat on ringdong.example. The key is publishable: it
 * sits in every page's HTML, and the dashboard accepts it only from the
 * websites listed on it, which is https://ringdong.example alone.
 *
 * It lives here rather than in a build variable because it belongs to the
 * production site and nothing else: the layout renders the widget only when
 * the build's site URL is https://ringdong.example, so staging and self-hosted
 * builds never load it. Replace the placeholder key with one from the RingDong
 * business's Website chat settings.
 *
 * Plain constants only: security-headers.ts imports this file into the proxy.
 */
export const MARKETING_CHAT_WIDGET_ORIGIN = "https://app.ringdong.example";
export const MARKETING_CHAT_WIDGET_KEY = "wk_live_REPLACE_WITH_RINGDONG_WIDGET_KEY";

/** False while the key is still the placeholder, so the site does not load a script from an unset host. */
export const MARKETING_CHAT_WIDGET_CONFIGURED = !MARKETING_CHAT_WIDGET_KEY.includes("REPLACE");

/** The keyed loader, which applies the look saved for the key in the dashboard. */
export const MARKETING_CHAT_WIDGET_LOADER = `${MARKETING_CHAT_WIDGET_ORIGIN}/embed.js?key=${MARKETING_CHAT_WIDGET_KEY}`;
