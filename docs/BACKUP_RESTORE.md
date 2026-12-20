# Backup and restore

RINGTOZ's durable state lives in PostgreSQL (`lobbystack` database) and private S3-compatible object storage (call recordings, knowledge uploads, and attachments). Redis holds ephemeral cache, rate-limit windows, and BullMQ queues that rebuild from PostgreSQL's transactional `outbox_messages` table after a flush.

## Backup architecture and schedule

| Component | Format / Method | Recommended cadence | Retention |
| --- | --- | --- | --- |
| PostgreSQL | `pg_dump --format custom --compress 9 --no-owner` plus managed host WAL / PITR | Daily full dump + continuous WAL where supported | 30 daily, 12 monthly |
| S3 Object Storage | Bucket versioning + encrypted cross-bucket `mc mirror` / S3 replication | Continuous versioning + daily mirror | 30 days deleted-version retention |
| `ENCRYPTION_KEY` | Offline secret vault separate from cloud host and DB backups | Upon creation and any rotation | Permanent (required to decrypt stored secrets) |

Never store backup archives inside public buckets or on the same volume as the primary database without off-host replication.

## Automated backup execution (Docker Compose / VPS)

Run `scripts/replacement-backup.sh` with an explicit Compose project name:

```bash
REPLACEMENT_COMPOSE_PROJECT=ringtoz_prod bash scripts/replacement-backup.sh /var/backups/ringtoz/$(date -u +%Y%m%dT%H%M%SZ)
```

The script:

1. Detects the configured storage backend (`s3` or `local`).
2. Pauses running `admin` and `worker` writers during snapshot capture and guarantees writer restart on exit unless a restore fails mid-flight.
3. Writes `postgres.dump` (`pg_dump -Fc -Z 9 --no-owner`).
4. Mirrors bucket objects (`mc mirror`) or local storage files.
5. Generates `SHA256SUMS`, storage file checksums (`minio.sha256` or `storage.sha256`), and `manifest.txt`.

## Restoration onto an isolated target (recommended drill)

Verify backups monthly by restoring onto an isolated database and private bucket without touching live services:

1. Verify archive integrity:

   ```bash
   (cd <backup-dir> && sha256sum -c SHA256SUMS && sha256sum -c minio.sha256)
   ```

2. Create an isolated PostgreSQL database (`lobbystack_restore_verify`) and restore `postgres.dump`:

   ```bash
   createdb -U postgres lobbystack_restore_verify
   pg_restore -U postgres -d lobbystack_restore_verify --exit-on-error --no-owner <backup-dir>/postgres.dump
   ```

3. Verify schema journal count and row-level security enforcement on all 118 public tables:

   ```bash
   psql -U postgres -d lobbystack_restore_verify -c "SELECT count(*) FROM __lobbystack_migrations;"
   DATABASE_URL="postgres://postgres:<pass>@127.0.0.1:<port>/lobbystack_restore_verify" VERIFY_RLS_BEHAVIOR=true pnpm db:verify-rls
   ```

4. Create an isolated private S3 bucket (`lobbystack-restore-verify`), block anonymous access (`mc anonymous set none`), mirror `/backup/minio` into it, confirm object byte lengths match, and confirm unauthenticated HTTP `GET` returns `403 Forbidden`.
5. Drop `lobbystack_restore_verify` and remove `lobbystack-restore-verify` after recording drill evidence.

## Full stack disaster recovery restore

To overwrite a stack's primary database and storage bucket during an approved recovery:

```bash
REPLACEMENT_COMPOSE_PROJECT=ringtoz_prod CONFIRM_REPLACEMENT_RESTORE=1 bash scripts/replacement-restore.sh <backup-dir>
```

After `replacement-restore.sh` completes, run `pnpm db:check`, `VERIFY_RLS_BEHAVIOR=true pnpm db:verify-rls`, and `pnpm smoke:production` before reopening external traffic.

## Verified drill evidence (2026-12-20)

Executed against Docker PostgreSQL 16 (`pgvector/pgvector:pg16`) and Chainguard MinIO S3 (`cgr.dev/chainguard/minio:latest-dev`):

- **Unauthenticated S3 object GET**: `PASSED` (`HTTP 403` confirmed on both primary and restored buckets).
- **Presigned S3 download & HTTP byte-range (`206`)**: `PASSED`.
- **Cross-tenant S3 download isolation**: `PASSED` (blocked under RLS).
- **PostgreSQL `pg_dump -Fc -Z 9` + isolated `pg_restore` onto `lobbystack_restore_verify`**: `PASSED` (`1,023,674` bytes, SHA-256 `429f607ebc150c7b...`, `251` applied journal entries, `118` forced-RLS tables, canary business row verified intact).
- **S3 `mc mirror` backup + isolated bucket restore onto `lobbystack-restore-verify`**: `PASSED` (SHA-256 `756092d84696a29a...`, byte-exact match, private ACL `HTTP 403` confirmed).
