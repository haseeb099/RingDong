import type { ReactNode } from "react"

import { cn } from "@/marketing/lib/utils"

type SplitCardProps = {
  /** The picture side: art, a screenshot or a mock-up. */
  media: ReactNode
  eyebrow?: string
  title: ReactNode
  body?: ReactNode
  /** Buttons or links under the text. */
  action?: ReactNode
  /** Extra content under the body, such as a list. */
  children?: ReactNode
  /** Put the picture on the right from md up. */
  reverse?: boolean
  /** Grid columns from md up, picture side first. */
  columns?: string
  mediaClassName?: string
  className?: string
  headingLevel?: "h2" | "h3"
}

/** A wide glass-framed card split into a visual stage and a copy panel. */
export function SplitCard({
  media,
  eyebrow,
  title,
  body,
  action,
  children,
  reverse,
  columns = "md:grid-cols-2",
  mediaClassName,
  className,
  headingLevel: Heading = "h3",
}: SplitCardProps) {
  return (
    <div className={cn("glass-panel grid overflow-hidden", columns, className)}>
      <div
        className={cn(
          "relative min-h-[19rem] overflow-hidden border-b border-border/60 bg-gradient-to-br from-[#EEF2FA] via-[#F7F9FF] to-[#E5ECFA] md:min-h-[25rem] md:border-b-0",
          reverse ? "md:order-2 md:border-l" : "md:border-r",
          mediaClassName
        )}
      >
        {media}
      </div>
      <div className="flex flex-col justify-center bg-white/65 px-6 py-10 md:px-10 md:py-12">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <Heading className={cn("feature-heading text-foreground", eyebrow && "mt-3")}>{title}</Heading>
        {body && (
          <div className="mt-4 text-base leading-7 text-pretty text-muted-foreground">{body}</div>
        )}
        {children}
        {action && <div className="mt-8 flex flex-wrap gap-3">{action}</div>}
      </div>
    </div>
  )
}
