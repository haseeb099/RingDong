"use client"

import { useState } from "react"
import { BarChart3, BookOpen, Inbox, LayoutDashboard } from "lucide-react"

import { AppFrame, Screenshot } from "@/marketing/components/system/AppFrame"
import { SectionTitle } from "@/marketing/components/system/SectionTitle"
import type { Locale } from "@/marketing/i18n"
import { eyebrow } from "@/marketing/lib/eyebrows"
import { dashboardShot, featureShot } from "@/marketing/lib/screenshots"
import { cn } from "@/marketing/lib/utils"

type TabId = "overview" | "inbox" | "knowledge" | "analytics"

const showcaseCopy = {
  en: {
    heading: "Every call, booking and transcript in one clear workspace",
    intro: "Review live conversations, scheduled appointments, caller contact records and call performance from a calm operator dashboard.",
    tablistLabel: "Product workspace views",
    tabs: [
      {
        id: "overview" as const,
        label: "Call management & bookings",
        caption: "See incoming call activity, upcoming appointments and follow-up items as soon as callers hang up.",
        alt: "RINGTOZ operator dashboard showing call metrics, follow-up queue, upcoming appointments and recent calls",
        icon: LayoutDashboard,
      },
      {
        id: "inbox" as const,
        label: "Transcripts & contacts",
        caption: "Read full turn-by-turn transcripts, play call recordings and open structured customer contact details.",
        alt: "RINGTOZ conversation inbox with call transcripts, audio playback, summaries and caller contact records",
        icon: Inbox,
      },
      {
        id: "knowledge" as const,
        label: "Business knowledge",
        caption: "Keep services, hours, pricing pages and uploaded documents synced so every answer stays accurate.",
        alt: "RINGTOZ business knowledge manager with website sync, uploaded documents and service instructions",
        icon: BookOpen,
      },
      {
        id: "analytics" as const,
        label: "Business analytics",
        caption: "Track call volume, answered rate, booked appointments and peak calling hours across your business.",
        alt: "RINGTOZ analytics view showing call volume trends, booking outcomes and resolution breakdown",
        icon: BarChart3,
      },
    ],
  },
  fr: {
    heading: "Chaque appel, rendez-vous et transcription réunis au même endroit",
    intro: "Suivez les conversations, les rendez-vous confirmés, les fiches clients et vos indicateurs depuis un tableau de bord clair.",
    tablistLabel: "Vues du tableau de bord",
    tabs: [
      {
        id: "overview" as const,
        label: "Appels et rendez-vous",
        caption: "Visualisez l'activité téléphonique, les prochains rendez-vous et les demandes à traiter dès la fin de l'appel.",
        alt: "Tableau de bord RINGTOZ avec indicateurs d'appels, rendez-vous à venir et appels récents",
        icon: LayoutDashboard,
      },
      {
        id: "inbox" as const,
        label: "Transcriptions et contacts",
        caption: "Consultez les transcriptions complètes, écoutez les enregistrements et retrouvez les coordonnées de chaque appelant.",
        alt: "Boîte de réception RINGTOZ avec transcriptions d'appels, résumés et fiches contacts",
        icon: Inbox,
      },
      {
        id: "knowledge" as const,
        label: "Base de connaissances",
        caption: "Synchronisez votre site web, vos tarifs, vos horaires et vos documents pour des réponses fiables.",
        alt: "Gestionnaire de connaissances RINGTOZ avec synchronisation du site web et documents",
        icon: BookOpen,
      },
      {
        id: "analytics" as const,
        label: "Statistiques d'activité",
        caption: "Mesurez le volume d'appels, les rendez-vous réservés et les heures de pointe de votre réception.",
        alt: "Vue analytique RINGTOZ présentant le volume d'appels et les résultats de réservation",
        icon: BarChart3,
      },
    ],
  },
  es: {
    heading: "Cada llamada, cita y transcripción en un solo espacio de trabajo",
    intro: "Revise conversaciones, citas programadas, fichas de contacto y métricas desde un panel claro para su equipo.",
    tablistLabel: "Vistas del panel de producto",
    tabs: [
      {
        id: "overview" as const,
        label: "Gestión de llamadas y citas",
        caption: "Consulte llamadas recientes, próximas citas y seguimientos pendientes apenas termina la conversación.",
        alt: "Panel de RINGTOZ con métricas de llamadas, acciones pendientes, próximas citas y llamadas recientes",
        icon: LayoutDashboard,
      },
      {
        id: "inbox" as const,
        label: "Transcripciones y contactos",
        caption: "Lea transcripciones completas, escuche grabaciones y acceda al historial de cada cliente.",
        alt: "Bandeja de entrada de RINGTOZ con transcripciones, grabaciones y contactos",
        icon: Inbox,
      },
      {
        id: "knowledge" as const,
        label: "Conocimiento del negocio",
        caption: "Mantenga sincronizados sus servicios, horarios, precios y documentos para responder con precisión.",
        alt: "Gestor de conocimiento de RINGTOZ con sincronización web y documentos del negocio",
        icon: BookOpen,
      },
      {
        id: "analytics" as const,
        label: "Analítica del negocio",
        caption: "Siga el volumen de llamadas, las citas reservadas y las horas de mayor demanda.",
        alt: "Vista de analítica de RINGTOZ con tendencias de llamadas y reservas",
        icon: BarChart3,
      },
    ],
  },
  sr: {
    heading: "Svaki poziv, termin i transkript u jednom preglednom prostoru",
    intro: "Pratite razgovore, zakazane termine, kontakte klijenata i učinak poziva sa jasne kontrolne table.",
    tablistLabel: "Prikazi radnog prostora",
    tabs: [
      {
        id: "overview" as const,
        label: "Upravljanje pozivima i terminima",
        caption: "Pregledajte aktivnost poziva, predstojeće termine i stavke za obradu odmah po završetku razgovora.",
        alt: "RINGTOZ kontrolna tabla sa metrikama poziva, predstojećim terminima i nedavnim pozivima",
        icon: LayoutDashboard,
      },
      {
        id: "inbox" as const,
        label: "Transkripti i kontakti",
        caption: "Čitajte kompletne transkripte, preslušajte snimke i otvorite sačuvane podatke svakog klijenta.",
        alt: "RINGTOZ prijemno sanduče sa transkriptima poziva, snimcima i kontaktima",
        icon: Inbox,
      },
      {
        id: "knowledge" as const,
        label: "Znanje o poslovanju",
        caption: "Održavajte usluge, radno vreme, cenovnike i dokumente usklađenim za tačne odgovore.",
        alt: "RINGTOZ upravljanje znanjem sa sinhronizacijom sajta i poslovnim dokumentima",
        icon: BookOpen,
      },
      {
        id: "analytics" as const,
        label: "Poslovna analitika",
        caption: "Pratite broj poziva, zakazane termine i najopterećenije sate u toku nedelje.",
        alt: "RINGTOZ analitika sa pregledom obima poziva i rezultata zakazivanja",
        icon: BarChart3,
      },
    ],
  },
} satisfies Record<Locale, unknown>

function shotForTab(tab: TabId, locale: Locale) {
  if (tab === "overview") return dashboardShot(locale)
  return featureShot(tab, locale)
}

export function ProductShowcase({ locale }: { locale: Locale }) {
  const copy = showcaseCopy[locale]
  const [activeTab, setActiveTab] = useState<TabId>("overview")
  const selected = copy.tabs.find((tab) => tab.id === activeTab) ?? copy.tabs[0]
  if (!selected) return null

  return (
    <section className="section-spacing relative" id="product-showcase">
      <div className="mx-auto w-full max-w-site px-6">
        <SectionTitle
          centered
          eyebrow={eyebrow(locale, "home.showcase")}
          intro={copy.intro}
          className="max-w-3xl"
        >
          {copy.heading}
        </SectionTitle>

        {/* Glass tab switcher */}
        <div className="mt-10 flex justify-center">
          <div
            role="tablist"
            aria-label={copy.tablistLabel}
            className="glass-subtle inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl p-1.5 sm:rounded-full"
          >
            {copy.tabs.map((tab) => {
              const Icon = tab.icon
              const isSelected = tab.id === activeTab
              return (
                <button
                  key={tab.id}
                  id={`showcase-tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  aria-controls={`showcase-panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:rounded-full",
                    isSelected
                      ? "bg-white text-foreground shadow-sm ring-1 ring-slate-900/[0.06]"
                      : "text-muted-foreground hover:bg-white/50 hover:text-foreground"
                  )}
                >
                  <Icon
                    className={cn("size-4 shrink-0", isSelected ? "text-primary" : "text-muted-foreground")}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Active screenshot inside glass AppFrame */}
        <div
          id={`showcase-panel-${selected.id}`}
          role="tabpanel"
          aria-labelledby={`showcase-tab-${selected.id}`}
          className="mt-8"
        >
          <AppFrame>
            <Screenshot
              key={`${selected.id}-${locale}`}
              shot={shotForTab(selected.id, locale)}
              alt={selected.alt}
              priority={selected.id === "overview"}
            />
          </AppFrame>
          <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-relaxed text-muted-foreground">
            {selected.caption}
          </p>
        </div>
      </div>
    </section>
  )
}
