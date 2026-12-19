import { useId } from "react"

import { MARKETING_BRAND } from "@/marketing/lib/brand"
import { cn } from "@/marketing/lib/utils"

type RingtozMarkProps = {
  labelled?: boolean
  className?: string
}

/**
 * Standalone RINGTOZ acoustic-ring brand mark.
 */
export function RingtozMark({ labelled = false, className }: RingtozMarkProps) {
  const gradId = useId()
  return (
    <svg
      viewBox="0 0 36 36"
      width={32}
      height={32}
      aria-hidden={labelled ? undefined : "true"}
      role={labelled ? "img" : undefined}
      aria-label={labelled ? MARKETING_BRAND : undefined}
      className={cn("size-8 shrink-0", className)}
    >
      <defs>
        <linearGradient id={gradId} x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="58%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
      </defs>
      <rect x="1.5" y="1.5" width="33" height="33" rx="10" fill={`url(#${gradId})`} />
      <rect
        x="2"
        y="2"
        width="32"
        height="32"
        rx="9.5"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.28"
        strokeWidth="1"
      />
      <circle cx="18" cy="18" r="10.2" fill="none" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="1.5" />
      <rect x="12.4" y="14.5" width="2.2" height="7" rx="1.1" fill="#FFFFFF" />
      <rect x="16.9" y="10.6" width="2.2" height="14.8" rx="1.1" fill="#FFFFFF" />
      <rect x="21.4" y="13.4" width="2.2" height="9.2" rx="1.1" fill="#FFFFFF" />
    </svg>
  )
}

type RingtozLogoProps = {
  tone?: "light" | "dark"
  iconOnly?: boolean
  className?: string
}

/**
 * RINGTOZ brand mark + wordmark for the marketing site.
 * Uses crisp inline SVG + Geist typography with an accessible img label.
 */
export function RingtozLogo({ tone = "light", iconOnly = false, className }: RingtozLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <RingtozMark labelled={iconOnly} />
      {!iconOnly && (
        <span
          className={cn(
            "font-heading text-[1.25rem] leading-none font-semibold tracking-[-0.03em]",
            tone === "dark" ? "text-white" : "text-foreground"
          )}
        >
          {MARKETING_BRAND}
        </span>
      )}
    </span>
  )
}
