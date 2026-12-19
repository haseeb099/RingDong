import { ClosingCta } from "@/marketing/components/system/ClosingCta"
import { getCopy, type Locale } from "@/marketing/i18n"
import { appSignupUrl } from "@/marketing/lib/app-links"

type CtaSectionProps = {
  locale?: Locale
}

const ctaCopy = {
  en: {
    heading: "Let RINGTOZ answer your next call.",
    body: "Start free with 30 voice minutes a month and a dedicated phone number for 14 days.",
    cta: "Get started",
  },
  fr: {
    heading: "Confiez votre prochain appel à RINGTOZ.",
    body: "Commencez gratuitement avec 30 minutes vocales par mois et un numéro de téléphone pendant 14 jours.",
    cta: "Commencer",
  },
  es: {
    heading: "Deje que RINGTOZ conteste su próxima llamada.",
    body: "Empiece gratis con 30 minutos de voz al mes y un número de teléfono durante 14 días.",
    cta: "Empezar",
  },
  sr: {
    heading: "Prepustite svoj sledeći poziv servisu RINGTOZ.",
    body: "Počnite besplatno uz 30 minuta razgovora mesečno i broj telefona tokom 14 dana.",
    cta: "Započnite",
  },
} satisfies Record<Locale, Record<string, string>>

export function CtaSection({ locale = "en" }: CtaSectionProps) {
  const copy = getCopy(locale)
  const localCopy = ctaCopy[locale]
  const signup = appSignupUrl(locale)
  return (
    <ClosingCta
      titleLines={[localCopy.heading]}
      body={localCopy.body}
      primary={{
        label: localCopy.cta,
        href: signup,
        attributes: {
          "data-ph-signup-cta": true,
          "data-ph-capture-attribute-section": "final_cta",
          "data-ph-capture-attribute-action": "try_for_free",
          "data-ph-capture-attribute-destination": signup,
        },
      }}
      footnote={copy.common.noCreditCardCancelAnytime}
    />
  )
}
