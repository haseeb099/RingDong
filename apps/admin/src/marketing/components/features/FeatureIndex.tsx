import { ArrowRight, ArrowUpRight } from "lucide-react"

import { IconTile } from "@/marketing/components/system/IconCards"
import { SectionTitle } from "@/marketing/components/system/SectionTitle"
import type { Locale } from "@/marketing/i18n"
import { eyebrow } from "@/marketing/lib/eyebrows"
import { featureIcons } from "@/marketing/lib/feature-icons"
import { featureGroups, featureIndexCopy, featureLink, type FeatureId } from "@/marketing/lib/feature-index"

export function FeatureCard({ locale, id }: { locale: Locale; id: FeatureId }) {
  const { title, body } = featureIndexCopy[locale].features[id]
  const { href, external } = featureLink(locale, id)
  const Arrow = external ? ArrowUpRight : ArrowRight

  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      data-ph-capture-attribute-section="feature_index"
      data-ph-capture-attribute-action="open_feature"
      data-ph-capture-attribute-destination={href}
      data-ph-capture-attribute-label={id}
      className="glass-card glass-card-hover group/card flex flex-col p-6 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      <span className="flex items-start justify-between">
        <IconTile icon={featureIcons[id]} />
        <Arrow
          className="size-4 text-muted-foreground transition-colors group-hover/card:text-primary group-focus-visible/card:text-primary"
          aria-hidden="true"
        />
      </span>
      <h3 className="mt-5 font-heading text-base leading-snug font-semibold tracking-[-0.015em] text-foreground">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-pretty text-muted-foreground">{body}</p>
    </a>
  )
}

/** Every feature as a glass card that opens its page or its Help Center guide. */
export function FeatureIndex({ locale = "en" }: { locale?: Locale }) {
  const copy = featureIndexCopy[locale]

  return (
    <section className="section-spacing" id="feature-index">
      <div className="mx-auto max-w-site px-6">
        <SectionTitle eyebrow={eyebrow(locale, "features.wall")} className="max-w-3xl">
          {copy.heading}
        </SectionTitle>

        <div className="mt-12 grid gap-12">
          {featureGroups.map((group) => (
            <div key={group.id}>
              <p className="eyebrow">{copy.groups[group.id]}</p>
              <div className={`mt-4 grid gap-5 ${group.features.length === 4 ? "md:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-3"}`}>
                {group.features.map((id) => (
                  <FeatureCard key={id} locale={locale} id={id} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
