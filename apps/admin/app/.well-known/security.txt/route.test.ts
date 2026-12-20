import { describe, expect, it } from "vitest";

import { formatSecurityTxt } from "./route";

describe("/.well-known/security.txt", () => {
  it("returns null rather than inventing a contact address when SECURITY_CONTACT_EMAIL is unset or invalid", () => {
    expect(formatSecurityTxt({})).toBeNull();
    expect(formatSecurityTxt({ SECURITY_CONTACT_EMAIL: "   " })).toBeNull();
    expect(formatSecurityTxt({ SECURITY_CONTACT_EMAIL: "not-an-email" })).toBeNull();
  });

  it("renders RFC 9116 security.txt when SECURITY_CONTACT_EMAIL is configured", () => {
    const fixedNow = new Date("2026-12-20T00:00:00.000Z");
    const txt = formatSecurityTxt(
      {
        SECURITY_CONTACT_EMAIL: "security-team@example.org",
        APP_BASE_URL: "https://app.ringtoz.com/",
      },
      fixedNow,
    );
    expect(txt).toContain("Contact: mailto:security-team@example.org\n");
    expect(txt).toContain("Canonical: https://app.ringtoz.com/.well-known/security.txt\n");
    expect(txt).toContain("Preferred-Languages: en\n");
    expect(txt).toContain("Expires: ");
  });
});
