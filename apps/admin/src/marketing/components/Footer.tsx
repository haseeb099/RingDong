import discordIcon from "@iconify-icons/logos/discord-icon"
import { RingtozLogo } from "@/marketing/components/system/RingtozLogo"
import { Icon } from "@iconify/react/offline"
import { Separator } from "@/marketing/components/ui/separator"
import {
  languageSwitcherLinks,
  localizeHref,
  localizePath,
  type Locale,
} from "@/marketing/i18n"
import { MARKETING_BRAND, MARKETING_TAGLINE } from "@/marketing/lib/brand"

const footerCopy = {
  en: {
    product: "Product",
    features: "Features",
    howItWorks: "How it works",
    phoneAnswering: "AI phone answering",
    scheduler: "Appointment scheduler",
    pricing: "Pricing",
    solutions: "Solutions",
    allSolutions: "Solutions overview",
    homeServices: "Home services",
    dental: "Dental practices",
    salons: "Salons and spas",
    afterHours: "24/7 & after-hours",
    whiteLabel: "White-label platform",
    developers: "Developers",
    selfHosted: "Self-hosting",
    selfHostedPricing: "Self-hosted support",
    apiDocs: "API & discovery",
    mcpServer: "MCP server",
    resources: "Resources",
    helpCenter: "Help Center",
    blog: "Blog",
    changelog: "Changelog",
    calculator: "Missed call calculator",
    affiliateProgram: "Affiliate program",
    search: "Site search",
    company: "Company & Legal",
    about: "About",
    contact: "Contact",
    privacy: "Privacy Policy",
    cookiePolicy: "Cookie Policy",
    terms: "Terms of Service",
    rights: "All rights reserved.",
    privacyShort: "Privacy",
    cookiePolicyShort: "Cookie Policy",
    termsShort: "Terms",
    cookiePreferences: "Cookie preferences",
  },
  fr: {
    product: "Produit",
    features: "Fonctionnalités",
    howItWorks: "Fonctionnement",
    phoneAnswering: "Réponse téléphonique IA",
    scheduler: "Planification de rendez-vous",
    pricing: "Tarifs",
    solutions: "Solutions",
    allSolutions: "Toutes les solutions",
    homeServices: "Services à domicile",
    dental: "Cabinets dentaires",
    salons: "Salons et spas",
    afterHours: "Service 24h/24 et hors horaires",
    whiteLabel: "Marque blanche",
    developers: "Développeurs",
    selfHosted: "Auto-hébergement",
    selfHostedPricing: "Support auto-hébergé",
    apiDocs: "API publique",
    mcpServer: "Serveur MCP",
    resources: "Ressources",
    helpCenter: "Centre d'aide",
    blog: "Blog",
    changelog: "Journal des changements",
    calculator: "Calculateur d'appels manqués",
    affiliateProgram: "Programme d'affiliation",
    search: "Recherche",
    company: "Entreprise et mentions",
    about: "À propos",
    contact: "Contact",
    privacy: "Politique de confidentialité",
    cookiePolicy: "Politique relative aux cookies",
    terms: "Conditions d'utilisation",
    rights: "Tous droits réservés.",
    privacyShort: "Confidentialité",
    cookiePolicyShort: "Cookies",
    termsShort: "Conditions",
    cookiePreferences: "Préférences cookies",
  },
  es: {
    product: "Producto",
    features: "Funciones",
    howItWorks: "Cómo funciona",
    phoneAnswering: "Atención telefónica IA",
    scheduler: "Agenda de citas IA",
    pricing: "Precios",
    solutions: "Soluciones",
    allSolutions: "Todas las soluciones",
    homeServices: "Servicios del hogar",
    dental: "Clínicas dentales",
    salons: "Salones y spas",
    afterHours: "Servicio 24/7 y fuera de horario",
    whiteLabel: "Marca blanca",
    developers: "Desarrolladores",
    selfHosted: "Autoalojamiento",
    selfHostedPricing: "Soporte autoalojado",
    apiDocs: "API pública",
    mcpServer: "Servidor MCP",
    resources: "Recursos",
    helpCenter: "Centro de ayuda",
    blog: "Blog",
    changelog: "Registro de cambios",
    calculator: "Calculadora de llamadas perdidas",
    affiliateProgram: "Programa de afiliados",
    search: "Búsqueda",
    company: "Empresa y legal",
    about: "Acerca de",
    contact: "Contacto",
    privacy: "Política de privacidad",
    cookiePolicy: "Política de cookies",
    terms: "Términos del servicio",
    rights: "Todos los derechos reservados.",
    privacyShort: "Privacidad",
    cookiePolicyShort: "Cookies",
    termsShort: "Términos",
    cookiePreferences: "Preferencias de cookies",
  },
  sr: {
    product: "Proizvod",
    features: "Funkcije",
    howItWorks: "Kako radi",
    phoneAnswering: "AI javljanje na telefon",
    scheduler: "AI zakazivanje termina",
    pricing: "Cene",
    solutions: "Rešenja",
    allSolutions: "Pregled rešenja",
    homeServices: "Kućne usluge",
    dental: "Stomatološke ordinacije",
    salons: "Saloni i spa centri",
    afterHours: "Rad 24/7 i van radnog vremena",
    whiteLabel: "White-label platforma",
    developers: "Programeri",
    selfHosted: "Samostalno hostovanje",
    selfHostedPricing: "Podrška za hostovanje",
    apiDocs: "Javni API",
    mcpServer: "MCP server",
    resources: "Resursi",
    helpCenter: "Centar za pomoć",
    blog: "Blog",
    changelog: "Dnevnik izmena",
    calculator: "Kalkulator propuštenih poziva",
    affiliateProgram: "Program preporuka",
    search: "Pretraga sajta",
    company: "Kompanija i pravni uslovi",
    about: "O nama",
    contact: "Kontakt",
    privacy: "Politika privatnosti",
    cookiePolicy: "Politika kolačića",
    terms: "Uslovi korišćenja",
    rights: "Sva prava zadržana.",
    privacyShort: "Privatnost",
    cookiePolicyShort: "Kolačići",
    termsShort: "Uslovi",
    cookiePreferences: "Podešavanja kolačića",
  },
} satisfies Record<Locale, Record<string, string>>

const footerSections = (locale: Locale) => {
  const copy = footerCopy[locale]

  return [
    {
      title: copy.product,
      links: [
        { label: copy.features, href: "/features/" },
        { label: copy.howItWorks, href: "/#how-it-works" },
        { label: copy.phoneAnswering, href: "/solutions/ai-phone-answering/" },
        { label: copy.scheduler, href: "/solutions/ai-appointment-scheduler/" },
        { label: copy.pricing, href: "/pricing/" },
      ],
    },
    {
      title: copy.solutions,
      links: [
        { label: copy.allSolutions, href: "/solutions/" },
        { label: copy.homeServices, href: "/solutions/ai-receptionist-for-home-services/" },
        { label: copy.dental, href: "/solutions/ai-receptionist-for-dental-offices/" },
        { label: copy.salons, href: "/solutions/ai-receptionist-for-salons-and-spas/" },
        { label: copy.afterHours, href: "/solutions/after-hours-answering-service/" },
        { label: copy.whiteLabel, href: "/white-label/" },
      ],
    },
    {
      title: copy.developers,
      links: [
        { label: copy.selfHosted, href: "/solutions/self-hosted-ai-receptionist/" },
        { label: copy.selfHostedPricing, href: "/pricing/self-hosted/" },
        { label: copy.apiDocs, href: "/docs/api/" },
        { label: copy.mcpServer, href: "/features/mcp/" },
      ],
    },
    {
      title: copy.resources,
      links: [
        { label: copy.helpCenter, href: "https://docs.ringtoz.com/introduction" },
        { label: copy.blog, href: "/blog/" },
        { label: copy.changelog, href: "/changelog/" },
        { label: copy.calculator, href: "/missed-call-revenue-calculator/" },
        { label: copy.affiliateProgram, href: "/affiliate-program/" },
        { label: copy.search, href: "/search/" },
      ],
    },
    {
      title: copy.company,
      links: [
        { label: copy.about, href: "/about/" },
        { label: copy.contact, href: "mailto:hello@ringtoz.com" },
        { label: "Discord", href: "https://discord.example/ringtoz" },
        { label: copy.privacy, href: "/privacy/" },
        { label: copy.cookiePolicy, href: "/cookie-policy/" },
        { label: copy.terms, href: "/terms/" },
      ],
    },
  ]
}

const languageLabels = {
  en: "Language",
  fr: "Langue",
  es: "Idioma",
  sr: "Jezik",
} satisfies Record<Locale, string>

type FooterProps = {
  locale?: Locale
  /** Current page path, so the language switcher can link to its translations. */
  path?: string
}

export function Footer({ locale = "en", path }: FooterProps) {
  const copy = footerCopy[locale]
  const languages = languageSwitcherLinks(path ?? localizePath(locale, "/"))

  return (
    <footer className="border-t border-border/80 bg-surface">
      <div className="mx-auto max-w-site px-6 pt-16 pb-10">
        <div className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <a
              href={localizePath(locale, "/")}
              aria-label={MARKETING_BRAND}
              className="inline-flex items-center rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <RingtozLogo />
            </a>
            <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {MARKETING_TAGLINE[locale]}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://discord.example/ringtoz"
              className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-slate-900/20 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              aria-label="Discord"
              data-ph-capture-attribute-section="footer_social"
              data-ph-capture-attribute-action="join_discord"
              data-ph-capture-attribute-destination="https://discord.example/ringtoz"
            >
              <Icon icon={discordIcon} className="size-4.5" id="footer-discord" ssr />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
          {footerSections(locale).map((section) => (
            <div key={section.title}>
              <p className="mb-4 font-mono text-xs leading-tight font-semibold tracking-[0.06em] text-foreground uppercase">
                {section.title}
              </p>
              <ul className="space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={localizeHref(locale, link.href)}
                      data-ph-capture-attribute-section="footer"
                      data-ph-capture-attribute-action="navigate"
                      data-ph-capture-attribute-destination={link.href}
                      data-ph-capture-attribute-label={link.label}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:text-primary focus-visible:outline-none"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <Separator className="bg-border/70" />

      <div className="mx-auto max-w-site px-6 py-7">
        <div className="flex flex-col items-center justify-between gap-4 text-xs text-muted-foreground lg:flex-row">
          <p>
            © {new Date().getFullYear()} {MARKETING_BRAND}. {copy.rights}
          </p>
          <nav
            aria-label={languageLabels[locale]}
            className="flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-border/80 bg-background px-2.5 py-1"
          >
            {languages.map((language) => (
              <a
                key={language.locale}
                href={language.href}
                hrefLang={language.hrefLang}
                lang={language.hrefLang}
                data-locale-choice={language.locale}
                aria-current={language.locale === locale ? "true" : undefined}
                data-ph-capture-attribute-section="footer_language"
                data-ph-capture-attribute-action="switch_language"
                data-ph-capture-attribute-destination={language.href}
                className={
                  language.locale === locale
                    ? "rounded-full bg-white px-2.5 py-1 font-semibold text-foreground shadow-2xs"
                    : "rounded-full px-2.5 py-1 hover:text-foreground"
                }
              >
                {language.label}
              </a>
            ))}
          </nav>
          <div className="flex flex-wrap justify-center gap-5">
            <button
              type="button"
              data-cookie-preferences-trigger
              className="cursor-pointer transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
            >
              {copy.cookiePreferences}
            </button>
            <a
              href={localizePath(locale, "/privacy/")}
              className="transition-colors hover:text-foreground"
            >
              {copy.privacyShort}
            </a>
            <a
              href={localizePath(locale, "/cookie-policy/")}
              className="transition-colors hover:text-foreground"
            >
              {copy.cookiePolicyShort}
            </a>
            <a
              href={localizePath(locale, "/terms/")}
              className="transition-colors hover:text-foreground"
            >
              {copy.termsShort}
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
