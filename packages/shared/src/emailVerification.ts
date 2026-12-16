/**
 * Whether sign-up must confirm the address before a session starts.
 * Production requires the code when REQUIRE_EMAIL_VERIFICATION is unset.
 * Set it to false to skip the code, including in production.
 */
export function requireEmailVerification(env: {
  NODE_ENV?: string;
  REQUIRE_EMAIL_VERIFICATION?: string;
}): boolean {
  const raw = env.REQUIRE_EMAIL_VERIFICATION?.trim().toLowerCase();
  if (raw === "true" || raw === "1") return true;
  if (raw === "false" || raw === "0") return false;
  return env.NODE_ENV === "production";
}
