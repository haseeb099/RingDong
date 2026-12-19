import type { Locale } from "@/marketing/i18n/config"

/** Customer-facing brand name across the public marketing website. */
export const MARKETING_BRAND = "RINGTOZ"

export const MARKETING_TAGLINE: Record<Locale, string> = {
  en: "The intelligent front desk for your business.",
  fr: "La réception intelligente pour votre entreprise.",
  es: "La recepción inteligente para su negocio.",
  sr: "Pametna recepcija za Vaše poslovanje.",
}

export const MARKETING_ALT_TAGLINE: Record<Locale, string> = {
  en: "Every call answered. Every opportunity connected.",
  fr: "Chaque appel pris en charge. Chaque opportunité saisie.",
  es: "Cada llamada atendida. Cada oportunidad conectada.",
  sr: "Svaki poziv preuzet. Svaka prilika povezana.",
}
