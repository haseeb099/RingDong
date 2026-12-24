import googleCalendarIcon from "@iconify-icons/logos/google-calendar-2020"
import instagramIcon from "@iconify-icons/logos/instagram-icon"
import openaiIcon from "@iconify-icons/logos/openai-icon"
import stripeIcon from "@iconify-icons/logos/stripe"
import twilioIcon from "@iconify-icons/logos/twilio-icon"
import zapierIcon from "@iconify-icons/logos/zapier-icon"
import { Icon } from "@iconify/react/offline"
import { CalendarDays, Cpu, MessageSquare, PhoneCall } from "lucide-react"

import { SectionTitle } from "@/marketing/components/system/SectionTitle"
import { localizeHref, type Locale } from "@/marketing/i18n"
import { eyebrow } from "@/marketing/lib/eyebrows"

const integrationsCopy = {
  en: {
    heading: "Connects with the tools your business already runs on",
    intro: "Sync appointments, connect phone carriers, trigger Zapier automations and manage settings through verified integrations.",
    categories: {
      calendar: "Calendar sync",
      telephony: "Carrier & voice",
      automation: "Automation",
      channel: "Messaging channel",
      billing: "Partner billing",
      agent: "AI & MCP",
    },
  },
  fr: {
    heading: "Connecté aux outils que votre entreprise utilise déjà",
    intro: "Synchronisez vos agendas, reliez votre téléphonie et déclenchez vos automatisations avec des intégrations vérifiées.",
    categories: {
      calendar: "Agenda",
      telephony: "Téléphonie et voix",
      automation: "Automatisation",
      channel: "Canal de messagerie",
      billing: "Facturation partenaire",
      agent: "IA et MCP",
    },
  },
  es: {
    heading: "Conectado con las herramientas que su negocio ya utiliza",
    intro: "Sincronice calendarios, conecte operadores telefónicos y active automatizaciones mediante integraciones verificadas.",
    categories: {
      calendar: "Calendario",
      telephony: "Telefonía y voz",
      automation: "Automatización",
      channel: "Canal de mensajería",
      billing: "Cobros de socios",
      agent: "IA y MCP",
    },
  },
  sr: {
    heading: "Povezan sa alatima koje Vaša firma već koristi",
    intro: "Sinhronizujte kalendare, povežite telefonske operatere i pokrenite automatizacije kroz proverene integracije.",
    categories: {
      calendar: "Kalendar",
      telephony: "Telefonija i glas",
      automation: "Automatizacija",
      channel: "Kanal poruka",
      billing: "Partnerska naplata",
      agent: "AI i MCP",
    },
  },
} satisfies Record<Locale, unknown>

export function IntegrationsSection({ locale = "en" }: { locale?: Locale }) {
  const copy = integrationsCopy[locale]
  const c = copy.categories

  const items = [
    {
      name: "Google Calendar",
      category: c.calendar,
      href: "/features/integrations/",
      logo: <Icon icon={googleCalendarIcon} className="size-6" id="int-gcal" ssr />,
    },
    {
      name: "Cal.com & Calendly",
      category: c.calendar,
      href: "/solutions/ai-appointment-scheduler/",
      logo: <CalendarDays className="size-5 text-primary" strokeWidth={1.85} aria-hidden="true" />,
    },
    {
      name: "Twilio Elastic SIP",
      category: c.telephony,
      href: "/solutions/ai-phone-answering/",
      logo: <Icon icon={twilioIcon} className="size-6" id="int-twilio" ssr />,
    },
    {
      name: "Telnyx Voice",
      category: c.telephony,
      href: "/solutions/ai-phone-answering/",
      logo: <PhoneCall className="size-5 text-primary" strokeWidth={1.85} aria-hidden="true" />,
    },
    {
      name: "Zapier",
      category: c.automation,
      href: "/features/integrations/",
      logo: <Icon icon={zapierIcon} className="size-6" id="int-zapier" ssr />,
    },
    {
      name: "Website Chat Widget",
      category: c.channel,
      href: "/features/",
      logo: <MessageSquare className="size-5 text-primary" strokeWidth={1.85} aria-hidden="true" />,
    },
    {
      name: "Instagram DMs",
      category: c.channel,
      href: "/features/integrations/",
      logo: <Icon icon={instagramIcon} className="size-6" id="int-instagram" ssr />,
    },
    {
      name: "OpenAI Realtime Voice",
      category: c.agent,
      href: "/solutions/ai-phone-answering/",
      logo: <Icon icon={openaiIcon} className="size-6" id="int-openai" ssr />,
    },
    {
      name: "Stripe Connect",
      category: c.billing,
      href: "/white-label/",
      logo: <Icon icon={stripeIcon} className="h-5 w-11" id="int-stripe" ssr />,
    },
    {
      name: "MCP Server",
      category: c.agent,
      href: "/features/mcp/",
      logo: <Cpu className="size-5 text-primary" strokeWidth={1.85} aria-hidden="true" />,
    },
  ]

  return (
    <section className="section-spacing" id="integrations">
      <div className="mx-auto max-w-site px-6">
        <SectionTitle
          centered
          eyebrow={eyebrow(locale, "home.integrations")}
          intro={copy.intro}
          className="max-w-3xl"
        >
          {copy.heading}
        </SectionTitle>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((item) => (
            <a
              key={item.name}
              href={localizeHref(locale, item.href)}
              className="glass-card glass-card-hover flex flex-col items-start justify-between gap-4 p-5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <span className="flex h-11 min-w-11 items-center justify-center rounded-xl border border-slate-900/[0.06] bg-white px-2.5 shadow-2xs">
                {item.logo}
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">{item.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{item.category}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
