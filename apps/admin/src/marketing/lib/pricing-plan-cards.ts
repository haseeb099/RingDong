import {
  enabledBillingCurrenciesFromEnv,
  planCards,
  planCurrencies,
  type PlanCardsOptions,
  type PlanCurrency,
} from "@lobbystack/shared/plan-cards"

import type { PlanCard } from "@/marketing/components/system/PlanCards"
import type { Locale } from "@/marketing/i18n"
import { appSignupUrl } from "@/marketing/lib/app-links"

const enterpriseContactHref = "mailto:hello@ringtoz.com?subject=RINGTOZ%20enterprise%20inquiry"

/**
 * The direct plans as plan cards, for the pricing page and the homepage
 * preview. Words and numbers come from the shared plan cards, which the
 * dashboard uses too. `section` names the analytics section of each button.
 */
export function pricingPlanCards(
  locale: Locale,
  section: string,
  currency: PlanCurrency = "USD",
  options?: PlanCardsOptions,
): PlanCard[] {
  return planCards(locale, currency, options).map((card) => {
    const plan = card.slug === "starter" || card.slug === "pro" ? card.slug : undefined
    const href = card.slug === "enterprise"
      ? enterpriseContactHref
      : appSignupUrl(locale, {
          ...(plan ? { plan } : {}),
          ...(currency !== "USD" ? { currency } : {}),
        })
    const paid = card.slug === "starter" || card.slug === "pro"
    return {
      key: card.slug,
      name: card.name,
      price: {
        monthly: { amount: card.price.monthly, note: card.description.monthly },
        annual: { amount: card.price.annual, note: card.description.annual },
      },
      period: paid ? card.period : null,
      highlighted: card.featured,
      cta: {
        label: card.cta,
        href,
        attributes: {
          "data-ph-signup-cta": card.slug === "enterprise" ? undefined : true,
          "data-ph-capture-attribute-section": section,
          "data-ph-capture-attribute-action": "pricing_cta",
          "data-ph-capture-attribute-destination": href,
          "data-ph-capture-attribute-plan": card.name,
          "data-ph-capture-attribute-label": card.cta,
          "data-ph-capture-attribute-currency": currency,
        },
      },
      features: card.lines.map((line) => (line.sublabel ? { label: line.label, sublabel: line.sublabel } : line.label)),
    }
  })
}

/** The direct plans' cards in every supported currency, or a filtered subset. */
export function pricingPlanCardsByCurrency(
  locale: Locale,
  section: string,
  currencies: readonly PlanCurrency[] = planCurrencies,
): Partial<Record<PlanCurrency, PlanCard[]>> & { USD: PlanCard[] } {
  const entries = currencies.map((currency) => [currency, pricingPlanCards(locale, section, currency)] as const)
  if (!currencies.includes("USD")) {
    entries.push(["USD", pricingPlanCards(locale, section, "USD")])
  }
  return Object.fromEntries(entries) as Partial<Record<PlanCurrency, PlanCard[]>> & { USD: PlanCard[] }
}

/**
 * Multi-currency plan cards are exposed on commercial surfaces only when the
 * billing provider is configured with multi-currency checkout products.
 * Until then, RINGTOZ displays the exact USD checkout amounts Polar charges.
 */
export function multiCurrencyCheckoutEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return env.NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED === "true"
}

export function commercialPlanCardsByCurrency(
  locale: Locale,
  section: string,
  env: Record<string, string | undefined> = process.env
): Partial<Record<PlanCurrency, PlanCard[]>> | undefined {
  if (!multiCurrencyCheckoutEnabled(env)) return undefined
  const enabled = enabledBillingCurrenciesFromEnv(env)
  return enabled.length > 1 ? pricingPlanCardsByCurrency(locale, section, enabled) : undefined
}
