import { billingPlanCatalog, intlLocale } from "@lobbystack/shared"
import { Fragment } from "react"

import { signupLink } from "@/marketing/components/solution-layouts/self-hosting/parts"
import { SectionTitle } from "@/marketing/components/system/SectionTitle"
import { appSignupUrl } from "@/marketing/lib/app-links"

function monthly(cents: number) {
  return new Intl.NumberFormat(intlLocale("en"), {
    style: "currency",
    currency: "USD",
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  }).format(cents / 100)
}

const freeMinutes = billingPlanCatalog.free_cloud.voiceSecondsIncluded / 60
const starterPrice = monthly(billingPlanCatalog.starter.monthlyChargeCents)
const proPrice = monthly(billingPlanCatalog.pro.monthlyChargeCents)

const groups: Array<{ label: string; rows: Array<{ topic: string; self: string; cloud: string }> }> = [
  {
    label: "Running it",
    rows: [
      { topic: "Who runs the servers", self: "You, with Docker Compose, Railway or your own cloud", cloud: "RINGTOZ" },
      { topic: "Updates", self: "You pull a release and redeploy when you're ready", cloud: "RINGTOZ rolls them out" },
      { topic: "Backups and monitoring", self: "Your team sets them up and tests restores", cloud: "RINGTOZ handles them" },
    ],
  },
  {
    label: "Paying for it",
    rows: [
      { topic: "Software", self: "No license fee under the MIT License", cloud: `Free plan, then Starter at ${starterPrice} or Pro at ${proPrice} a month` },
      { topic: "Phone and AI usage", self: "Billed to your own Twilio and OpenAI accounts", cloud: `Voice minutes in each plan, ${freeMinutes} on the free plan` },
    ],
  },
  {
    label: "Your data and code",
    rows: [
      { topic: "Where call records live", self: "Your PostgreSQL database and storage", cloud: "RINGTOZ Cloud servers" },
      { topic: "Code", self: "The same open-source code, which you can change", cloud: "The open-source code on GitHub" },
    ],
  },
]

export function CloudVsSelfHosted() {
  const signup = appSignupUrl("en")
  return (
    <section className="pt-20 md:pt-30" id="cloud-vs-self-hosted">
      <div className="mx-auto w-full max-w-site px-6">
        <SectionTitle
          centered
          eyebrow="Compare"
          intro="Both run the same receptionist. Self-host when you need the data on your own servers and have someone to look after them."
          className="max-w-3xl"
        >
          RINGTOZ Cloud or self-hosted
        </SectionTitle>

        <div
          className="glass-panel relative mt-12 overflow-x-auto"
          role="region"
          aria-label="RINGTOZ Cloud compared with self-hosting"
          tabIndex={0}
        >
          <table className="w-full min-w-[600px] text-sm">
            <caption className="sr-only">What changes between RINGTOZ Cloud and a self-hosted install</caption>
            <thead>
              <tr className="border-b border-slate-900/[0.07] bg-white/70">
                <th scope="col" className="w-[26%] py-4 pr-8 pl-6 text-left font-mono text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                  Topic
                </th>
                <th scope="col" className="w-[37%] bg-primary/[0.06] px-6 py-4 text-left font-heading text-base font-semibold tracking-[-0.02em] text-primary">
                  Self-hosted
                </th>
                <th scope="col" className="px-6 py-4 text-left font-heading text-base font-semibold tracking-[-0.02em]">
                  RINGTOZ Cloud
                </th>
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => (
                <Fragment key={group.label}>
                  <tr>
                    <td colSpan={3} className="pt-8 pb-3 pl-6 font-mono text-xs font-semibold tracking-[0.06em] text-primary uppercase">
                      {group.label}
                    </td>
                  </tr>
                  {group.rows.map((row) => (
                    <tr key={row.topic} className="border-t border-slate-900/[0.06]">
                      <th scope="row" className="py-3.5 pr-8 pl-6 text-left align-top font-medium text-foreground">
                        {row.topic}
                      </th>
                      <td className="bg-primary/[0.03] px-6 py-3.5 align-top leading-relaxed text-foreground">{row.self}</td>
                      <td className="px-6 py-3.5 align-top leading-relaxed text-muted-foreground">{row.cloud}</td>
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
        <p className="fine-print mt-6 text-center">
          Rather not run servers?{" "}
          <a
            href={signup}
            {...signupLink(signup, "self_hosted_compare")}
            className="font-medium text-primary underline decoration-primary/35 underline-offset-4 transition-colors hover:decoration-primary"
          >
            Start on RINGTOZ Cloud for free
          </a>
          .
        </p>
      </div>
    </section>
  )
}
