import { getCopy, localizeHref, type Locale } from "@/marketing/i18n"
import { getWhiteLabelCopy } from "@/marketing/lib/white-label-copy"

export function WhiteLabelRelated({ locale }: { locale: Locale }) {
  const t = getWhiteLabelCopy(locale).related
  const links = [
    { label: t.features, href: "/features/" },
    { label: t.pricing, href: "/pricing/" },
    { label: t.affiliate, href: "/affiliate-program/" },
    { label: t.selfHosted, href: "/solutions/self-hosted-ai-receptionist/" },
  ]
  return (
    <section className="mx-auto w-full max-w-site px-6 py-12">
      <div className="flex flex-col justify-between gap-6 border-t border-border/70 pt-8 md:flex-row md:items-center">
        <h2 className="eyebrow">
          {getCopy(locale).common.relatedResources}
        </h2>
        <div className="flex flex-wrap gap-2.5">
          {links.map((link) => (
            <a
              key={link.href}
              href={localizeHref(locale, link.href)}
              className="glass-subtle inline-flex h-9 items-center rounded-full px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary/30 hover:bg-white hover:text-primary"
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
