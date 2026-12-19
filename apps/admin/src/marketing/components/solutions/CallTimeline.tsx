import { ArrowLeft, ArrowRight } from "lucide-react"

import { CallOutcomeArt } from "@/marketing/components/solutions/CallOutcomeArt"
import { CallTimelineControls } from "@/marketing/components/solutions/CallTimelineControls"
import { Chip, type Tilt } from "@/marketing/components/system/art"
import type { TimelineCall } from "@/marketing/lib/solution-details"
import { cn } from "@/marketing/lib/utils"

type CallTimelineProps = {
  title: string
  intro?: string
  calls: TimelineCall[]
  className?: string
}

const tilts: Tilt[] = ["right", "flat", "left"]

const arrowButton =
  "glass-subtle flex size-10 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-default disabled:opacity-40"

/**
 * A run of calls in time order, as a sideways row of glass picture cards: the time,
 * the caller's reason, a scene of what RINGTOZ did and the same in words.
 */
export function CallTimeline({ title, intro, calls, className }: CallTimelineProps) {
  const id = `timeline-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`

  return (
    <figure aria-labelledby={id} data-call-timeline className={className}>
      <figcaption className="mx-auto max-w-3xl text-center">
        <h2 id={id} className="section-heading">
          {title}
        </h2>
        {intro && <p className="section-intro mx-auto">{intro}</p>}
      </figcaption>

      <ol
        className="mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label={`${title}, in order`}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the track scrolls sideways, so keyboard users need to focus it
        tabIndex={0}
        data-call-timeline-track
      >
        {calls.map((call, index) => (
          <li key={call.at} className="flex w-[min(82vw,21rem)] shrink-0 snap-start">
            <article className="glass-card flex w-full flex-col overflow-hidden">
              <div className="relative h-52 border-b border-slate-900/[0.06] bg-gradient-to-br from-[#F5F7FC] via-white to-indigo-50/55">
                <CallOutcomeArt outcome={call.outcome} tilt={tilts[index % tilts.length] ?? "right"} />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="flex items-center justify-between gap-3">
                  <span className="eyebrow tabular-nums">{call.at}</span>
                  <Chip strong={call.action === "Transfers"} className={cn(call.action !== "Transfers" && "bg-white")}>
                    {call.action}
                  </Chip>
                </p>
                <h3 className="card-heading mt-3">{call.reason}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground">{call.summary}</p>
              </div>
            </article>
          </li>
        ))}
      </ol>

      <div className="mt-6 flex justify-center gap-3">
        <button type="button" className={arrowButton} aria-label="Earlier calls" data-call-timeline-prev>
          <ArrowLeft className="size-4" aria-hidden="true" />
        </button>
        <button type="button" className={arrowButton} aria-label="Later calls" data-call-timeline-next>
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
      <CallTimelineControls labelId={id} />
    </figure>
  )
}
