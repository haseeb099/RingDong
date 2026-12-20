import type { Locale } from "@/marketing/i18n"

const copy = {
  en: {
    heading: "Why contractors miss revenue",
    reasons: [
      {
        title: "On the Job Site",
        description:
          "When you're under a house, up on a roof, or operating machinery, you cannot safely pause to answer incoming calls.",
      },
      {
        title: "Talking to a Customer",
        description:
          "Interrupting an in-person walkthrough to answer your cell phone hurts trust, while ignoring the ring risks losing a new lead.",
      },
      {
        title: "Driving Between Jobs",
        description:
          "With your hands on the wheel, you cannot write down names, addresses, and service issues cleanly.",
      },
      {
        title: "After Hours & Weekends",
        description:
          "Urgent leaks and outages happen around the clock. Callers who reach voicemail at 9 PM usually dial the next contractor.",
      },
    ],
  },
  fr: {
    heading: "Pourquoi les entrepreneurs perdent des revenus",
    reasons: [
      {
        title: "Sur le chantier",
        description:
          "Quand vous êtes sous une maison, sur un toit ou avec des outils, vous ne pouvez pas répondre au téléphone de façon sûre.",
      },
      {
        title: "Avec un client",
        description:
          "Prendre un appel devant un client nuit à la confiance, tandis que l'ignorer peut faire perdre un nouveau prospect.",
      },
      {
        title: "Entre deux travaux",
        description:
          "Au volant, vous ne pouvez pas noter le nom, l'adresse et les détails techniques de l'intervention.",
      },
      {
        title: "Hors horaires et fins de semaine",
        description:
          "Les urgences arrivent 24h/24. Si un tuyau éclate le soir sans réponse, le client appelle l'entreprise suivante.",
      },
    ],
  },
  es: {
    heading: "Por qué los contratistas pierden ingresos",
    reasons: [
      {
        title: "En la obra",
        description:
          "Cuando está en un tejado o manejando herramientas, no puede detenerse con seguridad para atender el teléfono.",
      },
      {
        title: "Hablando con un cliente",
        description:
          "Interrumpir una visita presencial resta confianza, pero ignorar el teléfono hace perder al nuevo cliente potencial.",
      },
      {
        title: "Conduciendo entre trabajos",
        description:
          "Con las manos al volante no puede anotar nombre, dirección ni detalles de la avería.",
      },
      {
        title: "Fuera de horario y fines de semana",
        description:
          "Las urgencias ocurren a cualquier hora. Si nadie contesta por la noche, el propietario llama al siguiente profesional.",
      },
    ],
  },
  sr: {
    heading: "Zašto izvođači radova gube prihod",
    reasons: [
      {
        title: "Na terenu",
        description:
          "Kada ste na krovu ili radite sa alatom, ne možete bezbedno da prekinete posao da biste se javili.",
      },
      {
        title: "U razgovoru sa klijentom",
        description:
          "Prekidanje razgovora uživo narušava poverenje, dok propušten poziv često znači izgubljen novi posao.",
      },
      {
        title: "U vožnji između poslova",
        description:
          "Dok vozite, ne možete bezbedno da zapišete ime, adresu i opis kvara.",
      },
      {
        title: "Van radnog vremena i vikendom",
        description:
          "Hitni kvarovi dešavaju se 24/7. Kada se niko ne javi uveče, klijent odmah zove sledećeg majstora.",
      },
    ],
  },
} satisfies Record<
  Locale,
  { heading: string; reasons: Array<{ title: string; description: string }> }
>

export function MissedRevenueCards({ locale = "en" }: { locale?: Locale }) {
  const t = copy[locale]

  return (
    <div>
      <h2 className="feature-heading">{t.heading}</h2>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {t.reasons.map((reason) => (
          <article key={reason.title} className="glass-card p-6">
            <h3 className="card-heading">{reason.title}</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{reason.description}</p>
          </article>
        ))}
      </div>
    </div>
  )
}
