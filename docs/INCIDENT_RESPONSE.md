# Incident response runbook

Use this runbook to triage, contain, mitigate, and document production incidents across RINGTOZ's web app, voice runtime, billing pipeline, and data stores.

## Severity levels

| Severity | Definition | Initial response target |
| --- | --- | --- |
| **SEV-1 (Critical)** | Complete call-handling outage, cross-tenant security exposure, active credential compromise, or uncontrolled provider spend | Immediate (< 15 minutes) |
| **SEV-2 (High)** | Degraded call quality, Polar webhook backlog stalling subscription activation, email OTP delivery outage, or single-provider failure | < 30 minutes |
| **SEV-3 (Medium)** | Non-critical dashboard error spike, calendar sync delay, or isolated single-business configuration defect | < 4 hours |

## Health and telemetry endpoints

Monitor these endpoints from external uptime checks and internal alerting:

- **Admin liveness**: `GET https://<app-host>/api/health/live` (process up)
- **Admin readiness**: `GET https://<app-host>/api/health/ready` (PostgreSQL + Redis + runtime readiness)
- **Worker liveness**: `GET http://<worker-host>:3002/health/live`
- **Worker readiness**: `GET http://<worker-host>:3002/health/ready` (database + Redis + queue consumers active; returns `503` in maintenance mode)
- **Super-admin console**: `https://<app-host>/platform` (`Provider health`, `Failed webhooks`, `Failed payments`, `System errors`, and `Businesses` suspension controls)

Application logs emit structured JSON with redacted PII and no raw secrets, recordings, or full transcripts in alert payloads.

## Containment playbooks

### 1. Runaway spend, trial abuse, or abusive workspace

1. Sign in to `https://<app-host>/platform` with an account listed in `PLATFORM_ADMIN_EMAILS`.
2. Locate the offending workspace in **Businesses**, click **Suspend**, and record the incident reason.
   - `app.set_business_suspension` immediately sets `businesses.status = 'suspended'` and records an immutable `audit_logs` entry.
   - `resolveBusinessEntitlement`, `assertBusinessAccess`, and `authorize` immediately block new live calls, widget chats, outbound actions, and dashboard mutations for that workspace.
3. If abuse spans multiple automated sign-ups:
   - Tighten Cloudflare WAF / Turnstile challenge mode on `/api/auth/*`.
   - Lower carrier and OpenAI project spend caps in Twilio/Telnyx and OpenAI dashboards.

### 2. OpenAI or telephony provider outage

1. Confirm provider status in `/platform` (**Provider health**) and vendor status pages.
2. Inbound PSTN calls automatically execute RINGTOZ's carrier fallback TwiML/TeXML path (forwarding to the business's configured fallback phone number or taking a fallback voicemail/hangup without infinite retry loops) when `/internal/live/attach` or OpenAI Realtime fails.
3. If one carrier is degraded and secondary carrier credentials are configured, switch `TELEPHONY_*` routing capabilities on `admin` and `worker` and redeploy.

### 3. Polar billing webhook failures or backlog

1. Inspect `/platform` (**Failed webhooks**) and `provider_events` for error messages.
2. Verify `POLAR_WEBHOOK_SECRET` matches the Polar dashboard and `admin` `/api/webhooks/polar` is reachable over HTTPS (`200` on valid signed deliveries).
3. Fix configuration or deploy the patch, then replay failed deliveries from the Polar webhook dashboard (`provider_events` guarantees idempotent reconciliation without duplicate activations).
4. Run `pnpm billing:reconcile-report` to verify `billing_accounts` match Polar subscription states.

### 4. Suspected secret leak or security incident

1. Rotate affected credentials immediately (`BETTER_AUTH_SECRET`, `INTERNAL_SERVICE_SECRET`, `INTERNAL_SERVICE_TOKEN`, `POLAR_WEBHOOK_SECRET`, `OPENAI_API_KEY`, `TWILIO_AUTH_TOKEN`, or `S3_SECRET_ACCESS_KEY`) and restart `admin` and `worker`.
   - Rotating `BETTER_AUTH_SECRET` invalidates all active browser sessions immediately.
2. If `ENCRYPTION_KEY` must rotate, preserve the previous key in secure offline escrow until encrypted database columns are re-encrypted.
3. Audit `audit_logs`, `provider_events`, and PostgreSQL logs via `lobbystack_readonly` to establish timeline and scope.
4. Assess statutory notification duties (for example UK ICO / EEA supervisory authority 72-hour breach assessment when personal data is affected) with legal counsel.

### 5. Bad deployment or migration failure

Follow [Rollback procedure](ROLLBACK.md):

- Use **Level 1** image rollback for application bugs with additive/no schema changes.
- Use **Level 2** `LOBBYSTACK_MAINTENANCE_MODE=true` to halt mutations and let upstream providers retry webhooks safely.
- Use **Level 3** isolated-verified `replacement-restore.sh` only when database state corruption requires point-in-time recovery.

## Post-incident review

Within 48 hours of resolving a SEV-1 or SEV-2 incident, record a blameless post-mortem covering root cause, detection latency, customer impact, redacted timeline, and automated regression tests added to prevent recurrence.
