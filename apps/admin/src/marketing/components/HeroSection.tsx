import { AudioLines } from "lucide-react"
import type { ReactNode } from "react"

import { HeroGlassStage } from "@/marketing/components/home/HeroGlassStage"
import { ButtonLink } from "@/marketing/components/system/ButtonLink"
import { AtmosphericBackdrop, StatusPill } from "@/marketing/components/system/GlassSurface"
import { getCopy, type Locale } from "@/marketing/i18n"
import { appSignupUrl } from "@/marketing/lib/app-links"

type HeroSectionProps = {
  children?: ReactNode
  locale?: Locale
}

const heroCopy = {
  en: {
    pill: "AI Receptionist & Voice Automation",
    headline: "Your business never misses a call.",
    body: "Meet RINGTOZ, your AI receptionist that answers calls, books appointments and helps customers while you focus on running your business.",
    primaryCta: "Get started",
    secondaryCta: "Try the AI receptionist",
  },
  fr: {
    pill: "Réceptionniste IA et téléphonie intelligente",
    headline: "Votre entreprise ne manque plus aucun appel.",
    body: "Découvrez RINGTOZ, votre réceptionniste IA qui répond aux appels, planifie les rendez-vous et accompagne vos clients pendant que vous gérez votre activité.",
    primaryCta: "Commencer",
    secondaryCta: "Essayer le réceptionniste IA",
  },
  es: {
    pill: "Recepcionista con IA y automatización de voz",
    headline: "Su negocio nunca vuelve a perder una llamada.",
    body: "Conozca a RINGTOZ, su recepcionista con IA que atiende llamadas, reserva citas y ayuda a sus clientes mientras usted se concentra en dirigir su empresa.",
    primaryCta: "Empezar",
    secondaryCta: "Probar la recepcionista con IA",
  },
  sr: {
    pill: "AI recepcioner i glasovna automatizacija",
    headline: "Vaša firma više ne propušta nijedan poziv.",
    body: "Upoznajte RINGTOZ, Vašeg AI recepcionera koji odgovara na pozive, zakazuje termine i pomaže klijentima dok se Vi posvećujete svom poslu.",
    primaryCta: "Započnite",
    secondaryCta: "Isprobajte AI recepcionera",
  },
} satisfies Record<Locale, Record<string, string>>

export function HeroSection({ children, locale = "en" }: HeroSectionProps) {
  const copy = getCopy(locale)
  const localCopy = heroCopy[locale]
  const signupHref = appSignupUrl(locale)

  return (
    <section
      className="relative overflow-x-clip"
      id="hero"
    >
      <AtmosphericBackdrop variant="hero" />
      <div className="relative mx-auto w-full max-w-site px-6 pt-10 pb-14 md:pt-14 md:pb-20">
        <div className="grid min-w-0 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 xl:gap-16">
          <div className="max-w-3xl min-w-0 text-left">
            <div className="mb-5">
              <StatusPill tone="indigo">{localCopy.pill}</StatusPill>
            </div>

            {/* No fade on the h1: it's the page's largest text, so it paints immediately for fast LCP. */}
            <h1 className="display-heading hero-heading">
              {localCopy.headline}
            </h1>

            <p className="animate-fade-up mt-5 max-w-[35rem] text-lg leading-[1.65] text-muted-foreground stagger-2 md:text-[1.1875rem]">
              {localCopy.body}
            </p>

            <div className="animate-fade-up mt-8 flex flex-wrap items-center gap-3 stagger-3">
              <ButtonLink
                href={signupHref}
                size="lg"
                data-ph-signup-cta
                data-ph-capture-attribute-section="hero"
                data-ph-capture-attribute-action="try_for_free"
                data-ph-capture-attribute-destination={signupHref}
              >
                {localCopy.primaryCta}
              </ButtonLink>
              <ButtonLink
                href="#experience-ai"
                variant="secondary"
                size="lg"
                data-ph-capture-attribute-section="hero"
                data-ph-capture-attribute-action="scroll_to_voice_demo"
                data-ph-capture-attribute-destination="#experience-ai"
              >
                <AudioLines className="size-4 text-primary" aria-hidden="true" />
                {localCopy.secondaryCta}
              </ButtonLink>
            </div>

            <p className="animate-fade-up fine-print mt-5 stagger-4">
              {copy.common.noCreditCard}
            </p>
          </div>

          <div className="animate-fade-up mx-auto flex w-full min-w-0 justify-center stagger-5 lg:justify-end">
            {children ?? <HeroGlassStage locale={locale} />}
          </div>
        </div>
      </div>
    </section>
  )
}
