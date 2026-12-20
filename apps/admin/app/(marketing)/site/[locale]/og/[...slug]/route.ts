import path from "node:path";
import sharp from "sharp";

import { marketingStaticParams } from "@/marketing/build";
import { blogCollection } from "@/marketing/content/collections";
import { MARKETING_BRAND } from "@/marketing/lib/brand";
import { ogEntries } from "@/marketing/lib/pages";
import { DEFAULT_DESCRIPTION, OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from "@/marketing/lib/seo";

// Social cards at /og/<page>.jpg and /og/blog/<post id>.jpg, drawn at build time.
export const dynamic = "force-static";
export const dynamicParams = false;

type OgEntry = {
  slug: string;
  title: string;
  description: string;
  coverImage?: string | undefined;
};

const entryMap = () => {
  const entries: OgEntry[] = [
    ...ogEntries.map((entry) => ({ slug: entry.slug, title: entry.title, description: entry.description })),
    ...blogCollection().map((post) => ({
      slug: `blog/${post.id}`,
      title: post.data.title,
      description: post.data.description,
      coverImage: post.data.coverImage,
    })),
  ];
  return new Map(entries.map((entry) => [entry.slug, entry]));
};

export function generateStaticParams() {
  return marketingStaticParams([...entryMap().keys()].map((slug) => ({ locale: "en", slug: `${slug}.jpg`.split("/") })));
}

const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")

const wrap = (text: string, maxChars: number) => {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let line = ""

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (candidate.length > maxChars && line) {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  }

  if (line) lines.push(line)
  return lines
}

const textOverlay = (entry: OgEntry) => {
  const hasCover = Boolean(entry.coverImage)
  const cleanTitle = entry.title.replace(/\s*[|-]\s*(?:RINGTOZ|RINGTOZ)\s*$/i, "")
  const titleSize = cleanTitle.length > 56 ? 54 : 64
  const titleLines = wrap(cleanTitle, cleanTitle.length > 56 ? 28 : 24).slice(0, 3)
  const descriptionLines = wrap(entry.description || DEFAULT_DESCRIPTION, 54).slice(0, 2)
  const descStartY = 300 + titleLines.length * (titleSize * 1.12)

  if (hasCover) {
    return Buffer.from(`<svg width="${OG_IMAGE_WIDTH}" height="${OG_IMAGE_HEIGHT}" viewBox="0 0 ${OG_IMAGE_WIDTH} ${OG_IMAGE_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="coverShade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0B1120" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#0B1120" stop-opacity="0.9"/>
    </linearGradient>
    <linearGradient id="markGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#4F46E5"/>
      <stop offset="55%" stop-color="#6366F1"/>
      <stop offset="100%" stop-color="#06B6D4"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#coverShade)"/>
  <rect x="64" y="64" width="48" height="48" rx="14" fill="url(#markGrad)"/>
  <circle cx="84" cy="88" r="10" fill="none" stroke="#FFFFFF" stroke-width="3.2"/>
  <circle cx="84" cy="88" r="3.5" fill="#FFFFFF"/>
  <text x="128" y="99" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700">${MARKETING_BRAND}</text>
  <text x="64" y="290" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-size="${titleSize}" font-weight="700">
    ${titleLines
      .map(
        (line, index) =>
          `<tspan x="64" dy="${index === 0 ? 0 : Math.round(titleSize * 1.12)}">${escapeXml(line)}</tspan>`
      )
      .join("")}
  </text>
  <text x="64" y="${Math.round(descStartY)}" fill="rgba(226,232,240,0.88)" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="400">
    ${descriptionLines
      .map(
        (line, index) =>
          `<tspan x="64" dy="${index === 0 ? 0 : 38}">${escapeXml(line)}</tspan>`
      )
      .join("")}
  </text>
</svg>`)
  }

  return Buffer.from(`<svg width="${OG_IMAGE_WIDTH}" height="${OG_IMAGE_HEIGHT}" viewBox="0 0 ${OG_IMAGE_WIDTH} ${OG_IMAGE_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="orbIndigo" cx="0.18" cy="0.12" r="0.65">
      <stop offset="0%" stop-color="#4F46E5" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#4F46E5" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="orbCyan" cx="0.88" cy="0.22" r="0.55">
      <stop offset="0%" stop-color="#06B6D4" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#06B6D4" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="markGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#4F46E5"/>
      <stop offset="55%" stop-color="#6366F1"/>
      <stop offset="100%" stop-color="#06B6D4"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="#F5F7FC"/>
  <rect width="100%" height="100%" fill="url(#orbIndigo)"/>
  <rect width="100%" height="100%" fill="url(#orbCyan)"/>
  <rect x="44" y="44" width="${OG_IMAGE_WIDTH - 88}" height="${OG_IMAGE_HEIGHT - 88}" rx="32" fill="#FFFFFF" fill-opacity="0.82" stroke="#FFFFFF" stroke-width="2"/>
  <rect x="84" y="84" width="48" height="48" rx="14" fill="url(#markGrad)"/>
  <circle cx="104" cy="108" r="10" fill="none" stroke="#FFFFFF" stroke-width="3.2"/>
  <circle cx="104" cy="108" r="3.5" fill="#FFFFFF"/>
  <text x="148" y="119" fill="#101828" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700">${MARKETING_BRAND}</text>
  <text x="84" y="280" fill="#101828" font-family="Arial, Helvetica, sans-serif" font-size="${titleSize}" font-weight="700">
    ${titleLines
      .map(
        (line, index) =>
          `<tspan x="84" dy="${index === 0 ? 0 : Math.round(titleSize * 1.12)}">${escapeXml(line)}</tspan>`
      )
      .join("")}
  </text>
  <text x="84" y="${Math.round(descStartY - 10)}" fill="#475467" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="400">
    ${descriptionLines
      .map(
        (line, index) =>
          `<tspan x="84" dy="${index === 0 ? 0 : 38}">${escapeXml(line)}</tspan>`
      )
      .join("")}
  </text>
</svg>`)
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string; slug: string[] }> }) {
  const { slug } = await params;
  const entry = entryMap().get(slug.join("/").replace(/\.jpg$/, ""));
  if (!entry) return new Response("Not found", { status: 404 });

  const text = textOverlay(entry);
  const base =
    entry.coverImage && entry.coverImage.startsWith("/")
      ? sharp(path.join(process.cwd(), "public", entry.coverImage))
          .resize(OG_IMAGE_WIDTH, OG_IMAGE_HEIGHT, { fit: "cover" })
          .jpeg({ quality: 90 })
      : sharp({
          create: { width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT, channels: 3, background: "#F5F7FC" },
        }).jpeg({ quality: 90 });

  const image = await base.composite([{ input: text, top: 0, left: 0 }]).jpeg({ quality: 90 }).toBuffer();
  return new Response(new Uint8Array(image), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
