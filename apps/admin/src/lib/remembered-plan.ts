import { CURRENCY_PREFERENCE_COOKIE, CURRENCY_PREFERENCE_STORAGE_KEY, normalizeBillingCurrency, type BillingCurrency } from "@lobbystack/shared";

const PLAN_KEY = "ringdong.pricing.plan";
const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

export function persistBrowserCurrencyPreference(currency: BillingCurrency): void {
  try {
    window.localStorage.setItem(CURRENCY_PREFERENCE_STORAGE_KEY, currency);
  } catch {
    // Private browsing or blocked storage.
  }
  try {
    if (typeof document !== "undefined") {
      document.cookie = `${CURRENCY_PREFERENCE_COOKIE}=${encodeURIComponent(currency)}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
    }
  } catch {
    // Non-browser test environment without cookie writes.
  }
}

/** Keeps the plan and currency picked on the pricing page through signup, including an OAuth round trip. */
export function rememberPlanFromUrl(search: string): void {
  const params = new URLSearchParams(search);
  const plan = params.get("plan");
  if (plan === "starter" || plan === "pro") {
    try {
      window.localStorage.setItem(PLAN_KEY, plan);
    } catch {
      // Storage is blocked, so the upgrade dialog falls back to Starter.
    }
  }
  const currency = normalizeBillingCurrency(params.get("currency"));
  if (currency) {
    persistBrowserCurrencyPreference(currency);
  }
}

/** The plan picked on the pricing page, if this browser kept one. */
export function rememberedPlan(): "starter" | "pro" | null {
  try {
    const plan = window.localStorage.getItem(PLAN_KEY);
    return plan === "starter" || plan === "pro" ? plan : null;
  } catch {
    return null;
  }
}

/** The currency picked on the pricing page or onboarding, if this browser kept one. */
export function rememberedCurrency(): BillingCurrency | null {
  try {
    const stored = normalizeBillingCurrency(window.localStorage.getItem(CURRENCY_PREFERENCE_STORAGE_KEY));
    if (stored) return stored;
  } catch {
    // Storage blocked.
  }
  try {
    if (typeof document !== "undefined") {
      for (const part of document.cookie.split(";")) {
        const eq = part.indexOf("=");
        if (eq <= 0) continue;
        if (part.slice(0, eq).trim() === CURRENCY_PREFERENCE_COOKIE) {
          return normalizeBillingCurrency(decodeURIComponent(part.slice(eq + 1).trim()));
        }
      }
    }
  } catch {
    // Ignore cookie read issues.
  }
  return null;
}
