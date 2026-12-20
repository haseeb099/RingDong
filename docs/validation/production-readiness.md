# RINGTOZ production readiness report

**Revision date (UTC):** 2026-12-20  
**Branch:** `feature/saas-only-transformation`  
**Deployment model:** Centrally hosted commercial SaaS (`DEPLOYMENT_MODE=cloud`)

Every check in this record uses one of five statuses:

- `PASSED`: Executed and verified with reproducible evidence in this repository/environment.
- `FAILED`: Executed and failed (none open in the codebase).
- `BLOCKED`: Ready in code, waiting on an upstream external credential or `OWNER ACTION REQUIRED` dependency.
- `NOT RUN`: Not executed in this session because live paid provider calls or production cutover actions require explicit owner approval.
- `OWNER ACTION REQUIRED`: Commercial, legal, DNS, or live external vendor configuration that only the business owner can approve or provision.

---

## 1. Build, static analysis, and security audit summary

| Gate | Command | Status | Evidence |
| --- | --- | --- | --- |
| Dependency lockfile integrity | `pnpm install --frozen-lockfile` | `PASSED` | Lockfile resolved cleanly under `pnpm@12.15.0` |
| Full workspace + scripts typecheck | `pnpm typecheck` | `PASSED` | `0` errors across all 15 workspace packages and `scripts/` |
| ESLint + workspace lint | `pnpm lint` | `PASSED` | `0` errors across `apps/admin` and all packages |
| Production build (`admin`, `worker`, `embed`, packages) | `pnpm build` | `PASSED` | Standalone Next.js output + `embed.js` bundle verified |
| Static/dynamic prerender check | `pnpm admin:prerender-check` | `PASSED` | Retired `/site/[locale]/blog/*` routes absent; `en`/`fr`/`es`/`sr` marketing & legal pages prerendered |
| Telemetry registry coverage | `pnpm telemetry:coverage` | `PASSED` | `137` registered events verified against production producers |
| Schema & outbox drift check | `pnpm replacement:drift` | `PASSED` | `75` job types, `62` tenant tables, and deployment manifests aligned |
| CI push-path integrity | `node scripts/ci-push-path-check.mjs` | `PASSED` | Existing CI push path preserved; `.github/workflows/production-readiness.yml` added |
| Production dependency audit | `pnpm audit --prod` | `PASSED` | `0` critical, `0` high vulnerabilities (`3` moderate, `1` low in transitive deps gated by `minimumReleaseAge: 4320`) |

---

## 2. Database, RLS, SaaS SQL audits, storage, and backup/restore verification

| Check | Status | Verified outcome |
| --- | --- | --- |
| Existing database upgrade to `0263_multi_currency_billing.sql` | `PASSED` | Applied cleanly on PostgreSQL 16 (`pgvector/pgvector:pg16`); `app.keep_billing_currency_integrity` trigger and updated `app.platform_admin_snapshot` verified |
| Clean database initialization & 2-pass idempotency | `PASSED` | `252` migrations applied cleanly on fresh `lobbystack_test`; second pass applied `0` |
| Schema & Drizzle parity (`pnpm db:check`) | `PASSED` | Schema matches migration catalog |
| Forced RLS verification (`VERIFY_RLS_BEHAVIOR=true pnpm db:verify-rls`) | `PASSED` | RLS enabled and forced across all `118` public tables across runtime roles |
| SQL audit 1: `SELECT count(*) FROM businesses WHERE deployment_mode <> 'cloud';` | `PASSED` | Returned `0` rows |
| SQL audit 2: `SELECT count(*) FROM billing_accounts WHERE plan = 'self_host';` | `PASSED` | Returned `0` rows |
| Super-admin cross-tenant RLS test (`platformAdmin.integration.test.ts`) | `PASSED` | Non-allowlisted, unverified, and non-session callers rejected; allowlisted operator suspension blocks workspace entitlement and writes `audit_logs` |
| Private S3 bucket anonymous access block | `PASSED` | Unauthenticated HTTP `GET` against Chainguard MinIO S3 bucket returned `403 Forbidden` |
| Authenticated presigned URL & HTTP Range (`206`) streaming | `PASSED` | Full (`200`) and byte-range (`206`) downloads verified; cross-tenant read rejected |
| Isolated PostgreSQL + S3 backup and restore drill | `PASSED` | `pg_dump -Fc` (`1,023,674` bytes) restored to `lobbystack_restore_verify` (`251` migrations, `118` forced-RLS tables, canary verified); `mc mirror` restored to private `lobbystack-restore-verify` (`HTTP 403` anonymous check passed) |

---

## 3. Automated test suites

All previously skipped PostgreSQL and Redis `*.integration.test.ts` suites were restored and executed against dedicated `lobbystack_test` PostgreSQL 16 and Redis 7 containers:

| Suite | Status | Outcome |
| --- | --- | --- |
| `@lobbystack/contracts` | `PASSED` | `2/2` files (`10` tests) |
| `@lobbystack/telemetry` | `PASSED` | `3/3` files (`38` tests) |
| `@lobbystack/jobs` | `PASSED` | `3/3` files (`14` tests) |
| `@lobbystack/embed` | `PASSED` | `1/1` file (`33` tests) |
| `@lobbystack/web-voice` | `PASSED` | `1/1` file (`18` tests) |
| `@lobbystack/db` (unit + PostgreSQL integration) | `PASSED` | `9/9` files (`46` tests) |
| `@lobbystack/shared` | `PASSED` | `44/44` files (`393` tests) |
| `@lobbystack/providers` (incl. Polar replay/signature, SSRF, S3, carriers) | `PASSED` | `35/35` files (`649` tests) |
| `@lobbystack/cli` | `PASSED` | `8/8` files (`102` passed, `1` platform-specific skip) |
| `@lobbystack/domain` (unit + all PostgreSQL RLS integration suites) | `PASSED` | `234/234` files (`~2,952` tests) |
| `@lobbystack/agent-core` (unit + PostgreSQL integration + prompt-injection/safety) | `PASSED` | `28/28` files (`696` tests) |
| `@lobbystack/worker` (unit + PostgreSQL/Redis integration + voice controller) | `PASSED` | `32/32` files (`466` tests) |
| `@lobbystack/admin` PostgreSQL/Redis integration suites | `PASSED` | `10/10` files (`58` tests) |
| `@lobbystack/admin` unit, API, auth, marketing, and UI component suites | `PASSED` | `484/484` files (`4,374` passed, `2` skipped, `0` failed; `494/494` total incl. integration) |
| `scripts/` operational & backup/restore suites (`pnpm test:scripts`) | `PASSED` | `26/26` files (`239` tests) |
| `.github/build` image packaging tests (`pnpm test:build-config`) | `PASSED` | Passed |
| `integrations/zapier` (`npm test`) | `PASSED` | `5/5` suites (`136` tests) |
| Playwright E2E (`scripts/e2e-local.sh`) | `PASSED` | `66/66` spec files (`39` browser journey specs + `27` full-stack worker/fakes specs, `129` tests passing, incl. `platform-console.e2e.ts`) |
| Paid live OpenAI voice eval (`pnpm voice:eval`) | `BLOCKED` | Requires owner-approved `OPENAI_API_KEY` with GPT-Live billing approval |
| Paid live PSTN call (`pnpm voice:call`) | `BLOCKED` | Requires owner-approved `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` and provisioned numbers |

### Audit of the 1,295 previously skipped tests

1. **PostgreSQL & Redis `*.integration.test.ts` suites (~45 files across `db`, `domain`, `agent-core`, `worker`, `admin`)**: Previously skipped when `LOBBYSTACK_RELIABILITY_TEST_DATABASE_URL` was unset. **Restored and executed (`100% PASSED`)**.
2. **Legacy Convex-to-PostgreSQL visual parity matrices (`visual-parity.e2e.ts`, `loading-parity.e2e.ts`, `invitation-parity.e2e.ts`, `new-operator-visual.e2e.ts`)**: Parameterized route × locale × theme × viewport screenshot diff generators (~1,200 test cases) built to compare the retired Convex reference server (`PARITY_REFERENCE`) against the PostgreSQL port. Legitimately excluded in `playwright.config.ts` (`testIgnore`) because the Convex stack is retired.
3. **Paused-worker / seeded-storage-state specs (`website-import.e2e.ts`, `widget-chat.e2e.ts`, `password-recovery.e2e.ts`, `demo-operator.e2e.ts`, `agent-booking.e2e.ts`, `agent-workflows.e2e.ts`, `demo-claim.e2e.ts`, `phone-claim-recovery.e2e.ts`, `setup-guide.e2e.ts`, `voice-follow-up.e2e.ts`)**: Guarded by `WIDGET_E2E=1`, `PASSWORD_RECOVERY_E2E=1`, or `PARITY_PORT_OPERATOR_STORAGE_STATE_*` so bare `playwright test` never mutates a live worker database or hits live AI keys; their equivalent full-stack flows run inside `scripts/e2e-local.sh` (`e2e/full-stack/*`) and `pnpm release:check --e2e`.

---

## 4. Polar product audit and obsolete-product archival plan

### Catalog audit (`packages/shared/src/billing.ts`, `planCurrency.ts`, `regionalTelephony.ts`)

- **Active & proposed hosted plans (`GBP` / `EUR` / `USD` initial, extensible to 16 ISO 4217 currencies)**:
  - `free`: £0 / €0 / $0, 30 included voice minutes, no overage billing.
  - `starter`: £25 / €29 / $30 monthly (`POLAR_STARTER_MONTHLY_PRODUCT_ID`) or £240 / €276 / $288 annual (20% discount, `POLAR_STARTER_ANNUAL_PRODUCT_ID`), 150 included minutes, £0.16 / €0.19 / $0.20 per minute proposed overage.
  - `pro`: £85 / €99 / $100 monthly (`POLAR_PRO_MONTHLY_PRODUCT_ID`) or £816 / €948 / $960 annual (20% discount, `POLAR_PRO_ANNUAL_PRODUCT_ID`), 500 included minutes, £0.14 / €0.17 / $0.18 per minute proposed overage.
  - `CAD` (C$42 / C$139), `AUD` (A$45 / A$149), `NZD`, `CHF`, `SEK`, `NOK`, `DKK`, `PLN`, `AED`, `SAR`, `INR`, `JPY` (zero-decimal), and `SGD` supported in the central catalog and minor-unit math (`REGIONAL_PRICING_OVERRIDES_JSON`, `REGIONAL_TELEPHONY_COSTS_JSON`, `PLATFORM_FX_RATES_JSON`).
- **Optional metered / partner products**:
  - `POLAR_EXTRA_NUMBERS_PRODUCT_ID` (1 minor unit per currency on meter `billing.extra_numbers`, priced per market via `regionalTelephony.ts`).
  - Six `POLAR_PARTNER_*` products (Starter $49/$468, Growth $199/$1,908, Scale $499/$4,788).
- **Commercial multi-currency gate**:
  - `NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED` defaults to `false`. Non-USD commercial pricing remains off until owner approval and Polar product/meter verification finish. When enabled, `/api/pricing` intersects configured Polar products and meters (`@polar-sh/sdk/2026-10`), resolves trusted geolocation (`cf-ipcountry` / `TRUSTED_CLIENT_COUNTRY_HEADER`) and manual selection (`ringtoz_currency`), locks subscription currency across renewals, and rejects checkout mismatches (`409`).

### Obsolete Polar product archival plan (`OWNER ACTION REQUIRED`)

No live Polar products were modified or archived automatically. Execute these steps in the Polar dashboard after owner approval:

1. **Inspect existing Polar products** in both Sandbox and Production organizations.
2. **Identify obsolete products**:
   - Any `Self-Hosted Support` monthly/annual products (`SELF_HOSTED_SUPPORT_*`).
   - Any legacy `LobbyStack` or `RingDong`-named test/duplicate recurring products not referenced by `POLAR_STARTER_*`, `POLAR_PRO_*`, `POLAR_EXTRA_NUMBERS_PRODUCT_ID`, or `POLAR_PARTNER_*`.
3. **Check active subscriptions before archiving**:
   - Confirm `active_subscriptions == 0` on each candidate product.
   - If any legacy support subscription remains active, keep its ID in `SELF_HOSTED_SUPPORT_*_PRODUCT_ID` until period end so `/api/webhooks/polar` safely ignores renewal/cancellation events (`packages/shared/src/retiredSupportProducts.ts`), while archiving the product in Polar to block new checkouts.
4. **Archive approved obsolete products** in Polar UI (`Products -> Archive`) and record product IDs and timestamps in the release log.

---

## 5. Legal and compliance items requiring owner review

RINGTOZ implements technical privacy controls (call-recording toggle and greeting disclosure, workspace data export, contact/workspace deletion across PostgreSQL + S3, configurable retention, encrypted credentials, and forced RLS), and makes zero unverified claims of GDPR, ISO 27001, or SOC 2 certification.

Before commercial launch to UK/EEA customers, the owner and legal counsel must approve:

| Document / Decision | Status | Action required |
| --- | --- | --- |
| Terms of Service & Acceptable Use Policy | `OWNER ACTION REQUIRED` | Legal review of commercial liability caps, subscription renewal/cancellation terms, and telecom acceptable-use rules |
| UK/EU GDPR Privacy Notice & Cookie Policy | `OWNER ACTION REQUIRED` | Confirm controller/processor identity, legal entity address, DPO/privacy email, and cookie banner configuration |
| Data Processing Addendum (DPA) & Subprocessors | `OWNER ACTION REQUIRED` | Publish customer DPA listing Polar, OpenAI, Twilio/Telnyx, Cloudflare, email provider, and cloud hosting region with UK IDTA / EU SCCs |
| Security disclosure mailbox (`SECURITY_CONTACT_EMAIL`) | `OWNER ACTION REQUIRED` | Provision mailbox (for example `security@ringtoz.com`) and set `SECURITY_CONTACT_EMAIL` in production |
| Call-recording default policy | `OWNER ACTION REQUIRED` | Confirm default recording toggle and mandatory two-party/UK/EU greeting notice per target market |

---

## 6. Staging & live acceptance matrix (Section 19)

| Acceptance scenario | Local / automated status | Live staging status | Blocker / requirement |
| --- | --- | --- | --- |
| Register new customer & verify email OTP | `PASSED` (Mailpit E2E + integration) | `OWNER ACTION REQUIRED` | Deploy staging with live SMTP/Resend + Turnstile |
| Purchase subscription via Polar sandbox | `PASSED` (signed webhook + replay + audit tests) | `OWNER ACTION REQUIRED` | Requires RINGTOZ Polar sandbox org & webhook secret |
| Configure AI receptionist, hours & knowledge | `PASSED` (E2E + domain integration) | `OWNER ACTION REQUIRED` | Execute on deployed staging host |
| Connect telephone number & place real PSTN call | `PASSED` (carrier fakes + SIP/controller tests) | `BLOCKED` | Requires owner-approved Twilio/Telnyx + OpenAI GPT-Live keys |
| Capture lead, book appointment, verify transcript/recording & usage deduction | `PASSED` (agent-core + worker + S3 integration) | `BLOCKED` | Execute during live staging PSTN call |
| Upgrade, downgrade, payment failure & cancellation | `PASSED` (`billing.reconcile` + entitlement tests) | `OWNER ACTION REQUIRED` | Execute against Polar sandbox portal |
| Privacy export, deletion & provider outage fallback | `PASSED` (privacy, S3, and carrier fallback tests) | `OWNER ACTION REQUIRED` | Rehearse on staging deployment |
