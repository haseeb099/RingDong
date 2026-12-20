import type { Locale } from "@/marketing/i18n"

// The pricing page's words, shared by its sections and the homepage preview.
export const pricingSectionCopy = {
  en: {
    heading: "Plans for businesses of every size",
    intro:
      "Start free. Starter and Pro add a dedicated number, more minutes and clear overage rates.",
    monthly: "Monthly",
    annual: "Annual",
    save: "Save 20%",
    compareHeading: "Compare plans in detail",
    compareIntro:
      "Free gives you 30 voice minutes a month and a phone number for 14 days. Starter and Pro add a dedicated number and monthly allowances.",
    billingLabel: "Billing interval",
    currencyLabel: "Currency",
    tableLabel: "Plan comparison table",
    caption:
      "Feature comparison across Free, Starter, Pro, and Enterprise plans.",
    feature: "Feature",
    included: "Included",
    notIncluded: "Not included",
    taxNote: "Applicable VAT, GST or sales tax is calculated at checkout.",
  },
  fr: {
    heading: "Des forfaits pour entreprises de toute taille",
    intro:
      "Commencez gratuitement. Starter et Pro ajoutent un numéro dédié, plus de minutes et des tarifs de dépassement clairs.",
    monthly: "Mensuel",
    annual: "Annuel",
    save: "Économisez 20 %",
    compareHeading: "Comparer les forfaits en détail",
    compareIntro:
      "Free vous donne 30 minutes vocales par mois et un numéro de téléphone pendant 14 jours. Starter et Pro ajoutent un numéro dédié et des volumes mensuels.",
    billingLabel: "Intervalle de facturation",
    currencyLabel: "Devise",
    tableLabel: "Tableau de comparaison des forfaits",
    caption:
      "Comparaison des fonctionnalités entre les forfaits Free, Starter, Pro et Enterprise.",
    feature: "Fonctionnalité",
    included: "Inclus",
    notIncluded: "Non inclus",
    taxNote: "La TVA ou taxe sur les ventes applicable est calculée au paiement.",
  },
  es: {
    heading: "Planes para negocios de todos los tamaños",
    intro:
      "Empiece gratis. Starter y Pro añaden un número dedicado, más minutos y tarifas de excedente claras.",
    monthly: "Mensual",
    annual: "Anual",
    save: "Ahorre 20%",
    compareHeading: "Compare los planes en detalle",
    compareIntro:
      "Free le da 30 minutos de voz al mes y un número de teléfono durante 14 días. Starter y Pro añaden un número dedicado y minutos mensuales incluidos.",
    billingLabel: "Periodo de facturación",
    currencyLabel: "Moneda",
    tableLabel: "Tabla comparativa de planes",
    caption:
      "Comparación de funciones entre los planes Free, Starter, Pro y Enterprise.",
    feature: "Función",
    included: "Incluido",
    notIncluded: "No incluido",
    taxNote: "El IVA o impuesto aplicable se calcula al pagar.",
  },
  sr: {
    heading: "Paketi za firme svih veličina",
    intro:
      "Počnite besplatno. Starter i Pro donose namenski broj, više minuta i jasne cene prekoračenja.",
    monthly: "Mesečno",
    annual: "Godišnje",
    save: "Uštedite 20%",
    compareHeading: "Detaljno uporedite pakete",
    compareIntro:
      "Free Vam daje 30 minuta razgovora mesečno i broj telefona na 14 dana. Starter i Pro dodaju namenski broj i mesečne kvote.",
    billingLabel: "Period naplate",
    currencyLabel: "Valuta",
    tableLabel: "Tabela poređenja paketa",
    caption: "Poređenje funkcija paketa Free, Starter, Pro i Enterprise.",
    feature: "Funkcija",
    included: "Uključeno",
    notIncluded: "Nije uključeno",
    taxNote: "Odgovarajući PDV ili porez obračunava se pri plaćanju.",
  },
} satisfies Record<Locale, Record<string, string>>

/** The labels of the Monthly / Annual switch and the currency picker. */
export function billingSwitchLabels(locale: Locale) {
  const { monthly, annual, save, billingLabel, currencyLabel, taxNote } = pricingSectionCopy[locale]
  return { monthly, annual, save, billingLabel, currencyLabel, taxNote }
}
