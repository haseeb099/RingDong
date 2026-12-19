"use client"

import { Check, Copy } from "lucide-react"
import { type ReactNode, useEffect, useState } from "react"

import type { McpClientKey } from "@/marketing/lib/mcp-page-copy"
import { cn } from "@/marketing/lib/utils"

type McpInstallProps = {
  url: string
  urlLabel: string
  copyLabel: string
  copiedLabel: string
  clients: { key: McpClientKey; label: string; panel: ReactNode }[]
}

export function McpInstall({ url, urlLabel, copyLabel, copiedLabel, clients }: McpInstallProps) {
  const [selected, setSelected] = useState<McpClientKey>(clients[0]?.key ?? "claude")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      // The URL stays visible and selectable when the clipboard is blocked.
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[46rem] flex-col items-center gap-5">
      <div
        className="glass-subtle grid w-full grid-cols-3 gap-1 rounded-3xl p-1.5 sm:grid-cols-5 sm:rounded-full"
        role="tablist"
      >
        {clients.map((client) => (
          <button
            aria-controls={`mcp-install-${client.key}`}
            aria-selected={selected === client.key}
            className={cn(
              "min-h-10 cursor-pointer rounded-full px-3 py-2 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              selected === client.key
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-white/70 hover:text-foreground"
            )}
            id={`mcp-install-tab-${client.key}`}
            key={client.key}
            onClick={() => setSelected(client.key)}
            role="tab"
            type="button"
          >
            {client.label}
          </button>
        ))}
      </div>

      <div className="glass-subtle flex max-w-full items-center gap-1 rounded-full py-1.5 pr-1.5 pl-4">
        <span className="sr-only">{urlLabel}</span>
        <code className="min-w-0 truncate font-mono text-sm text-foreground">{url}</code>
        <button
          className="flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 text-sm font-medium text-foreground shadow-2xs transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          onClick={copy}
          type="button"
        >
          {copied ? <Check aria-hidden="true" className="size-4 text-[#16A34A]" /> : <Copy aria-hidden="true" className="size-4" />}
          <span aria-live="polite">{copied ? copiedLabel : copyLabel}</span>
        </button>
      </div>

      {clients.map((client) => (
        <div
          aria-labelledby={`mcp-install-tab-${client.key}`}
          className="w-full"
          hidden={selected !== client.key}
          id={`mcp-install-${client.key}`}
          key={client.key}
          role="tabpanel"
        >
          {client.panel}
        </div>
      ))}
    </div>
  )
}
