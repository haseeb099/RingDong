import { describe, expect, it } from "vitest";

import { requireEmailVerification } from "./emailVerification";

describe("requireEmailVerification", () => {
  it("requires the code in production when the setting is unset", () => {
    expect(requireEmailVerification({ NODE_ENV: "production" })).toBe(true);
    expect(requireEmailVerification({ NODE_ENV: "production", REQUIRE_EMAIL_VERIFICATION: "  " })).toBe(true);
  });

  it("follows an explicit true or false in every environment", () => {
    expect(requireEmailVerification({ NODE_ENV: "production", REQUIRE_EMAIL_VERIFICATION: "false" })).toBe(false);
    expect(requireEmailVerification({ NODE_ENV: "development", REQUIRE_EMAIL_VERIFICATION: "true" })).toBe(true);
    expect(requireEmailVerification({ NODE_ENV: "test", REQUIRE_EMAIL_VERIFICATION: "0" })).toBe(false);
    expect(requireEmailVerification({ REQUIRE_EMAIL_VERIFICATION: "1" })).toBe(true);
  });

  it("stays off outside production when unset", () => {
    expect(requireEmailVerification({ NODE_ENV: "development" })).toBe(false);
    expect(requireEmailVerification({ NODE_ENV: "test" })).toBe(false);
    expect(requireEmailVerification({})).toBe(false);
  });
});
