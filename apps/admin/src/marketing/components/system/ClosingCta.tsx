import { PlaneGrid } from "@/marketing/components/system/art"
import { ButtonLink } from "@/marketing/components/system/ButtonLink"

type CtaLink = {
  label: string
  href: string
  /** Analytics attributes and link targets for the button. */
  attributes?: Record<string, string | boolean | undefined>
}

type ClosingCtaProps = {
  /** Each line breaks onto its own row from md up. */
  titleLines: readonly string[]
  body?: string
  primary: CtaLink
  secondary?: CtaLink
  footnote?: string
}

/**
 * Restrained dark-indigo glass conversion section that closes marketing pages.
 * Marked data-pagefind-ignore so repeated CTA copy stays out of search excerpts.
 */
export function ClosingCta({ titleLines, body, primary, secondary, footnote }: ClosingCtaProps) {
  return (
    <section className="relative mt-20 px-4 pb-16 sm:px-6 md:mt-28 md:pb-24" data-pagefind-ignore="">
      <div className="bg-atmosphere-dark relative mx-auto max-w-site overflow-hidden rounded-[2rem] border border-slate-800/80 px-6 py-20 text-center shadow-[0_28px_80px_-24px_rgba(15,23,42,0.45)] md:px-12 md:py-28">
        <PlaneGrid className="opacity-25" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
        />
        <div className="relative mx-auto max-w-3xl">
          <h2 className="display-heading text-white">
            {titleLines.map((line, index) => (
              <span key={line}>
                {index > 0 && " "}
                <span className="md:block">{line}</span>
              </span>
            ))}
          </h2>
          {body && (
            <p className="mx-auto mt-5 max-w-[38rem] text-base leading-7 text-slate-300 md:text-lg">
              {body}
            </p>
          )}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href={primary.href} size="lg" {...primary.attributes}>
              {primary.label}
            </ButtonLink>
            {secondary && (
              <ButtonLink
                href={secondary.href}
                variant="secondary"
                size="lg"
                className="border-white/18 bg-white/10 text-white shadow-none hover:border-white/30 hover:bg-white/16"
                {...secondary.attributes}
              >
                {secondary.label}
              </ButtonLink>
            )}
          </div>
          {footnote && <p className="mt-5 text-xs leading-relaxed text-slate-400">{footnote}</p>}
        </div>
      </div>
    </section>
  )
}
