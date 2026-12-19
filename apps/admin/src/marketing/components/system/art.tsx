import { Server, type LucideIcon } from "lucide-react"
import type { CSSProperties, ReactNode } from "react"

import { cn } from "@/marketing/lib/utils"

/**
 * The outermost element of every illustrative UI scene.
 * Preserves aria-hidden, fc-decoration and data-nosnippet so illustrative
 * examples stay clearly separated from indexable product facts.
 */
export function Illustration({
  className,
  style,
  children,
}: {
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  return (
    <div aria-hidden="true" data-nosnippet="" className={cn("fc-decoration", className)} style={style}>
      {children}
    </div>
  )
}

export type Tilt = "right" | "left" | "flat"

export const planes: Record<Tilt, CSSProperties> = {
  right: { transform: "rotateX(42deg) rotateY(-16deg) rotateZ(20deg)", transformStyle: "preserve-3d" },
  left: { transform: "rotateX(42deg) rotateY(16deg) rotateZ(-20deg)", transformStyle: "preserve-3d" },
  flat: {},
}

export const plane = planes.right

export const tileShadow =
  "shadow-[0_1px_2px_rgba(15,23,42,0.05),0_12px_24px_-6px_rgba(15,23,42,0.10),0_32px_64px_-20px_rgba(79,70,229,0.16)]"

/** A frosted glass tile inside a soft halo. `accent` adds an indigo-violet highlight. */
export function Tile({
  className,
  innerClassName,
  accent,
  children,
}: {
  className?: string
  innerClassName?: string
  accent?: boolean | undefined
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        "rounded-[1.75rem] bg-white/70 p-2 ring-1 ring-slate-900/[0.06] backdrop-blur-[4px]",
        tileShadow,
        className
      )}
    >
      <div
        className={cn(
          "rounded-[1.25rem] border",
          accent
            ? "border-indigo-300/80 bg-[linear-gradient(135deg,#FFFFFF,#EEF2FF)] shadow-[inset_0_1px_0_white,0_0_0_5px_rgba(79,70,229,0.10),0_12px_32px_-8px_rgba(79,70,229,0.28)]"
            : "border-slate-900/[0.07] bg-[linear-gradient(180deg,#FFFFFF,#F8FAFF)] shadow-[inset_0_1px_0_white]",
          innerClassName
        )}
      >
        {children}
      </div>
    </div>
  )
}

/** Parallel dashed guide lines running along the plane. */
export function GuideLines({ count, gap, className }: { count: number; gap: number; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0", className)}>
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className="absolute left-[-20%] block h-0 w-[140%] border-t border-dashed border-indigo-300/45"
          style={{ top: `${index * gap}px` }}
        />
      ))}
    </div>
  )
}

/** A dashed outline under a tile. */
export function Footprint({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("absolute rounded-[2rem] border border-dashed border-indigo-300/60", className)}
    />
  )
}

/** A round indigo badge holding an icon on a tile's corner. */
export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground ring-[6px] ring-white/80",
        tileShadow,
        className
      )}
    >
      {children}
    </span>
  )
}

/** A person's initials on a cool indigo tint. */
export function Initials({ name, className }: { name: string; className?: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-primary ring-2 ring-white",
        className
      )}
    >
      {initials}
    </span>
  )
}

/** A small rounded status/time pill inside a tile. */
export function Chip({ children, strong, className }: { children: ReactNode; strong?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        strong ? "bg-primary text-primary-foreground" : "bg-indigo-50 text-indigo-950/80",
        className
      )}
    >
      {children}
    </span>
  )
}

/** Faint perspective guide grid behind closing sections. */
export function PlaneGrid({ className }: { className?: string }) {
  return (
    <Illustration className={cn("pointer-events-none absolute inset-0 [perspective:1800px]", className)}>
      <div className="absolute inset-0 [mask-image:radial-gradient(50%_60%_at_50%_50%,black,transparent)]">
        <div className="absolute top-[-30%] left-[10%] h-[160%] w-[80%]" style={plane}>
          <GuideLines count={16} gap={56} />
        </div>
      </div>
    </Illustration>
  )
}

/** Field of glass tiles on a perspective plane with one highlighted center node. */
export function TileFieldArt({ icon: Icon = Server, className }: { icon?: LucideIcon; className?: string }) {
  const size = 5
  const middle = Math.floor((size * size) / 2)
  return (
    <Illustration className={cn("pointer-events-none absolute inset-0 overflow-hidden [perspective:1800px]", className)}>
      <div className="absolute inset-0 flex items-center justify-center scale-[0.72] md:scale-100">
        <div className="grid w-[82rem] shrink-0 grid-cols-5 gap-7" style={plane}>
          {Array.from({ length: size * size }, (_, index) =>
            index === middle ? (
              <div key={index} className="flex h-44 items-center justify-center">
                <Tile
                  accent
                  className="rounded-[2.25rem] p-3.5"
                  innerClassName="flex size-32 items-center justify-center rounded-[1.6rem]"
                >
                  <Icon className="size-12 text-primary" strokeWidth={1.6} />
                </Tile>
              </div>
            ) : (
              <span
                key={index}
                className="block h-44 rounded-[2rem] border border-white/85 bg-[linear-gradient(180deg,#FFFFFF,#EEF2FA)] shadow-[inset_0_1px_0_white,0_10px_24px_-12px_rgba(15,23,42,0.12)]"
              />
            )
          )}
        </div>
      </div>
    </Illustration>
  )
}

/** Perspective scene stage scaling children via --scene-scale. */
export function Scene({
  width,
  height,
  tilt = "right",
  className,
  planeClassName,
  children,
}: {
  width: number
  height: number
  tilt?: Tilt
  className?: string
  planeClassName?: string
  children: ReactNode
}) {
  return (
    <Illustration className={cn("relative h-full w-full overflow-hidden [perspective:1600px]", className)}>
      <div className="absolute inset-0 [mask-image:radial-gradient(75%_75%_at_50%_50%,black,transparent)]">
        <div className="absolute top-[-15%] left-[-5%] h-[130%] w-[110%]" style={planes[tilt]}>
          <GuideLines count={14} gap={56} />
        </div>
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className={cn("relative shrink-0 [scale:var(--scene-scale,1)]", planeClassName)}
          style={{ ...planes[tilt], width, height }}
        >
          {children}
        </div>
      </div>
    </Illustration>
  )
}

export function Place({ x, y, children, className }: { x: number; y: number; children: ReactNode; className?: string }) {
  return (
    <div className={cn("absolute", className)} style={{ left: x, top: y }}>
      {children}
    </div>
  )
}

export function Connector({
  x,
  y,
  length,
  vertical,
}: {
  x: number
  y: number
  length: number
  vertical?: boolean
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("absolute block border-dashed border-indigo-300/75", vertical ? "border-l" : "border-t")}
      style={vertical ? { left: x, top: y, height: length } : { left: x, top: y, width: length }}
    />
  )
}
