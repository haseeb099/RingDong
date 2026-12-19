import type { ReactNode } from "react"

import { cn } from "@/marketing/lib/utils"

type MediaCardProps = {
  /** The picture on top. */
  media: ReactNode
  eyebrow?: string
  title: string
  body: ReactNode
  /** A link or button under the body. */
  action?: ReactNode
  /** The picture's height or aspect, as classes. */
  mediaClassName?: string
  className?: string
}

/** A glass card with an atmospheric visual stage on top and crisp copy below. */
export function MediaCard({
  media,
  eyebrow,
  title,
  body,
  action,
  mediaClassName = "h-80",
  className,
}: MediaCardProps) {
  return (
    <article className={cn("glass-card flex flex-col overflow-hidden", className)}>
      <div
        className={cn(
          "relative overflow-hidden border-b border-border/60 bg-gradient-to-br from-[#EEF2FA] via-[#F7F9FF] to-[#E5ECFA]",
          mediaClassName
        )}
      >
        {media}
      </div>
      <div className="flex flex-1 flex-col p-6 md:p-7">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h3 className={cn("card-heading", eyebrow && "mt-2.5")}>{title}</h3>
        <div className="mt-3 text-base leading-6 text-pretty text-muted-foreground">{body}</div>
        {action && <div className="mt-auto pt-6">{action}</div>}
      </div>
    </article>
  )
}
