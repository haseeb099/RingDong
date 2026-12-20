import {
  Building2,
  ChevronRight,
  CloudHail,
  DoorOpen,
  Hammer,
  HardHat,
  KeyRound,
  Scissors,
  Stethoscope,
  WashingMachine,
  Wind,
  Wrench,
  Zap,
} from "lucide-react"

import { SectionTitle } from "@/marketing/components/system/SectionTitle"
import { localizeHref, type Locale } from "@/marketing/i18n"
import { eyebrow } from "@/marketing/lib/eyebrows"

// Titles name the search each page targets, so the homepage passes that
// context to the trade pages. Icons match the navbar's trade menu.
const trades = [
  {
    href: "/solutions/ai-receptionist-for-plumbers/",
    icon: Wrench,
    en: [
      "Plumbing answering service",
      "Burst pipes, sewage backups, and drain bookings",
    ],
    fr: ["Plomberie", "Dégâts d’eau, refoulements et débouchage"],
    es: [
      "Plomería",
      "Tuberías rotas, desbordes de aguas residuales y destapes",
    ],
    sr: [
      "Vodoinstalateri",
      "Pukle cevi, izlivanje kanalizacije i odgušivanje odvoda",
    ],
  },
  {
    href: "/solutions/ai-receptionist-for-hvac/",
    icon: Wind,
    en: [
      "HVAC answering service",
      "No-heat emergencies and heat-wave overflow",
    ],
    fr: [
      "Chauffage et climatisation",
      "Pannes de chauffage et pics de canicule",
    ],
    es: [
      "Calefacción y aire acondicionado",
      "Averías de calefacción y picos por olas de calor",
    ],
    sr: [
      "Grejanje i klimatizacija",
      "Kvarovi grejanja i gužve tokom toplotnih talasa",
    ],
  },
  {
    href: "/solutions/ai-receptionist-for-electricians/",
    icon: Zap,
    en: [
      "Electrician answering service",
      "Hazard calls, panel upgrades, and EV chargers",
    ],
    fr: ["Électriciens", "Appels à risque, panneaux et bornes de recharge"],
    es: [
      "Electricistas",
      "Riesgos eléctricos, tableros y cargadores para autos eléctricos",
    ],
    sr: [
      "Električari",
      "Opasni kvarovi, razvodne table i punjači za električna vozila",
    ],
  },
  {
    href: "/solutions/roofing-answering-service/",
    icon: CloudHail,
    en: [
      "Roofing answering service",
      "Storm surges, active leaks, and inspections",
    ],
    fr: ["Toiture", "Tempêtes, fuites actives et inspections"],
    es: ["Techado", "Tormentas, goteras activas e inspecciones"],
    sr: ["Krovopokrivači", "Oluje, aktivna curenja i pregledi krova"],
  },
  {
    href: "/solutions/property-management-answering-service/",
    icon: Building2,
    en: [
      "Property management answering service",
      "After-hours maintenance and showing requests",
    ],
    fr: [
      "Gestion immobilière",
      "Entretien hors horaires et demandes de visite",
    ],
    es: [
      "Administración de propiedades",
      "Mantenimiento fuera de horario y solicitudes de visitas",
    ],
    sr: [
      "Upravljanje nekretninama",
      "Održavanje van radnog vremena i zahtevi za razgledanje",
    ],
  },
  {
    href: "/solutions/after-hours-answering-service-for-contractors/",
    icon: HardHat,
    en: ["Contractor answering service", "Job-site emergencies after hours"],
    fr: ["Entrepreneurs", "Urgences de chantier hors horaires"],
    es: ["Contratistas", "Emergencias en obra fuera de horario"],
    sr: ["Izvođači radova", "Hitni slučajevi na gradilištu van radnog vremena"],
  },
  {
    href: "/solutions/ai-receptionist-for-dental-offices/",
    icon: Stethoscope,
    en: [
      "Dental answering service",
      "New patients, recalls, and dental emergencies",
    ],
    fr: ["Cliniques dentaires", "Nouveaux patients, rappels et urgences"],
    es: [
      "Consultorios dentales",
      "Pacientes nuevos, recordatorios y urgencias dentales",
    ],
    sr: [
      "Stomatološke ordinacije",
      "Novi pacijenti, kontrolni pregledi i hitni slučajevi",
    ],
  },
  {
    href: "/solutions/ai-receptionist-for-salons-and-spas/",
    icon: Scissors,
    en: [
      "Salon and spa answering service",
      "Bookings and reschedules while you're with a client",
    ],
    fr: ["Salons et spas", "Rendez-vous et reports pendant vos soins"],
    es: [
      "Salones y spas",
      "Reservas y cambios de cita mientras atiende a un cliente",
    ],
    sr: [
      "Saloni i spa centri",
      "Zakazivanje i pomeranje termina dok ste sa klijentom",
    ],
  },
  {
    href: "/solutions/ai-receptionist-for-garage-door-repair/",
    icon: DoorOpen,
    en: ["Garage door repair", "Broken springs and doors stuck shut"],
    fr: ["Portes de garage", "Ressorts brisés et portes bloquées"],
    es: ["Puertas de garaje", "Resortes rotos y puertas atascadas"],
    sr: ["Garažna vrata", "Pukle opruge i zaglavljena vrata"],
  },
  {
    href: "/solutions/ai-receptionist-for-appliance-repair/",
    icon: WashingMachine,
    en: [
      "Appliance repair",
      "Repair bookings with the brand and model attached",
    ],
    fr: [
      "Réparation d’électroménagers",
      "Rendez-vous avec la marque et le modèle",
    ],
    es: [
      "Reparación de electrodomésticos",
      "Reservas de reparación con la marca y el modelo",
    ],
    sr: [
      "Servis kućnih aparata",
      "Zakazani servisi sa markom i modelom uređaja",
    ],
  },
  {
    href: "/solutions/ai-receptionist-for-restoration-companies/",
    icon: Hammer,
    en: ["Restoration", "Flooding, fire, and mold calls at any hour"],
    fr: [
      "Restauration après sinistre",
      "Inondations, incendies et moisissures",
    ],
    es: [
      "Restauración de daños",
      "Inundaciones, incendios y moho a cualquier hora",
    ],
    sr: ["Sanacija šteta", "Poplave, požari i buđ u bilo koje doba"],
  },
  {
    href: "/solutions/ai-receptionist-for-locksmiths/",
    icon: KeyRound,
    en: ["Locksmiths", "Lockouts, rekeys, and key replacements"],
    fr: ["Serruriers", "Portes verrouillées, changements de serrure et clés"],
    es: [
      "Cerrajeros",
      "Aperturas de puertas, cambios de cilindro y copias de llaves",
    ],
    sr: ["Bravari", "Zaključana vrata, zamena cilindra i izrada ključeva"],
  },
]

const copyByLocale = {
  en: {
    heading: "Dedicated workflows by trade",
    intro:
      "Explore how RINGTOZ handles urgent dispatches, estimates and appointment bookings for specialized service businesses.",
  },
  fr: {
    heading: "Parcours dédiés par métier",
    intro:
      "Voyez comment RINGTOZ traite les urgences, les rendez-vous et les demandes de devis dans votre métier.",
  },
  es: {
    heading: "Flujos especializados por oficio",
    intro:
      "Vea cómo RINGTOZ gestiona urgencias, reservas y presupuestos para cada tipo de servicio.",
  },
  sr: {
    heading: "Prilagođeni tokovi po zanatu i struci",
    intro:
      "Pogledajte kako RINGTOZ rešava hitne pozive, zakazivanja i upite za ponude u Vašoj delatnosti.",
  },
}

export function TradeLinks({ locale = "en" }: { locale?: Locale }) {
  const copy = copyByLocale[locale]
  return (
    <section className="section-spacing pt-4" id="by-trade">
      <div className="mx-auto max-w-site px-6">
        <SectionTitle eyebrow={eyebrow(locale, "home.byTrade")} intro={copy.intro} className="max-w-3xl">
          {copy.heading}
        </SectionTitle>

        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {trades.map((trade) => {
            const [title, detail] = trade[locale]
            const Icon = trade.icon
            return (
              <li key={trade.href}>
                <a
                  href={localizeHref(locale, trade.href)}
                  className="glass-card glass-card-hover group flex h-full items-start justify-between gap-3.5 p-4.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/12 bg-primary/[0.06] text-primary">
                      <Icon className="size-4" strokeWidth={1.85} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.9375rem] font-semibold text-foreground">{title}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{detail}</span>
                    </span>
                  </span>
                  <ChevronRight
                    className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
