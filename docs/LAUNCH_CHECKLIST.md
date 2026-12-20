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
| Private S3 bucket access & isolated disaster-recovery restore drill | `PASSED` | Verified HTTP `403` anonymous read, presigned download, and isolated PostgreSQL + MinIO restore |

## 2. Commercial SaaS and brand surface

| Check | Status | Notes |
| --- | --- | --- |
| Customer-facing brand unified on RINGTOZ | `PASSED` | Marketing pages, onboarding, emails, widget, and Help Center updated; third-party licenses preserved |
| Discontinued `/site/[locale]/blog/*` routes removed | `PASSED` | Obsolete routes, RSS feed, sitemap entries, and nav links removed; `/blog*` redirects (`301`) to `/changelog/` |
| Self-hosted pricing and install flows removed from customer surfaces | `PASSED` | `DEPLOYMENT_MODE=cloud` enforced in Dockerfiles, `.env.example`, and startup assertions |
| Regional currency display honesty | `PASSED` | Checkout pages show USD prices while `NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED=false` |
| Unpublished CLI removed from customer marketing pages | `PASSED` | Retained only for internal and partner API provisioning |
| Super-admin `/platform` console and suspension controls | `PASSED` | `0262_platform_admin_console.sql`, `/platform` UI, API routes, and PostgreSQL RLS tests passing |

## 3. External infrastructure and owner actions before go-live

| Item | Status | Owner action & acceptance criteria |
| --- | --- | --- |
| Commercial plan pricing sign-off | `OWNER ACTION REQUIRED` | Confirm Starter ($30/mo, $288/yr, 150 min, $0.20/min) and Pro ($100/mo, $960/yr, 500 min, $0.18/min) in `packages/shared/src/billing.ts` match approved commercial pricing before live checkout |
| Polar sandbox end-to-end lifecycle | `OWNER ACTION REQUIRED` | Configure sandbox org keys (`POLAR_SERVER=sandbox`), run checkout, upgrade, downgrade, payment failure, recovery, and cancellation, and retain redacted webhook IDs |
| Polar live organization & obsolete product archival | `OWNER ACTION REQUIRED` | Create live USD Starter/Pro products, set `POLAR_WEBHOOK_SECRET`, archive any legacy self-hosted support products in Polar, and keep `NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED=false` unless multi-currency products exist |
| OpenAI production project, GPT-Live access, and spend cap | `OWNER ACTION REQUIRED` | Provision dedicated `OPENAI_API_KEY`, `OPENAI_PROJECT_ID`, and `OPENAI_WEBHOOK_SECRET`; set hard monthly spend cap and alerts in OpenAI |
| Twilio or Telnyx production credentials & geo-permissions | `OWNER ACTION REQUIRED` | Provision carrier credentials, Verify SID, SIP trunk/FQDN routing, UK regulatory bundle (`TWILIO_GB_BUNDLE_SID` if selling UK numbers), international/premium-rate blocks, and carrier spend triggers |
| Live voice evaluation and PSTN smoke call | `BLOCKED` | Blocked on live OpenAI + carrier credentials; run `pnpm voice:eval` and `pnpm voice:call` on staging before first customer |
| Transactional SMTP / Resend + SPF, DKIM, DMARC | `OWNER ACTION REQUIRED` | Configure sending domain credentials and verify SPF, DKIM, and DMARC (`p=quarantine` or `p=reject`) alignment |
| Cloudflare Turnstile & WAF rules | `OWNER ACTION REQUIRED` | Provision `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` for `app.ringtoz.com` and `ringtoz.com` |
| Security and platform admin contacts | `OWNER ACTION REQUIRED` | Set `PLATFORM_ADMIN_EMAILS` and `SECURITY_CONTACT_EMAIL` in production secrets and confirm `GET /.well-known/security.txt` returns `200` |
| Legal review of Terms, Privacy Policy, and DPA | `OWNER ACTION REQUIRED` | Have counsel review Terms of Service, UK/EU GDPR Privacy Notice, subprocessor list, and call-recording consent defaults before onboarding paying UK/EEA customers |
| Controlled staging & production smoke sign-off | `BLOCKED` | Complete staging acceptance checklist (`docs/validation/production-readiness.md`), approve production deploy, and run `pnpm smoke:production` |
