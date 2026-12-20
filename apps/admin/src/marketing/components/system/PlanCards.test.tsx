// @vitest-environment jsdom
import { CURRENCY_PREFERENCE_STORAGE_KEY } from "@lobbystack/shared/plan-cards"
import { act, cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"

import { PlanCards } from "@/marketing/components/system/PlanCards"
import { resetPlanCurrencyStateForTests, setPlanCurrency } from "@/marketing/lib/plan-currency"
import { billingSwitchLabels } from "@/marketing/lib/pricing-copy"
import { commercialPlanCardsByCurrency, pricingPlanCardsByCurrency } from "@/marketing/lib/pricing-plan-cards"

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  document.cookie = "ringtoz_currency=; path=/; max-age=0"
  resetPlanCurrencyStateForTests()
  vi.restoreAllMocks()
})

function renderCards() {
  const byCurrency = pricingPlanCardsByCurrency("en", "test")
  return render(<PlanCards cards={byCurrency.USD} cardsByCurrency={byCurrency} labels={billingSwitchLabels("en")} />)
}

describe("PlanCards currency", () => {
  it("shows the picked currency and offers a picker", () => {
    act(() => setPlanCurrency("GBP"))
    renderCards()
    expect(screen.getByText("£20")).toBeTruthy()
    expect(screen.getByText("£68")).toBeTruthy()
    expect(screen.getByRole("combobox", { name: "Currency" })).toBeTruthy()
  })

  it("switches every card when the visitor picks another currency and persists preference", () => {
    act(() => setPlanCurrency("GBP"))
    renderCards()
    act(() => setPlanCurrency("EUR"))
    expect(screen.queryByText("£20")).toBeNull()
    expect(screen.getByText("€23")).toBeTruthy()
    expect(localStorage.getItem(CURRENCY_PREFERENCE_STORAGE_KEY)).toBe("EUR")
    expect(document.cookie).toContain("ringtoz_currency=EUR")
  })

  it("leaves out the picker for cards in one currency", () => {
    render(<PlanCards cards={pricingPlanCardsByCurrency("en", "test").USD} labels={billingSwitchLabels("en")} />)
    expect(screen.getByText("$24")).toBeTruthy()
    expect(screen.queryByRole("combobox")).toBeNull()
  })

  it("exposes only initial enabled currencies (GBP, EUR, USD) by default when multi-currency checkout is enabled", () => {
    expect(commercialPlanCardsByCurrency("en", "pricing_plan", {})).toBeUndefined()
    expect(commercialPlanCardsByCurrency("en", "pricing_plan", { NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED: "false" })).toBeUndefined()
    const enabled = commercialPlanCardsByCurrency("en", "pricing_plan", { NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED: "true" })
    expect(enabled?.GBP).toBeDefined()
    expect(enabled?.EUR).toBeDefined()
    expect(enabled?.USD).toBeDefined()
    expect(enabled?.JPY).toBeUndefined()

    const expanded = commercialPlanCardsByCurrency("en", "pricing_plan", {
      NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED: "true",
      NEXT_PUBLIC_BILLING_ENABLED_CURRENCIES: "GBP,EUR,USD,CAD,AUD,JPY",
    })
    expect(expanded?.CAD).toBeDefined()
    expect(expanded?.AUD).toBeDefined()
    expect(expanded?.JPY).toBeDefined()
  })
})
