import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "@/marketing/lib/utils"

export type IconCard = {
  icon: LucideIcon
  title: string
  body: ReactNode
  /** An optional link or note under the body. */
  footer?: ReactNode
}

/** Crisp rounded-xl glass icon tile in the RINGTOZ indigo accent. */
export function IconTile({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <span
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-gradient-to-b from-white to-[#EEF2FA] text-primary shadow-[0_1px_2px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.9)]",
        className
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
    </span>
  )
}

/**
 * Icon cards arranged in a clean responsive glass grid:
 * two or three across from md up, stacked on phones.
 */
export function IconCards({
  cards,
  columns = 2,
  className,
}: {
  cards: IconCard[]
  columns?: 2 | 3
  className?: string
}) {
  return (
    <div
      className={cn(
        "grid gap-5",
        columns === 2 && "md:grid-cols-2",
        columns === 3 && "md:grid-cols-3",
        className
      )}
    >
      {cards.map(({ icon, title, body, footer }) => (
        <article key={title} className="glass-card flex flex-col p-6 md:p-7">
          <IconTile icon={icon} />
          <div className="mt-6 flex flex-1 flex-col">
            <h3 className="card-heading">{title}</h3>
            <div className="mt-2.5 text-base leading-6 text-pretty text-muted-foreground">{body}</div>
            {footer && <div className="mt-auto pt-4">{footer}</div>}
          </div>
        </article>
      ))}
    </div>
  )
}
