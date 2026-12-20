import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative, sep } from "node:path"
import { NextRequest } from "next/server"
import { describe, expect, it } from "vitest"

import { SUPPORTED_LOCALES } from "@/marketing/i18n"
import { translatedBasePaths } from "@/marketing/i18n/translated-base-paths"
import { affiliateProgramMarkdown, apiCatalog, featuresMarkdown, homepageMarkdown, markdownAlternatePath, pricingMarkdown } from "@/marketing/lib/agent-discovery"
import { localizedSeoLandingPages } from "@/marketing/lib/localized-seo-landing-pages"
import { publicPages } from "@/marketing/lib/pages"
import { markdownTwinPaths } from "@/marketing/markdown-twins"
import { solutionPageSlugs } from "@/marketing/pages/SolutionPage"

import { marketingProxy } from "./proxy"
import { RETIRED_PAGES } from "./response-headers"

// The marketing site sells the hosted service only. These pages are gone for
// good, and nothing on the site may point to them or bring their topic back.

const env = { MARKETING_HOSTS: "ringtoz.com,www.ringtoz.com", NODE_ENV: "production" }
const prefixes = SUPPORTED_LOCALES.map((locale) => (locale === "en" ? "" : `/${locale}`))
const retiredPaths = Object.keys(RETIRED_PAGES)
const retiredSlugs = ["self-hosted-ai-receptionist", "open-source-ai-receptionist", "pricing/self-hosted"]

function visit(path: string) {
  return marketingProxy(new NextRequest(`https://ringtoz.com${path}`, { headers: { "user-agent": "Mozilla/5.0" } }), env)
}

describe("retired pages", () => {
  it("covers the discontinued blog, self-hosted pricing page and both self-hosted solution pages", () => {
    expect(retiredPaths.sort()).toEqual(["/blog/", "/pricing/self-hosted/", "/solutions/open-source-ai-receptionist/", "/solutions/self-hosted-ai-receptionist/"])
  })

  it.each(prefixes)("redirects each retired page under '%s' for good, with or without its slash and as Markdown", (prefix) => {
    for (const [path, { page, markdown }] of Object.entries(RETIRED_PAGES)) {
      for (const [from, to] of [
        [`${prefix}${path}`, `${prefix}${page}`],
        [`${prefix}${path.slice(0, -1)}`, `${prefix}${page}`],
        [`${prefix}${path.slice(0, -1)}.md`, `${prefix}${markdown}`],
      ] as const) {
        const response = visit(from)
        expect(response?.status, from).toBe(301)
        expect(new URL(response?.headers.get("location") ?? "").pathname, from).toBe(to)
      }
    }
  })

  it("leaves them out of the page registry, the translated paths and the Markdown alternates", () => {
    const registered = publicPages.map((page) => page.path)
    for (const path of retiredPaths) {
      expect(registered).not.toContain(path)
      expect(translatedBasePaths as readonly string[]).not.toContain(path)
      for (const prefix of prefixes) expect(markdownAlternatePath(`${prefix}${path}`)).toBeUndefined()
    }
  })

  it.each(SUPPORTED_LOCALES)("prerenders none of them in %s, so the sitemap can't list them", async (locale) => {
    const slugs = solutionPageSlugs(locale)
    const landing = localizedSeoLandingPages(locale).map((page) => page.path)
    const twins = await markdownTwinPaths(locale)
    for (const slug of retiredSlugs) {
      expect(slugs).not.toContain(slug)
      expect(landing.some((path) => path.includes(slug))).toBe(false)
      expect(twins.some((path) => path.includes(slug))).toBe(false)
    }
  })

  it("keeps them out of llms.txt and the agent-discovery documents", () => {
    const documents = [
      readFileSync(new URL("../../content/llms.txt", import.meta.url), "utf8"),
      readFileSync(new URL("../../public/webmcp.js", import.meta.url), "utf8"),
      JSON.stringify(apiCatalog),
      homepageMarkdown,
      featuresMarkdown,
      pricingMarkdown,
      ...SUPPORTED_LOCALES.map((locale) => affiliateProgramMarkdown(locale)),
    ]
    for (const document of documents) {
      for (const slug of retiredSlugs) expect(document).not.toContain(slug)
    }
  })
})

// Words that sell running the software yourself, in the site's four languages.
const retiredTopics = [/self-?host/i, /auto-?h[ée]berg/i, /autoaloj/i, /samostalno host/i, /github\.com/i, /open[ -]source/i, /\bMIT\b/]

// Files that may still match, each for a reason that isn't copy.
const allowed = new Set([
  // The redirects themselves name the retired paths.
  "src/marketing/response-headers.ts",
  // A required licence notice for code ported into the site.
  "src/marketing/seo/seo-graph.ts",
])

function files(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name)
    if (statSync(path).isDirectory()) return files(path)
    return /\.(tsx?|md|mdx|txt|js|json)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : []
  })
}

describe("marketing copy", () => {
  const adminRoot = join(__dirname, "..", "..")
  const sources = [...files(__dirname), ...files(join(adminRoot, "content")), join(adminRoot, "public", "webmcp.js")]

  it("never brings back self-hosting, open source or the licence", () => {
    const offenders = sources.flatMap((path) => {
      const name = relative(adminRoot, path).split(sep).join("/")
      if (allowed.has(name)) return []
      const text = readFileSync(path, "utf8")
      return retiredTopics.filter((pattern) => pattern.test(text)).map((pattern) => `${name} ${pattern}`)
    })
    expect(offenders).toEqual([])
  })
})
