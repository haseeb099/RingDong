# Commercial launch checklist

Every item on this checklist uses one of five statuses: `PASSED`, `FAILED`, `BLOCKED`, `NOT RUN`, or `OWNER ACTION REQUIRED`. Do not open public customer checkout or point live carrier numbers at production until every `OWNER ACTION REQUIRED` and `BLOCKED` item reaches `PASSED`.

## 1. Code, build, and automated quality gates

| Gate | Status | Verification command / artifact |
| --- | --- | --- |
| Frozen lockfile dependency install | `PASSED` | `pnpm install --frozen-lockfile` |
| Workspace and script TypeScript check | `PASSED` | `pnpm typecheck` (`0` errors across 15 workspaces + scripts) |
| ESLint (`apps/admin`) and package lint | `PASSED` | `pnpm lint` (`0` errors) |
| Telemetry registry producer coverage | `PASSED` | `pnpm telemetry:coverage` (`137` events verified) |
| Production standalone build (`admin`, `worker`, `embed`, packages) | `PASSED` | `pnpm build` |
| Next.js static/dynamic prerender verification | `PASSED` | `pnpm admin:prerender-check` (`0` dynamic leaks, retired `/blog/*` routes absent) |
| Production dependency vulnerability audit | `PASSED` | `pnpm audit --prod` (`0` critical, `0` high vulnerabilities) |
| SaaS-only migration SQL audits (`deployment_mode` & `self_host` plans) | `PASSED` | Both SQL audit queries returned `0` rows |
| Row-level security enforcement across all 118 tables | `PASSED` | `VERIFY_RLS_BEHAVIOR=true pnpm db:verify-rls` |
| Multi-currency schema, Polar `2026-10` SDK, and FX reporting | `PASSED` | `0263_multi_currency_billing.sql`, `@polar-sh/sdk/2026-10`, `/api/pricing`, `/api/billing/change-plan`, and `/platform` per-currency + FX reporting |
| Private S3 bucket access & isolated disaster-recovery restore drill | `PASSED` | Verified HTTP `403` anonymous read, presigned download, and isolated PostgreSQL + MinIO restore |

## 2. Commercial SaaS and brand surface

| Check | Status | Notes |
| --- | --- | --- |
| Customer-facing brand unified on RINGTOZ | `PASSED` | Marketing pages, onboarding, emails, widget, and Help Center updated; third-party licenses preserved |
| Discontinued `/site/[locale]/blog/*` routes removed | `PASSED` | Obsolete routes, RSS feed, sitemap entries, and nav links removed; `/blog*` redirects (`301`) to `/changelog/` |
| Self-hosted pricing and install flows removed from customer surfaces | `PASSED` | `DEPLOYMENT_MODE=cloud` enforced in Dockerfiles, `.env.example`, and startup assertions |
| Regional currency display honesty & mismatch protection | `PASSED` | Defaults to USD while `NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED=false`; when enabled, intersects Polar product/meter currencies and blocks price/currency mismatches (`409`) |
| Unpublished CLI removed from customer marketing pages | `PASSED` | Retained only for internal and partner API provisioning |
| Super-admin `/platform` console, per-currency revenue & FX reporting | `PASSED` | `0262_platform_admin_console.sql` + `0263_multi_currency_billing.sql`, native ISO 4217 buckets (never summed directly) + separate USD FX reference report |

## 3. External infrastructure and owner actions before go-live

| Item | Status | Owner action & acceptance criteria |
| --- | --- | --- |
| Commercial plan & regional pricing sign-off | `OWNER ACTION REQUIRED` | Review and approve proposed regional catalog (`GBP` £25/£85, `EUR` €29/€99, `USD` $30/$100, `CAD` C$42/C$139, `AUD` A$45/A$149, 20% annual discount), regional overage rates, and regional telephony costs (`packages/shared/src/planCurrency.ts`, `regionalTelephony.ts`) before activating non-USD billing |
| Polar sandbox multi-currency end-to-end lifecycle | `OWNER ACTION REQUIRED` | Configure RINGTOZ Polar sandbox org (`POLAR_API_BASE_URL=https://sandbox-api.polar.sh`) with `GBP`, `EUR`, and `USD` prices on Starter/Pro products and meters, verify UK/EEA/US checkout, renewal currency lock, upgrade/downgrade, overage, cancellation, and refund, and retain redacted webhook IDs |
| Polar live organization & multi-currency gate | `OWNER ACTION REQUIRED` | Create approved live Polar products and meters, set `POLAR_WEBHOOK_SECRET`, archive obsolete self-hosted support products, and enable `NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED=true` (`NEXT_PUBLIC_BILLING_ENABLED_CURRENCIES=GBP,EUR,USD`) only after sandbox and live catalog verification |
| OpenAI production project, GPT-Live access, and spend cap | `OWNER ACTION REQUIRED` | Provision dedicated `OPENAI_API_KEY`, `OPENAI_PROJECT_ID`, and `OPENAI_WEBHOOK_SECRET`; set hard monthly spend cap and alerts in OpenAI |
| Twilio or Telnyx production credentials & geo-permissions | `OWNER ACTION REQUIRED` | Provision carrier credentials, Verify SID, SIP trunk/FQDN routing, UK regulatory bundle (`TWILIO_GB_BUNDLE_SID` if selling UK numbers), international/premium-rate blocks, and carrier spend triggers |
| Live voice evaluation and PSTN smoke call | `BLOCKED` | Blocked on live OpenAI + carrier credentials; run `pnpm voice:eval` and `pnpm voice:call` on staging before first customer |
| Transactional SMTP / Resend + SPF, DKIM, DMARC | `OWNER ACTION REQUIRED` | Configure sending domain credentials and verify SPF, DKIM, and DMARC (`p=quarantine` or `p=reject`) alignment |
| Cloudflare Turnstile & WAF rules | `OWNER ACTION REQUIRED` | Provision `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` for `app.ringtoz.com` and `ringtoz.com` |
| Security and platform admin contacts | `OWNER ACTION REQUIRED` | Set `PLATFORM_ADMIN_EMAILS` and `SECURITY_CONTACT_EMAIL` in production secrets and confirm `GET /.well-known/security.txt` returns `200` |
| Legal review of Terms, Privacy Policy, and DPA | `OWNER ACTION REQUIRED` | Have counsel review Terms of Service, UK/EU GDPR Privacy Notice, subprocessor list, and call-recording consent defaults before onboarding paying UK/EEA customers |
| Controlled staging & production smoke sign-off | `BLOCKED` | Complete staging acceptance checklist (`docs/validation/production-readiness.md`), approve production deploy, and run `pnpm smoke:production` |
