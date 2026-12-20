import { CtaSection } from "@/marketing/components/CtaSection"
import { FaqSection } from "@/marketing/components/FaqSection"
import { FeatureGrid } from "@/marketing/components/FeatureGrid"
import { Footer } from "@/marketing/components/Footer"
import { HeroSection } from "@/marketing/components/HeroSection"
import { HeroGlassStage } from "@/marketing/components/home/HeroGlassStage"
import {
  BusinessBenefitsSection,
  DevelopersAgenciesSection,
  ExperienceAiSection,
  HowItWorksSection,
  PricingPreviewSection,
} from "@/marketing/components/home/HomeSections"
import { IndustrySolutionsSection } from "@/marketing/components/home/IndustrySolutionsSection"
import { IntegrationsSection } from "@/marketing/components/home/IntegrationsSection"
import { ProductShowcase } from "@/marketing/components/home/ProductShowcase"
import { Navbar } from "@/marketing/components/Navbar"
import { TradeLinks } from "@/marketing/components/TradeLinks"
import { RINGTOZHeroVoiceDemo } from "@/marketing/components/web-voice/RingTozWebVoiceWidget"
import { getCopy, getRouteSeo, localizePath, type Locale } from "@/marketing/i18n"
import { getHomeFaqs } from "@/marketing/lib/home-faqs"
import {
  faqPageJsonLd,
  organizationJsonLd,
  productJsonLd,
  softwareApplicationJsonLd,
  webSiteJsonLd,
} from "@/marketing/lib/seo"
import { PageJsonLd, type MarketingPageSeo } from "@/marketing/seo/page-seo"

const ogImageAlt: Record<Locale, string> = {
  en: "RINGTOZ AI receptionist workspace and call handling overview",
  fr: "Tableau de bord du réceptionniste IA RINGTOZ et gestion des appels",
  es: "Panel de la recepcionista con IA RINGTOZ y gestión de llamadas",
  sr: "Kontrolna tabla RINGTOZ AI recepcionera i pregled poziva",
}

export function homePageSeo(locale: Locale): MarketingPageSeo {
  const canonicalPath = localizePath(locale, "/")
  return {
    ...getRouteSeo({ locale, path: "/" }),
    canonicalPath,
    locale,
    image: "/og/index.jpg",
    imageAlt: ogImageAlt[locale],
    imageWidth: 1200,
    imageHeight: 630,
    jsonLd: [
      organizationJsonLd(),
      webSiteJsonLd({ locale }),
      softwareApplicationJsonLd({ locale }),
      productJsonLd({ locale }),
      faqPageJsonLd({ path: canonicalPath, faqs: getHomeFaqs(locale), locale }),
    ],
  }
}

export function HomePage({ locale }: { locale: Locale }) {
  const seo = homePageSeo(locale)
  return (
    <>
      <PageJsonLd seo={seo} />
      <Navbar locale={locale} />
      <main id="main-content">
        {/* Section 1: Hero */}
        <HeroSection locale={locale}>
          <HeroGlassStage locale={locale} />
        </HeroSection>

        {/* Section 2: Business Benefits */}
        <BusinessBenefitsSection locale={locale} />

        {/* Section 3: Interactive Product Showcase */}
        <ProductShowcase locale={locale} />

        {/* Section 4: Asymmetric Feature Bento Grid */}
        <FeatureGrid locale={locale} />

        {/* Section 5: How It Works (3-step onboarding) */}
        <HowItWorksSection locale={locale} />

        {/* Section 6: Industry Solutions + Specialized Trades */}
        <IndustrySolutionsSection locale={locale} />
        <TradeLinks locale={locale} />

        {/* Section 7: Experience the AI (Live WebRTC Voice Demo) */}
        <ExperienceAiSection locale={locale}>
          <RINGTOZHeroVoiceDemo locale={locale} />
        </ExperienceAiSection>

        {/* Section 8: Verified Integrations */}
        <IntegrationsSection locale={locale} />

        {/* Section 9: Pricing Preview */}
        <PricingPreviewSection locale={locale} />

        {/* Section 10: Developers & Agencies */}
        <DevelopersAgenciesSection locale={locale} />

        {/* Section 11: FAQ */}
        <FaqSection heading={getCopy(locale).common.commonQuestions} faqs={getHomeFaqs(locale)} />

        {/* Section 12: Final CTA */}
        <CtaSection locale={locale} />
      </main>
      {/* Section 13: Footer */}
      <Footer locale={locale} path={seo.canonicalPath} />
    </>
  )
}
