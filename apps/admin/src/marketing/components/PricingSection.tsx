import type { PlanCurrency } from "@lobbystack/shared/plan-cards"
import { planComparison, type ComparisonGroup } from "@lobbystack/shared/plan-comparison"

import { ComparisonTableBody } from "@/marketing/components/pricing/ComparisonTableBody"
import { AtmosphericBackdrop } from "@/marketing/components/system/GlassSurface"
import { PlanCards } from "@/marketing/components/system/PlanCards"
import { SectionTitle } from "@/marketing/components/system/SectionTitle"
import type { Locale } from "@/marketing/i18n"
import { eyebrow } from "@/marketing/lib/eyebrows"
import { billingSwitchLabels, pricingSectionCopy } from "@/marketing/lib/pricing-copy"
import { commercialPlanCardsByCurrency, pricingPlanCards } from "@/marketing/lib/pricing-plan-cards"
import { cn } from "@/marketing/lib/utils"

// The table's rows come from the shared plan comparison, which onboarding uses too.
const planColumns = ["Free", "Starter", "Pro", "Enterprise"] as const

export function PricingSection({ locale = "en" }: { locale?: Locale }) {
  const copy = pricingSectionCopy[locale]
  const comparisonGroups = planComparison(locale, "USD")
  const usdCards = pricingPlanCards(locale, "pricing_plan", "USD")
  const cardsByCurrency = commercialPlanCardsByCurrency(locale, "pricing_plan")
  const comparisonGroupsByCurrency = cardsByCurrency
    ? Object.fromEntries(
        (Object.keys(cardsByCurrency) as PlanCurrency[]).map((currency) => [
          currency,
          planComparison(locale, currency),
        ]),
      ) as Partial<Record<PlanCurrency, ComparisonGroup[]>>
    : undefined

  return (
    <>
      <section className="relative overflow-x-clip pt-10 md:pt-14" id="plans">
        <AtmosphericBackdrop variant="hero" />
        <div className="relative mx-auto max-w-site px-6">
          <SectionTitle as="h1" centered eyebrow={eyebrow(locale, "pricing.hero")} intro={copy.intro} className="max-w-[44rem]">
            {copy.heading}
          </SectionTitle>
          <PlanCards
            className="mt-10"
            headingLevel="h2"
            cards={usdCards}
            {...(cardsByCurrency ? { cardsByCurrency } : {})}
            labels={billingSwitchLabels(locale)}
          />
        </div>
      </section>

      <section className="section-spacing" id="compare">
        <div className="mx-auto max-w-site px-6">
          <SectionTitle centered eyebrow={eyebrow(locale, "pricing.compare")} intro={copy.compareIntro} className="max-w-[44rem]">
            {copy.compareHeading}
          </SectionTitle>

          <div
            className="glass-panel relative mt-12 overflow-x-auto"
            role="region"
            aria-label={copy.tableLabel}
            tabIndex={0}
          >
            <table className="w-full min-w-[860px] text-sm">
              <caption className="sr-only">{copy.caption}</caption>
              <thead>
                <tr className="border-b border-slate-900/[0.07] bg-white/70">
                  <th scope="col" className="py-4 pr-8 pl-6 text-left font-mono text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                    {copy.feature}
                  </th>
                  {planColumns.map((plan) => (
                    <th
                      key={plan}
                      scope="col"
                      className={cn(
                        "w-[155px] px-4 py-4 text-center font-heading text-base font-semibold tracking-[-0.02em] text-foreground",
                        plan === "Pro" && "bg-primary/[0.06] text-primary"
                      )}
                    >
                      {plan}
                    </th>
                  ))}
                </tr>
              </thead>

              <ComparisonTableBody
                defaultGroups={comparisonGroups}
                {...(comparisonGroupsByCurrency ? { groupsByCurrency: comparisonGroupsByCurrency } : {})}
                includedLabel={copy.included}
                notIncludedLabel={copy.notIncluded}
              />
            </table>
          </div>
        </div>
      </section>
    </>
  )
}
