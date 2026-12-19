"use client"

import { useEffect, useState } from "react"

import { buttonVariants } from "@/marketing/components/ui/button"
import type { Locale } from "@/marketing/i18n"
import {
  appDashboardUrl,
  appLoginUrl,
  appSessionCheckUrl,
  appSignupUrl,
} from "@/marketing/lib/app-links"
import { cn } from "@/marketing/lib/utils"

let signedInCheck: Promise<boolean> | null = null

// Shared single request per page load across desktop and mobile navbars.
function checkSignedIn(): Promise<boolean> {
  signedInCheck ??= fetch(appSessionCheckUrl(), { credentials: "include", cache: "no-store" })
    .then(async (response) => response.ok && (await response.json() as { signedIn?: unknown }).signedIn === true)
    .catch(() => false)
  return signedInCheck
}

/** Forgets the last check, so tests can start from a fresh page. */
export function resetSignedInCheck() {
  signedInCheck = null
}

function useSignedIn() {
  const [signedIn, setSignedIn] = useState(false)
  useEffect(() => {
    let active = true
    void checkSignedIn().then((value) => {
      if (active) setSignedIn(value)
    })
    return () => {
      active = false
    }
  }, [])
  return signedIn
}

type NavbarAuthLinksProps = {
  locale: Locale
  copy: { login: string; tryFree: string; dashboard: string }
  placement: "navbar" | "mobile_navbar"
}

/**
 * The navbar's Log in and Try for free links, or one Dashboard link for a
 * visitor already signed in. Preserves fixed layout width on desktop so the
 * centered navigation never shifts when the session state resolves.
 */
export function NavbarAuthLinks({ locale, copy, placement }: NavbarAuthLinksProps) {
  const signedIn = useSignedIn()
  const dashboard = (
    <a
      href={appDashboardUrl(locale)}
      className={buttonVariants({ size: "sm" })}
      data-ph-capture-attribute-section={placement}
      data-ph-capture-attribute-action="open_dashboard"
      data-ph-capture-attribute-destination={appDashboardUrl(locale)}
    >
      {copy.dashboard}
    </a>
  )

  if (placement === "mobile_navbar") {
    if (signedIn) return dashboard
    return (
      <>
        <a
          href={appLoginUrl(locale)}
          className={cn(buttonVariants({ variant: "secondary" }), "w-full justify-center")}
        >
          {copy.login}
        </a>
        <a
          href={appSignupUrl(locale)}
          className={cn(buttonVariants(), "w-full justify-center")}
          data-ph-signup-cta
          data-ph-capture-attribute-section="mobile_navbar"
          data-ph-capture-attribute-action="try_for_free"
          data-ph-capture-attribute-destination={appSignupUrl(locale)}
        >
          {copy.tryFree}
        </a>
      </>
    )
  }

  const signedOutLinks = (
    <>
      <a
        href={appLoginUrl(locale)}
        className="rounded-full px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-900/[0.05] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {copy.login}
      </a>
      <a
        href={appSignupUrl(locale)}
        className={cn(buttonVariants({ size: "sm" }), "ml-1.5")}
        data-ph-signup-cta
        data-ph-capture-attribute-section="navbar"
        data-ph-capture-attribute-action="try_for_free"
        data-ph-capture-attribute-destination={appSignupUrl(locale)}
      >
        {copy.tryFree}
      </a>
    </>
  )
  if (!signedIn) {
    return (
      <div className="flex items-center gap-1">
        {signedOutLinks}
      </div>
    )
  }

  // Signed in, the signed-out links keep their room, hidden, so the bar's
  // columns keep their width and the nav doesn't move.
  return (
    <div className="grid items-center">
      <div className="invisible flex items-center gap-1 [grid-area:1/1]" aria-hidden inert>
        {signedOutLinks}
      </div>
      <div className="flex items-center gap-1 justify-self-end [grid-area:1/1]">
        {dashboard}
      </div>
    </div>
  )
}
