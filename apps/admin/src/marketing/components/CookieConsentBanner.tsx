"use client"

import { useEffect, useState } from "react"

import { Button } from "@/marketing/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/marketing/components/ui/item"
import {
  COOKIE_PREFERENCES_TRIGGER_SELECTOR,
  clearPostHogClientStorage,
  hasDeclinedAnalytics,
  readCookieConsent,
  writeCookieConsent,
} from "@/marketing/lib/cookie-consent"
import type { Locale } from "@/marketing/i18n/config"
import { localizePath } from "@/marketing/i18n/routes"

const bannerCopy = {
  en: {
    title: "Cookie settings",
    description:
      "We use cookies to keep this site working, measure how pages are used, and improve our service.",
    privacyPrefix: "Read our",
    privacyLink: "Cookie Policy",
    privacySuffix: ".",
    reject: "Reject non-essential",
    accept: "Accept all",
  },
  fr: {
    title: "Paramètres des cookies",
    description:
      "Nous utilisons des cookies et des identifiants similaires pour faire fonctionner le site et, avec votre accord, mesurer son utilisation.",
    privacyPrefix: "Consultez notre",
    privacyLink: "Politique relative aux cookies",
    privacySuffix: ".",
    reject: "Refuser le non essentiel",
    accept: "Tout accepter",
  },
  es: {
    title: "Configuración de cookies",
    description:
      "Usamos cookies para que este sitio funcione, entender cómo se usa el servicio y mejorar la experiencia.",
    privacyPrefix: "Lea nuestra",
    privacyLink: "Política de cookies",
    privacySuffix: ".",
    reject: "Rechazar las no esenciales",
    accept: "Aceptar todo",
  },
  sr: {
    title: "Podešavanja kolačića",
    description:
      "Koristimo kolačiće da bi sajt radio, da bismo razumeli kako se usluga koristi i unapredili iskustvo.",
    privacyPrefix: "Pročitajte našu",
    privacyLink: "Politiku kolačića",
    privacySuffix: ".",
    reject: "Odbij neobavezne",
    accept: "Prihvati sve",
  },
} satisfies Record<Locale, Record<string, string>>

let postHogModuleLoaded = false

type CookieConsentBannerProps = {
  locale?: Locale
}

export function CookieConsentBanner({
  locale = "en",
}: CookieConsentBannerProps) {
  const [isVisible, setIsVisible] = useState(false)
  const copy = bannerCopy[locale]

  useEffect(() => {
    const storedConsent = readCookieConsent()
    const visibilityTimer = storedConsent
      ? undefined
      : window.setTimeout(() => setIsVisible(true), 0)

    if (!hasDeclinedAnalytics()) {
      void startPostHog()
    }

    const handlePreferencesClick = (event: MouseEvent) => {
      const target = event.target

      if (
        target instanceof Element &&
        target.closest(COOKIE_PREFERENCES_TRIGGER_SELECTOR)
      ) {
        event.preventDefault()
        setIsVisible(true)
      }
    }

    document.addEventListener("click", handlePreferencesClick)
    return () => {
      if (visibilityTimer !== undefined) {
        window.clearTimeout(visibilityTimer)
      }
      document.removeEventListener("click", handlePreferencesClick)
    }
  }, [])

  const rejectNonEssential = () => {
    writeCookieConsent(false)
    clearPostHogClientStorage()
    void disablePostHog()
    setIsVisible(false)
  }

  const acceptAll = () => {
    writeCookieConsent(true)
    setIsVisible(false)
    void initializePostHog()
  }

  if (!isVisible) {
    return null
  }

  return (
    <aside
      aria-label={copy.title}
      className="cookie-sheet fixed right-0 bottom-0 left-0 z-50 px-4 pb-4 sm:right-6 sm:bottom-6 sm:left-auto sm:w-[28rem] sm:px-0 sm:pb-0"
    >
      <Item
        variant="outline"
        className="glass-panel gap-5 p-5 shadow-2xl"
      >
        <ItemContent className="gap-2.5">
          <ItemTitle className="text-base font-semibold text-foreground">{copy.title}</ItemTitle>
          <ItemDescription className="line-clamp-none text-sm leading-relaxed text-muted-foreground">
            {copy.description} {copy.privacyPrefix}{" "}
            <a
              href={localizePath(locale, "/cookie-policy/")}
              className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
            >
              {copy.privacyLink}
            </a>
            {copy.privacySuffix}
          </ItemDescription>
        </ItemContent>

        <ItemActions className="w-full flex-col items-stretch gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" size="sm" onClick={rejectNonEssential} type="button">
            {copy.reject}
          </Button>
          <Button size="sm" onClick={acceptAll} type="button">
            {copy.accept}
          </Button>
        </ItemActions>
      </Item>
    </aside>
  )
}

async function startPostHog() {
  await import("@/marketing/lib/posthog")
  postHogModuleLoaded = true
}

async function initializePostHog() {
  const { initializePostHog } = await import("@/marketing/lib/posthog")
  postHogModuleLoaded = true
  initializePostHog()
}

async function disablePostHog() {
  if (!postHogModuleLoaded) {
    return
  }

  const { disablePostHog } = await import("@/marketing/lib/posthog")
  disablePostHog()
}
