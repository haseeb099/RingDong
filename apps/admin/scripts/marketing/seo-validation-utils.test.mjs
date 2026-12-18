import { describe, expect, it } from "vitest"
import {
  decodeHtmlEntities,
  resolveHttpUrl,
} from "./seo-validation-utils.mjs"

describe("SEO validation utilities", () => {
  it("decodes supported HTML entities exactly once", () => {
    expect(decodeHtmlEntities("&lt;RingDong&gt; &amp; &quot;AI&quot;")).toBe(
      '<RingDong> & "AI"'
    )
    expect(decodeHtmlEntities("&amp;quot;")).toBe("&quot;")
  })

  it("resolves only HTTP and HTTPS links", () => {
    const base = "https://ringdong.example/docs/api/"

    expect(resolveHttpUrl("../pricing/", base)?.href).toBe(
      "https://ringdong.example/docs/pricing/"
    )
    expect(resolveHttpUrl("https://docs.ringdong.example/", base)?.href).toBe(
      "https://docs.ringdong.example/"
    )
    expect(resolveHttpUrl("javascript:alert(1)", base)).toBeUndefined()
    expect(resolveHttpUrl("data:text/html,unsafe", base)).toBeUndefined()
    expect(resolveHttpUrl("vbscript:msgbox(1)", base)).toBeUndefined()
    expect(resolveHttpUrl("mailto:support@ringdong.example", base)).toBeUndefined()
    expect(resolveHttpUrl("tel:+15555550123", base)).toBeUndefined()
  })
})
