# Production setup

Complete every step on this page before RINGTOZ accepts live customer sign-ups or payments. Set runtime variables on both `admin` and `worker`. Both processes refuse to start in production unless `DEPLOYMENT_MODE=cloud`.

## Mode, domains, and sign-up

1. Set `DEPLOYMENT_MODE=cloud` on `admin` and `worker`. `.env.example`, `docker-compose.yml`, `Dockerfile.admin`, `Dockerfile.worker`, and `.railway/template.ts` all default to `cloud`.
2. Keep `REQUIRE_EMAIL_VERIFICATION=true` in production so unverified accounts cannot create workspaces or start checkouts.
3. Set `APP_BASE_URL` and `NEXT_PUBLIC_APP_URL` to the public `https` dashboard origin (for example `https://app.ringtoz.com`).
4. Set `MARKETING_HOSTS` to the public marketing hostnames (for example `ringtoz.com,www.ringtoz.com`) and `NEXT_PUBLIC_SITE_URL` to `https://ringtoz.com`.
5. Set `PLATFORM_ADMIN_EMAILS` to the comma-separated verified operator emails authorized to open the super-admin console at `/platform`.
6. Set `SECURITY_CONTACT_EMAIL` (for example `security@ringtoz.com`) so `/.well-known/security.txt` serves RFC 9116 vulnerability disclosure instructions. While unset, that route returns `404`.

## Polar billing

Create a Polar organization as merchant of record and confirm commercial pricing before live activation. RINGTOZ integrates `@polar-sh/sdk` against Polar API version `2026-10`.

Create one recurring product in Polar for each paid plan interval and assign its ID:

| Plan | Proposed monthly / annual price (GBP / EUR / USD) | Included voice | Proposed voice overage | Environment variable |
| --- | --- | --- | --- | --- |
| Free | £0 / €0 / $0 | 30 minutes | Not billed | None |
| Starter monthly | £25 / €29 / $30 | 150 minutes | £0.16 / €0.19 / $0.20 per minute | `POLAR_STARTER_MONTHLY_PRODUCT_ID` |
| Starter annual (20% off) | £240 / €276 / $288 | 150 minutes | £0.16 / €0.19 / $0.20 per minute | `POLAR_STARTER_ANNUAL_PRODUCT_ID` |
| Pro monthly | £85 / €99 / $100 | 500 minutes | £0.14 / €0.17 / $0.18 per minute | `POLAR_PRO_MONTHLY_PRODUCT_ID` |
| Pro annual (20% off) | £816 / €948 / $960 | 500 minutes | £0.14 / €0.17 / $0.18 per minute | `POLAR_PRO_ANNUAL_PRODUCT_ID` |

Set these Polar credentials on `admin` and `worker`:

- `POLAR_ACCESS_TOKEN`
- `POLAR_ORGANIZATION_ID`
- `POLAR_WEBHOOK_SECRET`
- `POLAR_API_BASE_URL` (`https://sandbox-api.polar.sh` for sandbox, unset or `https://api.polar.sh` for production)

Register the webhook endpoint in Polar at `https://<APP_BASE_URL host>/api/webhooks/polar` using `POLAR_WEBHOOK_SECRET`. Webhook requests verify Standard Webhooks HMAC signatures, enforce timestamp replay windows, deduplicate via `provider_events`, and write `audit_logs` entries on reconciliation.

### Multi-currency checkout, geolocation, and regional overrides

Commercial pricing defaults to USD (`NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED=false`). Do not set `NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED=true` or add live non-USD prices in Polar until the owner signs off on regional plan, overage, and telephony prices.

Before turning on multi-currency checkout:

1. Configure `GBP`, `EUR`, and `USD` prices on all four Starter/Pro Polar products AND on every attached usage meter (`billing.voice_minutes`, `billing.alert_sms_segments`, `billing.outbound_call_attempts`) plus `POLAR_EXTRA_NUMBERS_PRODUCT_ID` (`billing.extra_numbers` at 1 minor unit per currency). Polar requires every currency on a product to define the same price and meter set.
2. Verify that Polar returns authoritative prices matching the catalog (`GET /api/pricing`). If Polar lacks a currency on any Starter/Pro product or meter, `/api/pricing` automatically omits that currency and checkout rejects mismatches with `currency_mismatch` (`409`).
3. Set `TRUSTED_CLIENT_IP_HEADER` (for example `CF-Connecting-IP` behind Cloudflare) and, when using a non-Cloudflare edge, `TRUSTED_CLIENT_COUNTRY_HEADER` (for example `x-vercel-ip-country` or `cloudfront-viewer-country`). `admin` detects visitor country from the trusted edge header, allows manual currency selection (persisted in the `ringtoz_currency` cookie, `localStorage`, onboarding, and workspace creation), and forwards the validated currency and customer IP to Polar checkout for VAT/GST/sales-tax calculation.
4. Set `NEXT_PUBLIC_BILLING_ENABLED_CURRENCIES` to expand beyond `GBP,EUR,USD` as additional markets launch (`CAD`, `AUD`, `NZD`, `CHF`, `SEK`, `NOK`, `DKK`, `PLN`, `AED`, `SAR`, `INR`, `JPY`, `SGD`).
5. Use `REGIONAL_PRICING_OVERRIDES_JSON`, `REGIONAL_TELEPHONY_COSTS_JSON`, and `PLATFORM_FX_RATES_JSON` on `admin` and `worker` when adjusting regional plan/overage rates, regional extra-number charges, or `/platform` consolidated USD FX reporting rates without redeploying code.

### Optional and retired Polar products

- Optional extra-number meter product: `POLAR_EXTRA_NUMBERS_PRODUCT_ID` (see [Configure Polar billing](providers/polar.md)).
- Optional partner tier products: the six `POLAR_PARTNER_*` variables in [Configure Polar billing](providers/polar.md).
- Retired self-hosted support products: RINGTOZ does not sell self-hosted support plans. Leave `SELF_HOSTED_SUPPORT_*_PRODUCT_ID` unset on new Polar organizations. If migrating an organization with legacy support subscriptions, keep those IDs set until the final subscription expires, and archive obsolete support products in Polar after owner review.

## Cloudflare Turnstile and edge protection

Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` at `admin` build time and `TURNSTILE_SECRET_KEY` at runtime. On non-localhost `APP_BASE_URL` origins, sign-up requests fail closed when `TURNSTILE_SECRET_KEY` is missing. Configure Cloudflare WAF rate rules on `/api/auth/*`, `/api/webhooks/*`, and `/api/widget/*`.

## Transactional email and DNS authentication

Configure either Resend (`RESEND_API_KEY`) or SMTP (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`) plus `EMAIL_FROM` on a verified RINGTOZ domain.

Publish and verify DNS records on the sending domain before opening registration:

- **SPF**: authorize your transactional email provider in a single `TXT` record.
- **DKIM**: publish the provider's selector public key(s) and verify alignment.
- **DMARC**: publish `_dmarc.<domain>` (`v=DMARC1; p=quarantine;` moving to `p=reject;` with `rua=` reporting).

## Secrets and database roles

Generate a distinct cryptographically random secret (minimum 32 characters; run `pnpm env:generate` for local generation) for each variable below. Production startup validation rejects missing values, values under 32 characters, and `replace-with-*` placeholders:

- `BETTER_AUTH_SECRET` (`admin`)
- `INTERNAL_SERVICE_SECRET` (`admin` and `worker`, identical value)
- `INTERNAL_SERVICE_TOKEN` (`admin` and `worker`, identical value)
- `WIDGET_SESSION_SECRET` (`admin`)
- `ENCRYPTION_KEY` (`admin` and `worker`, identical value; store an offline copy outside the host)
- `OTP_HASH_SECRET` (`admin` and `worker`, identical value)
- `NUMBER_CLAIM_TOKEN_SECRET` (`admin` and `worker`)
- `NUMBER_TRIAL_MARK_SECRET` (`admin`)

Configure dedicated PostgreSQL role passwords and URLs so runtime processes never connect as a superuser or `BYPASSRLS` role:

- `LOBBYSTACK_MIGRATOR_PASSWORD` (migrations only)
- `LOBBYSTACK_APP_PASSWORD` (`admin` tenant queries under RLS)
- `LOBBYSTACK_AUTH_PASSWORD` (`admin` authentication tables)
- `LOBBYSTACK_WORKER_PASSWORD` (`worker` background jobs under RLS)
- `LOBBYSTACK_DISPATCHER_PASSWORD` (`worker` outbox dispatcher)
- `LOBBYSTACK_READONLY_PASSWORD` (read-only diagnostics)

## OpenAI voice and text models

Set `OPENAI_API_KEY`, `OPENAI_PROJECT_ID`, and `OPENAI_WEBHOOK_SECRET` on `admin` and `worker`. Confirm the OpenAI project has GPT-Live access and configure hard monthly spend caps and billing threshold alerts in the OpenAI dashboard before enabling live calls.

## Telephony (Twilio or Telnyx)

- **Twilio**: set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_SIP_TRUNK_SID`, and `TWILIO_VERIFY_SERVICE_SID` (plus `TWILIO_GB_BUNDLE_SID` if provisioning UK numbers).
- **Telnyx**: set `TELNYX_API_KEY`, `TELNYX_PUBLIC_KEY`, and the SIP connection profile IDs in [Voice runtime](voice/runtime.md).

Configure carrier-level international geo-permissions (disable high-cost and premium-rate destinations) and account spend triggers in Twilio or Telnyx alongside RINGTOZ's application-level destination blocks.

## Private S3-compatible storage

Set `STORAGE_PROVIDER=s3`, `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, and `S3_ENDPOINT` (plus `S3_FORCE_PATH_STYLE=true` when required by your provider). Block all public bucket ACLs and anonymous object reads; RINGTOZ serves recordings and attachments exclusively through short-lived presigned URLs after tenant RLS authorization. Enable bucket versioning or daily object replication.

## Telemetry and monitoring

Leave `NEXT_PUBLIC_POSTHOG_HOST` and `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` blank until pointing at RINGTOZ's own PostHog project (never `ts.lobbystack.com`). Configure `OTEL_EXPORTER_OTLP_ENDPOINT` for OpenTelemetry traces and metrics, and wire external uptime monitors to `admin` `/api/health/ready` and `worker` `/health/ready`.
