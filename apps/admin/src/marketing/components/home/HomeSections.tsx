import { ArrowRight, Code2, Mic, ShieldCheck, Tag } from "lucide-react"
import type { ReactNode } from "react"

import { homeSectionsCopy } from "@/marketing/components/LandingPageAdditions"
import { ProductScene } from "@/marketing/components/scenes/ProductScenes"
import { AppFrame, Screenshot } from "@/marketing/components/system/AppFrame"
import { TileFieldArt } from "@/marketing/components/system/art"
import { ButtonLink } from "@/marketing/components/system/ButtonLink"
import { AtmosphericBackdrop, StatusPill } from "@/marketing/components/system/GlassSurface"
import { IconCards, IconTile } from "@/marketing/components/system/IconCards"
import { MediaCard } from "@/marketing/components/system/MediaCard"
import { PlanCards } from "@/marketing/components/system/PlanCards"
import { SectionTitle } from "@/marketing/components/system/SectionTitle"
import { SplitCard } from "@/marketing/components/system/SplitCard"
import { getCopy, localizeHref, type Locale } from "@/marketing/i18n"
import { appSignupUrl } from "@/marketing/lib/app-links"
import { eyebrow } from "@/marketing/lib/eyebrows"
import { billingSwitchLabels } from "@/marketing/lib/pricing-copy"
import { pricingPlanCardsByCurrency } from "@/marketing/lib/pricing-plan-cards"
import { dashboardShot } from "@/marketing/lib/screenshots"

type LocalizedProps = { locale: Locale }

const container = "mx-auto w-full max-w-site px-6"

function TextLink({ href, children }: { href: string; children: string }) {
  return (
    <ButtonLink href={href} variant="secondary" size="sm">
      {children}
    </ButtonLink>
  )
}

/** Section 2: Business Benefits — 5 concrete operational benefits, zero invented metrics. */
export function BusinessBenefitsSection({ locale }: LocalizedProps) {
  const copy = homeSectionsCopy[locale].benefits
  return (
    <section className="section-spacing" id="benefits">
      <div className={container}>
        <SectionTitle
          centered
          eyebrow={eyebrow(locale, "home.benefits")}
          intro={copy.body}
          className="max-w-3xl"
        >
          {copy.heading}
        </SectionTitle>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {copy.items.map((item, idx) => (
            <div
              key={item.title}
              className={`glass-card p-6 md:p-7 ${
                idx < 3 ? "lg:col-span-2" : "lg:col-span-3"
              }`}
            >
              <IconTile icon={item.icon} />
              <h3 className="card-heading mt-5">{item.title}</h3>
              <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function MissedCallsSection({ locale }: LocalizedProps) {
  const copy = homeSectionsCopy[locale]
  const scenes = ["answeredBooked", "routing"] as const
  return (
    <section className="section-spacing" id="missed-calls">
      <div className={container}>
        <SectionTitle eyebrow={eyebrow(locale, "home.missedCalls")} intro={copy.extension.body} className="max-w-3xl">
          {copy.extension.heading}
        </SectionTitle>
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {copy.extensionCards.map((card, index) => (
            <MediaCard
              key={card.title}
              media={<ProductScene name={scenes[index] ?? "answeredBooked"} locale={locale} fit="wide" />}
              mediaClassName="aspect-[9/4]"
              title={card.title}
              body={card.description}
              action={<TextLink href={card.href}>{card.cta}</TextLink>}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export function KnowledgeSection({ locale }: LocalizedProps) {
  const common = getCopy(locale).common
  const copy = homeSectionsCopy[locale].connected
  return (
    <section className="section-spacing" id="knowledge">
      <div className={container}>
        <SplitCard
          media={<ProductScene name="knowledge" locale={locale} />}
          columns="md:grid-cols-[1.18fr_0.82fr]"
          eyebrow={eyebrow(locale, "home.knowledge")}
          headingLevel="h2"
          title={copy.heading}
          body={copy.body}
          action={
            <ButtonLink
              href={appSignupUrl(locale)}
              data-ph-signup-cta
              data-ph-capture-attribute-section="how_it_works"
              data-ph-capture-attribute-action="try_for_free"
              data-ph-capture-attribute-destination={appSignupUrl(locale)}
            >
              {common.tryFree}
            </ButtonLink>
          }
        />
      </div>
    </section>
  )
}

export function PhoneToolsSection({ locale }: LocalizedProps) {
  const copy = homeSectionsCopy[locale].quality
  const scenes = ["callCapture", "booking", "handoff"] as const
  return (
    <section className="section-spacing" id="phone-tools">
      <div className={container}>
        <SectionTitle eyebrow={eyebrow(locale, "home.phoneTools")} intro={copy.body} className="max-w-3xl">
          {copy.heading}
        </SectionTitle>
        <div className="mt-6">
          <TextLink href={localizeHref(locale, copy.learnMoreHref)}>{copy.learnMoreLabel}</TextLink>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {copy.toolCards.map((card, index) => (
            <MediaCard
              key={card.title}
              media={<ProductScene name={scenes[index] ?? "callCapture"} locale={locale} fit="card" />}
              title={card.title}
              body={card.description}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

/** Section 5: How It Works — 3-step onboarding journey reflecting the real setup flow. */
export function HowItWorksSection({ locale }: LocalizedProps) {
  const copy = homeSectionsCopy[locale].workflow
  return (
    <section className="section-spacing" id="how-it-works">
      <div className={container}>
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionTitle eyebrow={eyebrow(locale, "home.howItWorks")} intro={copy.body} className="max-w-3xl">
            {copy.heading}
          </SectionTitle>
        </div>

        <ol className="mt-12 grid gap-6 lg:grid-cols-3">
          {copy.steps.map((step, index) => (
            <li key={step.title} className="glass-card relative flex flex-col justify-between p-7">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#6366F1] font-mono text-sm font-semibold text-white shadow-sm shadow-indigo-500/20">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {index < copy.steps.length - 1 && (
                    <span className="hidden h-px flex-1 bg-gradient-to-r from-indigo-500/25 to-transparent ml-4 lg:block" aria-hidden="true" />
                  )}
                </div>
                <h3 className="card-heading mt-6">{step.title}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/** Section 7: Experience the AI — restrained dark section housing the live WebRTC voice demo. */
export function ExperienceAiSection({
  locale,
  children,
}: {
  locale: Locale
  children: ReactNode
}) {
  const copy = homeSectionsCopy[locale].experienceAi
  return (
    <section className="section-spacing" id="experience-ai">
      <div className={container}>
        <div className="relative overflow-hidden rounded-[2rem] border border-slate-800/80 bg-[#0B1120] px-6 py-12 text-white shadow-2xl sm:px-10 md:py-16 lg:px-14">
          <AtmosphericBackdrop variant="dark" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
            <div>
              <StatusPill tone="dark">{eyebrow(locale, "home.experienceAi")}</StatusPill>
              <h2 className="section-heading mt-5 text-white">
                {copy.heading}
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 md:text-lg">
                {copy.body}
              </p>

              <div className="mt-8">
                <p className="font-mono text-xs font-semibold tracking-[0.06em] text-indigo-300 uppercase">
                  {copy.promptsLabel}
                </p>
                <ul className="mt-3 space-y-2.5">
                  {copy.prompts.map((prompt) => (
                    <li
                      key={prompt}
                      className="glass-dark flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-200"
                    >
                      <Mic className="size-4 shrink-0 text-cyan-400" aria-hidden="true" />
                      <span>{prompt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-6 flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="size-4 shrink-0 text-emerald-400" aria-hidden="true" />
                {copy.privacyNote}
              </p>
            </div>

            {/* Crisp light glass studio pod so AuraVoiceOrb and its status/buttons keep full contrast */}
            <div className="mx-auto w-full max-w-[26rem]">
              <div className="glass-panel bg-white/95 p-6 text-foreground shadow-2xl sm:p-8">
                {children}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function DashboardPreview({ locale }: LocalizedProps) {
  return (
    <div className={container}>
      <AppFrame>
        <Screenshot shot={dashboardShot(locale)} alt={homeSectionsCopy[locale].control.imageAlt} priority />
      </AppFrame>
    </div>
  )
}

export function ControlSection({ locale }: LocalizedProps) {
  const copy = homeSectionsCopy[locale].control
  return (
    <section className="section-spacing" id="control">
      <div className={container}>
        <SectionTitle centered eyebrow={eyebrow(locale, "home.control")} intro={copy.body} className="max-w-3xl">
          {copy.heading}
        </SectionTitle>
        <IconCards
          className="mt-12"
          cards={copy.cards.map((card) => ({ icon: card.icon, title: card.title, body: card.description }))}
        />
      </div>
    </section>
  )
}

/** Section 9: Pricing Preview — sourced directly from pricingPlanCards. */
export function PricingPreviewSection({ locale }: LocalizedProps) {
  const copy = homeSectionsCopy[locale].pricing
  const planCardsByCurrency = pricingPlanCardsByCurrency(locale, "pricing_preview")
  return (
    <section className="section-spacing" id="pricing-preview">
      <div className={container}>
        <SectionTitle centered eyebrow={eyebrow(locale, "home.pricing")} intro={copy.body} className="max-w-[44rem]">
          {copy.heading}
        </SectionTitle>
        <PlanCards className="mt-10" cards={planCardsByCurrency.USD} cardsByCurrency={planCardsByCurrency} labels={billingSwitchLabels(locale)} />
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <ButtonLink
            href={localizeHref(locale, "/pricing/")}
            variant="secondary"
            data-ph-capture-attribute-section="pricing_preview"
            data-ph-capture-attribute-action="view_pricing"
            data-ph-capture-attribute-destination="/pricing/"
          >
            {copy.viewDetails}
          </ButtonLink>
          <p className="fine-print">{copy.note}</p>
        </div>
      </div>
    </section>
  )
}

/** Section 10: Developers & Agencies — secondary dual-card section for white-label, self-hosting, API, CLI & MCP. */
export function DevelopersAgenciesSection({ locale }: LocalizedProps) {
  const copy = homeSectionsCopy[locale].developers
  return (
    <section className="section-spacing" id="developers-agencies">
      <div className={container}>
        <SectionTitle
          centered
          eyebrow={eyebrow(locale, "home.developers")}
          intro={copy.body}
          className="max-w-3xl"
        >
          {copy.heading}
        </SectionTitle>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {/* Agencies & White-Label Resellers */}
          <div className="glass-card flex flex-col justify-between p-7 md:p-8">
            <div>
              <IconTile icon={Tag} />
              <h3 className="feature-heading mt-5">{copy.whiteLabelTitle}</h3>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                {copy.whiteLabelBody}
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href={localizeHref(locale, "/white-label/")}>
                {copy.whiteLabelCta}
                <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
            </div>
          </div>

          {/* Open-Source, Self-Hosted, API, CLI & MCP */}
          <div className="glass-card flex flex-col justify-between p-7 md:p-8">
            <div>
              <IconTile icon={Code2} />
              <h3 className="feature-heading mt-5">{copy.selfHostedTitle}</h3>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                {copy.selfHostedBody}
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <ButtonLink
                href={localizeHref(locale, "/solutions/self-hosted-ai-receptionist/")}
                variant="secondary"
                data-ph-capture-attribute-section="open_source"
                data-ph-capture-attribute-action="view_self_hosted_solution"
                data-ph-capture-attribute-destination="/solutions/self-hosted-ai-receptionist/"
              >
                {copy.selfHostedCta}
              </ButtonLink>
              <ButtonLink href={localizeHref(locale, "/docs/api/")} variant="ghost" size="sm">
                {copy.apiCta}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function OpenSourceSection({ locale }: LocalizedProps) {
  const copy = homeSectionsCopy[locale].openSource
  return (
    <section className="section-spacing" id="open-source">
      <div className={container}>
        <SplitCard
          media={<TileFieldArt />}
          columns="md:grid-cols-[1.35fr_1fr]"
          eyebrow={eyebrow(locale, "home.openSource")}
          headingLevel="h2"
          title={copy.heading}
          body={copy.body}
          action={
            <ButtonLink
              href={localizeHref(locale, "/solutions/self-hosted-ai-receptionist/")}
              data-ph-capture-attribute-section="open_source"
              data-ph-capture-attribute-action="view_self_hosted_solution"
              data-ph-capture-attribute-destination="/solutions/self-hosted-ai-receptionist/"
            >
              {copy.selfHostedCta}
            </ButtonLink>
          }
        />
      </div>
    </section>
  )
}
