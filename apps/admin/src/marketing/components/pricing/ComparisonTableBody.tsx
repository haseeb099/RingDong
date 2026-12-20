"use client"

import type { PlanCurrency } from "@lobbystack/shared/plan-cards"
import type { ComparisonGroup, ComparisonValue } from "@lobbystack/shared/plan-comparison"
import { Fragment } from "react"

import { ComparisonCell } from "@/marketing/components/pricing/ComparisonCell"
import { usePlanCurrency } from "@/marketing/lib/plan-currency"
import { cn } from "@/marketing/lib/utils"

export function ComparisonTableBody({
  defaultGroups,
  groupsByCurrency,
  includedLabel,
  notIncludedLabel,
}: {
  defaultGroups: ComparisonGroup[]
  groupsByCurrency?: Partial<Record<PlanCurrency, ComparisonGroup[]>>
  includedLabel: string
  notIncludedLabel: string
}) {
  const availableCurrencies = groupsByCurrency ? (Object.keys(groupsByCurrency) as PlanCurrency[]) : undefined
  const pickedCurrency = usePlanCurrency(availableCurrencies)
  const groups = (groupsByCurrency && groupsByCurrency[pickedCurrency]) ?? defaultGroups

  return (
    <tbody>
      {groups.map((group) => (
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
                  <ComparisonCell includedLabel={includedLabel} notIncludedLabel={notIncludedLabel} value={value} />
                </td>
              ))}
            </tr>
          ))}
        </Fragment>
      ))}
    </tbody>
  )
}
