import { ChevronRight } from "lucide-react"

import type { FaqItem } from "@/marketing/lib/seo"

export function FaqAccordion({ faqs }: { faqs: FaqItem[] }) {
  return (
    <div className="glass-panel divide-y divide-border/80 overflow-hidden">
      {faqs.map((faq) => (
        <details key={faq.question} className="disclosure group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-6 py-5 text-left text-base text-foreground transition-colors duration-150 hover:bg-primary/[0.03] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
            <h3 className="font-medium tracking-[-0.01em]">{faq.question}</h3>
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border/80 bg-white/80 text-muted-foreground transition-colors group-open:border-primary/25 group-open:bg-primary/10 group-open:text-primary"
            >
              <ChevronRight className="size-4 transition-transform duration-200 ease-(--ease-out) group-open:rotate-90" />
            </span>
          </summary>
          <p className="px-6 pb-5 text-base leading-7 text-muted-foreground">{faq.answer}</p>
        </details>
      ))}
    </div>
  )
}
