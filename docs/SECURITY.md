# Security and privacy architecture

This document summarizes RINGTOZ's production security controls, tenant isolation model, privacy capabilities, and operational verification steps. For external vulnerability reporting instructions, see the root [`SECURITY.md`](../SECURITY.md) and `/.well-known/security.txt` (enabled when `SECURITY_CONTACT_EMAIL` is set).

## Tenant isolation and PostgreSQL row-level security

1. **Forced RLS on 118 tables**: Every public table in PostgreSQL enables `ROW LEVEL SECURITY` and `FORCE ROW LEVEL SECURITY` (verified by `VERIFY_RLS_BEHAVIOR=true pnpm db:verify-rls`).
2. **Least-privilege database roles**:
   - `lobbystack_app`: serves `admin` HTTP requests inside `withBusinessTransaction`, setting `app.current_business_id`, `app.current_user_id`, and `app.actor_type` (`session`, `api_key`, `platform_key`, or `public`) per transaction.
   - `lobbystack_auth`: restricted to Better Auth identity and session tables.
   - `lobbystack_worker`: executes scoped background jobs under explicit tenant context.
   - `lobbystack_dispatcher`: reads and claims `outbox_messages` rows for queue dispatch.
   - `lobbystack_migrator`: runs DDL migrations at deploy time only; never used by runtime servers.
   - Startup guard (`assertDatabaseRole`) aborts `admin` and `worker` startup in production if connected as a superuser or `BYPASSRLS` role.
3. **Role separation**:
   - **Platform administrator**: verified operator listed in `PLATFORM_ADMIN_EMAILS` on the primary dashboard host. Accesses `/platform` through narrow `SECURITY DEFINER` PostgreSQL RPCs (`app.platform_admin_snapshot` and `app.set_business_suspension`) restricted to `app.actor_type = 'session'` and `lobbystack_app`. Every suspension or reactivation writes an immutable `audit_logs` record.
   - **Customer organization owner / admin**: manages business configuration, team members, phone numbers, integrations, privacy settings, and billing within their authorized `business_id`.
   - **Customer member / staff**: accesses assigned calls, contacts, and appointments according to workspace role permissions enforced server-side in `packages/domain/src/server/authz/`.

## Authentication, sessions, and bot protection

- **Better Auth sessions**: HTTP-only, `Secure` (on `https://` origins), `SameSite=Lax` cookies signed with `BETTER_AUTH_SECRET` (minimum 32 random bytes). Password changes and account suspension revoke active access.
- **Password hashing and recovery**: Passwords hash with scrypt/argon parameters via Better Auth; OTP verification and password recovery codes hash at rest with HMAC-SHA256 (`OTP_HASH_SECRET`).
- **Email verification**: Enforced in `cloud` mode (`REQUIRE_EMAIL_VERIFICATION=true`) before workspace creation or paid provisioning.
- **Cloudflare Turnstile & rate limits**: Sign-up, sign-in, OTP resend, widget sessions, and public API routes enforce Redis-backed sliding/fixed-window rate limits and Turnstile verification (`TURNSTILE_SECRET_KEY` fails closed on non-localhost origins).

## Webhook, SSRF, upload, and secret protections

- **Webhook authenticity and replay resistance**:
  - Polar webhooks (`/api/webhooks/polar`) verify Standard Webhooks HMAC signatures (`POLAR_WEBHOOK_SECRET`), reject timestamps outside the replay window, and deduplicate deliveries via `provider_events`.
  - Twilio (`/api/webhooks/twilio/*`), Telnyx (`/api/webhooks/telnyx/*`), and OpenAI Realtime webhooks verify cryptographic signatures before queuing processing.
- **SSRF protection**: Website knowledge import (`packages/providers/src/crawling/urlSafety.ts`) resolves DNS before connecting, blocks RFC 1918, loopback, link-local (`169.254.169.254`), CGNAT, and IPv6 private ranges, caps redirects, and restricts schemes to `http`/`https`.
- **Private object storage**: Call recordings, voicemails, and uploaded documents live in private S3 buckets (`mc anonymous set none` / AWS S3 Block Public Access). Downloads require authenticated tenant authorization and issue short-lived presigned URLs.
- **Encryption at rest**: OAuth tokens, webhook secrets, and third-party credentials encrypt with AES-256-GCM (`packages/providers/src/crypto/secretBox.ts`) keyed by `ENCRYPTION_KEY`.
- **HTTP security headers**: `apps/admin` sets `Strict-Transport-Security` (production HTTPS), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, frame-ancestors restrictions (scoped separately for `/embed/[key]`), and Content Security Policy headers.

## AI receptionist safety controls

- **Prompt-injection containment**: Caller transcripts, voicemail text, and scraped website chunks enter structured tool results and delimited context blocks rather than overriding system instructions.
- **Tenant-scoped tools**: Receptionist tools (`packages/agent-core/`) receive a bound `businessId` from the call controller or widget session; the model cannot pass or override `businessId`.
- **Bounded tool loops and call ceilings**: Tool-loop iteration caps, per-call maximum duration timers, concurrent call limits, and destination dial allowlists prevent runaway OpenAI or telephony spend.
- **Honest booking confirmation**: Booking tools distinguish confirmed calendar appointments from callback/booking requests and return structured failure states when downstream calendars fail so the agent never fabricates confirmations.

## UK GDPR and EU GDPR technical readiness

RINGTOZ provides technical controls supporting UK GDPR and EU GDPR obligations:

1. **Call recording controls and disclosure**: Operators can enable or disable call recording per business/agent and configure opening greeting disclosures before conversation capture.
2. **Configurable retention**: Retention jobs prune expired recordings, transcripts, and transient operational logs according to workspace retention settings.
3. **Subject access export and erasure**: Workspace administrators can export contact, call, transcript, and appointment records and execute contact/workspace deletion workflows that purge PostgreSQL rows and associated S3 objects.
4. **Data residency and subprocessors**: Documented subprocessors include Polar (merchant of record), OpenAI (voice/text inference), Twilio or Telnyx (telephony), Cloudflare (edge/Turnstile), transactional email provider, and cloud hosting/storage regions selected at deployment.

### Compliance notice and owner legal review

RINGTOZ does **not** hold independent ISO 27001 or SOC 2 certification and does not claim third-party GDPR certification. Before onboarding paying UK or EEA customers, the business owner and legal counsel must review and approve:

- Customer Terms of Service and Acceptable Use Policy (`apps/admin/src/marketing/lib/legal/`).
- Privacy Policy, Cookie Policy, and Data Processing Addendum (DPA), including subprocessor disclosures and UK/EEA international data transfer mechanisms (IDTA / EU SCCs).
- Default call-recording consent language for target jurisdictions.
