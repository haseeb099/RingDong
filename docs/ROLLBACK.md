# Rollback procedure

Use this runbook when a staging or production deployment introduces elevated error rates, failed health checks, broken call handling, or billing regressions. Choose the least disruptive rollback level that resolves the fault.

## Level 1: Application container rollback (additive or no schema changes)

When the release contained only code changes or backward-compatible additive database migrations (new nullable columns, new indexes, new tables, or updated SQL functions compatible with the previous image):

1. Pin `admin` and `worker` back to the last known-good image tag (`SERVICE_VERSION=<previous-sha>`).
2. Restart `worker` and confirm `GET http://127.0.0.1:3002/health/ready` returns `200`.
3. Restart `admin` and confirm `GET https://<app-host>/api/health/ready` returns `200`.
4. Run `SMOKE_BASE_URL=https://<app-host> pnpm smoke:production`.
5. Check `/platform` (`System errors` and `Failed webhooks`) to confirm outbox dispatch and webhook processing recover cleanly.

Target recovery time: under 5 minutes. Zero customer data loss.

## Level 2: Maintenance mode containment

When calls, webhooks, or background jobs must stop immediately while investigating a fault or preparing a database restore:

1. Set `LOBBYSTACK_MAINTENANCE_MODE=true` on `admin` and `worker` and restart both services.
2. Verify containment:
   - `worker` skips outbox consumers and BullMQ workers; `GET /health/ready` returns `503`.
   - `admin` returns `503` on `/api/*` mutations and webhook endpoints (causing Polar and Twilio/Telnyx to queue and retry webhooks rather than dropping them), while `GET /api/health/live` remains `200`.
3. Resolve the underlying defect or proceed to Level 3 restoration.
4. Set `LOBBYSTACK_MAINTENANCE_MODE=false`, redeploy the verified image, and confirm queued webhooks drain cleanly.

## Level 3: Full database and object storage restoration

Use database restoration only when data corruption or an irreversible migration requires reverting persistent state. Restoration overwrites changes written after the backup timestamp.

1. Enter maintenance mode (`LOBBYSTACK_MAINTENANCE_MODE=true`) and stop `admin` and `worker` writers.
2. Verify the target backup directory contains `postgres.dump`, `SHA256SUMS`, `manifest.txt`, and storage checksums (`minio.sha256` or `storage.sha256`).
3. Restore onto an isolated verification database first whenever time permits, then execute the controlled restore (see [Backup and restore](BACKUP_RESTORE.md)):

   ```bash
   REPLACEMENT_COMPOSE_PROJECT=<project> CONFIRM_REPLACEMENT_RESTORE=1 bash scripts/replacement-restore.sh <backup-directory>
   ```

   If `replacement-restore.sh` fails after dropping the database, its trap keeps `admin` and `worker` stopped so they never write to a partial restore.
4. Deploy the application image matching the backup's schema revision.
5. Run post-restore verification before accepting live traffic:
   - `pnpm db:check`
   - `VERIFY_RLS_BEHAVIOR=true pnpm db:verify-rls`
   - `SMOKE_BASE_URL=https://<app-host> pnpm smoke:production`
6. Reconcile any Polar billing webhooks or carrier events that arrived between the backup timestamp and restoration window using Polar's webhook delivery replay and `pnpm billing:reconcile-report`.
