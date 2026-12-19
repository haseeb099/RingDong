import {
  ArrowRight,
  ArrowRightLeft,
  BarChart3,
  BookOpen,
  CalendarCheck,
  FileText,
  Globe,
  MessageSquare,
  Phone,
  Tag,
  type LucideIcon,
} from "lucide-react"

import { ProductScene } from "@/marketing/components/scenes/ProductScenes"
import { IconTile } from "@/marketing/components/system/IconCards"
import { SectionTitle } from "@/marketing/components/system/SectionTitle"
import { localizeHref, type Locale } from "@/marketing/i18n"
import { eyebrow } from "@/marketing/lib/eyebrows"
import { cn } from "@/marketing/lib/utils"

type BentoItem = {
  title: string
  description: string
  href: string
  icon: LucideIcon
  span: string
  scene?: "callCapture" | "booking"
}

const bentoCopy = {
  en: {
    heading: "Built for every customer conversation",
    intro: "Phone answering, calendar scheduling, website chat and call routing share the same business knowledge and rules.",
    explore: "Learn more",
    items: [
      {
        title: "AI phone answering",
        description: "Pick up every inbound call right away, or cover busy lines and after-hours calls with a dedicated number or call forwarding.",
        href: "/solutions/ai-phone-answering/",
        icon: Phone,
        span: "lg:col-span-7",
        scene: "callCapture",
      },
      {
        title: "Appointment scheduling",
        description: "Check real-time availability in Google Calendar, Cal.com, Calendly or your built-in schedule, book the slot and text a confirmation.",
        href: "/solutions/ai-appointment-scheduler/",
        icon: CalendarCheck,
        span: "lg:col-span-5",
        scene: "booking",
      },
      {
        title: "Website chat",
        description: "Add the lightweight chat widget to your site so visitors get instant answers and bookings from the same receptionist.",
        href: "/features/",
        icon: MessageSquare,
        span: "lg:col-span-4",
      },
      {
        title: "Call transfers",
        description: "Route urgent or sensitive calls directly to your team with the caller's reason captured in the transcript.",
        href: "/features/call-transfers/",
        icon: ArrowRightLeft,
        span: "lg:col-span-4",
      },
      {
        title: "Business knowledge",
        description: "Import your website, upload PDFs and add services, pricing and policies. RINGTOZ refreshes your website pages weekly.",
        href: "/features/knowledge/",
        icon: BookOpen,
        span: "lg:col-span-4",
      },
      {
        title: "Multilingual conversations",
        description: "Open calls in your preferred language and switch naturally when callers speak Spanish, French, German, Portuguese and more.",
        href: "/features/voices-and-languages/",
        icon: Globe,
        span: "lg:col-span-4",
      },
      {
        title: "Call history & transcripts",
        description: "Search audio recordings, full transcripts, structured summaries and caller contact profiles in one inbox.",
        href: "/features/inbox/",
        icon: FileText,
        span: "lg:col-span-4",
      },
      {
        title: "Business analytics",
        description: "Monitor call volume, answered calls, booked appointments and follow-up actions over any date range.",
        href: "/features/analytics/",
        icon: BarChart3,
        span: "lg:col-span-4",
      },
      {
        title: "White-label capabilities",
        description: "Agencies and SaaS providers can offer RINGTOZ under their own domain, brand identity and Stripe Connect billing.",
        href: "/white-label/",
        icon: Tag,
        span: "lg:col-span-12",
      },
    ] satisfies BentoItem[],
  },
  fr: {
    heading: "Conçu pour chaque conversation client",
    intro: "Réponse téléphonique, prise de rendez-vous, chat web et transferts partagent les mêmes règles et connaissances métier.",
    explore: "En savoir plus",
    items: [
      {
        title: "Réponse téléphonique IA",
        description: "Décrochez chaque appel entrant immédiatement, ou couvrez les lignes occupées et les appels hors horaires.",
        href: "/solutions/ai-phone-answering/",
        icon: Phone,
        span: "lg:col-span-7",
        scene: "callCapture",
      },
      {
        title: "Planification de rendez-vous",
        description: "Vérifiez vos disponibilités sur Google Calendar, Cal.com, Calendly ou l'agenda intégré, réservez et confirmez par SMS.",
        href: "/solutions/ai-appointment-scheduler/",
        icon: CalendarCheck,
        span: "lg:col-span-5",
        scene: "booking",
      },
      {
        title: "Chat sur votre site web",
        description: "Intégrez le widget de discussion sur votre site pour répondre aux visiteurs avec le même réceptionniste IA.",
        href: "/features/",
        icon: MessageSquare,
        span: "lg:col-span-4",
      },
      {
        title: "Transferts d'appels",
        description: "Transférez les urgences au numéro de votre choix avec le motif consigné dans la transcription.",
        href: "/features/call-transfers/",
        icon: ArrowRightLeft,
        span: "lg:col-span-4",
      },
      {
        title: "Connaissances métier",
        description: "Importez votre site web, vos fichiers PDF, vos services et vos tarifs. RINGTOZ relit votre site chaque semaine.",
        href: "/features/knowledge/",
        icon: BookOpen,
        span: "lg:col-span-4",
      },
      {
        title: "Conversations multilingues",
        description: "Accueillez dans votre langue principale et passez naturellement à la langue parlée par l'appelant.",
        href: "/features/voices-and-languages/",
        icon: Globe,
        span: "lg:col-span-4",
      },
      {
        title: "Historique et transcriptions",
        description: "Retrouvez enregistrements audio, transcriptions complètes, résumés et fiches contacts au même endroit.",
        href: "/features/inbox/",
        icon: FileText,
        span: "lg:col-span-4",
      },
      {
        title: "Statistiques et suivi",
        description: "Suivez le volume d'appels, les rendez-vous réservés et les demandes nécessitant un rappel.",
        href: "/features/analytics/",
        icon: BarChart3,
        span: "lg:col-span-4",
      },
      {
        title: "Plateforme en marque blanche",
        description: "Les agences revendent RINGTOZ sous leur propre domaine, leur marque et leur facturation Stripe Connect.",
        href: "/white-label/",
        icon: Tag,
        span: "lg:col-span-12",
      },
    ] satisfies BentoItem[],
  },
  es: {
    heading: "Diseñado para cada conversación con sus clientes",
    intro: "Atención telefónica, agenda de citas, chat web y desvíos comparten el mismo conocimiento y reglas de su negocio.",
    explore: "Más información",
    items: [
      {
        title: "Atención telefónica con IA",
        description: "Conteste cada llamada al instante o cubra líneas ocupadas y horarios nocturnos con desvío o número local.",
        href: "/solutions/ai-phone-answering/",
        icon: Phone,
        span: "lg:col-span-7",
        scene: "callCapture",
      },
      {
        title: "Agenda de citas",
        description: "Consulte disponibilidad en Google Calendar, Cal.com, Calendly o su agenda integrada, reserve y envíe confirmación por SMS.",
        href: "/solutions/ai-appointment-scheduler/",
        icon: CalendarCheck,
        span: "lg:col-span-5",
        scene: "booking",
      },
      {
        title: "Chat para sitio web",
        description: "Añada el widget de chat a su web para responder consultas y agendar citas con la misma recepcionista.",
        href: "/features/",
        icon: MessageSquare,
        span: "lg:col-span-4",
      },
      {
        title: "Transferencia de llamadas",
        description: "Envíe llamadas urgentes a su equipo con el motivo registrado claramente en la transcripción.",
        href: "/features/call-transfers/",
        icon: ArrowRightLeft,
        span: "lg:col-span-4",
      },
      {
        title: "Conocimiento del negocio",
        description: "Importe su sitio web, suba archivos PDF y agregue servicios, precios y políticas actualizados cada semana.",
        href: "/features/knowledge/",
        icon: BookOpen,
        span: "lg:col-span-4",
      },
      {
        title: "Conversaciones multilingües",
        description: "Inicie la llamada en su idioma principal y cambie con naturalidad al idioma que hable el cliente.",
        href: "/features/voices-and-languages/",
        icon: Globe,
        span: "lg:col-span-4",
      },
      {
        title: "Historial y transcripciones",
        description: "Busque grabaciones, transcripciones completas, resúmenes y perfiles de contacto en una sola bandeja.",
        href: "/features/inbox/",
        icon: FileText,
        span: "lg:col-span-4",
      },
      {
        title: "Analítica del negocio",
        description: "Mida el volumen de llamadas, las citas confirmadas y las horas de mayor actividad.",
        href: "/features/analytics/",
        icon: BarChart3,
        span: "lg:col-span-4",
      },
      {
        title: "Capacidades de marca blanca",
        description: "Las agencias ofrecen RINGTOZ con su propio dominio, marca y cobros directos mediante Stripe Connect.",
        href: "/white-label/",
        icon: Tag,
        span: "lg:col-span-12",
      },
    ] satisfies BentoItem[],
  },
  sr: {
    heading: "Napravljen za svaki razgovor sa klijentima",
    intro: "Odgovaranje na pozive, zakazivanje termina, čet na sajtu i preusmeravanje dele isto poslovno znanje i pravila.",
    explore: "Saznajte više",
    items: [
      {
        title: "AI javljanje na telefon",
        description: "Preuzmite svaki dolazni poziv odmah ili pokrijte zauzete linije i pozive van radnog vremena.",
        href: "/solutions/ai-phone-answering/",
        icon: Phone,
        span: "lg:col-span-7",
        scene: "callCapture",
      },
      {
        title: "Zakazivanje termina",
        description: "Proverite slobodne termine u servisima Google Calendar, Cal.com, Calendly ili ugrađenom kalendaru uz SMS potvrdu.",
        href: "/solutions/ai-appointment-scheduler/",
        icon: CalendarCheck,
        span: "lg:col-span-5",
        scene: "booking",
      },
      {
        title: "Čet na veb-sajtu",
        description: "Postavite vidžet za čet na sajt kako bi posetioci dobijali odgovore i zakazivali termine preko istog AI recepcionera.",
        href: "/features/",
        icon: MessageSquare,
        span: "lg:col-span-4",
      },
      {
        title: "Preusmeravanje poziva",
        description: "Prebacite hitne ili osetljive pozive svom timu uz razlog poziva sačuvan u transkriptu.",
        href: "/features/call-transfers/",
        icon: ArrowRightLeft,
        span: "lg:col-span-4",
      },
      {
        title: "Poslovno znanje",
        description: "Uvezite sajt, dodajte PDF dokumenta, usluge, cene i pravila. RINGTOZ svake nedelje osvežava podatke sa sajta.",
        href: "/features/knowledge/",
        icon: BookOpen,
        span: "lg:col-span-4",
      },
      {
        title: "Višejezični razgovori",
        description: "Započnite poziv na podrazumevanom jeziku firme i prirodno pređite na jezik kojim govori klijent.",
        href: "/features/voices-and-languages/",
        icon: Globe,
        span: "lg:col-span-4",
      },
      {
        title: "Istorija poziva i transkripti",
        description: "Pretražujte audio snimke, kompletne transkripte, rezimee i kontakte pozivalaca na jednom mestu.",
        href: "/features/inbox/",
        icon: FileText,
        span: "lg:col-span-4",
      },
      {
        title: "Poslovna analitika",
        description: "Pratite obim poziva, procenat odgovorenih poziva, zakazane termine i stavke za povratni kontakt.",
        href: "/features/analytics/",
        icon: BarChart3,
        span: "lg:col-span-4",
      },
      {
        title: "White-label mogućnosti",
        description: "Agencije i partneri mogu nuditi RINGTOZ pod sopstvenim domenom, brendom i Stripe Connect naplatom.",
        href: "/white-label/",
        icon: Tag,
        span: "lg:col-span-12",
      },
    ] satisfies BentoItem[],
  },
} satisfies Record<Locale, unknown>

type FeatureGridProps = {
  locale?: Locale
}

export function FeatureGrid({ locale = "en" }: FeatureGridProps) {
  const copy = bentoCopy[locale]

  return (
    <section className="section-spacing" id="features">
      <div className="mx-auto max-w-site px-6">
        <SectionTitle
          centered
          eyebrow={eyebrow(locale, "home.features")}
          intro={copy.intro}
          className="max-w-3xl"
        >
          {copy.heading}
        </SectionTitle>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
          {copy.items.map((item) => {
            const isWideBanner = item.span === "lg:col-span-12"
            return (
              <a
                key={item.href}
                href={localizeHref(locale, item.href)}
                className={cn(
                  "glass-card glass-card-hover group relative flex flex-col justify-between overflow-hidden p-6 md:p-7",
                  item.span,
                  isWideBanner && "md:col-span-2 lg:flex-row lg:items-center lg:gap-8"
                )}
              >
                <div className={cn("min-w-0", isWideBanner && "lg:max-w-2xl")}>
                  <div className="flex items-center justify-between gap-3">
                    <IconTile icon={item.icon} />
                    {!isWideBanner && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors group-hover:text-primary">
                        {copy.explore}
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  <h3 className="card-heading mt-5">{item.title}</h3>
                  <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>

                {item.scene ? (
                  <div className="relative mt-6 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-900/[0.06] bg-gradient-to-br from-[#F5F7FC] via-white to-indigo-50/50">
                    <ProductScene name={item.scene} locale={locale} fit="card" neutral />
                  </div>
                ) : isWideBanner ? (
                  <span className="mt-5 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/20 bg-primary/[0.06] px-4 py-2 text-sm font-medium text-primary transition-colors group-hover:bg-primary group-hover:text-white lg:mt-0">
                    {copy.explore}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                ) : null}
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
