import { Check } from "lucide-react"

import { ButtonLink } from "@/marketing/components/system/ButtonLink"
import { SectionTitle } from "@/marketing/components/system/SectionTitle"
import { getCopy, localizeHref, type Locale } from "@/marketing/i18n"
import { eyebrow } from "@/marketing/lib/eyebrows"

const includedCopy = {
  en: {
    headingStart: "Answer telephone calls with",
    headingEmphasis: "Starter or Pro",
    intro:
      "Free gives you 30 voice minutes a month and a phone number for 14 days. Choose Starter or Pro to keep a dedicated number and the telephone features below.",
    label: "Included on Starter and Pro",
    features: [
      "Call answering",
      "Plain-language workflows",
      "Appointment booking",
      "Appointment confirmation texts",
      "Call recordings",
      "Transfers",
      "Call summaries",
      "Email notifications",
      "SMS notifications",
      "Spam filtering",
      "Calls under 10 seconds excluded",
      "Calls at once: 10 on Starter, no limit on Pro",
      "Knowledge base",
      "Dashboard and call history",
    ],
  },
  fr: {
    headingStart: "Recevez des appels téléphoniques avec",
    headingEmphasis: "Starter ou Pro",
    intro:
      "Free vous donne 30 minutes vocales par mois et un numéro de téléphone pendant 14 jours. Choisissez Starter ou Pro pour garder un numéro dédié et les fonctions téléphoniques ci-dessous.",
    label: "Inclus dans Starter et Pro",
    features: [
      "Réponse aux appels",
      "Consignes en langage naturel",
      "Prise de rendez‑vous",
      "SMS de confirmation",
      "Enregistrements d’appels",
      "Transferts",
      "Résumés d’appels",
      "Notifications par courriel",
      "Notifications SMS",
      "Filtrage du spam",
      "Appels de moins de 10 secondes exclus",
      "Appels simultanés : 10 sur Starter, sans limite sur Pro",
      "Base de connaissances",
      "Tableau de bord et historique d’appels",
    ],
  },
  es: {
    headingStart: "Conteste llamadas telefónicas con",
    headingEmphasis: "Starter o Pro",
    intro:
      "Free le da 30 minutos de voz al mes y un número de teléfono durante 14 días. Elija Starter o Pro para conservar un número dedicado y las funciones telefónicas de abajo.",
    label: "Incluido en Starter y Pro",
    features: [
      "Atención de llamadas",
      "Flujos en lenguaje sencillo",
      "Reserva de citas",
      "SMS de confirmación de citas",
      "Grabaciones de llamadas",
      "Transferencias",
      "Resúmenes de llamadas",
      "Notificaciones por correo",
      "Notificaciones por SMS",
      "Filtro de spam",
      "Llamadas de menos de 10 segundos excluidas",
      "Llamadas simultáneas: 10 en Starter, sin límite en Pro",
      "Base de conocimiento",
      "Panel e historial de llamadas",
    ],
  },
  sr: {
    headingStart: "Odgovarajte na telefonske pozive uz",
    headingEmphasis: "Starter ili Pro",
    intro:
      "Paket Free Vam daje 30 minuta razgovora mesečno i broj telefona na 14 dana. Izaberite Starter ili Pro da biste zadržali namenski broj i telefonske funkcije ispod.",
    label: "Uključeno u Starter i Pro",
    features: [
      "Odgovaranje na pozive",
      "Tokovi rada običnim jezikom",
      "Zakazivanje termina",
      "SMS potvrde termina",
      "Snimci poziva",
      "Preusmeravanja",
      "Rezimei poziva",
      "Obaveštenja e-poštom",
      "SMS obaveštenja",
      "Filtriranje spama",
      "Pozivi kraći od 10 sekundi se ne računaju",
      "Istovremeni pozivi: 10 na Starter, bez ograničenja na Pro",
      "Baza znanja",
      "Kontrolna tabla i istorija poziva",
    ],
  },
} satisfies Record<
  Locale,
  {
    headingStart: string
    headingEmphasis: string
    intro: string
    label: string
    features: string[]
  }
>

type IncludedOnEveryPlanProps = {
  locale?: Locale
}

export function IncludedOnEveryPlan({
  locale = "en",
}: IncludedOnEveryPlanProps) {
  const copy = includedCopy[locale]
  const common = getCopy(locale).common

  return (
    <section className="section-spacing" id="included">
      <div className="mx-auto max-w-site px-6">
        <SectionTitle eyebrow={eyebrow(locale, "features.everyPlan")} intro={copy.intro} className="max-w-3xl">
          {copy.headingStart} {copy.headingEmphasis}
        </SectionTitle>

        <div className="glass-panel mt-12 p-8 md:p-10">
          <p className="eyebrow mb-6">
            {copy.label}
          </p>

          <div className="grid gap-x-8 gap-y-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {copy.features.map((feature) => (
              <div
                key={feature}
                className="flex items-center gap-3 text-[0.9375rem] text-foreground"
              >
                <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#16A34A]/12 text-[#16A34A]">
                  <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                </span>
                {feature}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <ButtonLink
            href={localizeHref(locale, "/pricing/")}
            variant="secondary"
            data-ph-capture-attribute-section="included_every_plan"
            data-ph-capture-attribute-action="view_pricing"
            data-ph-capture-attribute-destination="/pricing/"
          >
            {common.viewPricing}
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
