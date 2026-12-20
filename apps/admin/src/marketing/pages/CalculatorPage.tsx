import { CircleCheck } from "lucide-react"

import { CalculatorFaq } from "@/marketing/components/calculator/CalculatorFaq"
import { MissedCallCalculator } from "@/marketing/components/calculator/MissedCallCalculator"
import { MissedRevenueCards } from "@/marketing/components/calculator/MissedRevenueCards"
import { CtaSection } from "@/marketing/components/CtaSection"
import { Footer } from "@/marketing/components/Footer"
import { Navbar } from "@/marketing/components/Navbar"
import { ButtonLink } from "@/marketing/components/system/ButtonLink"
import { AtmosphericBackdrop } from "@/marketing/components/system/GlassSurface"
import { SectionTitle } from "@/marketing/components/system/SectionTitle"
import {
  getCopy,
  getRouteSeo,
  localeTag,
  localizeHref,
  localizePath,
  type Locale,
} from "@/marketing/i18n"
import { appSignupUrl } from "@/marketing/lib/app-links"
import { getCalculatorFaqs } from "@/marketing/lib/calculator-faqs"
import { eyebrow } from "@/marketing/lib/eyebrows"
import {
  absoluteUrl,
  breadcrumbJsonLd,
  faqPageJsonLd,
  organizationJsonLd,
  webSiteJsonLd,
} from "@/marketing/lib/seo"
import { PageJsonLd, type MarketingPageSeo } from "@/marketing/seo/page-seo"

type PageCopy = {
  breadcrumb: string
  h1: string
  intro: string
  body: string
  measurementHeading: string
  measurementIntro: string
  measurementItems: Array<{ term: string; description: string }>
  mathHeading: string
  mathIntro: string
  formula: string
  mathBody: string
  whyHeading: string
  whyParagraphs: string[]
  inputsHeading: string
  inputsIntro: string
  inputTips: string[]
  tradeHeading: string
  tradeIntro: string
  tradeNotes: Array<{ trade: string; note: string }>
  nextHeading: string
  nextParagraphs: string[]
  nextItems: string[]
}

const pageCopy = {
  en: {
    breadcrumb: "Missed Call Revenue Calculator",
    h1: "Missed Call Revenue Calculator for Contractors",
    intro:
      "Estimate how much revenue slips away when your team cannot answer the phone live.",
    body: "This missed call revenue calculator is built for contractors and service businesses that book work by phone. Use it to estimate the value of unanswered calls from homeowners, property managers, and repeat customers.",
    measurementHeading: "What this missed call calculator measures",
    measurementIntro:
      "The calculator estimates booked revenue at risk rather than raw call volume. It filters missed calls down to likely job opportunities, then applies your booking rate and average job value.",
    measurementItems: [
      {
        term: "Missed calls per week",
        description:
          "Use the calls your team could not answer live. Include calls missed during jobs, while driving, at lunch, after hours, and on weekends.",
      },
      {
        term: "Average job value",
        description:
          "Use completed revenue divided by completed jobs. If your work ranges from small service calls to big installs, start with the blended average.",
      },
      {
        term: "% of calls that are real jobs",
        description:
          "Remove spam, vendors, wrong numbers, and existing customers who did not need a new job booked.",
      },
      {
        term: "Booking rate if answered",
        description:
          "Use the percentage of qualified phone leads that turn into an appointment, estimate, dispatch, or paid job when answered promptly.",
      },
    ],
    mathHeading: "How the math works",
    mathIntro:
      "We use a conservative formula grounded in standard contracting metrics:",
    formula:
      "monthly revenue at risk = missed calls per week x 4.3 x opportunity rate x booking rate x average job value",
    mathBody:
      "Weekly missed calls are multiplied by 4.3 for a monthly baseline, then narrowed to qualified job calls and the share you typically close.",
    whyHeading: "Why missed calls turn into lost jobs",
    whyParagraphs: [
      "Most callers move down the search results when voicemail picks up. If a pipe is leaking, an AC unit is out, or a roof needs attention, they call until someone answers.",
      "Every unanswered call puts the ad spend, referral, estimate, repair, installation, and repeat business behind that conversation at risk.",
    ],
    inputsHeading: "How to choose realistic inputs",
    inputsIntro:
      "Your own call logs give the most accurate estimate. Start with conservative numbers if your reporting is incomplete.",
    inputTips: [
      "Pull missed-call counts from your phone system instead of guessing from memory.",
      "Use the last 30 to 90 days for average job value, especially if your work is seasonal.",
      "Keep the opportunity rate conservative if your phone gets frequent vendor calls or existing customer check-ins.",
      "Start with a cautious booking rate, then compare against your peak-season numbers.",
    ],
    tradeHeading: "Missed call revenue by trade",
    tradeIntro:
      "The formula applies across service businesses, though urgency and ticket size vary by trade.",
    tradeNotes: [
      {
        trade: "Plumbing",
        note: "Emergency calls often go to the first company that answers. A single missed burst-pipe call can exceed a full day of small service work.",
      },
      {
        trade: "HVAC",
        note: "Heat waves and cold snaps compress demand into short windows. During peak season, unanswered calls quickly become booked jobs for competitors.",
      },
      {
        trade: "Roofing",
        note: "Roofing leads carry high ticket values, and callers rarely wait long after storm damage.",
      },
      {
        trade: "Electrical",
        note: "Troubleshooting calls, panel issues, and urgent repairs are difficult to scope from voicemail. Answering live captures details while the caller is on the line.",
      },
    ],
    nextHeading: "What to do next",
    nextParagraphs: [
      "RINGTOZ answers incoming calls 24/7 so new leads speak with a helpful receptionist instead of reaching voicemail.",
      "When your calculator estimate shows meaningful revenue at risk, answering every call lets your technicians stay focused on the job in front of them.",
    ],
    nextItems: [
      "Answers every call right away",
      "Captures caller contact and job details",
      "Books appointments in Google Calendar, Cal.com, or Calendly",
      "Saves structured call notes and transcripts",
      "Transfers urgent calls to your on-call phone",
      "Predictable monthly pricing with clear usage allowances",
    ],
  },
  fr: {
    breadcrumb: "Calculateur de revenu d'appels manqués",
    h1: "Calculateur de revenu perdu par appels manqués pour entrepreneurs",
    intro:
      "Estimez les revenus qui vous échappent quand vous ne pouvez pas répondre au téléphone.",
    body: "Ce calculateur est conçu pour les entrepreneurs et entreprises de services à domicile qui réservent par téléphone. Utilisez-le pour donner une valeur aux appels sans réponse avant que ces travaux partent chez un concurrent.",
    measurementHeading: "Ce que mesure ce calculateur d'appels manqués",
    measurementIntro:
      "Le calculateur estime le revenu à risque, pas le volume total d'appels. Il filtre vos appels manqués pour garder les vraies occasions d'affaires, puis applique votre taux de réservation et votre valeur moyenne.",
    measurementItems: [
      {
        term: "Appels manqués par semaine",
        description:
          "Utilisez les appels que votre équipe n'a pas pu prendre en direct : chantier, conduite, dîner, hors horaires et fin de semaine.",
      },
      {
        term: "Valeur moyenne d'un travail",
        description:
          "Divisez les revenus terminés par le nombre de travaux terminés. Si vos travaux varient beaucoup, utilisez une moyenne simple et prudente.",
      },
      {
        term: "% d'appels qui sont de vraies occasions",
        description:
          "Cette entrée retire spam, fournisseurs, mauvais numéros et demandes sans achat.",
      },
      {
        term: "Taux de réservation quand l'appel est pris",
        description:
          "Utilisez le pourcentage de prospects qualifiés qui deviennent rendez-vous, devis, intervention ou travail payé quand quelqu'un répond vite.",
      },
    ],
    mathHeading: "Comment fonctionne le calcul",
    mathIntro:
      "Nous utilisons une formule simple et prudente basée sur les indicateurs qui comptent pour les entreprises de services :",
    formula:
      "revenu mensuel à risque = appels manqués par semaine x 4,3 x taux d'occasion x taux de réservation x valeur moyenne",
    mathBody:
      "Nous multiplions vos appels manqués hebdomadaires par 4,3 pour obtenir un volume mensuel, puis nous gardons les appels qui sont de vraies occasions et la part que vous gagnez normalement.",
    whyHeading: "Pourquoi les appels manqués deviennent des travaux perdus",
    whyParagraphs: [
      "Si un tuyau fuit ou qu'une climatisation tombe en panne, les clients appellent jusqu'à ce que quelqu'un réponde.",
      "Chaque appel manqué met en jeu le clic publicitaire, la recommandation, le devis, la réparation ou l'installation qui aurait pu suivre.",
    ],
    inputsHeading: "Comment choisir des entrées réalistes",
    inputsIntro:
      "La meilleure estimation vient de vos propres chiffres. Si vos rapports sont incomplets, commencez par des entrées prudentes.",
    inputTips: [
      "Tirez les appels manqués de votre système téléphonique plutôt que de deviner.",
      "Utilisez les 30 à 90 derniers jours pour la valeur moyenne, surtout si votre travail est saisonnier.",
      "Gardez le taux d'occasion prudent si vous recevez beaucoup d'appels fournisseurs ou de questions de suivi.",
      "Si vous ignorez votre taux de réservation, commencez bas puis comparez avec un scénario haute saison.",
    ],
    tradeHeading: "Revenu d'appels manqués par métier",
    tradeIntro:
      "La même formule fonctionne dans les services à domicile, avec des urgences et paniers moyens différents selon le métier.",
    tradeNotes: [
      {
        trade: "Plomberie",
        note: "Les urgences vont souvent à la première entreprise qui répond. Un appel manqué pour un tuyau éclaté peut valoir plus qu'une journée de petits travaux.",
      },
      {
        trade: "CVC",
        note: "Les vagues de chaleur et de froid concentrent la demande. En haute saison, quelques appels sans réponse remplissent vite le calendrier d'un concurrent.",
      },
      {
        trade: "Toiture",
        note: "Les prospects toiture sont souvent de grande valeur et attendent rarement longtemps après une tempête.",
      },
      {
        trade: "Électricité",
        note: "Les appels de dépannage et les réparations urgentes sont difficiles à qualifier sur boîte vocale. Une réponse en direct permet de noter chaque détail.",
      },
    ],
    nextHeading: "Que faire ensuite",
    nextParagraphs: [
      "Le réceptionniste IA RINGTOZ répond 24h/24 et 7j/7 pour accueillir vos prospects au lieu de les envoyer vers la messagerie vocale.",
      "Si le calculateur montre un revenu significatif à risque, répondez à plus d'appels tout en laissant vos techniciens concentrés sur le chantier.",
    ],
    nextItems: [
      "Répond immédiatement à chaque appel",
      "Collecte les coordonnées et le besoin de l'appelant",
      "Réserve dans Google Calendar, Cal.com ou Calendly",
      "Enregistre notes et transcriptions structurées",
      "Transfère les urgences vers votre téléphone",
      "Tarification mensuelle claire et prévisible",
    ],
  },
  es: {
    breadcrumb: "Calculadora de ingresos por llamadas perdidas",
    h1: "Calculadora de ingresos por llamadas perdidas para contratistas",
    intro:
      "Calcule cuántos ingresos se escapan cuando su equipo no puede contestar el teléfono.",
    body: "Esta calculadora está pensada para contratistas y negocios de servicios a domicilio que reservan trabajos por teléfono. Úsela para estimar el valor de las llamadas sin contestar de propietarios, administradores y clientes habituales.",
    measurementHeading: "Qué mide esta calculadora de llamadas perdidas",
    measurementIntro:
      "La calculadora estima los ingresos reservados en riesgo. Filtra sus llamadas perdidas para quedarse con las oportunidades reales y aplica su tasa de reserva y el valor medio por trabajo.",
    measurementItems: [
      {
        term: "Llamadas perdidas por semana",
        description:
          "Use las llamadas que su equipo no pudo atender en directo: en obra, al volante, a la hora de comer, fuera de horario y fines de semana.",
      },
      {
        term: "Valor medio por trabajo",
        description:
          "Divida los ingresos de trabajos terminados entre el número de trabajos terminados.",
      },
      {
        term: "% de llamadas que son trabajos reales",
        description:
          "Este dato descarta spam, proveedores, números equivocados y consultas que no requerían una reserva nueva.",
      },
      {
        term: "Tasa de reserva si se contesta",
        description:
          "Use el porcentaje de clientes potenciales calificados que suelen convertirse en cita, presupuesto o trabajo pagado cuando alguien contesta enseguida.",
      },
    ],
    mathHeading: "Cómo se calcula",
    mathIntro:
      "Usamos una fórmula sencilla y prudente basada en métricas habituales del sector:",
    formula:
      "ingresos mensuales en riesgo = llamadas perdidas por semana x 4,3 x tasa de oportunidades x tasa de reserva x valor medio por trabajo",
    mathBody:
      "Multiplicamos sus llamadas perdidas semanales por 4,3 para obtener el volumen mensual y aplicamos el filtro de oportunidades reales y su tasa de cierre.",
    whyHeading: "Por qué las llamadas perdidas se convierten en trabajos perdidos",
    whyParagraphs: [
      "Si una tubería gotea, el aire acondicionado falla o el techo necesita reparación, los propietarios siguen llamando hasta que alguien contesta.",
      "Cada llamada sin respuesta pone en riesgo la inversión publicitaria, la recomendación, el presupuesto y el trabajo completo.",
    ],
    inputsHeading: "Cómo elegir datos realistas",
    inputsIntro:
      "La mejor estimación sale de sus propios registros. Si todavía tiene datos parciales, empiece con cifras prudentes.",
    inputTips: [
      "Saque el número de llamadas perdidas de su sistema telefónico en lugar de calcularlo de memoria.",
      "Use los últimos 30 a 90 días para el valor medio por trabajo, sobre todo si su actividad es estacional.",
      "Mantenga prudente la tasa de oportunidades si recibe llamadas frecuentes de proveedores.",
      "Empiece con una tasa de reserva conservadora y compárela con temporada alta.",
    ],
    tradeHeading: "Ingresos por llamadas perdidas según el oficio",
    tradeIntro:
      "La misma fórmula sirve para todos los servicios a domicilio, aunque la urgencia y el ticket medio cambian según el oficio.",
    tradeNotes: [
      {
        trade: "Plomería",
        note: "Las urgencias suelen ir a la primera empresa que contesta. Una sola llamada perdida por una tubería rota puede superar un día entero de servicios menores.",
      },
      {
        trade: "Climatización",
        note: "Las olas de calor y de frío concentran la demanda en pocos días. En temporada alta, las llamadas sin contestar pasan rápido a la competencia.",
      },
      {
        trade: "Techos",
        note: "Los trabajos de techos suelen ser de alto valor y los clientes rara vez esperan tras una tormenta.",
      },
      {
        trade: "Electricidad",
        note: "Las averías y reparaciones urgentes son difíciles de presupuestar desde un buzón de voz. Contestar en directo recoge los detalles al momento.",
      },
    ],
    nextHeading: "Qué hacer ahora",
    nextParagraphs: [
      "La recepcionista con IA de RINGTOZ atiende las 24 horas para recibir a cada cliente potencial sin enviarlo al buzón de voz.",
      "Si la calculadora muestra ingresos importantes en riesgo, atienda más llamadas mientras su equipo técnico sigue concentrado en el trabajo.",
    ],
    nextItems: [
      "Contesta cada llamada al instante",
      "Recoge datos de contacto y detalles del trabajo",
      "Reserva citas en Google Calendar, Cal.com o Calendly",
      "Guarda notas estructuradas y transcripciones",
      "Transfiere las urgencias a su teléfono de guardia",
      "Precios mensuales claros con minutos incluidos",
    ],
  },
  sr: {
    breadcrumb: "Kalkulator prihoda od propuštenih poziva",
    h1: "Kalkulator prihoda od propuštenih poziva za izvođače radova",
    intro:
      "Procenite koliko prihoda Vam izmiče kada tim ne može da se javi na telefon.",
    body: "Ovaj kalkulator napravljen je za izvođače radova i servisne firme koje zakazuju poslove telefonom. Izračunajte vrednost neodgovorenih poziva vlasnika kuća, upravnika zgrada i stalnih klijenata.",
    measurementHeading: "Šta ovaj kalkulator propuštenih poziva meri",
    measurementIntro:
      "Kalkulator procenjuje zakazani prihod u riziku. Od propuštenih poziva izdvaja prave prilike za posao, a zatim primenjuje stopu zakazivanja i prosečnu vrednost posla.",
    measurementItems: [
      {
        term: "Propušteni pozivi nedeljno",
        description:
          "Unesite pozive na koje tim nije mogao odmah da se javi: na terenu, u vožnji, tokom pauze, van radnog vremena i vikendom.",
      },
      {
        term: "Prosečna vrednost posla",
        description:
          "Podelite prihod od završenih poslova brojem završenih poslova.",
      },
      {
        term: "% poziva koji su pravi poslovi",
        description:
          "Ovaj podatak isključuje spam, dobavljače, pogrešne brojeve i pozive kojima nije trebalo novo zakazivanje.",
      },
      {
        term: "Stopa zakazivanja kada se javite",
        description:
          "Unesite procenat kvalifikovanih poziva koji postanu termin, procena ili plaćen posao kada se neko brzo javi.",
      },
    ],
    mathHeading: "Kako se računa",
    mathIntro:
      "Koristimo jednostavnu i opreznu formulu zasnovanu na stvarnim pokazateljima servisnih firmi:",
    formula:
      "mesečni prihod u riziku = propušteni pozivi nedeljno x 4,3 x stopa pravih prilika x stopa zakazivanja x prosečna vrednost posla",
    mathBody:
      "Nedeljne propuštene pozive množimo sa 4,3 za mesečni nivo, a zatim ih svodimo na prave poslove i udeo koji obično zaključite.",
    whyHeading: "Zašto propušteni pozivi postaju izgubljeni poslovi",
    whyParagraphs: [
      "Ako cev curi, klima ne radi ili krov traži popravku, klijenti zovu dalje dok im se neko ne javi.",
      "Svaki propušten poziv stavlja u rizik ulaganje u oglase, preporuku, izlazak na teren i sam posao.",
    ],
    inputsHeading: "Kako da izaberete realne podatke",
    inputsIntro:
      "Najtačnija procena dolazi iz Vaših evidencija poziva. Počnite sa opreznim vrednostima ako nemate potpune izveštaje.",
    inputTips: [
      "Broj propuštenih poziva uzmite iz telefonskog sistema umesto procene napamet.",
      "Za prosečnu vrednost posla koristite poslednjih 30 do 90 dana.",
      "Držite stopu pravih prilika oprezno ako dobijate mnogo poziva dobavljača.",
      "Počnite sa umerenom stopom zakazivanja, pa uporedite sa sezonskim špicem.",
    ],
    tradeHeading: "Prihod od propuštenih poziva po zanatu",
    tradeIntro:
      "Ista formula važi za sve usluge u domaćinstvu, uz različitu hitnost i prosečnu vrednost posla.",
    tradeNotes: [
      {
        trade: "Vodoinstalaterski radovi",
        note: "Hitni pozivi često idu prvoj firmi koja se javi. Jedan propušten poziv zbog pukle cevi može vredeti više od celog dana sitnih intervencija.",
      },
      {
        trade: "Grejanje i klimatizacija",
        note: "Toplotni talasi i nagla zahlađenja sabijaju potražnju u kratke periode. U sezoni neodgovoreni pozivi brzo odlaze konkurenciji.",
      },
      {
        trade: "Krovovi",
        note: "Upiti za krovove imaju visoku vrednost, a klijenti retko čekaju dugo nakon nevremena.",
      },
      {
        trade: "Elektroinstalacije",
        note: "Kvarove i hitne popravke teško je proceniti iz govorne pošte. Javljanje uživo beleži detalje dok je klijent na vezi.",
      },
    ],
    nextHeading: "Šta dalje",
    nextParagraphs: [
      "RINGTOZ AI recepcioner odgovara na pozive 24/7 tako da novi klijenti razgovaraju sa recepcijom umesto sa govornom poštom.",
      "Kada kalkulator pokaže značajan prihod u riziku, javljanje na svaki poziv omogućava majstorima da ostanu fokusirani na teren.",
    ],
    nextItems: [
      "Odmah odgovara na svaki poziv",
      "Beleži kontakt podatke i detalje posla",
      "Zakazuje termine u Google Calendar, Cal.com ili Calendly",
      "Čuva pregledne beleške i transkripte poziva",
      "Preusmerava hitne pozive na dežurni telefon",
      "Predvidive mesečne cene sa uključenim minutima",
    ],
  },
} satisfies Record<Locale, PageCopy>

export function calculatorPageSeo(locale: Locale): MarketingPageSeo {
  const common = getCopy(locale).common
  const routeSeo = getRouteSeo({
    locale,
    path: "/missed-call-revenue-calculator/",
  })
  const canonicalPath = localizePath(locale, "/missed-call-revenue-calculator/")
  const faqs = getCalculatorFaqs(locale).map((faq) => ({
    question: faq.q,
    answer: faq.a,
  }))
  const t = pageCopy[locale]
  return {
    ...(routeSeo ? { title: routeSeo.title, description: routeSeo.description } : {}),
    canonicalPath,
    locale,
    jsonLd: [
      organizationJsonLd(),
      webSiteJsonLd({ locale }),
      breadcrumbJsonLd([
        { name: common.home, path: localizePath(locale, "/") },
        { name: t.breadcrumb, path: canonicalPath },
      ]),
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": absoluteUrl(`${canonicalPath}#webpage`),
        name: routeSeo?.title,
        url: absoluteUrl(canonicalPath),
        description: routeSeo?.description,
        inLanguage: localeTag(locale),
        isPartOf: {
          "@id": absoluteUrl("/#website"),
        },
      },
      faqPageJsonLd({ path: canonicalPath, faqs, locale }),
    ],
  }
}

export function CalculatorPage({ locale }: { locale: Locale }) {
  const seo = calculatorPageSeo(locale)
  const common = getCopy(locale).common
  const t = pageCopy[locale]
  return (
    <>
      <PageJsonLd seo={seo} />
      <Navbar locale={locale} />

      <main id="main-content">
        <section className="relative overflow-hidden pt-12 pb-6 md:pt-16">
          <AtmosphericBackdrop variant="hero" />
          <div className="relative mx-auto max-w-site px-6">
            <SectionTitle as="h1" eyebrow={eyebrow(locale, "calculator.hero")} intro={t.intro} className="max-w-3xl">
              {t.h1}
            </SectionTitle>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground">{t.body}</p>

            <MissedCallCalculator locale={locale} />
          </div>
        </section>

        <section className="section-spacing" id="how-it-works">
          <div className="mx-auto max-w-4xl px-6">
            <div className="flex flex-col gap-16 md:gap-20">
              <div>
                <h2 className="feature-heading">{t.measurementHeading}</h2>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground">{t.measurementIntro}</p>
                <div className="mt-8 grid gap-5 sm:grid-cols-2">
                  {t.measurementItems.map((item) => (
                    <article key={item.term} className="glass-card p-6">
                      <h3 className="card-heading">{item.term}</h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                    </article>
                  ))}
                </div>
              </div>

              <div>
                <h2 id="how-the-math-works" className="feature-heading">
                  {t.mathHeading}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground">{t.mathIntro}</p>
                <div className="glass-panel mt-6 overflow-x-auto p-6 font-mono text-sm leading-6 text-primary sm:text-base">
                  {t.formula}
                </div>
                <p className="mt-6 text-base leading-relaxed text-muted-foreground">{t.mathBody}</p>
              </div>

              <MissedRevenueCards locale={locale} />

              <div>
                <h2 className="feature-heading">{t.whyHeading}</h2>
                {t.whyParagraphs.map((paragraph) => (
                  <p key={paragraph} className="mt-4 text-base leading-relaxed text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
              </div>

              <div>
                <h2 className="feature-heading">{t.inputsHeading}</h2>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground">{t.inputsIntro}</p>
                <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                  {t.inputTips.map((tip) => (
                    <li key={tip} className="glass-card flex gap-3 p-5 text-sm leading-relaxed text-muted-foreground">
                      <CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="feature-heading">{t.tradeHeading}</h2>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground">{t.tradeIntro}</p>
                <div className="glass-panel mt-8 divide-y divide-slate-900/[0.06] overflow-hidden">
                  {t.tradeNotes.map((item) => (
                    <article key={item.trade} className="grid gap-3 p-6 sm:grid-cols-[11rem_1fr] sm:gap-6">
                      <h3 className="card-heading">{item.trade}</h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">{item.note}</p>
                    </article>
                  ))}
                </div>
              </div>

              <div className="glass-panel p-7 md:p-10">
                <h2 id="what-to-do-next" className="feature-heading">
                  {t.nextHeading}
                </h2>
                {t.nextParagraphs.map((paragraph) => (
                  <p key={paragraph} className="mt-4 text-base leading-relaxed text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
                <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                  {t.nextItems.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
                      <CircleCheck className="mt-0.5 size-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-10 flex flex-wrap gap-3">
                  <ButtonLink href={appSignupUrl(locale, { source: "calculator" })}>{common.tryFree}</ButtonLink>
                  <ButtonLink href={localizeHref(locale, "/pricing/")} variant="secondary">
                    {common.seePricing}
                  </ButtonLink>
                </div>
              </div>
            </div>
          </div>
        </section>

        <CalculatorFaq locale={locale} />

        <CtaSection locale={locale} />
      </main>

      <Footer locale={locale} path={seo.canonicalPath} />
    </>
  )
}
