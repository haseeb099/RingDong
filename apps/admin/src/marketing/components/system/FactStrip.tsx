import { Check } from "lucide-react"

import { cn } from "@/marketing/lib/utils"

/**
 * Verified product facts presented in a crisp glass strip below page heroes.
 */
export function FactStrip({ facts, className }: { facts: string[]; className?: string }) {
  return (
    <ul
      className={cn(
        "glass-panel grid divide-y divide-border/70 overflow-hidden sm:grid-cols-2 sm:divide-y-0",
        facts.length >= 4 ? "lg:grid-cols-4 lg:divide-x" : "lg:grid-cols-3 lg:divide-x",
        className
      )}
    >
      {facts.map((fact) => (
        <li key={fact} className="flex items-center gap-3 px-5 py-4.5">
          <span className="flex size-5.5 shrink-0 items-center justify-center rounded-full bg-[#16A34A]/12 ring-1 ring-[#16A34A]/25">
            <Check className="size-3.5 text-[#16A34A]" strokeWidth={2.5} aria-hidden="true" />
          </span>
          <span className="text-sm leading-snug font-medium text-slate-700">{fact}</span>
        </li>
      ))}
    </ul>
  )
}
