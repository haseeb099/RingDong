"use client"

import { isPlanCurrency, planCurrencies, planCurrencySymbol, type PlanCurrency } from "@lobbystack/shared/plan-cards"
import { CircleCheck } from "lucide-react"
import { Fragment, useMemo, useState } from "react"

import { BillingIntervalSwitch, type BillingInterval } from "@/marketing/components/BillingIntervalSwitch"
import { ButtonLink } from "@/marketing/components/system/ButtonLink"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/marketing/components/ui/select"
import { setPlanCurrency, usePlanCurrency } from "@/marketing/lib/plan-currency"
import { cn } from "@/marketing/lib/utils"

const billingIntervals: BillingInterval[] = ["monthly", "annual"]

export type PlanFeature = string | { label: string; sublabel: string }

export type PlanCard = {
  key: string
  name: string
  description?: string
  /** The amount on each interval, and the line under it ("Per month, billed annually"). */
  price: Record<BillingInterval, { amount: string; note: string | null }>
  /** The "/mo" after a paid plan's price. */
  period: string | null
  highlighted: boolean
  cta: {
    label: string
    href: string
    /** Analytics attributes for the link. The billing interval is added here. */
    attributes?: Record<string, string | boolean | undefined>
  }
  features: PlanFeature[]
}

type PlanCardsProps = {
  /** The cards in USD, as prerendered HTML shows them. */
  cards: PlanCard[]
  /** The same cards in each enabled currency. With them, the cards follow the visitor's currency and offer a picker. */
  cardsByCurrency?: Partial<Record<PlanCurrency, PlanCard[]>>
  labels: { monthly: string; annual: string; save: string; billingLabel: string; currencyLabel?: string; taxNote?: string }
  defaultInterval?: BillingInterval
  /** h2 when the cards sit right under the page's h1, as on the pricing page. */
  headingLevel?: "h2" | "h3"
  className?: string
}

/** Glass pricing plan cards under a Monthly / Annual switch and optional currency selector. */
export function PlanCards({
  cards: usdCards,
  cardsByCurrency,
  labels,
  defaultInterval = "annual",
  headingLevel: Heading = "h3",
  className,
}: PlanCardsProps) {
  const [interval, setInterval] = useState<BillingInterval>(defaultInterval)
  const availableCurrencies = useMemo<PlanCurrency[]>(
    () => (cardsByCurrency ? planCurrencies.filter((c) => Boolean(cardsByCurrency[c])) : []),
    [cardsByCurrency],
  )
  const currency = usePlanCurrency(availableCurrencies)
  const currencyItems = useMemo(
    () => availableCurrencies.map((code) => ({ value: code, label: `${code} ${planCurrencySymbol(code)}`.trim() })),
    [availableCurrencies],
  )
  const cards = cardsByCurrency?.[currency] ?? usdCards
  const withDescriptions = cards.some((card) => card.description)
  return (
    <div className={className}>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <BillingIntervalSwitch labels={labels} onChange={setInterval} value={interval} />
        {cardsByCurrency && currencyItems.length > 1 && (
          <Select
            items={currencyItems}
            value={currency}
            onValueChange={(value) => {
              if (isPlanCurrency(value)) setPlanCurrency(value, { syncServer: true })
            }}
          >
            <SelectTrigger aria-label={labels.currencyLabel} className="bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {currencyItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      {labels.taxNote ? (
        <p className="mt-3 text-center text-xs text-muted-foreground">{labels.taxNote}</p>
      ) : null}
      <div
        className={cn(
          "mt-10 grid gap-6 md:grid-cols-2",
          cards.length >= 4 ? "xl:grid-cols-4" : "lg:grid-cols-3"
        )}
      >
        {cards.map((card) => {
          // Both intervals' prices remain in the HTML for crawlers and screen readers;
          // the active billing interval toggles visibility cleanly.
          const prices = billingIntervals.filter(
            (shown) =>
              shown === interval ||
              card.price[shown].amount !== card.price[interval].amount ||
              card.price[shown].note !== card.price[interval].note
          )
          return (
            <article
              key={card.key}
              className={cn(
                "relative flex min-w-0 flex-col overflow-hidden p-7 xl:p-6",
                card.highlighted
                  ? "glass-panel ring-2 ring-primary/85 shadow-[0_20px_48px_-14px_rgba(79,70,229,0.22)]"
                  : "glass-card"
              )}
            >
              {card.highlighted && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#4F46E5] via-[#8B5CF6] to-[#06B6D4]"
                />
              )}
              <div className="flex items-center justify-between gap-2">
                <Heading className="text-xl font-semibold tracking-[-0.02em] text-foreground">
                  {card.name}
                </Heading>
              </div>
              {withDescriptions && (
                <p className="mt-3 text-sm leading-6 text-muted-foreground md:min-h-[4.25rem]">
                  {card.description}
                </p>
              )}
              {prices.map((shown) => (
                <Fragment key={`${card.price[shown].amount} ${card.price[shown].note ?? ""}`}>
                  <div className="mt-5 flex items-baseline gap-1.5" hidden={shown !== interval}>
                    <span className="swap-in font-heading text-4xl font-semibold tracking-[-0.045em] text-foreground tabular-nums">
                      {card.price[shown].amount}
                    </span>
                    {card.period && (
                      <span className="text-sm font-medium text-muted-foreground">{card.period}</span>
                    )}
                  </div>
                  <p className="mt-2 min-h-5 text-xs text-muted-foreground" hidden={shown !== interval}>
                    {card.price[shown].note}
                  </p>
                </Fragment>
              ))}
              <ButtonLink
                href={card.cta.href}
                variant={card.highlighted ? "default" : "secondary"}
                arrow={card.highlighted}
                className="mt-6 w-full"
                {...card.cta.attributes}
                data-ph-capture-attribute-billing-interval={interval}
              >
                {card.cta.label}
              </ButtonLink>
              <ul className="mt-6 space-y-3 border-t border-border/70 pt-6">
                {card.features.map((feature) => {
                  const label = typeof feature === "string" ? feature : feature.label
                  return (
                    <li key={label} className="flex gap-2.5 text-sm leading-6 text-slate-700">
                      <CircleCheck
                        className={cn(
                          "mt-1 size-4 shrink-0",
                          card.highlighted ? "text-primary" : "text-[#16A34A]"
                        )}
                        aria-hidden="true"
                      />
                      <span>
                        {label}
                        {typeof feature !== "string" && (
                          <span className="block text-xs text-muted-foreground">{feature.sublabel}</span>
                        )}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </article>
          )
        })}
      </div>
    </div>
  )
}
