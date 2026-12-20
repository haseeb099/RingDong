import { Footer } from "@/marketing/components/Footer"
import { Navbar } from "@/marketing/components/Navbar"
import { AtmosphericBackdrop } from "@/marketing/components/system/GlassSurface"
import { getCopy, getRouteSeo, localeTag, localizePath, type Locale } from "@/marketing/i18n"
import { eyebrow } from "@/marketing/lib/eyebrows"
import { getLegalDocument, type LegalKind } from "@/marketing/lib/legal"
import { absoluteUrl, breadcrumbJsonLd, organizationJsonLd } from "@/marketing/lib/seo"
import { PageJsonLd, type MarketingPageSeo } from "@/marketing/seo/page-seo"

const legalBasePath = (kind: LegalKind) => (kind === "privacy" ? "/privacy/" : "/terms/")

export function legalPageSeo(locale: Locale, kind: LegalKind): MarketingPageSeo {
  const copy = getCopy(locale)
  const basePath = legalBasePath(kind)
  const canonicalPath = localizePath(locale, basePath)
  const routeSeo = getRouteSeo({ locale, path: basePath })
  const t = getLegalDocument(kind, locale)
  return {
    ...(routeSeo ? { title: routeSeo.title, description: routeSeo.description } : {}),
    canonicalPath,
    noindex: true,
    locale,
    jsonLd: [
      organizationJsonLd(),
      breadcrumbJsonLd([
        { name: copy.common.home, path: localizePath(locale, "/") },
        { name: t.h1, path: canonicalPath },
      ]),
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": absoluteUrl(`${canonicalPath}#webpage`),
        name: routeSeo?.title,
        url: absoluteUrl(canonicalPath),
        description: routeSeo?.description,
        inLanguage: localeTag(locale),
      },
    ],
  }
}

export function LegalPage({ locale, kind }: { locale: Locale; kind: LegalKind }) {
  const seo = legalPageSeo(locale, kind)
  const t = getLegalDocument(kind, locale)
  return (
    <>
      <PageJsonLd seo={seo} />
      <Navbar locale={locale} />
      <main id="main-content" tabIndex={-1} className="relative overflow-hidden bg-background text-foreground">
        <AtmosphericBackdrop variant="hero" className="max-h-[28rem]" />
        <section className="relative">
          <div className="mx-auto max-w-6xl px-6 pt-12 pb-6 md:pt-16 md:pb-8">
            <p className="eyebrow">{eyebrow(locale, "legal.hero")}</p>
            <h1 className="display-heading mt-4">
              {t.h1}
            </h1>
            <p className="mt-4 text-sm font-medium text-muted-foreground">{t.updated}</p>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">
              {t.intro}
            </p>
            {t.notice && (
              <p className="mt-4 max-w-3xl text-sm leading-6 text-muted-foreground">
                {t.notice}
              </p>
            )}
          </div>
        </section>

        <section className="relative mx-auto grid max-w-6xl gap-8 px-6 pt-6 pb-20 md:grid-cols-[240px_1fr] md:pt-10 md:pb-30">
          <aside className="hidden md:block">
            <nav className="glass-subtle sticky top-24 max-h-[calc(100vh-8rem)] space-y-1.5 overflow-y-auto rounded-2xl p-4 text-sm text-muted-foreground">
              {t.sections.map((section) => (
                <a
                  key={section.id}
                  className="block rounded-lg px-2.5 py-1.5 transition-colors hover:bg-white hover:text-foreground"
                  href={`#${section.id}`}
                >
                  {section.nav}
                </a>
              ))}
            </nav>
          </aside>

          <article className="legal-copy min-w-0 max-w-none rounded-3xl border border-slate-900/[0.06] bg-white p-7 shadow-xs md:p-11">
            {t.sections.map((section) => (
              <section key={section.id} id={section.id}>
                <h2>{section.title}</h2>
                {section.blocks.map((block, index) =>
                  typeof block === "string" ? (
                    <p key={index} dangerouslySetInnerHTML={{ __html: block }} />
                  ) : "h3" in block ? (
                    <h3 key={index} dangerouslySetInnerHTML={{ __html: block.h3 }} />
                  ) : (
                    <ul key={index}>
                      {block.ul.map((item, itemIndex) => (
                        <li key={itemIndex} dangerouslySetInnerHTML={{ __html: item }} />
                      ))}
                    </ul>
                  )
                )}
              </section>
            ))}
          </article>
        </section>
      </main>
      <Footer locale={locale} path={seo.canonicalPath} />
    </>
  )
}
