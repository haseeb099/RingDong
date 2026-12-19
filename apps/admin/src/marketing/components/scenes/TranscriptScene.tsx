import { Check, ChevronDown, PhoneCall } from "lucide-react"

import { Badge, Connector, Place, Scene, Tile, type Tilt } from "@/marketing/components/system/art"

export type TranscriptLine = {
  at: string
  speaker: "caller" | "ringdong"
  text: string
  /** What RINGTOZ did on this line, shown as a done step. */
  note?: string
}

const lineHeight = 92

export function TranscriptScene({ lines, tilt = "right", width = 560 }: { lines: TranscriptLine[]; tilt?: Tilt; width?: number }) {
  const shown = lines.slice(0, 4)
  return (
    <Scene width={width} height={shown.length * lineHeight + 40} tilt={tilt}>
      {shown.map((line, index) => {
        const x = index * 44
        const y = index * lineHeight
        const isCaller = line.speaker === "caller"
        return (
          <div key={`${line.at}-${index}`}>
            {index > 0 && (
              <>
                <Connector x={x - 20} y={y - lineHeight + 64} length={lineHeight - 30} vertical />
                <Connector x={x - 20} y={y + 34} length={20} />
              </>
            )}
            <Place x={x} y={y}>
              <div className="relative">
                <Tile accent={index === shown.length - 1} className="w-[22rem] rounded-[1.4rem] p-1.5" innerClassName="rounded-[1rem] px-3.5 py-2.5">
                  <span className="flex items-start gap-2.5">
                    {isCaller ? (
                      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[0.625rem] font-semibold text-primary">
                        {line.at}
                      </span>
                    ) : (
                      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <PhoneCall className="size-3" strokeWidth={2} />
                      </span>
                    )}
                    <span className="min-w-0 text-[0.8125rem] leading-snug">{line.note ?? line.text}</span>
                  </span>
                </Tile>
                {line.note && (
                  <Badge className="absolute top-1/2 -right-3 size-7 -translate-y-1/2 ring-4">
                    <Check className="size-3.5" strokeWidth={2.5} />
                  </Badge>
                )}
              </div>
            </Place>
          </div>
        )
      })}
    </Scene>
  )
}

export function TranscriptText({
  summary,
  lines,
  speakerLabels,
  outcome,
  footnote,
  className,
}: {
  summary: string
  lines: TranscriptLine[]
  speakerLabels: { caller: string; ringdong: string }
  outcome?: string
  footnote?: string
  className?: string
}) {
  return (
    <details className={`glass-card group overflow-hidden ${className ?? ""}`}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base font-medium text-foreground transition-colors hover:bg-white/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        {summary}
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <ol className="space-y-4 border-t border-slate-900/[0.06] px-5 py-5">
        {lines.map((line, index) => (
          <li key={`${line.at}-${index}`} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-3">
            <span className="pt-0.5 font-mono text-xs text-muted-foreground tabular-nums">{line.at}</span>
            <div>
              <p className="text-xs font-semibold text-foreground">{speakerLabels[line.speaker]}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{line.text}</p>
              {line.note && <p className="mt-1.5 text-xs font-medium text-primary">{line.note}</p>}
            </div>
          </li>
        ))}
      </ol>
      {(outcome || footnote) && (
        <div className="border-t border-slate-900/[0.06] bg-white/75 px-5 py-4 text-sm text-foreground">
          {outcome}
          {footnote && <span className="mt-1 block text-xs text-muted-foreground">{footnote}</span>}
        </div>
      )}
    </details>
  )
}
