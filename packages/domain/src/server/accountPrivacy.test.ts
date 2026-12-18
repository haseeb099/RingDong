import { describe, expect, it } from "vitest";

import { assemblePersonalData, emailsMatch, planAccountDeletion } from "./accountPrivacy";

const clinic = { id: "biz-1", name: "Maple Clinic", partnerId: null };
const hosted = { id: "biz-2", name: "Hosted Dental", partnerId: "partner-1" };

describe("planAccountDeletion", () => {
  it("deletes a login that owns nothing", () => {
    expect(planAccountDeletion({ businesses: [], partners: [], deleteOwnedBusinesses: false })).toEqual({ ok: true, deleteBusinessIds: [] });
  });

  it("asks before deleting businesses the person alone owns", () => {
    expect(planAccountDeletion({ businesses: [clinic], partners: [], deleteOwnedBusinesses: false })).toEqual({
      ok: false,
      code: "sole_business_owner",
      businesses: [{ id: "biz-1", name: "Maple Clinic" }],
    });
    expect(planAccountDeletion({ businesses: [clinic], partners: [], deleteOwnedBusinesses: true })).toEqual({ ok: true, deleteBusinessIds: ["biz-1"] });
  });

  it("will not delete a partner the person alone owns, or a business that partner runs", () => {
    expect(planAccountDeletion({ businesses: [clinic], partners: [{ id: "partner-1", name: "North" }], deleteOwnedBusinesses: true }).ok).toBe(false);
    expect(planAccountDeletion({ businesses: [hosted], partners: [], deleteOwnedBusinesses: true })).toMatchObject({ ok: false, code: "partner_business" });
  });
});

describe("account confirmation and export", () => {
  it("matches the account email without caring about case or surrounding space", () => {
    expect(emailsMatch("Owner@Example.com", " owner@example.com ")).toBe(true);
    expect(emailsMatch("owner@example.com", "other@example.com")).toBe(false);
  });

  it("leaves secrets out of the download", () => {
    const exported = assemblePersonalData({
      exportedAt: "2026-12-16T12:00:00.000Z",
      user: {
        id: "user-1",
        name: "Ada",
        email: "ada@example.com",
        phone: "+447700900123",
        emailVerified: true,
        preferredLocale: "en",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        marketingEmailsUnsubscribedAt: null,
      },
      linkedAccounts: [{ provider: "google", createdAt: new Date("2026-01-02T00:00:00.000Z") }],
      sessions: [{ id: "session-1", createdAt: new Date("2026-02-01T00:00:00.000Z"), expiresAt: new Date("2026-03-01T00:00:00.000Z"), ipAddress: "203.0.113.5", userAgent: "Test" }],
      passkeys: [{ id: "passkey-1", name: "Laptop", deviceType: "singleDevice", createdAt: new Date("2026-02-02T00:00:00.000Z") }],
      businesses: [{ businessId: "biz-1", name: "Maple Clinic", role: "business_owner" }],
    });
    const text = JSON.stringify(exported);
    expect(exported.account.email).toBe("ada@example.com");
    expect(exported.businesses).toEqual([{ id: "biz-1", name: "Maple Clinic", role: "business_owner" }]);
    expect(exported.sessions[0]?.ipAddress).toBe("203.0.113.5");
    expect(text).not.toMatch(/password|accessToken|refreshToken|publicKey|credential/i);
  });
});
