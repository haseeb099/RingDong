import { describe, expect, it } from "vitest";

import { configuredPlatformAdminEmails, isPlatformAdminAccount, summarizePlatformRuntime } from "./platformAdmin";

describe("platform super-admin authorization and runtime summary", () => {
  it("parses comma-separated PLATFORM_ADMIN_EMAILS case-insensitively", () => {
    const emails = configuredPlatformAdminEmails({
      PLATFORM_ADMIN_EMAILS: " Owner@RingToz.com , ops@ringtoz.com ,, ",
    });
    expect([...emails]).toEqual(["owner@ringtoz.com", "ops@ringtoz.com"]);
  });

  it("grants super-admin access only to verified accounts with super_admin role or configured allowlist email", () => {
    const env = { PLATFORM_ADMIN_EMAILS: "owner@ringtoz.com" };

    expect(
      isPlatformAdminAccount(
        { email: "owner@ringtoz.com", emailVerified: true, platformRole: "operator" },
        env,
      ),
    ).toBe(true);

    expect(
      isPlatformAdminAccount(
        { email: "staff@example.com", emailVerified: true, platformRole: "super_admin" },
        {},
      ),
    ).toBe(true);

    // Unverified emails are always denied, even when listed in PLATFORM_ADMIN_EMAILS or marked super_admin.
    expect(
      isPlatformAdminAccount(
        { email: "owner@ringtoz.com", emailVerified: false, platformRole: "super_admin" },
        env,
      ),
    ).toBe(false);

    // Ordinary verified customer users and org admins are denied.
    expect(
      isPlatformAdminAccount(
        { email: "customer@example.com", emailVerified: true, platformRole: "operator" },
        env,
      ),
    ).toBe(false);
  });

  it("summarizes provider readiness without leaking secret values", () => {
    const summary = summarizePlatformRuntime({
      NODE_ENV: "production",
      DEPLOYMENT_MODE: "self_hosted_standard",
      DATABASE_URL: "postgresql://secret",
      REDIS_URL: "redis://secret",
      OPENAI_API_KEY: "sk-secret",
      TWILIO_ACCOUNT_SID: "AC123",
      TWILIO_AUTH_TOKEN: "tok-secret",
      POLAR_ACCESS_TOKEN: "polar-secret",
      POLAR_WEBHOOK_SECRET: "whsec_secret",
      POLAR_SERVER: "sandbox",
      SMTP_HOST: "smtp.example.com",
      TURNSTILE_SECRET_KEY: "turnstile-secret",
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: "site-key",
      STORAGE_PROVIDER: "s3",
      S3_BUCKET: "ringtoz-private",
      S3_ACCESS_KEY_ID: "ak",
      S3_SECRET_ACCESS_KEY: "sk",
      SECURITY_CONTACT_EMAIL: "security@ringtoz.com",
    });

    expect(summary.deploymentMode).toBe("cloud");
    expect(summary.securityContactConfigured).toBe(true);
    expect(summary.providers.every((provider) => provider.status === "ready")).toBe(true);
    const serialized = JSON.stringify(summary);
    expect(serialized).not.toContain("sk-secret");
    expect(serialized).not.toContain("polar-secret");
    expect(serialized).not.toContain("whsec_secret");
  });
});
