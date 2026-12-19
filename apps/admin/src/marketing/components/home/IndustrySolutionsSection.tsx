import {
  ArrowRight,
  Building2,
  CalendarCheck,
  HeartPulse,
  Home,
  Scissors,
  Stethoscope,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react"

import { Illustration } from "@/marketing/components/system/art"
import { SectionTitle } from "@/marketing/components/system/SectionTitle"
import { localizeHref, type Locale } from "@/marketing/i18n"
import { eyebrow } from "@/marketing/lib/eyebrows"

type IndustryCard = {
  title: string
  description: string
  href: string
  icon: LucideIcon
  sampleService: string
  sampleStatus: string
  accentFrom: string
  accentTo: string
}

const industriesCopy = {
  en: {
    heading: "Tailored for the way your business welcomes customers",
    intro: "From medical practices and salons to home service fleets and hospitality venues, RINGTOZ adapts to your schedule and intake questions.",
    exploreAll: "View all industry solutions",
    learnMore: "Explore solution",
    cards: [
      {
        title: "Healthcare clinics",
        description: "Answer patient scheduling calls, verify visit type and route urgent clinical enquiries to on-call staff.",
        href: "/solutions/ai-appointment-scheduler/",
        icon: HeartPulse,
        sampleService: "New patient consultation",
        sampleStatus: "Thu · 10:15 AM booked",
        accentFrom: "from-indigo-500/16",
        accentTo: "to-cyan-500/14",
      },
      {
        title: "Dental practices",
        description: "Schedule hygiene recalls, new patient exams and emergency toothache visits while your front desk checks in patients.",
        href: "/solutions/ai-receptionist-for-dental-offices/",
        icon: Stethoscope,
        sampleService: "Hygiene & exam visit",
        sampleStatus: "Tue · 2:00 PM confirmed",
        accentFrom: "from-cyan-500/16",
        accentTo: "to-indigo-500/12",
      },
      {
        title: "Salons and spas",
        description: "Book cuts, color sessions and treatments without interrupting appointments at the chair or treatment room.",
        href: "/solutions/ai-receptionist-for-salons-and-spas/",
        icon: Scissors,
        sampleService: "Cut & blowout · 60 min",
        sampleStatus: "Fri · 4:30 PM reserved",
        accentFrom: "from-violet-500/16",
        accentTo: "to-indigo-500/12",
      },
      {
        title: "Home services",
        description: "Capture service addresses, issue details and dispatch windows for plumbing, HVAC, electrical and repair crews.",
        href: "/solutions/ai-receptionist-for-home-services/",
        icon: Home,
        sampleService: "Dispatch window scheduled",
        sampleStatus: "Address & issue logged",
        accentFrom: "from-indigo-500/16",
        accentTo: "to-sky-500/14",
      },
      {
        title: "Professional services",
        description: "Qualify new client consultations, manage property enquiries and send clear call summaries to advisors.",
        href: "/solutions/property-management-answering-service/",
        icon: Building2,
        sampleService: "Advisory intake call",
        sampleStatus: "Summary sent to team",
        accentFrom: "from-slate-500/14",
        accentTo: "to-indigo-500/14",
      },
      {
        title: "Hospitality & dining",
        description: "Answer hours, group booking enquiries, private event questions and evening overflow during peak service.",
        href: "/solutions/after-hours-answering-service/",
        icon: UtensilsCrossed,
        sampleService: "Evening table & event enquiry",
        sampleStatus: "Answered during dinner rush",
        accentFrom: "from-violet-500/14",
        accentTo: "to-cyan-500/14",
      },
    ] satisfies IndustryCard[],
  },
  fr: {
    heading: "Adapté à la façon dont votre établissement accueille ses clients",
    intro: "Des cliniques et salons aux entreprises d'intervention et à l'hôtellerie, RINGTOZ s'adapte à vos horaires et à vos questions d'accueil.",
    exploreAll: "Voir toutes les solutions",
    learnMore: "Découvrir",
    cards: [
      {
        title: "Cliniques de santé",
        description: "Gérez les prises de rendez-vous patients, identifiez le motif de visite et transférez les urgences à votre équipe.",
        href: "/solutions/ai-appointment-scheduler/",
        icon: HeartPulse,
        sampleService: "Consultation nouveau patient",
        sampleStatus: "Jeu. · 10 h 15 confirmé",
        accentFrom: "from-indigo-500/16",
        accentTo: "to-cyan-500/14",
      },
      {
        title: "Cabinets dentaires",
        description: "Planifiez détartrages, bilans et urgences dentaires pendant que votre accueil reçoit les patients sur place.",
        href: "/solutions/ai-receptionist-for-dental-offices/",
        icon: Stethoscope,
        sampleService: "Contrôle et détartrage",
        sampleStatus: "Mar. · 14 h 00 réservé",
        accentFrom: "from-cyan-500/16",
        accentTo: "to-indigo-500/12",
      },
      {
        title: "Salons et spas",
        description: "Réservez coupes, soins et massages sans interrompre vos prestations auprès de vos clients.",
        href: "/solutions/ai-receptionist-for-salons-and-spas/",
        icon: Scissors,
        sampleService: "Coupe et soin · 60 min",
        sampleStatus: "Ven. · 16 h 30 confirmé",
        accentFrom: "from-violet-500/16",
        accentTo: "to-indigo-500/12",
      },
      {
        title: "Services à domicile",
        description: "Notez l'adresse, la panne et le créneau d'intervention pour la plomberie, le CVC et l'électricité.",
        href: "/solutions/ai-receptionist-for-home-services/",
        icon: Home,
        sampleService: "Créneau d'intervention fixé",
        sampleStatus: "Adresse et motif enregistrés",
        accentFrom: "from-indigo-500/16",
        accentTo: "to-sky-500/14",
      },
      {
        title: "Services professionnels",
        description: "Qualifiez les demandes de consultation, gérez les appels immobiliers et transmettez des résumés précis.",
        href: "/solutions/property-management-answering-service/",
        icon: Building2,
        sampleService: "Qualification nouveau dossier",
        sampleStatus: "Résumé transmis à l'équipe",
        accentFrom: "from-slate-500/14",
        accentTo: "to-indigo-500/14",
      },
      {
        title: "Restauration et hôtellerie",
        description: "Répondez aux questions d'horaires, réservations de groupe et demandes du soir pendant le coup de feu.",
        href: "/solutions/after-hours-answering-service/",
        icon: UtensilsCrossed,
        sampleService: "Demande groupe et horaires",
        sampleStatus: "Répondu pendant le service",
        accentFrom: "from-violet-500/14",
        accentTo: "to-cyan-500/14",
      },
    ] satisfies IndustryCard[],
  },
  es: {
    heading: "Adaptado a la forma en que su negocio recibe a cada cliente",
    intro: "Desde clínicas y salones hasta servicios del hogar y hospitalidad, RINGTOZ se ajusta a su agenda y preguntas de recepción.",
    exploreAll: "Ver todas las soluciones",
    learnMore: "Explorar solución",
    cards: [
      {
        title: "Clínicas de salud",
        description: "Atienda solicitudes de citas médicas, identifique el tipo de consulta y derive urgencias al personal de guardia.",
        href: "/solutions/ai-appointment-scheduler/",
        icon: HeartPulse,
        sampleService: "Consulta de nuevo paciente",
        sampleStatus: "Jue. · 10:15 confirmada",
        accentFrom: "from-indigo-500/16",
        accentTo: "to-cyan-500/14",
      },
      {
        title: "Clínicas dentales",
        description: "Agende limpiezas, revisiones y urgencias dentales mientras su recepción atiende en el mostrador.",
        href: "/solutions/ai-receptionist-for-dental-offices/",
        icon: Stethoscope,
        sampleService: "Limpieza y revisión",
        sampleStatus: "Mar. · 14:00 reservada",
        accentFrom: "from-cyan-500/16",
        accentTo: "to-indigo-500/12",
      },
      {
        title: "Salones y spas",
        description: "Reserve cortes, color y tratamientos sin interrumpir el servicio con el cliente que tiene delante.",
        href: "/solutions/ai-receptionist-for-salons-and-spas/",
        icon: Scissors,
        sampleService: "Corte y tratamiento · 60 min",
        sampleStatus: "Vie. · 16:30 reservada",
        accentFrom: "from-violet-500/16",
        accentTo: "to-indigo-500/12",
      },
      {
        title: "Servicios del hogar",
        description: "Registre dirección, avería y ventana de visita para plomería, climatización, electricidad y reparaciones.",
        href: "/solutions/ai-receptionist-for-home-services/",
        icon: Home,
        sampleService: "Visita técnica agendada",
        sampleStatus: "Dirección y motivo anotados",
        accentFrom: "from-indigo-500/16",
        accentTo: "to-sky-500/14",
      },
      {
        title: "Servicios profesionales",
        description: "Califique consultas de nuevos clientes, atienda inquilinos y envíe resúmenes ordenados a su equipo.",
        href: "/solutions/property-management-answering-service/",
        icon: Building2,
        sampleService: "Consulta inicial calificada",
        sampleStatus: "Resumen enviado al equipo",
        accentFrom: "from-slate-500/14",
        accentTo: "to-indigo-500/14",
      },
      {
        title: "Restaurantes y hospitalidad",
        description: "Responda dudas sobre horarios, grupos, eventos privados y llamadas nocturnas durante las horas punta.",
        href: "/solutions/after-hours-answering-service/",
        icon: UtensilsCrossed,
        sampleService: "Consulta de grupo y evento",
        sampleStatus: "Atendida en hora punta",
        accentFrom: "from-violet-500/14",
        accentTo: "to-cyan-500/14",
      },
    ] satisfies IndustryCard[],
  },
  sr: {
    heading: "Prilagođen načinu na koji Vaša firma dočekuje klijente",
    intro: "Od ordinacija i salona do kućnih servisa i ugostiteljstva, RINGTOZ prati Vaš raspored i pitanja pri prijemu.",
    exploreAll: "Pogledajte sva rešenja",
    learnMore: "Pogledajte rešenje",
    cards: [
      {
        title: "Zdravstvene klinike",
        description: "Primajte pozive za zakazivanje pregleda, zabeležite vrstu posete i preusmerite hitne slučajeve dežurnom timu.",
        href: "/solutions/ai-appointment-scheduler/",
        icon: HeartPulse,
        sampleService: "Pregled novog pacijenta",
        sampleStatus: "Čet · 10:15 potvrđeno",
        accentFrom: "from-indigo-500/16",
        accentTo: "to-cyan-500/14",
      },
      {
        title: "Stomatološke ordinacije",
        description: "Zakazujte kontrole, prve preglede i hitne intervencije dok recepcija prima pacijente u ordinaciji.",
        href: "/solutions/ai-receptionist-for-dental-offices/",
        icon: Stethoscope,
        sampleService: "Pregled i čišćenje kamenca",
        sampleStatus: "Uto · 14:00 zakazano",
        accentFrom: "from-cyan-500/16",
        accentTo: "to-indigo-500/12",
      },
      {
        title: "Saloni i spa centri",
        description: "Rezervišite šišanje, tretmane i masaže bez prekidanja rada sa klijentom u salonu.",
        href: "/solutions/ai-receptionist-for-salons-and-spas/",
        icon: Scissors,
        sampleService: "Tretman i feniranje · 60 min",
        sampleStatus: "Pet · 16:30 rezervisano",
        accentFrom: "from-violet-500/16",
        accentTo: "to-indigo-500/12",
      },
      {
        title: "Kućne usluge i servisi",
        description: "Zabeležite adresu, opis kvara i termin dolaska za vodoinstalatere, klimatizaciju i električare.",
        href: "/solutions/ai-receptionist-for-home-services/",
        icon: Home,
        sampleService: "Termin izlaska na teren",
        sampleStatus: "Adresa i kvar zabeleženi",
        accentFrom: "from-indigo-500/16",
        accentTo: "to-sky-500/14",
      },
      {
        title: "Stručne usluge i nekretnine",
        description: "Prihvatite upite novih klijenata, pozive stanara i pošaljite pregledan rezime svakom savetniku.",
        href: "/solutions/property-management-answering-service/",
        icon: Building2,
        sampleService: "Uvodne konsultacije",
        sampleStatus: "Rezime poslat timu",
        accentFrom: "from-slate-500/14",
        accentTo: "to-indigo-500/14",
      },
      {
        title: "Ugostiteljstvo i restorani",
        description: "Odgovorite na pitanja o radnom vremenu, grupnim posetama i proslavama tokom najveće gužve.",
        href: "/solutions/after-hours-answering-service/",
        icon: UtensilsCrossed,
        sampleService: "Upit za grupu i događaj",
        sampleStatus: "Odgovoreno tokom smene",
        accentFrom: "from-violet-500/14",
        accentTo: "to-cyan-500/14",
      },
    ] satisfies IndustryCard[],
  },
} satisfies Record<Locale, unknown>

export function IndustrySolutionsSection({ locale = "en" }: { locale?: Locale }) {
  const copy = industriesCopy[locale]

  return (
    <section className="section-spacing" id="industries">
      <div className="mx-auto max-w-site px-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionTitle
            eyebrow={eyebrow(locale, "home.industries")}
            intro={copy.intro}
            className="max-w-3xl"
          >
            {copy.heading}
          </SectionTitle>
          <a
            href={localizeHref(locale, "/solutions/")}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/80 px-4 py-2 text-sm font-medium text-foreground shadow-2xs transition-colors hover:border-primary/30 hover:text-primary"
          >
            {copy.exploreAll}
            <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {copy.cards.map((card) => {
            const Icon = card.icon
            return (
              <a
                key={card.title}
                href={localizeHref(locale, card.href)}
                className="glass-card glass-card-hover group flex flex-col overflow-hidden"
              >
                {/* Bespoke architectural glass preview header */}
                <Illustration
                  className={`relative flex h-44 flex-col justify-between overflow-hidden border-b border-slate-900/[0.06] bg-gradient-to-br ${card.accentFrom} via-white/80 ${card.accentTo} p-5`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-xl border border-white/90 bg-white/90 text-primary shadow-2xs">
                      <Icon className="size-5" strokeWidth={1.85} />
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/90 bg-white/85 px-2.5 py-1 text-[0.6875rem] font-medium text-[#15803D] shadow-2xs">
                      <CalendarCheck className="size-3.5" />
                      {card.sampleStatus}
                    </span>
                  </div>

                  <div className="rounded-xl border border-white/90 bg-white/88 px-3.5 py-2.5 shadow-xs backdrop-blur-md">
                    <p className="truncate text-xs font-semibold text-foreground">{card.sampleService}</p>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <span className="h-1.5 w-12 rounded-full bg-primary/25" />
                      <span className="h-1.5 w-8 rounded-full bg-cyan-500/30" />
                      <span className="h-1.5 w-5 rounded-full bg-emerald-500/35" />
                    </div>
                  </div>
                </Illustration>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="card-heading">{card.title}</h3>
                    <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-muted-foreground">
                      {card.description}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                    {copy.learnMore}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
