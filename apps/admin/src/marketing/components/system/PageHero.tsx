import type { ReactNode } from "react"

import { AtmosphericBackdrop } from "@/marketing/components/system/GlassSurface"
import { cn } from "@/marketing/lib/utils"

type PageHeroProps = {
  eyebrow?: string
  title: ReactNode
  intro: ReactNode
  /** The call-to-action buttons. */
  actions?: ReactNode
  /** Small print under the buttons. */
  footnote?: ReactNode
  /** Visual scene beside the copy from lg up, stacked on smaller screens. */
  art?: ReactNode
  className?: string
}

/**
 * Shared hero layout for solution, industry and feature detail pages:
 * soft atmospheric backdrop, crisp typographic hierarchy on the left,
 * and a glass-framed visual stage on the right.
 */
export function PageHero({ eyebrow, title, intro, actions, footnote, art, className }: PageHeroProps) {
  return (
    <section className={cn("relative overflow-x-clip border-b border-border/60", className)}>
      <AtmosphericBackdrop tone="hero" />
      <div className="relative mx-auto grid w-full max-w-site items-center gap-10 px-6 pt-12 pb-14 md:pt-16 md:pb-18 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
        <div className="min-w-0">
          {eyebrow && (
            <p className="eyebrow rounded-full border border-primary/15 bg-white/80 px-3 py-1 shadow-2xs">
              {eyebrow}
            </p>
          )}
          <h1 className={cn("display-heading text-foreground", eyebrow && "mt-5")}>{title}</h1>
          <p className="animate-fade-up mt-5 max-w-[38rem] text-lg leading-[1.65] text-pretty text-muted-foreground stagger-1">
            {intro}
          </p>
          {actions && <div className="animate-fade-up mt-8 flex flex-wrap gap-3 stagger-2">{actions}</div>}
          {footnote && <p className="animate-fade-up fine-print mt-4 stagger-3">{footnote}</p>}
        </div>
        {art && (
          <div
            className="animate-fade-up glass-panel relative h-[18rem] min-w-0 overflow-hidden p-2 stagger-3 sm:h-[22rem] lg:h-[26rem]"
            aria-hidden="true"
          >
            <div className="relative size-full overflow-hidden rounded-[1.125rem] bg-gradient-to-br from-[#EEF2FA] via-white to-[#E6ECFA]">
              {art}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
