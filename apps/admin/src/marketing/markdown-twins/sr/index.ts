import { localizedRouteMeta } from "@/marketing/lib/localized-markdown"
import { markdownResponse } from "@/marketing/lib/markdown-response"
import { absoluteUrl } from "@/marketing/lib/seo"

const meta = localizedRouteMeta("sr", "/")

const markdown = `---
title: ${meta.title}
description: ${meta.description}
url: ${absoluteUrl("/sr/")}
---

# RINGTOZ

RINGTOZ je AI recepcioner za male firme koje zavise od poziva, termina i brzog odgovora.

## Šta RINGTOZ radi

- Odgovara na dolazne pozive 24 sata dnevno.
- Koristi znanje o Vašoj firmi da odgovori na česta pitanja.
- Kvalifikuje potencijalne klijente, zakazuje termine i preusmerava hitne zahteve.
- Malim firmama daje recepciju koju mi hostujemo i ažuriramo.

## Javni resursi

- Funkcije: ${absoluteUrl("/sr/features/")}
- MCP server za AI asistente: ${absoluteUrl("/sr/features/mcp/")}
- Cene: ${absoluteUrl("/sr/pricing/")}
- Program preporuka: ${absoluteUrl("/sr/affiliate-program/")}
- White-label AI recepcioner: ${absoluteUrl("/sr/white-label/")}
- Kalkulator: ${absoluteUrl("/sr/missed-call-revenue-calculator/")}
- Dnevnik izmena: ${absoluteUrl("/sr/changelog/")}
`

export const GET = () =>
  markdownResponse({
    markdown,
    canonical: absoluteUrl("/sr/"),
    ...meta,
  })
