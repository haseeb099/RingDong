import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

/** The link or button that sends a reader from cloud plans to self-hosted plans and back. */
export const planViewLinkClass =
  "inline-flex cursor-pointer items-center gap-1 font-medium text-primary underline decoration-primary/35 underline-offset-4 transition-colors duration-150 hover:decoration-primary"

export function PlanViewPrompt({ icon: Icon, prompt, children }: { icon: LucideIcon; prompt: string; children: ReactNode }) {
  return (
    <p className="glass-subtle inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full px-4 py-2 text-sm text-muted-foreground">
      <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
      <span>{prompt}</span>
      {children}
    </p>
  )
}
