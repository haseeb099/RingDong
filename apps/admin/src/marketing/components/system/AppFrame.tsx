import type { ReactNode } from "react"

import { cn } from "@/marketing/lib/utils"

/** A product screenshot framed inside a translucent glass browser/app window. */
export function AppFrame({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "glass-panel p-2.5 md:rounded-[1.75rem] md:p-3.5",
        "shadow-[0_2px_4px_rgba(15,23,42,0.04),0_28px_72px_-20px_rgba(15,23,42,0.16)]",
        className
      )}
    >
      <div
        className="flex items-center justify-between px-2 pt-0.5 pb-2.5 md:px-3 md:pt-1 md:pb-3"
        aria-hidden="true"
      >
        <div className="flex gap-2">
          <span className="size-2.5 rounded-full bg-slate-300/90 md:size-3" />
          <span className="size-2.5 rounded-full bg-slate-300/90 md:size-3" />
          <span className="size-2.5 rounded-full bg-slate-300/90 md:size-3" />
        </div>
        <div className="hidden h-5 w-44 rounded-full border border-slate-900/[0.06] bg-white/70 sm:block" />
        <div className="w-10" />
      </div>
      <div className="overflow-hidden rounded-[0.95rem] bg-surface ring-1 ring-slate-900/[0.08] md:rounded-[1.15rem]">
        {children}
      </div>
    </div>
  )
}

/** A screenshot's file and pixel size, with smaller copies for narrow screens when it has them. */
export type ScreenshotSource = { src: string; width: number; height: number; srcSet?: string; sizes?: string }

/** A screenshot image at its pixel size, so the page reserves its space. */
export function Screenshot({
  shot,
  alt,
  priority,
  className,
}: {
  shot: ScreenshotSource
  alt: string
  priority?: boolean
  className?: string
}) {
  return (
    <img
      src={shot.src}
      {...(shot.srcSet ? { srcSet: shot.srcSet, sizes: shot.sizes } : {})}
      alt={alt}
      width={shot.width}
      height={shot.height}
      className={cn("block w-full", className)}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      {...(priority ? { fetchPriority: "high" as const } : {})}
    />
  )
}
