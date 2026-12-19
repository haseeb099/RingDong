import type { HTMLAttributes, ReactNode } from "react"

import { cn } from "@/marketing/lib/utils"

type GlassVariant = "panel" | "card" | "subtle" | "dark"

const variantClasses: Record<GlassVariant, string> = {
  panel: "glass-panel",
  card: "glass-card",
  subtle: "glass-subtle",
  dark: "glass-dark",
}

type GlassSurfaceProps = HTMLAttributes<HTMLDivElement> & {
  variant?: GlassVariant
  as?: "div" | "article" | "section" | "aside"
  children: ReactNode
}

/**
 * Reusable glassmorphism container with translucent background, refined backdrop blur,
 * specular inner top highlight, and automatic opaque fallbacks for unsupported browsers
 * or reduced-transparency preferences.
 */
export function GlassSurface({
  variant = "card",
  as: Component = "div",
  className,
  children,
  ...props
}: GlassSurfaceProps) {
  return (
    <Component className={cn(variantClasses[variant], className)} {...props}>
      {children}
    </Component>
  )
}

/**
 * Soft atmospheric radial gradient mesh placed behind hero and feature sections.
 * Marked aria-hidden so assistive technologies skip purely decorative layers.
 */
export function AtmosphericBackdrop({
  tone,
  variant,
  className,
}: {
  tone?: "hero" | "soft" | "dark"
  variant?: "hero" | "soft" | "dark"
  className?: string
}) {
  const resolved = variant ?? tone ?? "hero"
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        resolved === "hero" && "bg-atmosphere-hero",
        resolved === "soft" && "bg-atmosphere-soft",
        resolved === "dark" && "bg-atmosphere-dark",
        className
      )}
    />
  )
}

/**
 * Compact status indicator pill with optional live emerald/indigo/cyan dot.
 */
export function StatusPill({
  tone = "indigo",
  pulse = false,
  children,
  className,
}: {
  tone?: "indigo" | "emerald" | "cyan" | "dark"
  pulse?: boolean
  children: ReactNode
  className?: string
}) {
  const dotColor =
    tone === "emerald"
      ? "bg-[#16A34A]"
      : tone === "cyan"
        ? "bg-[#06B6D4]"
        : tone === "dark"
          ? "bg-[#38BDF8]"
          : "bg-[#4F46E5]"

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium tracking-[-0.01em]",
        tone === "dark"
          ? "border border-white/14 bg-white/[0.08] text-slate-100"
          : "border border-slate-900/[0.08] bg-white/80 text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
        className
      )}
    >
      <span className="relative flex size-2 shrink-0">
        {pulse && (
          <span
            aria-hidden="true"
            className={cn("absolute inline-flex size-full animate-ping rounded-full opacity-60", dotColor)}
          />
        )}
        <span aria-hidden="true" className={cn("relative inline-flex size-2 rounded-full", dotColor)} />
      </span>
      {children}
    </span>
  )
}
