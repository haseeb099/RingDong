import { ClosingCta } from "@/marketing/components/system/ClosingCta"
import { getCopy, localizeHref, type Locale } from "@/marketing/i18n"
import { appSignupUrl } from "@/marketing/lib/app-links"

type FeaturesCtaSectionProps = {
  locale?: Locale
}

const featuresCtaCopy = {
  en: {
    headingStart: "Put RINGTOZ on your",
    headingEmphasis: "business phone line",
    body: "Answer calls, book appointments, share approved pricing and notify your team day or night.",
  },
  fr: {
    headingStart: "Confiez votre ligne téléphonique à",
    headingEmphasis: "RINGTOZ",
    body: "RINGTOZ répond, qualifie, planifie et prévient votre équipe de jour comme de nuit.",
  },
  es: {
    headingStart: "Conecte RINGTOZ a la línea de",
    headingEmphasis: "su negocio",
    body: "Deje que RINGTOZ conteste, califique, reserve citas y avise a su equipo de día o de noche.",
  },
  sr: {
    headingStart: "Povežite RINGTOZ sa svojom",
    headingEmphasis: "poslovnom linijom",
    body: "Neka RINGTOZ odgovara, zakazuje termine, daje odobrene cene i obaveštava Vaš tim danju i noću.",
  },
} satisfies Record<Locale, Record<string, string>>

export function FeaturesCtaSection({ locale = "en" }: FeaturesCtaSectionProps) {
  const common = getCopy(locale).common
  const copy = featuresCtaCopy[locale]
  const signup = appSignupUrl(locale)
  return (
    <ClosingCta
      titleLines={[`${copy.headingStart} ${copy.headingEmphasis}`]}
      body={copy.body}
      primary={{
        label: common.tryFree,
        href: signup,
        attributes: {
          "data-ph-signup-cta": true,
          "data-ph-capture-attribute-section": "features_final_cta",
          "data-ph-capture-attribute-action": "try_for_free",
          "data-ph-capture-attribute-destination": signup,
        },
      }}
      secondary={{
        label: common.viewPricing,
        href: localizeHref(locale, "/pricing/"),
        attributes: {
          "data-ph-capture-attribute-section": "features_final_cta",
          "data-ph-capture-attribute-action": "view_pricing",
          "data-ph-capture-attribute-destination": "/pricing/",
        },
      }}
      footnote={common.noCreditCardCancelAnytime}
    />
  )
}
