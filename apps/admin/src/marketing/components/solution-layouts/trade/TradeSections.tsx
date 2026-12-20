import { billingPlanCatalog, intlLocale } from "@lobbystack/shared"
import {
  Building2,
  CalendarCheck,
  Check,
  ChevronRight,
  CloudHail,
  DoorOpen,
  Hammer,
  HardHat,
  KeyRound,
  MessageSquareText,
  NotebookPen,
  PhoneForwarded,
  PhoneOff,
  WashingMachine,
  Wind,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react"
import type { ReactNode } from "react"

import { TranscriptScene, TranscriptText } from "@/marketing/components/scenes/TranscriptScene"
import {
  TradeAnswerScene,
  TradeBookingScene,
  TradeSummaryScene,
} from "@/marketing/components/solution-layouts/trade/TradeScenes"
import { AppFrame, Screenshot } from "@/marketing/components/system/AppFrame"
import { ButtonLink } from "@/marketing/components/system/ButtonLink"
import { IconCards, IconTile } from "@/marketing/components/system/IconCards"
import { MediaCard } from "@/marketing/components/system/MediaCard"
import { SectionTitle } from "@/marketing/components/system/SectionTitle"
import { SplitCard } from "@/marketing/components/system/SplitCard"
import { getCopy, localizeHref, type Locale } from "@/marketing/i18n"
import { dashboardShot } from "@/marketing/lib/screenshots"
import type { SeoLandingPage } from "@/marketing/lib/seo-landing-pages"
import {
  callActionTitle,
  exampleCallFootnote,
  routingGroups,
  sceneLines,
  tradeArticle,
  type CallAction,
  type TradeDetails,
} from "@/marketing/lib/trade-details"
import { cn } from "@/marketing/lib/utils"

type SectionProps = { page: SeoLandingPage; details: TradeDetails; locale: Locale }

export const container = "mx-auto w-full max-w-site px-6"
export const sectionSpacing = "pt-20 md:pt-30"

const fits = {
  hero: "[--scene-scale:0.74] sm:[--scene-scale:1] lg:[--scene-scale:1.05] xl:[--scene-scale:1.15]",
  transcript: "[--scene-scale:0.62] sm:[--scene-scale:0.9] md:[--scene-scale:0.86] lg:[--scene-scale:0.98] xl:[--scene-scale:1.04]",
  card: "[--scene-scale:0.68] sm:[--scene-scale:1] lg:[--scene-scale:0.92] xl:[--scene-scale:1]",
  summary: "[--scene-scale:0.56] sm:[--scene-scale:0.86] md:[--scene-scale:0.8] lg:[--scene-scale:0.96] xl:[--scene-scale:1.04]",
} as const

export function SceneFit({ fit, children }: { fit: keyof typeof fits; children: ReactNode }) {
  return <div className={cn("absolute inset-0", fits[fit])}>{children}</div>
}

function CheckDot() {
  return (
    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#16A34A]/12 text-[#16A34A]">
      <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
    </span>
  )
}

export function TradeExampleCall({ details }: SectionProps) {
  return (
    <section className={sectionSpacing} id="example-call">
      <div className={container}>
        <SectionTitle centered eyebrow="Example call" intro={details.pitch.intro} className="max-w-3xl">
          {details.pitch.title}
        </SectionTitle>
        <SplitCard
          className="mt-12"
          columns="md:grid-cols-[1.2fr_1fr]"
          mediaClassName="min-h-[19rem] sm:min-h-[24rem] md:min-h-[28rem]"
          media={
            <SceneFit fit="transcript">
              <TranscriptScene lines={sceneLines(details)} tilt="right" />
            </SceneFit>
          }
          eyebrow={details.business}
          title={details.callCard.title}
          body={
            <>
              <p>{details.scenario}</p>
              <p className="mt-3">{details.callCard.body}</p>
            </>
          }
        />
        <TranscriptText
          className="mt-4"
          summary="Read the whole call"
          lines={details.call}
          speakerLabels={{ caller: "Caller", ringdong: "RINGTOZ" }}
          outcome={details.outcome}
          footnote={exampleCallFootnote(details)}
        />
      </div>
    </section>
  )
}

const actionIcons: Record<CallAction, LucideIcon> = {
  Transfers: PhoneForwarded,
  Books: CalendarCheck,
  Answers: MessageSquareText,
  "Takes a message": NotebookPen,
  "Ends the call": PhoneOff,
}

export function TradeCallRules({ details }: SectionProps) {
  return (
    <section className={sectionSpacing} id="call-handling">
      <div className={container}>
        <SectionTitle eyebrow="Call rules" intro={details.rules.intro} className="max-w-3xl">
          {details.rules.title}
        </SectionTitle>
        <IconCards
          className="mt-12"
          cards={routingGroups(details).map(({ action, rows }) => ({
            icon: actionIcons[action],
            title: callActionTitle(action, details),
            body: (
              <ul className="space-y-3">
                {rows.map((row) => (
                  <li key={row.call}>
                    <span className="block font-medium text-foreground">{row.call}</span>
                    <span className="block">{row.detail}.</span>
                  </li>
                ))}
              </ul>
            ),
          }))}
        />
      </div>
    </section>
  )
}

export function TradeFeatures({ page, details, locale }: SectionProps) {
  const scenes = [
    <TradeBookingScene key="booking" details={details} locale={locale} />,
    <TradeAnswerScene key="answer" details={details} locale={locale} />,
  ]
  return (
    <section className={sectionSpacing} id="features">
      <div className={container}>
        <SectionTitle centered eyebrow="Everyday calls" intro={details.features.intro} className="max-w-3xl">
          {details.features.title}
        </SectionTitle>
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {page.sections.slice(0, 2).map((section, index) => (
            <MediaCard
              key={section.title}
              media={<SceneFit fit="card">{scenes[index]}</SceneFit>}
              mediaClassName="h-64 sm:h-80"
              title={section.title}
              body={section.body}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export function TradeIntake({ details, locale }: SectionProps) {
  return (
    <section className={sectionSpacing} id="intake">
      <div className={container}>
        <SplitCard
          reverse
          columns="md:grid-cols-[1.1fr_1fr]"
          mediaClassName="min-h-[19rem] sm:min-h-[24rem] md:min-h-[30rem]"
          media={
            <SceneFit fit="summary">
              <TradeSummaryScene details={details} locale={locale} />
            </SceneFit>
          }
          eyebrow="Intake"
          headingLevel="h2"
          title={details.intakeCopy.title}
          body={details.intakeCopy.body}
        >
          <ul className="mt-6 space-y-3">
            {details.intake.map((question) => (
              <li key={question} className="flex items-start gap-3 text-base leading-6 text-foreground">
                <CheckDot />
                {question}
              </li>
            ))}
          </ul>
        </SplitCard>
      </div>
    </section>
  )
}

export function TradeDashboard({ locale }: SectionProps) {
  return (
    <section className={sectionSpacing} id="dashboard">
      <div className={container}>
        <SectionTitle
          centered
          eyebrow="Dashboard"
          intro="Each answered call shows its outcome, the caller's answers, a transcript, and a recording. Messages land in your inbox, with text alerts if you turn them on."
          className="max-w-3xl"
        >
          Read any call the next morning
        </SectionTitle>
        <AppFrame className="mt-12">
          <Screenshot
            shot={dashboardShot(locale)}
            alt="RINGTOZ dashboard home with this month's calls, follow-ups, upcoming appointments, and recent calls"
          />
        </AppFrame>
      </div>
    </section>
  )
}

export function TradeSetup({ details }: SectionProps) {
  const steps = [
    {
      title: "Write your rules",
      body: `Say in plain words what counts as ${tradeArticle(details.noun)} ${details.noun} emergency, which jobs to book, and which prices callers can hear. Then add the number urgent calls ring.`,
    },
    {
      title: "Call it yourself",
      body: "Call your RINGTOZ number with a sample emergency, then with a routine job. Refine the rules until both calls go the way you want.",
    },
    {
      title: "Forward your number",
      body: "Keep the number your customers know. Your carrier can forward every call, or only the ones you miss and the ones after hours.",
    },
  ]
  return (
    <section className={sectionSpacing} id="setup">
      <div className={container}>
        <SectionTitle eyebrow="Setup" intro="Setup takes about 10 minutes. Test every rule on the Free plan before a customer calls." className="max-w-3xl">
          Three steps before the first real call
        </SectionTitle>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="glass-card p-6 md:p-7">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary/10 font-mono text-xs font-semibold text-primary">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="card-heading mt-6">{step.title}</h3>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function monthlyPrice(locale: Locale, cents: number) {
  return new Intl.NumberFormat(intlLocale(locale), {
    style: "currency",
    currency: "USD",
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  }).format(cents / 100)
}

export function TradeCompare({ details, locale }: SectionProps) {
  const starter = monthlyPrice(locale, billingPlanCatalog.starter.monthlyChargeCents)
  const pro = monthlyPrice(locale, billingPlanCatalog.pro.monthlyChargeCents)
  const rows = [
    {
      topic: "Booking",
      ai: "Books into Google Calendar, Cal.com or Calendly during the call",
      live: "Often takes a message for you to return",
    },
    {
      topic: "Emergencies",
      ai: "Follows the rules you write and transfers to your on-call number",
      live: "Follows the script you send",
    },
    {
      topic: "Call records",
      ai: "A transcript, recording, and summary of each call",
      live: "Message notes, which vary by service",
    },
    {
      topic: "Languages",
      ai: "Switches naturally across supported caller languages",
      live: "Varies by service",
    },
    {
      topic: "Unusual calls",
      ai: "Transfers them to your team or takes a message",
      live: "An operator can use judgment",
    },
    {
      topic: "Pricing",
      ai: `Free plan, then ${starter} or ${pro} a month with minutes included`,
      live: "Usually billed per minute or per call",
    },
  ]
  return (
    <section className={sectionSpacing} id="ai-vs-live-answering">
      <div className={container}>
        <SectionTitle
          centered
          eyebrow="Compare"
          intro="A live answering service puts an operator on the line. RINGTOZ answers with AI and hands calls to your team when your rules say so."
          className="max-w-3xl"
        >
          {`AI and live ${details.noun} answering services compared`}
        </SectionTitle>
        <div
          className="glass-panel relative mt-12 overflow-x-auto"
          role="region"
          aria-label={`RINGTOZ compared with a live ${details.noun} answering service`}
          tabIndex={0}
        >
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-slate-900/[0.07] bg-white/70">
                <th scope="col" className="w-[22%] py-4 pr-6 pl-6 text-left font-mono text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                  Topic
                </th>
                <th
                  scope="col"
                  className="w-[39%] bg-primary/[0.06] px-6 py-4 text-left font-heading text-base font-semibold tracking-[-0.02em] text-primary"
                >
                  RINGTOZ
                </th>
                <th scope="col" className="px-6 py-4 text-left font-heading text-base font-semibold tracking-[-0.02em] text-foreground">
                  Live answering service
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.topic} className="border-t border-slate-900/[0.06]">
                  <th scope="row" className="py-4 pr-6 pl-6 text-left align-top font-medium text-foreground">
                    {row.topic}
                  </th>
                  <td className="bg-primary/[0.03] px-6 py-4 align-top leading-relaxed text-foreground">{row.ai}</td>
                  <td className="px-6 py-4 align-top leading-relaxed text-muted-foreground">{row.live}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

const tradeIcons: Record<string, LucideIcon> = {
  "ai-receptionist-for-plumbers": Wrench,
  "ai-receptionist-for-hvac": Wind,
  "ai-receptionist-for-electricians": Zap,
  "ai-receptionist-for-garage-door-repair": DoorOpen,
  "ai-receptionist-for-appliance-repair": WashingMachine,
  "ai-receptionist-for-restoration-companies": Hammer,
  "ai-receptionist-for-locksmiths": KeyRound,
  "after-hours-answering-service-for-contractors": HardHat,
  "roofing-answering-service": CloudHail,
  "property-management-answering-service": Building2,
}

export function TradeOthers({ others, locale }: { others: SeoLandingPage[]; locale: Locale }) {
  if (others.length === 0) return null
  return (
    <section className={sectionSpacing} id="other-trades">
      <div className={container}>
        <SectionTitle eyebrow="Other trades" className="max-w-3xl">
          Answering services for other trades
        </SectionTitle>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((trade) => (
            <li key={trade.path}>
              <a
                href={localizeHref(locale, trade.path)}
                className="glass-card glass-card-hover group flex items-center gap-4 px-5 py-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <IconTile icon={tradeIcons[trade.slug] ?? Wrench} className="size-10" />
                <span className="min-w-0 flex-1 text-[0.9375rem] font-semibold text-foreground">{trade.eyebrow}</span>
                <ChevronRight
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function TradeRelated({ page, locale }: { page: SeoLandingPage; locale: Locale }) {
  if (page.relatedLinks.length === 0) return null
  return (
    <section className={cn(container, "pt-16")}>
      <div className="flex flex-col justify-between gap-6 border-t border-border/70 pt-8 md:flex-row md:items-center">
        <h2 className="eyebrow">{getCopy(locale).common.relatedResources}</h2>
        <div className="flex flex-wrap gap-2.5">
          {page.relatedLinks.map((link) => (
            <ButtonLink
              key={link.href}
              href={localizeHref(locale, link.href)}
              variant="secondary"
              size="sm"
              className="h-auto min-h-8 max-w-full py-1.5 whitespace-normal"
            >
              {link.label}
            </ButtonLink>
          ))}
        </div>
      </div>
    </section>
  )
}
