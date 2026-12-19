import { ArrowRight } from "lucide-react"

import { Footer } from "@/marketing/components/Footer"
import { Navbar } from "@/marketing/components/Navbar"
import { AtmosphericBackdrop } from "@/marketing/components/system/GlassSurface"
import { RingtozMark } from "@/marketing/components/system/RingtozLogo"
import { SectionTitle } from "@/marketing/components/system/SectionTitle"
import { blogCanonicalSlug, blogPath, getBlogPosts } from "@/marketing/content/blog"
import { getCopy, getRouteSeo, localizePath, type Locale } from "@/marketing/i18n"
import { eyebrow } from "@/marketing/lib/eyebrows"
import {
  blogJsonLd,
  breadcrumbJsonLd,
  organizationJsonLd,
  webSiteJsonLd,
} from "@/marketing/lib/seo"
import { PageJsonLd, type MarketingPageSeo } from "@/marketing/seo/page-seo"

const pageCopy = {
  en: {
    h1: "AI receptionist blog and product updates",
    intro:
      "Product updates and practical guides on AI phone answering, missed calls, appointment scheduling, call routing, lead follow-up, and open-source receptionist infrastructure.",
    topicsHeading: "Topics we cover",
    topics: [
      {
        title: "Solution guides",
        body: "Trade-specific pages for plumbers, HVAC teams, dental offices, salons, and other call-heavy businesses.",
        href: "/solutions/",
      },
    ],
  },
  fr: {
    h1: "Blog et mises à jour produit sur les réceptionnistes IA",
    intro:
      "Mises à jour produit et guides pratiques sur la réponse téléphonique IA, les appels manqués, la planification, les transferts, le suivi des prospects et l'infrastructure open source.",
    topicsHeading: "Sujets que nous couvrons",
    topics: [
      {
        title: "Guides par métier",
        body: "Pages dédiées à la plomberie, au CVC, aux cabinets dentaires, aux salons et aux entreprises très sollicitées par téléphone.",
        href: "/fr/solutions/",
      },
    ],
  },
  es: {
    h1: "Blog de recepcionistas con IA y novedades del producto",
    intro:
      "Novedades del producto y guías prácticas sobre atención telefónica con IA, llamadas perdidas, programación de citas, enrutamiento de llamadas, seguimiento de clientes potenciales e infraestructura de recepción de código abierto.",
    topicsHeading: "Temas que tratamos",
    topics: [
      {
        title: "Guías por sector",
        body: "Páginas para plomeros, técnicos de climatización, consultorios dentales, salones y otros negocios que reciben muchas llamadas.",
        href: "/es/solutions/",
      },
    ],
  },
  sr: {
    h1: "Blog o AI recepcionerima i novosti o proizvodu",
    intro:
      "Novosti o proizvodu i praktični vodiči o AI odgovaranju na pozive, propuštenim pozivima, zakazivanju termina, preusmeravanju poziva, praćenju potencijalnih klijenata i infrastrukturi recepcionera otvorenog koda.",
    topicsHeading: "Teme kojima se bavimo",
    topics: [
      {
        title: "Vodiči po delatnostima",
        body: "Stranice za vodoinstalatere, servisere grejanja i klimatizacije, stomatološke ordinacije, salone i druge firme sa mnogo poziva.",
        href: "/sr/solutions/",
      },
    ],
  },
} satisfies Record<
  Locale,
  {
    h1: string
    intro: string
    topicsHeading: string
    topics: Array<{ title: string; body: string; href: string }>
  }
>

const dateLocales = {
  en: "en-US",
  fr: "fr-FR",
  es: "es",
  sr: "sr-Latn",
} satisfies Record<Locale, string>

export function blogIndexPageSeo(locale: Locale): MarketingPageSeo {
  const copy = getCopy(locale)
  const routeSeo = getRouteSeo({ locale, path: "/blog/" })
  const canonicalPath = localizePath(locale, "/blog/")
  return {
    ...(routeSeo ? { title: routeSeo.title, description: routeSeo.description } : {}),
    canonicalPath,
    locale,
    jsonLd: [
      organizationJsonLd(),
      webSiteJsonLd({ locale }),
      blogJsonLd({ locale, path: canonicalPath }),
      breadcrumbJsonLd([
        { name: copy.common.home, path: localizePath(locale, "/") },
        { name: "Blog", path: canonicalPath },
      ]),
    ],
  }
}

export async function BlogIndexPage({ locale }: { locale: Locale }) {
  const seo = blogIndexPageSeo(locale)
  const copy = getCopy(locale)
  const allPosts = await getBlogPosts(locale)
  const featuredPost = allPosts.find((p) => p.data.featured) || allPosts[0]
  const regularPosts = featuredPost
    ? allPosts.filter(
        (p) => blogCanonicalSlug(p) !== blogCanonicalSlug(featuredPost)
      )
    : allPosts
  const dateLocale = dateLocales[locale]
  const formatDate = (date: Date) =>
    date.toLocaleDateString(dateLocale, { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" })

  return (
    <>
      <PageJsonLd seo={seo} />
      <Navbar locale={locale} />

      <main id="main-content" className="min-h-screen bg-background text-foreground">
        <header className="relative overflow-hidden px-6 pt-12 pb-12 md:pt-16 md:pb-16">
          <AtmosphericBackdrop variant="hero" />
          <SectionTitle
            as="h1"
            centered
            eyebrow={eyebrow(locale, "blog.hero")}
            intro={pageCopy[locale].intro}
            className="relative max-w-[48rem]"
          >
            {pageCopy[locale].h1}
          </SectionTitle>
        </header>

        <div className="mx-auto max-w-site px-6">
          {featuredPost && (
            <section className="mb-8">
              <a
                href={blogPath(featuredPost, locale)}
                className="glass-panel group grid overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 lg:grid-cols-[1fr_1.35fr]"
              >
                <div className="order-2 flex flex-col p-7 md:p-9 lg:order-1 lg:p-11">
                  <p className="eyebrow">{copy.common.featured}</p>
                  <h2 className="feature-heading mt-4 transition-colors group-hover:text-primary">
                    {featuredPost.data.title}
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-pretty text-muted-foreground md:text-lg">
                    {featuredPost.data.description}
                  </p>
                  <time
                    className="mt-8 block text-sm font-medium text-muted-foreground lg:mt-auto lg:pt-8"
                    dateTime={featuredPost.data.pubDate.toISOString()}
                  >
                    {formatDate(featuredPost.data.pubDate)}
                  </time>
                </div>

                <div className="relative order-1 aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-[#EEF2FF] via-[#F8FAFF] to-[#ECFEFF] lg:order-2 lg:aspect-auto">
                  {featuredPost.data.coverImage && (
                    <img
                      src={featuredPost.data.coverImage}
                      alt={featuredPost.data.title}
                      width="1672"
                      height="941"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      decoding="async"
                      fetchPriority="high"
                    />
                  )}
                </div>
              </a>
            </section>
          )}

          <section>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {regularPosts.map((post) => (
                <a
                  key={blogCanonicalSlug(post)}
                  href={blogPath(post, locale)}
                  className="glass-card glass-card-hover group flex h-full flex-col overflow-hidden"
                >
                  <div className="aspect-[16/9] w-full overflow-hidden border-b border-slate-900/[0.05] bg-gradient-to-br from-[#EEF2FF] via-[#F8FAFF] to-[#ECFEFF]">
                    {post.data.coverImage ? (
                      <img
                        src={post.data.coverImage}
                        alt={post.data.title}
                        width="1672"
                        height="941"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center gap-2.5">
                        <RingtozMark className="size-8" />
                        <span className="font-heading text-2xl font-semibold tracking-tight text-slate-400">RINGTOZ</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="card-heading transition-colors group-hover:text-primary">{post.data.title}</h3>
                    <time className="mt-auto block pt-6 text-sm text-muted-foreground" dateTime={post.data.pubDate.toISOString()}>
                      {formatDate(post.data.pubDate)}
                    </time>
                  </div>
                </a>
              ))}
            </div>
          </section>
        </div>

        <section className="section-spacing mx-auto max-w-site px-6">
          <SectionTitle eyebrow={eyebrow(locale, "blog.topics")}>{pageCopy[locale].topicsHeading}</SectionTitle>
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {pageCopy[locale].topics.map((topic) => (
              <a
                key={topic.href}
                href={topic.href}
                className="glass-card glass-card-hover group flex flex-col p-6"
              >
                <h3 className="card-heading transition-colors group-hover:text-primary">{topic.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{topic.body}</p>
                <span className="mt-auto pt-5">
                  <ArrowRight
                    className="size-4 text-primary transition-transform duration-200 ease-(--ease-out) group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </a>
            ))}
          </div>
        </section>
      </main>

      <Footer locale={locale} path={seo.canonicalPath} />
    </>
  )
}
