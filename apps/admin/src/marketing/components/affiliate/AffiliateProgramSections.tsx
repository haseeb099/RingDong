import {
  ArrowRight,
  Check,
  Gift,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import { AtmosphericBackdrop } from "@/marketing/components/system/GlassSurface"
import { IconTile } from "@/marketing/components/system/IconCards"
import { buttonVariants } from "@/marketing/components/ui/button"
import { localizeHref, type Locale } from "@/marketing/i18n"
import { appAffiliateSignupUrl } from "@/marketing/lib/app-links"
import { eyebrow } from "@/marketing/lib/eyebrows"
import { cn } from "@/marketing/lib/utils"

const AFFILIATE_DOCS_URL =
  "https://docs.ringtoz.com/billing/affiliate-program"

const copy = {
  en: {
    hero: {
      headingPrefix: "Become a",
      headingAccent: "RINGTOZ",
      headingSuffix: "affiliate",
      subhead:
        "Refer businesses to RINGTOZ hosted plans and earn 20% of their payments for 12 months. Referrals save 5% when they sign up through your link.",
      cta: "Join the program",
    },
    benefits: {
      heading: "What you earn",
      items: [
        {
          title: "20% for 12 months",
          description:
            "You earn 20% on each hosted plan payment during the customer's first year. The commission repeats monthly while they stay subscribed.",
          icon: TrendingUp,
        },
        {
          title: "5% off for referrals",
          description:
            "Referrals get 5% off hosted RINGTOZ plans at signup.",
          icon: Gift,
        },
        {
          title: "Simple payouts",
          description:
            "We hold commissions for 30 days. Balances of $100 or more get paid monthly through PayPal.",
          icon: Wallet,
        },
      ],
    },
    details: {
      howItWorks: {
        heading: "How it works",
        steps: [
          <>
            Log in and open <strong>Affiliate Program</strong> from the gift icon
            in the top-right header.
          </>,
          <>
            Add your <strong>PayPal email</strong> in affiliate settings for
            payouts.
          </>,
          "Share your referral link in newsletters, websites, videos, and direct recommendations.",
          "Track clicks, referrals, pending commissions, and payouts in your dashboard.",
        ],
      },
      whoShouldApply: {
        heading: "Who should apply",
        items: [
          <>
            <strong>Marketing agencies</strong> helping local businesses capture
            leads from phone calls
          </>,
          <>
            <strong>Web designers and SEO consultants</strong> with small-business
            clients who miss calls
          </>,
          <>
            <strong>Business and automation consultants</strong> improving
            operations and lead capture
          </>,
          <>
            <strong>Creators and newsletter writers</strong> covering AI tools,
            local business growth, or missed-call recovery
          </>,
        ],
        whiteLabel: {
          prefix: "To sell RINGTOZ under your own brand, see the ",
          link: "white-label partner program",
          suffix: ".",
        },
      },
    },
    guidelines: {
      heading: "Program guidelines",
      items: [
        {
          title: "Keep it accurate",
          description:
            "Describe RINGTOZ accurately. Recommend it for missed calls, after-hours coverage, booking, and routing problems you have seen firsthand.",
        },
        {
          title: "Disclose compensation",
          description:
            "Tell your audience when you earn commission from a referral.",
        },
        {
          title: "Paid search rules",
          description:
            "Do not bid on RINGTOZ trademarks or confusingly similar terms in paid search ads.",
        },
        {
          title: "Fair promotion",
          description:
            "Avoid fake reviews, misleading claims, self-referrals, coupon abuse, artificial traffic, or impersonating RINGTOZ.",
        },
        {
          title: "Program terms",
          descriptionPrefix: "Attribution, holds, refunds, and payout rules are in our",
          termsLabel: "Terms of Service",
          descriptionSuffix: "RINGTOZ may update or pause the program as needed.",
        },
      ],
      footerPrefix: "Questions? Email",
      footerMiddle: "or read the",
      footerDocsLabel: "affiliate program docs",
    },
  },
  fr: {
    hero: {
      headingPrefix: "Devenez affilié",
      headingAccent: "RINGTOZ",
      headingSuffix: "",
      subhead:
        "Parrainez des entreprises vers les forfaits hébergés RINGTOZ et touchez 20 % de leurs paiements pendant 12 mois. Les parrainages obtiennent 5 % de rabais lorsqu'ils s'inscrivent via votre lien.",
      cta: "Rejoindre le programme",
    },
    benefits: {
      heading: "Ce que vous obtenez",
      items: [
        {
          title: "20 % pendant 12 mois",
          description:
            "Vous touchez 20 % sur chaque paiement de forfait hébergé pendant la première année du client. La commission se renouvelle chaque mois tant qu'il reste abonné.",
          icon: TrendingUp,
        },
        {
          title: "5 % de rabais pour les parrainages",
          description:
            "Les parrainages obtiennent 5 % de rabais sur les forfaits hébergés RINGTOZ à l'inscription.",
          icon: Gift,
        },
        {
          title: "Paiements simples",
          description:
            "Nous retenons chaque commission 30 jours. Les soldes de 100 $ ou plus sont payés chaque mois via PayPal.",
          icon: Wallet,
        },
      ],
    },
    details: {
      howItWorks: {
        heading: "Comment ça marche",
        steps: [
          <>
            Connectez-vous et ouvrez <strong>Programme d'affiliation</strong> via
            l'icône cadeau en haut à droite.
          </>,
          <>
            Ajoutez votre <strong>adresse e-mail PayPal</strong> dans les
            paramètres d'affiliation pour les paiements.
          </>,
          "Partagez votre lien de parrainage dans vos newsletters, sites web, vidéos et recommandations directes.",
          "Suivez les clics, les parrainages, les commissions en attente et les paiements dans votre tableau de bord.",
        ],
      },
      whoShouldApply: {
        heading: "Qui devrait postuler",
        items: [
          <>
            <strong>Agences marketing</strong> aidant les entreprises locales à
            capturer des prospects par téléphone
          </>,
          <>
            <strong>Web designers et consultants SEO</strong> avec des clients PME
            qui manquent des appels
          </>,
          <>
            <strong>Consultants en affaires et en automatisation</strong>{" "}
            améliorant les opérations et la capture de prospects
          </>,
          <>
            <strong>Créateurs et rédacteurs de newsletters</strong> couvrant les
            outils IA, la croissance des entreprises locales ou la récupération
            d'appels manqués
          </>,
        ],
        whiteLabel: {
          prefix: "Pour vendre RINGTOZ sous votre propre marque, consultez le ",
          link: "programme partenaire en marque blanche",
          suffix: ".",
        },
      },
    },
    guidelines: {
      heading: "Directives",
      items: [
        {
          title: "Restez précis",
          description:
            "Décrivez RINGTOZ avec précision. Recommandez-le pour les appels manqués, la couverture hors horaires, la réservation et le routage.",
        },
        {
          title: "Divulguez votre rémunération",
          description:
            "Dites à votre audience quand vous touchez une commission sur un parrainage.",
        },
        {
          title: "Annonces de recherche",
          description:
            "N'enchérissez pas sur les marques RINGTOZ ou des termes similaires pouvant prêter à confusion dans les annonces payantes.",
        },
        {
          title: "Promotion loyale",
          description:
            "Évitez les faux avis, l'auto-parrainage, l'abus de coupons, le trafic artificiel ou l'usurpation de RINGTOZ.",
        },
        {
          title: "Conditions du programme",
          descriptionPrefix: "L'attribution, les retenues, les remboursements et les règles de paiement sont dans nos",
          termsLabel: "Conditions d'utilisation",
          descriptionSuffix: "RINGTOZ peut modifier ou suspendre le programme à tout moment.",
        },
      ],
      footerPrefix: "Des questions ? Écrivez à",
      footerMiddle: "ou consultez la",
      footerDocsLabel: "documentation du programme d'affiliation",
    },
  },
  es: {
    hero: {
      headingPrefix: "Hágase afiliado de",
      headingAccent: "RINGTOZ",
      headingSuffix: "",
      subhead:
        "Recomiende los planes alojados de RINGTOZ a otros negocios y gane el 20% de sus pagos durante 12 meses. Sus referidos ahorran un 5% al registrarse con su enlace.",
      cta: "Unirse al programa",
    },
    benefits: {
      heading: "Lo que obtiene",
      items: [
        {
          title: "20% durante 12 meses",
          description:
            "Gana el 20% de cada pago de plan alojado durante el primer año del cliente. La comisión se repite cada mes mientras siga suscrito.",
          icon: TrendingUp,
        },
        {
          title: "5% de descuento para referidos",
          description:
            "Sus referidos obtienen un 5% de descuento en los planes alojados de RINGTOZ al registrarse.",
          icon: Gift,
        },
        {
          title: "Pagos sencillos",
          description:
            "Retenemos las comisiones durante 30 días. Los saldos de $100 o más se pagan cada mes por PayPal.",
          icon: Wallet,
        },
      ],
    },
    details: {
      howItWorks: {
        heading: "Cómo funciona",
        steps: [
          <>
            Inicie sesión y abra <strong>Programa de afiliados</strong> desde el
            icono de regalo, arriba a la derecha.
          </>,
          <>
            Añada su <strong>correo de PayPal</strong> en la configuración de
            afiliado para recibir los pagos.
          </>,
          "Comparta su enlace de referido en boletines, sitios web, videos y recomendaciones directas.",
          "Siga los clics, referidos, comisiones pendientes y pagos desde su panel.",
        ],
      },
      whoShouldApply: {
        heading: "Para quién es",
        items: [
          <>
            <strong>Agencias de marketing</strong> que ayudan a negocios locales
            a captar clientes potenciales por teléfono
          </>,
          <>
            <strong>Diseñadores web y consultores SEO</strong> con pequeños
            negocios como clientes que pierden llamadas
          </>,
          <>
            <strong>Consultores de negocio y automatización</strong> que mejoran
            la operación y la captación de clientes potenciales
          </>,
          <>
            <strong>Creadores y autores de boletines</strong> que hablan de
            herramientas de IA, crecimiento de negocios locales o recuperación
            de llamadas perdidas
          </>,
        ],
        whiteLabel: {
          prefix: "Para vender RINGTOZ con su propia marca, consulte el ",
          link: "programa de socios de marca blanca",
          suffix: ".",
        },
      },
    },
    guidelines: {
      heading: "Normas",
      items: [
        {
          title: "Sea preciso",
          description:
            "Describa RINGTOZ con precisión. Recomiéndelo para llamadas perdidas, atención fuera de horario, reservas y enrutamiento.",
        },
        {
          title: "Declare su comisión",
          description:
            "Diga a su audiencia cuando gane una comisión por un referido.",
        },
        {
          title: "Anuncios de búsqueda",
          description:
            "No puje por las marcas de RINGTOZ ni por términos parecidos en anuncios de búsqueda de pago.",
        },
        {
          title: "Promoción leal",
          description:
            "Evite reseñas falsas, autorreferidos, abuso de cupones, tráfico artificial o hacerse pasar por RINGTOZ.",
        },
        {
          title: "Condiciones del programa",
          descriptionPrefix:
            "Las reglas de atribución, retenciones, reembolsos y pagos están en nuestros",
          termsLabel: "Términos del servicio",
          descriptionSuffix:
            "RINGTOZ puede cambiar o pausar el programa en cualquier momento.",
        },
      ],
      footerPrefix: "¿Tiene preguntas? Escriba a",
      footerMiddle: "o lea la",
      footerDocsLabel: "documentación del programa de afiliados",
    },
  },
  sr: {
    hero: {
      headingPrefix: "Preporučite",
      headingAccent: "RINGTOZ",
      headingSuffix: "i zaradite",
      subhead:
        "Preporučite hostovane RINGTOZ pakete drugim firmama i zaradite 20% njihovih uplata tokom 12 meseci. Preporučeni klijenti štede 5% kada se registruju preko Vašeg linka.",
      cta: "Pridružite se programu",
    },
    benefits: {
      heading: "Šta dobijate",
      items: [
        {
          title: "20% tokom 12 meseci",
          description:
            "Zarađujete 20% od svake uplate za hostovani paket tokom prve godine klijenta. Provizija se ponavlja svakog meseca dok je pretplata aktivna.",
          icon: TrendingUp,
        },
        {
          title: "5% popusta za preporučene",
          description:
            "Preporučeni klijenti dobijaju 5% popusta na hostovane RINGTOZ pakete pri registraciji.",
          icon: Gift,
        },
        {
          title: "Jednostavne isplate",
          description:
            "Provizije zadržavamo 30 dana. Stanja od $100 ili više isplaćujemo mesečno putem PayPal-a.",
          icon: Wallet,
        },
      ],
    },
    details: {
      howItWorks: {
        heading: "Kako funkcioniše",
        steps: [
          <>
            Prijavite se i otvorite <strong>Program preporuka</strong> preko
            ikonice poklona u gornjem desnom uglu.
          </>,
          <>
            Dodajte svoju <strong>PayPal e-adresu</strong> za isplate u
            podešavanjima programa preporuka.
          </>,
          "Delite svoj link za preporuke u biltenima, na sajtovima, u video snimcima i kroz direktne preporuke.",
          "Pratite klikove, preporuke, provizije na čekanju i isplate na kontrolnoj tabli.",
        ],
      },
      whoShouldApply: {
        heading: "Kome je namenjen",
        items: [
          <>
            <strong>Marketinškim agencijama</strong> koje pomažu lokalnim
            firmama da dobiju potencijalne klijente iz telefonskih poziva
          </>,
          <>
            <strong>Veb dizajnerima i SEO konsultantima</strong> čiji mali
            klijenti propuštaju pozive
          </>,
          <>
            <strong>Poslovnim konsultantima i konsultantima za automatizaciju</strong>{" "}
            koji unapređuju poslovanje i prikupljanje potencijalnih klijenata
          </>,
          <>
            <strong>Kreatorima i autorima biltena</strong> koji pišu o AI
            alatima, rastu lokalnih firmi ili vraćanju propuštenih poziva
          </>,
        ],
        whiteLabel: {
          prefix: "Da biste prodavali RINGTOZ pod svojim brendom, pogledajte ",
          link: "white-label partnerski program",
          suffix: ".",
        },
      },
    },
    guidelines: {
      heading: "Pravila",
      items: [
        {
          title: "Budite tačni",
          description:
            "Opišite RINGTOZ tačno. Preporučite ga za propuštene pozive, pokrivanje van radnog vremena, zakazivanje i usmeravanje poziva.",
        },
        {
          title: "Navedite da dobijate proviziju",
          description:
            "Recite publici kada zarađujete proviziju od preporuke.",
        },
        {
          title: "Pravila plaćenog oglašavanja",
          description:
            "Ne licitirajte za RINGTOZ žigove ni za slične izraze u plaćenim oglasima na pretraživačima.",
        },
        {
          title: "Poštena promocija",
          description:
            "Izbegavajte lažne recenzije, samopreporuke, zloupotrebu kupona, veštački saobraćaj i predstavljanje u ime brenda RINGTOZ.",
        },
        {
          title: "Uslovi programa",
          descriptionPrefix:
            "Pravila o pripisivanju, zadržavanju, povraćaju novca i isplatama nalaze se u našim",
          termsLabel: "Uslovima korišćenja",
          descriptionSuffix:
            "RINGTOZ može da izmeni ili pauzira program u bilo kom trenutku.",
        },
      ],
      footerPrefix: "Imate pitanja? Pišite na",
      footerMiddle: "ili pročitajte",
      footerDocsLabel: "dokumentaciju programa preporuka",
    },
  },
} satisfies Record<
  Locale,
  {
    hero: {
      headingPrefix: string
      headingAccent: string
      headingSuffix: string
      subhead: string
      cta: string
    }
    benefits: {
      heading: string
      items: Array<{
        title: string
        description: string
        icon: LucideIcon
      }>
    }
    details: {
      howItWorks: {
        heading: string
        steps: Array<string | React.ReactNode>
      }
      whoShouldApply: {
        heading: string
        items: Array<React.ReactNode>
        whiteLabel: { prefix: string; link: string; suffix: string }
      }
    }
    guidelines: {
      heading: string
      items: Array<
        | {
            title: string
            description: string
          }
        | {
            title: string
            descriptionPrefix: string
            termsLabel: string
            descriptionSuffix: string
          }
      >
      footerPrefix: string
      footerMiddle: string
      footerDocsLabel: string
    }
  }
>

function CheckListItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#16A34A]/12 text-[#16A34A]">
        <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
      </span>
      <span className="body-copy text-foreground">{children}</span>
    </li>
  )
}

type AffiliateProgramSectionsProps = {
  locale?: Locale
}

export function AffiliateProgramHero({
  locale = "en",
}: AffiliateProgramSectionsProps) {
  const t = copy[locale].hero

  return (
    <section className="relative overflow-hidden" id="hero">
      <AtmosphericBackdrop variant="hero" />
      <div className="relative mx-auto max-w-site px-6 pt-12 pb-10 md:pt-16 md:pb-12">
        <div className="mx-auto max-w-4xl text-center">
          <p className="eyebrow">{eyebrow(locale, "affiliate.hero")}</p>
          <h1 className="display-heading mt-4">
            {t.headingPrefix}{" "}
            {t.headingAccent}
            {t.headingSuffix ? ` ${t.headingSuffix}` : ""}
          </h1>

          <p className="body-copy mx-auto mt-6 max-w-[65ch] md:text-lg">
            {t.subhead}
          </p>

          <div className="mt-8">
            <a
              href={appAffiliateSignupUrl(locale)}
              className={cn(buttonVariants({ size: "lg" }))}
            >
              {t.cta}
              <ArrowRight className="ml-1 size-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export function AffiliateProgramBenefits({
  locale = "en",
}: AffiliateProgramSectionsProps) {
  const t = copy[locale].benefits

  return (
    <section className="section-spacing" id="benefits">
      <div className="mx-auto max-w-site px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">{eyebrow(locale, "affiliate.benefits")}</p>
          <h2 className="section-heading mt-4">{t.heading}</h2>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {t.items.map((item) => (
            <div key={item.title} className="glass-card p-7 md:p-8">
              <IconTile icon={item.icon} />
              <h3 className="card-heading mt-5">{item.title}</h3>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function AffiliateProgramDetails({
  locale = "en",
}: AffiliateProgramSectionsProps) {
  const t = copy[locale].details

  return (
    <section className="section-spacing" id="details">
      <div className="mx-auto max-w-site px-6">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="glass-card p-7 md:p-9">
            <p className="eyebrow">{eyebrow(locale, "affiliate.details")}</p>
            <h2 className="feature-heading mt-4">{t.howItWorks.heading}</h2>
            <ul className="mt-6 flex flex-col gap-4">
              {t.howItWorks.steps.map((step, index) => (
                <CheckListItem key={index}>{step}</CheckListItem>
              ))}
            </ul>
          </div>

          <div className="glass-card p-7 md:p-9">
            <h2 className="feature-heading">{t.whoShouldApply.heading}</h2>
            <ul className="mt-6 flex flex-col gap-4">
              {t.whoShouldApply.items.map((item, index) => (
                <CheckListItem key={index}>{item}</CheckListItem>
              ))}
            </ul>
            <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
              {t.whoShouldApply.whiteLabel.prefix}
              <a
                href={localizeHref(locale, "/white-label/")}
                className="font-medium text-primary underline underline-offset-4"
              >
                {t.whoShouldApply.whiteLabel.link}
              </a>
              {t.whoShouldApply.whiteLabel.suffix}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function AffiliateProgramGuidelines({
  locale = "en",
}: AffiliateProgramSectionsProps) {
  const t = copy[locale].guidelines
  const termsHref = localizeHref(locale, "/terms/#affiliate-program")

  return (
    <section className="section-spacing" id="guidelines">
      <div className="mx-auto max-w-site px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">{eyebrow(locale, "affiliate.guidelines")}</p>
          <h2 className="section-heading mt-4">{t.heading}</h2>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {t.items.map((item) => (
            <div key={item.title} className="glass-card p-6">
              <h3 className="font-heading text-base font-semibold text-foreground">{item.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {"description" in item ? (
                  item.description
                ) : (
                  <>
                    {item.descriptionPrefix}{" "}
                    <a
                      href={termsHref}
                      className="font-medium text-primary underline underline-offset-4"
                    >
                      {item.termsLabel}
                    </a>
                    . {item.descriptionSuffix}
                  </>
                )}
              </p>
            </div>
          ))}
        </div>

        <p className="body-copy mt-12 text-center text-muted-foreground">
          {t.footerPrefix}{" "}
          <a
            href="mailto:hello@ringtoz.com"
            className="font-medium text-primary underline underline-offset-4"
          >
            hello@ringtoz.com
          </a>{" "}
          {t.footerMiddle}{" "}
          <a
            href={AFFILIATE_DOCS_URL}
            className="font-medium text-primary underline underline-offset-4"
          >
            {t.footerDocsLabel}
          </a>
          .
        </p>
      </div>
    </section>
  )
}

export function AffiliateProgramSections({
  locale = "en",
}: AffiliateProgramSectionsProps) {
  return (
    <>
      <AffiliateProgramHero locale={locale} />
      <AffiliateProgramBenefits locale={locale} />
      <AffiliateProgramDetails locale={locale} />
      <AffiliateProgramGuidelines locale={locale} />
    </>
  )
}
