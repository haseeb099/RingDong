import { markdownResponse } from "@/marketing/lib/markdown-response"
import { absoluteUrl } from "@/marketing/lib/seo"

const markdown = `---
title: RINGTOZ | Réceptionniste IA pour petites entreprises
description: RINGTOZ est le réceptionniste IA qui répond aux appels, qualifie les demandes, planifie des rendez‑vous et transfère les urgences 24/7.
url: ${absoluteUrl("/fr/")}
---

# RINGTOZ

RINGTOZ est un réceptionniste IA pour les petites entreprises qui dépendent des appels, des rendez‑vous et d’une réponse rapide.

## Ce que fait RINGTOZ

- Répond aux appels entrants 24/7.
- Utilise vos connaissances d’entreprise pour répondre aux questions courantes.
- Qualifie les prospects, prend des rendez‑vous et transfère les demandes urgentes.
- Donne aux petites entreprises une réception hébergée et mise à jour pour elles.

## Ressources publiques

- Fonctionnalités : ${absoluteUrl("/fr/features/")}
- Serveur MCP pour assistants IA : ${absoluteUrl("/fr/features/mcp/")}
- Tarifs : ${absoluteUrl("/fr/pricing/")}
- Programme d’affiliation : ${absoluteUrl("/fr/affiliate-program/")}
- Réceptionniste IA en marque blanche : ${absoluteUrl("/fr/white-label/")}
- Solutions : ${absoluteUrl("/fr/solutions/")}
- Calculateur : ${absoluteUrl("/fr/missed-call-revenue-calculator/")}
- Journal des changements : ${absoluteUrl("/fr/changelog/")}
`

export const GET = () =>
  markdownResponse({
    markdown,
    canonical: absoluteUrl("/fr/"),
    title: "RINGTOZ | Réceptionniste IA pour petites entreprises",
    description:
      "RINGTOZ est le réceptionniste IA qui répond aux appels, qualifie les demandes, planifie des rendez‑vous et transfère les urgences 24/7.",
  })
