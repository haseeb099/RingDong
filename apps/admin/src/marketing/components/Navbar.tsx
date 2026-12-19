import { NavbarAuthLinks } from "@/marketing/components/NavbarAuthLinks"
import { RingtozLogo } from "@/marketing/components/system/RingtozLogo"
import { localizeHref, localizePath, type Locale } from "@/marketing/i18n"
import { MARKETING_BRAND } from "@/marketing/lib/brand"
import { featureIcons } from "@/marketing/lib/feature-icons"
import { featureGroups, featureIndexCopy, featureLink } from "@/marketing/lib/feature-index"
import { cn } from "@/marketing/lib/utils"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/marketing/components/ui/navigation-menu"
import { Separator } from "@/marketing/components/ui/separator"
import {
  ArrowRight,
  BookOpen,
  Building2,
  Calculator,
  ChevronDown,
  CloudHail,
  Code2,
  DoorOpen,
  ExternalLink,
  Gift,
  Hammer,
  History,
  Home,
  KeyRound,
  Menu,
  Moon,
  Newspaper,
  Scissors,
  Search,
  Server,
  Stethoscope,
  Tag,
  WashingMachine,
  Wind,
  Wrench,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react"

type NavChildLink = {
  label: string
  /** One line under the label. */
  description?: string
  href: string
  external?: boolean
  icon?: LucideIcon
}

type NavColumn = {
  title: string
  links: NavChildLink[]
  highlighted?: boolean
}

type NavLink =
  | (NavChildLink & { type: "link" })
  | {
      type: "group"
      label: string
      columns: NavColumn[]
      /** A link under the columns, such as the whole list. */
      footer?: NavChildLink
    }

const labels = {
  en: {
    product: "Product",
    allFeatures: "All features",
    solutions: "Solutions",
    allSolutions: "Explore all solutions",
    resources: "Resources",
    pricing: "Pricing",
    login: "Log in",
    tryFree: "Try for free",
    dashboard: "Dashboard",
    blog: "Blog",
    changelog: "Changelog",
    helpCenter: "Help Center",
    apiDocs: "API & Discovery",
    search: "Search site",
    calculator: "Missed call calculator",
    affiliateProgram: "Affiliate Program",
    navigationMenu: "Navigation menu",
    mobileNavigation: "Mobile navigation",
  },
  fr: {
    product: "Produit",
    allFeatures: "Toutes les fonctionnalités",
    solutions: "Solutions",
    allSolutions: "Voir toutes les solutions",
    resources: "Ressources",
    pricing: "Tarifs",
    login: "Connexion",
    tryFree: "Essayer gratuitement",
    dashboard: "Tableau de bord",
    blog: "Blog",
    changelog: "Journal des changements",
    helpCenter: "Centre d'aide",
    apiDocs: "API publique",
    search: "Rechercher",
    calculator: "Calculateur d'appels manqués",
    affiliateProgram: "Programme d'affiliation",
    navigationMenu: "Menu de navigation",
    mobileNavigation: "Navigation mobile",
  },
  es: {
    product: "Producto",
    allFeatures: "Todas las funciones",
    solutions: "Soluciones",
    allSolutions: "Ver todas las soluciones",
    resources: "Recursos",
    pricing: "Precios",
    login: "Iniciar sesión",
    tryFree: "Pruébelo gratis",
    dashboard: "Panel",
    blog: "Blog",
    changelog: "Registro de cambios",
    helpCenter: "Centro de ayuda",
    apiDocs: "API pública",
    search: "Buscar",
    calculator: "Calculadora de llamadas perdidas",
    affiliateProgram: "Programa de afiliados",
    navigationMenu: "Menú de navegación",
    mobileNavigation: "Navegación móvil",
  },
  sr: {
    product: "Proizvod",
    allFeatures: "Sve funkcije",
    solutions: "Rešenja",
    allSolutions: "Sva rešenja",
    resources: "Resursi",
    pricing: "Cene",
    login: "Prijava",
    tryFree: "Isprobajte besplatno",
    dashboard: "Kontrolna tabla",
    blog: "Blog",
    changelog: "Dnevnik izmena",
    helpCenter: "Centar za pomoć",
    apiDocs: "Javni API",
    search: "Pretraga",
    calculator: "Kalkulator propuštenih poziva",
    affiliateProgram: "Program preporuka",
    navigationMenu: "Meni za navigaciju",
    mobileNavigation: "Mobilna navigacija",
  },
} satisfies Record<Locale, Record<string, string>>

const solutionLabelMap = {
  en: {
    solutions: "Top Uses",
    industries: "By Industry",
    aiPhoneAnswering: "AI phone answering",
    aiAppointmentScheduler: "AI appointment scheduler",
    homeServices: "Home services",
    afterHours: "After-hours answering",
    dental: "Dental offices",
    salons: "Salons and spas",
    selfHosted: "Self-hosted AI receptionist",
    whiteLabel: "White-label AI receptionist",
    trades: "By Trade",
    plumbers: "Plumbers",
    hvac: "HVAC",
    electricians: "Electricians",
    garageDoor: "Garage door repair",
    applianceRepair: "Appliance repair",
    restoration: "Restoration",
    locksmiths: "Locksmiths",
    roofing: "Roofing",
    propertyManagement: "Property management",
  },
  fr: {
    solutions: "Solutions",
    industries: "Industries",
    aiPhoneAnswering: "Réponse téléphonique IA",
    aiAppointmentScheduler: "Planification de rendez‑vous IA",
    homeServices: "Services à domicile",
    afterHours: "Réponse hors horaires",
    dental: "Cabinets dentaires",
    salons: "Salons et spas",
    selfHosted: "Réceptionniste IA auto-hébergé",
    whiteLabel: "Réceptionniste IA en marque blanche",
    trades: "Métiers",
    plumbers: "Plombiers",
    hvac: "CVC",
    electricians: "Électriciens",
    garageDoor: "Réparation de portes de garage",
    applianceRepair: "Réparation d'électroménagers",
    restoration: "Restauration",
    locksmiths: "Serruriers",
    roofing: "Toiture",
    propertyManagement: "Gestion immobilière",
  },
  es: {
    solutions: "Usos principales",
    industries: "Por sector",
    aiPhoneAnswering: "Atención telefónica con IA",
    aiAppointmentScheduler: "Agenda de citas con IA",
    homeServices: "Servicios del hogar",
    afterHours: "Atención fuera de horario",
    dental: "Clínicas dentales",
    salons: "Salones y spas",
    selfHosted: "Recepcionista con IA autoalojada",
    whiteLabel: "Recepcionista con IA de marca blanca",
    trades: "Por oficio",
    plumbers: "Plomeros",
    hvac: "Climatización",
    electricians: "Electricistas",
    garageDoor: "Reparación de puertas de garaje",
    applianceRepair: "Reparación de electrodomésticos",
    restoration: "Restauración de daños",
    locksmiths: "Cerrajeros",
    roofing: "Techos",
    propertyManagement: "Administración de propiedades",
  },
  sr: {
    solutions: "Najčešće primene",
    industries: "Po delatnosti",
    aiPhoneAnswering: "AI javljanje na telefon",
    aiAppointmentScheduler: "AI zakazivanje termina",
    homeServices: "Kućne usluge",
    afterHours: "Pozivi van radnog vremena",
    dental: "Stomatološke ordinacije",
    salons: "Saloni i spa centri",
    selfHosted: "Samostalno hostovan AI recepcioner",
    whiteLabel: "White-label AI recepcioner",
    trades: "Po zanatu",
    plumbers: "Vodoinstalateri",
    hvac: "Grejanje i klimatizacija",
    electricians: "Električari",
    garageDoor: "Popravka garažnih vrata",
    applianceRepair: "Popravka kućnih aparata",
    restoration: "Sanacija šteta",
    locksmiths: "Bravari",
    roofing: "Krovopokrivači",
    propertyManagement: "Upravljanje nekretninama",
  },
} satisfies Record<Locale, Record<string, string>>

const resourceLinks = (locale: Locale) =>
  [
    { label: labels[locale].blog, href: "/blog/", icon: Newspaper },
    { label: labels[locale].changelog, href: "/changelog/", icon: History },
    {
      label: labels[locale].helpCenter,
      href: "https://docs.ringtoz.com/introduction",
      external: true,
      icon: BookOpen,
    },
    {
      label: labels[locale].calculator,
      href: "/missed-call-revenue-calculator/",
      icon: Calculator,
    },
    {
      label: labels[locale].apiDocs,
      href: "/docs/api/",
      icon: Code2,
    },
    {
      label: labels[locale].affiliateProgram,
      href: "/affiliate-program/",
      icon: Gift,
    },
    {
      label: labels[locale].search,
      href: "/search/",
      icon: Search,
    },
  ] satisfies NavChildLink[]

/** The first four groups of the features index, each feature with its one-line description. */
const productColumns = (locale: Locale): NavColumn[] => {
  const copy = featureIndexCopy[locale]
  return featureGroups.slice(0, 4).map((group) => ({
    title: copy.groups[group.id],
    links: group.features.map((id) => ({
      label: copy.features[id].title,
      description: copy.features[id].tagline,
      href: featureLink(locale, id).href,
      icon: featureIcons[id],
    })),
  }))
}

const solutionLinks = (locale: Locale) =>
  [
    {
      label: solutionLabelMap[locale].afterHours,
      href: "/solutions/after-hours-answering-service/",
      icon: Moon,
    },
    {
      label: solutionLabelMap[locale].selfHosted,
      href: "/solutions/self-hosted-ai-receptionist/",
      icon: Server,
    },
    {
      label: solutionLabelMap[locale].whiteLabel,
      href: "/white-label/",
      icon: Tag,
    },
  ] satisfies NavChildLink[]

const industryLinks = (locale: Locale) =>
  [
    {
      label: solutionLabelMap[locale].homeServices,
      href: "/solutions/ai-receptionist-for-home-services/",
      icon: Home,
    },
    {
      label: solutionLabelMap[locale].dental,
      href: "/solutions/ai-receptionist-for-dental-offices/",
      icon: Stethoscope,
    },
    {
      label: solutionLabelMap[locale].salons,
      href: "/solutions/ai-receptionist-for-salons-and-spas/",
      icon: Scissors,
    },
  ] satisfies NavChildLink[]

const tradeLinks = (locale: Locale) =>
  [
    {
      label: solutionLabelMap[locale].plumbers,
      href: "/solutions/ai-receptionist-for-plumbers/",
      icon: Wrench,
    },
    {
      label: solutionLabelMap[locale].hvac,
      href: "/solutions/ai-receptionist-for-hvac/",
      icon: Wind,
    },
    {
      label: solutionLabelMap[locale].electricians,
      href: "/solutions/ai-receptionist-for-electricians/",
      icon: Zap,
    },
    {
      label: solutionLabelMap[locale].garageDoor,
      href: "/solutions/ai-receptionist-for-garage-door-repair/",
      icon: DoorOpen,
    },
    {
      label: solutionLabelMap[locale].applianceRepair,
      href: "/solutions/ai-receptionist-for-appliance-repair/",
      icon: WashingMachine,
    },
    {
      label: solutionLabelMap[locale].restoration,
      href: "/solutions/ai-receptionist-for-restoration-companies/",
      icon: Hammer,
    },
    {
      label: solutionLabelMap[locale].locksmiths,
      href: "/solutions/ai-receptionist-for-locksmiths/",
      icon: KeyRound,
    },
    {
      label: solutionLabelMap[locale].roofing,
      href: "/solutions/roofing-answering-service/",
      icon: CloudHail,
    },
    {
      label: solutionLabelMap[locale].propertyManagement,
      href: "/solutions/property-management-answering-service/",
      icon: Building2,
    },
  ] satisfies NavChildLink[]

const tradeColumns = (locale: Locale): NavColumn[] => {
  const links = tradeLinks(locale)
  if (links.length === 0) return []
  return [
    {
      title: solutionLabelMap[locale].trades,
      links,
      highlighted: true,
    },
  ]
}

const solutionColumns = (locale: Locale) =>
  [
    {
      title: solutionLabelMap[locale].solutions,
      links: solutionLinks(locale),
    },
    ...tradeColumns(locale),
    {
      title: solutionLabelMap[locale].industries,
      links: industryLinks(locale),
    },
  ].filter(Boolean) as NavColumn[]

const navLinks = (locale: Locale): NavLink[] => [
  {
    type: "group",
    label: labels[locale].product,
    columns: productColumns(locale),
    footer: { label: labels[locale].allFeatures, href: "/features/" },
  },
  {
    type: "group",
    label: labels[locale].solutions,
    columns: solutionColumns(locale),
    footer: { label: labels[locale].allSolutions, href: "/solutions/" },
  },
  { type: "link", label: labels[locale].pricing, href: "/pricing/" },
  {
    type: "group",
    label: labels[locale].resources,
    columns: [
      {
        title: labels[locale].resources,
        links: resourceLinks(locale),
      },
    ],
  },
]

type NavbarProps = {
  locale?: Locale
}

export function Navbar({ locale = "en" }: NavbarProps) {
  const mobileMenuId = "site-mobile-menu"
  const copy = labels[locale]

  return (
    // Pagefind skips <nav> on its own; data-pagefind-ignore keeps the header's other links out of search excerpts.
    <header className="site-header sticky top-0 z-50 w-full" data-pagefind-ignore="">
      {/* Outer row keeps the page's content width and 24px side padding so dropdown collision margins align. */}
      <div className="mx-auto w-full max-w-site px-6 pt-3 pb-2">
        <div className="site-header-glass flex h-14 items-center justify-between rounded-full px-4 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-4 lg:px-5">
          {/* Brand Logo */}
          <a
            href={localizePath(locale, "/")}
            aria-label={MARKETING_BRAND}
            className="flex shrink-0 items-center justify-self-start rounded-full py-1 pr-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <RingtozLogo />
          </a>

          {/* Desktop Navigation */}
          <NavigationMenu align="center" className="hidden lg:flex">
            <NavigationMenuList>
              {navLinks(locale).map((link) => (
                <NavigationMenuItem key={link.label}>
                  {link.type === "group" ? (
                    <>
                      <NavigationMenuTrigger>{link.label}</NavigationMenuTrigger>
                      {/* Kept in the page while closed, so links are in the prerendered HTML. */}
                      <NavigationMenuContent
                        keepMounted
                        className={cn(
                          "grid min-w-60 gap-3 p-2.5",
                          link.columns.length === 2 && "w-[31rem] grid-cols-2",
                          link.columns.length === 3 &&
                            "grid-cols-[minmax(12.5rem,max-content)_minmax(12.5rem,max-content)_minmax(12.5rem,max-content)] gap-x-6 p-4",
                          link.columns.length === 4 &&
                            "grid-cols-[repeat(2,minmax(13rem,max-content))] gap-x-7 p-4"
                        )}
                      >
                        {link.columns.map((column, columnIndex) => (
                          <div
                            key={`${column.title || "column"}-${columnIndex}`}
                            className={cn(
                              "min-w-0",
                              column.highlighted && "rounded-xl border border-primary/10 bg-[#F5F7FC]/90 p-2"
                            )}
                          >
                            <p
                              className={cn(
                                "px-3 pt-1.5 pb-1.5 font-mono text-[0.6875rem] font-semibold tracking-[0.06em] text-muted-foreground uppercase",
                                !column.title && "invisible"
                              )}
                            >
                              {column.title || solutionLabelMap[locale].trades}
                            </p>
                            {column.links.map((resourceLink) => {
                              const LinkIcon = resourceLink.icon

                              return (
                                <NavigationMenuLink
                                  key={resourceLink.label}
                                  href={localizeHref(locale, resourceLink.href)}
                                  target={resourceLink.external ? "_blank" : undefined}
                                  rel={resourceLink.external ? "noopener noreferrer" : undefined}
                                  closeOnClick
                                  data-ph-capture-attribute-section="navbar"
                                  data-ph-capture-attribute-action="navigate"
                                  data-ph-capture-attribute-destination={resourceLink.href}
                                  data-ph-capture-attribute-label={resourceLink.label}
                                  className="group/link min-w-0 justify-between gap-4"
                                >
                                  <span className="flex min-w-0 items-start gap-2.5">
                                    {LinkIcon && (
                                      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-slate-900/[0.06] bg-white text-slate-600 shadow-2xs transition-colors group-hover/link:border-primary/20 group-hover/link:text-primary">
                                        <LinkIcon
                                          className="size-3.5"
                                          aria-hidden="true"
                                          strokeWidth={2}
                                        />
                                      </span>
                                    )}
                                    <span className="min-w-0">
                                      <span className="block text-sm font-medium text-foreground">
                                        {resourceLink.label}
                                      </span>
                                      {resourceLink.description && (
                                        <span className="mt-0.5 block text-[0.8125rem] leading-snug font-normal text-muted-foreground">
                                          {resourceLink.description}
                                        </span>
                                      )}
                                    </span>
                                  </span>
                                  {resourceLink.external && (
                                    <ExternalLink
                                      className="size-3.5 shrink-0 text-muted-foreground"
                                      aria-hidden="true"
                                    />
                                  )}
                                </NavigationMenuLink>
                              )
                            })}
                          </div>
                        ))}
                        {link.footer && (
                          <>
                            <Separator className="col-span-full bg-border/70" />
                            <NavigationMenuLink
                              href={localizeHref(locale, link.footer.href)}
                              closeOnClick
                              data-ph-capture-attribute-section="navbar"
                              data-ph-capture-attribute-action="navigate"
                              data-ph-capture-attribute-destination={link.footer.href}
                              data-ph-capture-attribute-label={link.footer.label}
                              className="col-span-full gap-1.5 font-medium text-primary hover:text-primary"
                            >
                              {link.footer.label}
                              <ArrowRight className="size-3.5" aria-hidden="true" />
                            </NavigationMenuLink>
                          </>
                        )}
                      </NavigationMenuContent>
                    </>
                  ) : (
                    <NavigationMenuLink
                      href={localizeHref(locale, link.href)}
                      data-ph-capture-attribute-section="navbar"
                      data-ph-capture-attribute-action="navigate"
                      data-ph-capture-attribute-destination={link.href}
                      data-ph-capture-attribute-label={link.label}
                      className={navigationMenuTriggerStyle()}
                    >
                      {link.label}
                    </NavigationMenuLink>
                  )}
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>

          {/* Desktop Auth & Conversion CTAs */}
          <div className="hidden justify-self-end lg:block">
            <NavbarAuthLinks
              locale={locale}
              copy={copy}
              placement="navbar"
            />
          </div>

          {/* Mobile Navigation Drawer */}
          <details className="group/mobile-menu lg:hidden">
            <summary
              className="inline-flex size-9 cursor-pointer list-none items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-slate-900/[0.06] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden"
              aria-controls={mobileMenuId}
              aria-label={copy.navigationMenu}
            >
              <Menu
                className="size-5 group-open/mobile-menu:hidden"
                aria-hidden="true"
              />
              <X
                className="hidden size-5 group-open/mobile-menu:block"
                aria-hidden="true"
              />
            </summary>

            <div
              id={mobileMenuId}
              className="mobile-menu-sheet glass-panel fixed inset-x-4 top-[4.75rem] max-h-[calc(100svh-5.5rem)] overflow-y-auto shadow-xl"
            >
              <nav
                className="flex flex-col gap-1 px-4 py-4"
                aria-label={copy.mobileNavigation}
              >
                {navLinks(locale).map((link) =>
                  link.type === "group" ? (
                    <details
                      key={link.label}
                      className="disclosure group/mobile-submenu py-0.5"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary/80 focus-visible:bg-secondary/80 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                        <span>{link.label}</span>
                        <ChevronDown
                          className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-(--ease-out) group-open/mobile-submenu:rotate-180"
                          aria-hidden="true"
                        />
                      </summary>
                      <div className="mt-1 flex flex-col gap-2 pl-2">
                        {link.columns.map((column, columnIndex) => (
                          <div
                            key={`${column.title || "column"}-${columnIndex}`}
                            className={cn(
                              "flex flex-col gap-0.5",
                              column.highlighted && "rounded-xl bg-secondary/70 p-2"
                            )}
                          >
                            <p
                              className={cn(
                                "px-3 pt-2 pb-1 font-mono text-[0.6875rem] font-semibold tracking-[0.06em] text-muted-foreground uppercase",
                                !column.title && "invisible"
                              )}
                            >
                              {column.title || solutionLabelMap[locale].trades}
                            </p>
                            {column.links.map((resourceLink) => {
                              const LinkIcon = resourceLink.icon

                              return (
                                <a
                                  key={resourceLink.label}
                                  href={localizeHref(locale, resourceLink.href)}
                                  target={resourceLink.external ? "_blank" : undefined}
                                  rel={resourceLink.external ? "noopener noreferrer" : undefined}
                                  data-ph-capture-attribute-section="mobile_navbar"
                                  data-ph-capture-attribute-action="navigate"
                                  data-ph-capture-attribute-destination={resourceLink.href}
                                  data-ph-capture-attribute-label={resourceLink.label}
                                  className="group/link flex min-w-0 items-center justify-between gap-4 rounded-xl px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-primary/[0.06] hover:text-foreground focus-visible:bg-primary/[0.06] focus-visible:outline-none"
                                >
                                  <span className="flex min-w-0 items-center gap-2.5">
                                    {LinkIcon && (
                                      <span className="flex size-6 shrink-0 items-center justify-center rounded-md border border-slate-900/[0.06] bg-white text-slate-600 transition-colors group-hover/link:text-primary">
                                        <LinkIcon
                                          className="size-3.5"
                                          aria-hidden="true"
                                          strokeWidth={2}
                                        />
                                      </span>
                                    )}
                                    <span className="min-w-0">{resourceLink.label}</span>
                                  </span>
                                  {resourceLink.external && (
                                    <ExternalLink
                                      className="size-3.5 shrink-0 text-muted-foreground"
                                      aria-hidden="true"
                                    />
                                  )}
                                </a>
                              )
                            })}
                          </div>
                        ))}
                        {link.footer && (
                          <a
                            href={localizeHref(locale, link.footer.href)}
                            data-ph-capture-attribute-section="mobile_navbar"
                            data-ph-capture-attribute-action="navigate"
                            data-ph-capture-attribute-destination={link.footer.href}
                            data-ph-capture-attribute-label={link.footer.label}
                            className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-primary hover:bg-primary/[0.06] focus-visible:bg-primary/[0.06] focus-visible:outline-none"
                          >
                            {link.footer.label}
                            <ArrowRight className="size-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </details>
                  ) : (
                    <a
                      key={link.label}
                      href={localizeHref(locale, link.href)}
                      data-ph-capture-attribute-section="mobile_navbar"
                      data-ph-capture-attribute-action="navigate"
                      data-ph-capture-attribute-destination={link.href}
                      data-ph-capture-attribute-label={link.label}
                      className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary/80 focus-visible:bg-secondary/80 focus-visible:outline-none"
                    >
                      {link.label}
                    </a>
                  )
                )}
              </nav>
              <div className="flex flex-col gap-2 border-t border-border/70 px-4 pt-3 pb-4">
                <NavbarAuthLinks locale={locale} copy={copy} placement="mobile_navbar" />
              </div>
            </div>
          </details>
        </div>
      </div>
    </header>
  )
}
