import { describe, expect, it } from "vitest"
import {
  decodeHtmlEntities,
  resolveHttpUrl,
} from "./seo-validation-utils.mjs"

describe("SEO validation utilities", () => {
  it("decodes supported HTML entities exactly once", () => {
    expect(decodeHtmlEntities("&lt;RINGTOZ&gt; &amp; &quot;AI&quot;")).toBe(
      '<RINGTOZ> & "AI"'
    )
    expect(decodeHtmlEntities("&amp;quot;")).toBe("&quot;")
  })

  it("resolves only HTTP and HTTPS links", () => {
    const base = "https://ringtoz.com/docs/api/"

    expect(resolveHttpUrl("../pricing/", base)?.href).toBe(
      "https://ringtoz.com/docs/pricing/"
    )
    expect(resolveHttpUrl("https://docs.ringtoz.com/", base)?.href).toBe(
      "https://docs.ringtoz.com/"
    )
    expect(resolveHttpUrl("javascript:alert(1)", base)).toBeUndefined()
    expect(resolveHttpUrl("data:text/html,unsafe", base)).toBeUndefined()
    expect(resolveHttpUrl("vbscript:msgbox(1)", base)).toBeUndefined()
    expect(resolveHttpUrl("mailto:hello@ringtoz.com", base)).toBeUndefined()
    expect(resolveHttpUrl("tel:+15555550123", base)).toBeUndefined()
  })
})
