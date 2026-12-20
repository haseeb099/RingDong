import {
  CURRENCY_PREFERENCE_COOKIE,
  CURRENCY_PREFERENCE_STORAGE_KEY,
  detectPlanCurrency,
  isPlanCurrency,
  normalizeBillingCurrency,
  type PlanCurrency,
} from "@lobbystack/shared/plan-cards"
import { useEffect, useSyncExternalStore } from "react"

const LEGACY_STORAGE_KEY = "ringtoz.currency:v1"
const CHANGE_EVENT = "ringtoz:currency-change"
const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60

let picked: PlanCurrency | null = null
let detected: PlanCurrency | null = null
let serverGeoResolved = false

function readCookieCurrency(): PlanCurrency | null {
  try {
    if (typeof document === "undefined") return null
    for (const part of document.cookie.split(";")) {
      const eq = part.indexOf("=")
      if (eq <= 0) continue
      if (part.slice(0, eq).trim() === CURRENCY_PREFERENCE_COOKIE) {
        return normalizeBillingCurrency(decodeURIComponent(part.slice(eq + 1).trim()))
      }
    }
  } catch {
    return null
  }
  return null
}

function storedCurrency(): PlanCurrency | null {
  try {
    const v2 = localStorage.getItem(CURRENCY_PREFERENCE_STORAGE_KEY)
    if (isPlanCurrency(v2)) return v2
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY)
    if (isPlanCurrency(legacy)) {
      localStorage.setItem(CURRENCY_PREFERENCE_STORAGE_KEY, legacy)
      localStorage.removeItem(LEGACY_STORAGE_KEY)
      return legacy
    }
  } catch {
    // Private browsing or blocked storage.
  }
  return readCookieCurrency()
}

function currentCurrency(): PlanCurrency {
  picked ??= storedCurrency()
  if (picked) return picked
  detected ??= detectPlanCurrency({
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    languages: navigator.languages?.length ? navigator.languages : [navigator.language],
  })
  return detected
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== CURRENCY_PREFERENCE_STORAGE_KEY && event.key !== LEGACY_STORAGE_KEY) {
      return
    }
    picked = storedCurrency()
    onChange()
  }
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener("storage", onStorage)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener("storage", onStorage)
  }
}

export function resetPlanCurrencyStateForTests() {
  picked = null
  detected = null
  serverGeoResolved = false
}

export function setPlanCurrency(currency: PlanCurrency, options?: { syncServer?: boolean }) {
  picked = currency
  try {
    localStorage.setItem(CURRENCY_PREFERENCE_STORAGE_KEY, currency)
  } catch {
    // Private browsing can refuse storage; the pick still holds for this page.
  }
  try {
    if (typeof document !== "undefined") {
      document.cookie = `${CURRENCY_PREFERENCE_COOKIE}=${encodeURIComponent(currency)}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`
    }
  } catch {
    // Ignore non-DOM environments.
  }
  if (options?.syncServer && typeof fetch === "function") {
    void fetch("/api/pricing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currency }),
    }).catch(() => undefined)
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

/**
 * The currency plan prices show in: the visitor's pick, server geolocation, or
 * their device's region. Prerendered HTML and the first render use USD.
 */
export function usePlanCurrency(availableCurrencies?: readonly PlanCurrency[]): PlanCurrency {
  const raw = useSyncExternalStore<PlanCurrency>(subscribe, currentCurrency, () => "USD")
  const active = !availableCurrencies || availableCurrencies.length === 0
    ? raw
    : availableCurrencies.includes(raw)
      ? raw
      : (availableCurrencies.includes("USD") ? "USD" : availableCurrencies[0]!)

  useEffect(() => {
    if (!availableCurrencies || availableCurrencies.length <= 1 || serverGeoResolved) return
    if (storedCurrency()) {
      serverGeoResolved = true
      return
    }
    serverGeoResolved = true
    if (typeof fetch !== "function") return
    void fetch("/api/pricing")
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { selectedCurrency?: unknown } | null) => {
        if (!payload || storedCurrency()) return
        const serverCurrency = normalizeBillingCurrency(payload.selectedCurrency)
        if (serverCurrency && availableCurrencies.includes(serverCurrency) && serverCurrency !== detected) {
          detected = serverCurrency
          window.dispatchEvent(new Event(CHANGE_EVENT))
        }
      })
      .catch(() => undefined)
  }, [availableCurrencies])

  return active
}
