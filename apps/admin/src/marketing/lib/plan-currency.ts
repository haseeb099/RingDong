import { detectPlanCurrency, isPlanCurrency, type PlanCurrency } from "@lobbystack/shared/plan-cards"
import { useSyncExternalStore } from "react"

const STORAGE_KEY = "ringtoz.currency:v1"
const CHANGE_EVENT = "ringtoz:currency-change"

let picked: PlanCurrency | null = null
let detected: PlanCurrency | null = null

function storedCurrency(): PlanCurrency | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return isPlanCurrency(value) ? value : null
  } catch {
    return null
  }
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
    if (event.key !== STORAGE_KEY) return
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

export function setPlanCurrency(currency: PlanCurrency) {
  picked = currency
  try {
    localStorage.setItem(STORAGE_KEY, currency)
  } catch {
    // Private browsing can refuse storage; the pick still holds for this page.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

/**
 * The currency plan prices show in: the visitor's pick, or the one their
 * device's region uses. Prerendered HTML and the first render use USD.
 */
export function usePlanCurrency(): PlanCurrency {
  return useSyncExternalStore(subscribe, currentCurrency, () => "USD")
}
