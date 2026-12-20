import { CheckCircle2 } from "lucide-react"

import { ButtonLink } from "@/marketing/components/system/ButtonLink"
import { AtmosphericBackdrop } from "@/marketing/components/system/GlassSurface"
import { getCopy, localizeHref, type Locale } from "@/marketing/i18n"
import { appSignupUrl } from "@/marketing/lib/app-links"
import { eyebrow } from "@/marketing/lib/eyebrows"

type FeaturesHeroProps = {
  locale?: Locale
}

const featuresHeroCopy = {
  en: {
    h1Start: "The AI receptionist that answers,",
    h1Emphasis: "books and follows up",
    body: "RINGTOZ answers calls across supported languages, books appointments, shares your approved pricing and transfers urgent calls. Configure everything in plain English.",
    workflowLabel: "Write the workflow",
    workflowText:
      "When someone asks for a quote, ask what service they need, where they are located, their timeline, and their budget. Give our approved price range for standard jobs. If they need exact pricing, book an on-site estimate and attach the summary for the team.",
    callLabel: "RINGTOZ handles the call",
    quoteTitle: "Quote request from Sarah M.",
    service: "Service: Renovation estimate",
    budget: "Budget: $8,000 to $12,000",
    timeline: "Timeline: Next month",
    priceRange: "Price range shared",
    callbackNeeded: "On-site estimate needed",
    outcomeLabel: "Review the outcome",
    callbackBooked: "Estimate visit booked",
    callbackTime: "Tuesday at 2:00 PM",
    assigned: "Assigned to Alex",
    confirmation: "Customer confirmation sent",
    notification: "Team notification sent",
    summary: "Summary attached",
  },
  fr: {
    h1Start: "Le réceptionniste IA qui répond,",
    h1Emphasis: "réserve et assure le suivi",
    body: "RINGTOZ répond aux appels, prend le rendez-vous, communique vos tarifs approuvés et transfère les urgences. Vous le configurez en langage courant.",
    workflowLabel: "Décrivez vos règles",
    workflowText:
      "Si quelqu’un demande un devis, demandez le service, l’adresse, le délai souhaité et le budget. Donnez la fourchette approuvée pour les demandes standards. Si le prix doit être confirmé, planifiez une visite d’estimation et joignez le résumé pour l’équipe.",
    callLabel: "RINGTOZ prend l’appel",
    quoteTitle: "Demande de devis - Sarah M.",
    service: "Service : estimation de rénovation",
    budget: "Budget : 8 000 $ à 12 000 $",
    timeline: "Délai : le mois prochain",
    priceRange: "Fourchette communiquée",
    callbackNeeded: "Visite d’estimation à prévoir",
    outcomeLabel: "Suivez la suite",
    callbackBooked: "Visite d’estimation planifiée",
    callbackTime: "Mardi à 14 h",
    assigned: "Attribué à Alex",
    confirmation: "Confirmation envoyée au client",
    notification: "Équipe notifiée",
    summary: "Résumé joint",
  },
  es: {
    h1Start: "La recepcionista con IA que contesta,",
    h1Emphasis: "reserva y da seguimiento",
    body: "RINGTOZ atiende cada llamada, reserva la cita, comparte sus precios aprobados y transfiere las urgencias. Usted la configura en lenguaje sencillo.",
    workflowLabel: "Escriba el flujo",
    workflowText:
      "Cuando alguien pida un presupuesto, pregunte qué servicio necesita, dónde se encuentra, su plazo y su presupuesto. Dé nuestro rango de precios aprobado para trabajos estándar. Si necesita un precio exacto, reserve una visita de estimación y adjunte el resumen para el equipo.",
    callLabel: "RINGTOZ atiende la llamada",
    quoteTitle: "Solicitud de presupuesto de Sarah M.",
    service: "Servicio: estimación de reforma",
    budget: "Presupuesto: $8,000 a $12,000",
    timeline: "Plazo: el próximo mes",
    priceRange: "Rango de precios enviado",
    callbackNeeded: "Hace falta una visita de estimación",
    outcomeLabel: "Revise el resultado",
    callbackBooked: "Visita de estimación reservada",
    callbackTime: "Martes a las 14:00",
    assigned: "Asignada a Alex",
    confirmation: "Confirmación enviada al cliente",
    notification: "Aviso enviado al equipo",
    summary: "Resumen adjunto",
  },
  sr: {
    h1Start: "AI recepcioner koji se javlja,",
    h1Emphasis: "zakazuje i prati svaki poziv",
    body: "RINGTOZ se javlja na pozive, zakazuje termin, navodi Vaše odobrene cene i preusmerava hitne pozive. Podešavate ga običnim jezikom.",
    workflowLabel: "Napišite tok rada",
    workflowText:
      "Kada neko traži ponudu, pitajte koja mu usluga treba, gde se nalazi, kakav mu je rok i budžet. Za standardne poslove navedite naš odobreni raspon cena. Ako mu treba tačna cena, zakažite procenu na licu mesta i priložite rezime za tim.",
    callLabel: "RINGTOZ obrađuje poziv",
    quoteTitle: "Zahtev za ponudu: Sarah M.",
    service: "Usluga: procena renoviranja",
    budget: "Budžet: $8,000 do $12,000",
    timeline: "Rok: sledeći mesec",
    priceRange: "Raspon cena poslat",
    callbackNeeded: "Potrebna procena na licu mesta",
    outcomeLabel: "Pregledajte ishod",
    callbackBooked: "Procena na licu mesta zakazana",
    callbackTime: "Utorak u 14:00",
    assigned: "Dodeljeno: Alex",
    confirmation: "Potvrda poslata klijentu",
    notification: "Tim obavešten",
    summary: "Rezime priložen",
  },
} satisfies Record<Locale, Record<string, string>>

export function FeaturesHero({ locale = "en" }: FeaturesHeroProps) {
  const common = getCopy(locale).common
  const copy = featuresHeroCopy[locale]

  return (
    <section className="relative overflow-hidden" id="features-hero">
      <AtmosphericBackdrop variant="hero" />
      <div className="relative mx-auto max-w-site px-6 pt-12 pb-6 md:pt-16">
        <div className="mx-auto max-w-4xl text-center">
          <p className="animate-fade-up eyebrow">{eyebrow(locale, "features.hero")}</p>
          <h1 className="animate-fade-up display-heading mt-4 stagger-1">
            {copy.h1Start} {copy.h1Emphasis}
          </h1>

          <p className="animate-fade-up mx-auto mt-5 max-w-[40rem] text-lg leading-[1.65] text-muted-foreground stagger-2">
            {copy.body}
          </p>

          <div className="animate-fade-up mt-8 flex flex-wrap items-center justify-center gap-3 stagger-3">
            <ButtonLink
              href={appSignupUrl(locale)}
              size="lg"
              data-ph-signup-cta
              data-ph-capture-attribute-section="features_hero"
              data-ph-capture-attribute-action="try_for_free"
              data-ph-capture-attribute-destination={appSignupUrl(locale)}
            >
              {common.tryFree}
            </ButtonLink>
            <ButtonLink
              href={localizeHref(locale, "/pricing/")}
              variant="secondary"
              size="lg"
              data-ph-capture-attribute-section="features_hero"
              data-ph-capture-attribute-action="view_pricing"
              data-ph-capture-attribute-destination="/pricing/"
            >
              {common.viewPricing}
            </ButtonLink>
          </div>
        </div>

        {/* Three glass product workflow panels */}
        <div className="mx-auto mt-14 max-w-5xl">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="glass-card flex flex-col p-6">
              <div className="mb-4 flex items-center gap-2.5">
                <span className="inline-flex size-7 items-center justify-center rounded-lg bg-primary/10 font-mono text-xs font-semibold text-primary">01</span>
                <p className="text-sm font-semibold text-foreground">
                  {copy.workflowLabel}
                </p>
              </div>
              <div className="flex-1 rounded-xl border border-slate-900/[0.06] bg-white/80 p-4">
                <p className="font-mono text-xs leading-relaxed text-slate-700">
                  {copy.workflowText}
                </p>
              </div>
            </div>

            <div className="glass-card flex flex-col p-6">
              <div className="mb-4 flex items-center gap-2.5">
                <span className="inline-flex size-7 items-center justify-center rounded-lg bg-primary/10 font-mono text-xs font-semibold text-primary">02</span>
                <p className="text-sm font-semibold text-foreground">
                  {copy.callLabel}
                </p>
              </div>
              <div className="flex-1 space-y-3 rounded-xl border border-slate-900/[0.06] bg-white/80 p-4">
                <h2 className="text-sm font-semibold text-foreground">
                  {copy.quoteTitle}
                </h2>
                <ul className="space-y-2 text-[13px] text-muted-foreground">
                  {[copy.service, copy.budget, copy.timeline, copy.priceRange, copy.callbackNeeded].map((line) => (
                    <li key={line} className="flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-primary" />
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="glass-panel flex flex-col border-primary/25 p-6">
              <div className="mb-4 flex items-center gap-2.5">
                <span className="inline-flex size-7 items-center justify-center rounded-lg bg-[#16A34A]/12 font-mono text-xs font-semibold text-[#15803D]">03</span>
                <p className="text-sm font-semibold text-foreground">
                  {copy.outcomeLabel}
                </p>
              </div>
              <div className="flex-1 space-y-3 rounded-xl border border-[#16A34A]/15 bg-white/90 p-4">
                <h2 className="text-sm font-semibold text-foreground">
                  {copy.callbackBooked}
                </h2>
                <p className="text-lg font-semibold tracking-tight text-primary">
                  {copy.callbackTime}
                </p>
                <ul className="space-y-2 text-[13px] text-muted-foreground">
                  {[copy.assigned, copy.confirmation, copy.notification, copy.summary].map((line) => (
                    <li key={line} className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 shrink-0 text-[#16A34A]" aria-hidden="true" />
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
