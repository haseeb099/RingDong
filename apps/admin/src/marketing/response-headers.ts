import { CONTENT_SIGNAL } from "@/marketing/lib/agent-discovery"

// The marketing site's response headers and redirects. The marketing proxy
// sends them.

/** Discovery resources every response points to. */
const DISCOVERY_LINKS = [
  `</.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"`,
  `</openapi.json>; rel="service-desc"; type="application/vnd.oai.openapi+json"`,
  `</docs/api/>; rel="service-doc"; type="text/html"`,
  `</llms.txt>; rel="describedby"; type="text/plain"`,
  `</schemamap.xml>; rel="describedby"; type="application/xml"; title="RINGTOZ schema map"`,
  `</schema/page.json>; rel="describedby"; type="application/ld+json"; title="RINGTOZ page schema graph"`,
  `</.well-known/agent-skills/index.json>; rel="describedby"; type="application/json"; title="Agent skills discovery index"`,
  `</.well-known/mcp/server-card.json>; rel="describedby"; type="application/json"; title="MCP server card"`,
].join(", ")

const NO_VARY_SEARCH = 'key-order, params=("utm_source" "utm_medium" "utm_campaign" "utm_content" "utm_term")'

// Pages whose Markdown twin is also announced in a Link header.
const markdownLinks: Record<string, string> = {
  "/": "/index.md",
  "/features/": "/features.md",
  "/pricing/": "/pricing.md",
  "/changelog/": "/changelog.md",
  "/docs/api/": "/docs/api.md",
}

const NOINDEX_PAGES = ["/search/", "/privacy/", "/terms/", "/cookie-policy/"]

function isNoindexResponse(pathname: string, rest: string): boolean {
  return (
    NOINDEX_PAGES.includes(rest) ||
    pathname === "/api/pricing" ||
    pathname.endsWith(".md") ||
    pathname.startsWith("/schema/") ||
    pathname === "/schemamap.xml" ||
    pathname === "/.well-known/api-catalog"
  )
}

/** Cache lifetimes for the site's static files in public/ and uncached API passthroughs. */
export function assetCacheControl(pathname: string): string | undefined {
  if (pathname.startsWith("/_next/static/")) return undefined
  if (pathname === "/api/pricing") return "private, no-store"
  // Pagefind names its index, fragments and metadata after their content.
  if (/^\/pagefind\/(fragment|index|filter)\//.test(pathname) || /^\/pagefind\/pagefind\.[^/]+\.pf_meta$/.test(pathname)) {
    return "public, max-age=31536000, immutable"
  }
  if (pathname === "/webmcp.js") return "public, max-age=3600"
  if (pathname.startsWith("/illustrations/") || pathname.startsWith("/screenshots/")) return "public, max-age=604800"
  if (/\.(svg|webp)$/.test(pathname)) return "public, max-age=604800"
  return undefined
}

/**
 * Headers for a response on a marketing host. `rest` is the path without its
 * locale prefix. Legal and search pages, Markdown twins and schema files stay
 * out of search results; every response links the discovery resources.
 */
export function marketingResponseHeaders(pathname: string, rest: string): Record<string, string> {
  const markdown = markdownLinks[pathname]
  return {
    Link: markdown ? `<${markdown}>; rel="alternate"; type="text/markdown", ${DISCOVERY_LINKS}` : DISCOVERY_LINKS,
    "Content-Signal": CONTENT_SIGNAL,
    "No-Vary-Search": NO_VARY_SEARCH,
    ...(isNoindexResponse(pathname, rest) ? { "X-Robots-Tag": "noindex, follow" } : {}),
  }
}

const LOCALE_PREFIXES = ["", "/fr", "/es", "/sr"]

/** Retired pages and where they went, in every language, with their Markdown twins. */
export const RETIRED_PAGES: Record<string, { page: string; markdown: string }> = {
  "/blog/": { page: "/changelog/", markdown: "/changelog.md" },
  "/pricing/self-hosted/": { page: "/pricing/", markdown: "/pricing.md" },
  "/solutions/self-hosted-ai-receptionist/": { page: "/solutions/", markdown: "/solutions/" },
  "/solutions/open-source-ai-receptionist/": { page: "/solutions/", markdown: "/solutions/" },
}

const retiredPageRedirects = Object.fromEntries(
  LOCALE_PREFIXES.flatMap((prefix) =>
    Object.entries(RETIRED_PAGES).flatMap(([path, { page, markdown }]) => [
      [`${prefix}${path}`, `${prefix}${page}`],
      [`${prefix}${path.slice(0, -1)}.md`, `${prefix}${markdown}`],
    ])
  )
)

/** Retired URLs and where they went, keyed by path with its trailing slash. */
export const MARKETING_REDIRECTS: Record<string, string> = {
  ...retiredPageRedirects,
  // Browsers and crawlers ask for it whether or not a page links it.
  "/favicon.ico": "/favicon.svg",
  "/feed.xml": "/changelog/",
  "/fr/feed.xml": "/fr/changelog/",
  "/es/feed.xml": "/es/changelog/",
  "/sr/feed.xml": "/sr/changelog/",
  "/comparison/": "/solutions/",
  "/fr/comparison/": "/fr/solutions/",
  "/compare/ai-receptionist-vs-virtual-receptionist/": "/solutions/",
  "/compare/ai-receptionist-vs-voicemail/": "/solutions/",
  "/blog/close-the-product-knowledge-loop/": "/changelog/",
  "/blog/do-ai-coding-agents-read-docs/": "/changelog/",
  "/blog/fintech-documentation-scales/": "/changelog/",
}
