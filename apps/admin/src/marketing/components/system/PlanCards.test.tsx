// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it } from "vitest"

import { PlanCards } from "@/marketing/components/system/PlanCards"
import { setPlanCurrency } from "@/marketing/lib/plan-currency"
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
})

function renderCards() {
  const byCurrency = pricingPlanCardsByCurrency("en", "test")
  return render(<PlanCards cards={byCurrency.USD} cardsByCurrency={byCurrency} labels={billingSwitchLabels("en")} />)
}

describe("PlanCards currency", () => {
  it("shows the picked currency and offers a picker", () => {
    act(() => setPlanCurrency("GBP"))
    renderCards()
    expect(screen.getByText("£19")).toBeTruthy()
    expect(screen.getByText("£63")).toBeTruthy()
    expect(screen.getByRole("combobox", { name: "Currency" })).toBeTruthy()
  })

  it("switches every card when the visitor picks another currency", () => {
    act(() => setPlanCurrency("GBP"))
    renderCards()
    act(() => setPlanCurrency("EUR"))
    expect(screen.queryByText("£19")).toBeNull()
    expect(screen.getByText("€22")).toBeTruthy()
    expect(localStorage.getItem("ringtoz.currency:v1")).toBe("EUR")
  })

  it("leaves out the picker for cards in one currency", () => {
    render(<PlanCards cards={pricingPlanCardsByCurrency("en", "test").USD} labels={billingSwitchLabels("en")} />)
    expect(screen.getByText("$24")).toBeTruthy()
    expect(screen.queryByRole("combobox")).toBeNull()
  })

  it("disables converted regional currencies on commercial pages unless multi-currency checkout is enabled", () => {
    expect(commercialPlanCardsByCurrency("en", "pricing_plan", {})).toBeUndefined()
    expect(commercialPlanCardsByCurrency("en", "pricing_plan", { NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED: "false" })).toBeUndefined()
    const enabled = commercialPlanCardsByCurrency("en", "pricing_plan", { NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED: "true" })
    expect(enabled?.GBP).toBeDefined()
    expect(enabled?.USD).toBeDefined()
  })
})
