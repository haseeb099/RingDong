import { planComparison, type ComparisonValue } from "@lobbystack/shared/plan-comparison"
import { ArrowRight, Server } from "lucide-react"
import { Fragment } from "react"

import { ComparisonCell } from "@/marketing/components/pricing/ComparisonCell"
import { PlanViewPrompt, planViewLinkClass } from "@/marketing/components/pricing/PlanViewPrompt"
import { AtmosphericBackdrop } from "@/marketing/components/system/GlassSurface"
import { PlanCards } from "@/marketing/components/system/PlanCards"
import { SectionTitle } from "@/marketing/components/system/SectionTitle"
import type { Locale } from "@/marketing/i18n"
import { localizePath } from "@/marketing/i18n/routes"
import { eyebrow } from "@/marketing/lib/eyebrows"
import { billingSwitchLabels, pricingSectionCopy } from "@/marketing/lib/pricing-copy"
import { pricingPlanCardsByCurrency } from "@/marketing/lib/pricing-plan-cards"
import { cn } from "@/marketing/lib/utils"

// The table's rows come from the shared plan comparison, which onboarding uses too.
const planColumns = ["Free", "Starter", "Pro", "Enterprise"] as const

export function PricingSection({ locale = "en" }: { locale?: Locale }) {
  const copy = pricingSectionCopy[locale]
  const comparisonGroups = planComparison(locale)
  const planCardsByCurrency = pricingPlanCardsByCurrency(locale, "pricing_plan")

  return (
    <>
      <section className="relative overflow-x-clip pt-10 md:pt-14" id="plans">
        <AtmosphericBackdrop variant="hero" />
        <div className="relative mx-auto max-w-site px-6">
          <SectionTitle as="h1" centered eyebrow={eyebrow(locale, "pricing.hero")} intro={copy.intro} className="max-w-[44rem]">
            {copy.heading}
          </SectionTitle>
          <div className="mt-6 flex justify-center">
            <PlanViewPrompt icon={Server} prompt={copy.selfHostedPrompt}>
              <a href={localizePath(locale, "/pricing/self-hosted/")} className={planViewLinkClass}>
                {copy.selfHostedLink}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </a>
            </PlanViewPrompt>
          </div>
          <PlanCards
            className="mt-10"
            headingLevel="h2"
            cards={planCardsByCurrency.USD}
            cardsByCurrency={planCardsByCurrency}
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

              <tbody>
                {comparisonGroups.map((group) => (
                  <Fragment key={group.category}>
                    <tr>
                      <td colSpan={5} className="pt-8 pb-3 pl-6 font-mono text-xs font-semibold tracking-[0.06em] text-primary uppercase">
                        {group.category}
                      </td>
                    </tr>
                    {group.rows.map((row) => (
                      <tr key={row.feature} className="border-t border-slate-900/[0.06] transition-colors hover:bg-white/60">
                        <th scope="row" className="py-3.5 pr-8 pl-6 text-left font-medium text-foreground">
                          {row.feature}
                        </th>
                        {([row.free, row.starter ?? row.pro, row.pro, row.enterprise] as ComparisonValue[]).map((value, i) => (
                          <td key={i} className={cn("px-4 py-3.5 text-center", i === 2 && "bg-primary/[0.035]")}>
                            <ComparisonCell includedLabel={copy.included} notIncludedLabel={copy.notIncluded} value={value} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  )
}
