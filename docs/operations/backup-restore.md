# Back up and restore RingDong

The recovery unit combines a PostgreSQL custom dump with a snapshot of the configured storage provider. The backup script copies the shared `storage_data` volume for local storage and mirrors the MinIO bucket for S3 storage. The script excludes Redis and flushes it after restore because PostgreSQL and file storage hold the durable state.

Run `REPLACEMENT_COMPOSE_PROJECT=<approved-compose-project> pnpm replacement:backup -- <backup-directory>` to stop writers, copy the database and files, record checksums and a manifest, and restart services. You must supply the project name so the script cannot target another Compose stack. Store encrypted backups outside the deployment environment and define a retention policy with your hosting provider.

Restore is destructive. Verify the target environment and artifact checksums, then run `REPLACEMENT_COMPOSE_PROJECT=<approved-compose-project> CONFIRM_REPLACEMENT_RESTORE=1 pnpm replacement:restore -- <backup-directory>`. On a new PostgreSQL cluster, bootstrap roles with `docker/postgres/init/roles.sh` before restoring. If the restore fails after it drops the database, the script leaves admin and worker stopped so they cannot write to a partial database. Fix the error and run the restore again.

After restore, run `pnpm db:check`, `VERIFY_RLS_BEHAVIOR=true pnpm db:verify-rls`, `pnpm replacement:smoke`, and storage reconciliation. Confirm pending outbox messages publish and sample database object checksums match stored objects.

Run `REPLACEMENT_COMPOSE_PROJECT=lobbystack_restore_drill CONFIRM_REPLACEMENT_RESTORE_DRILL=1 pnpm replacement:restore-drill` against a disposable stack. The drill deletes and restores a database row and a file from the active storage provider. It retains the backup under `.tmp/` for inspection.

## Back up a hosted deployment

The commands above target a Docker Compose stack. On Railway or another host, turn on that host's Postgres backups and a copy of the file bucket. Redis can start empty: PostgreSQL and the bucket hold the durable state.

Keep `ENCRYPTION_KEY` in a second store, separate from the database backup. Losing the key loses the encrypted data. [Run RingDong in production](running-ringdong.md) describes the restore drill.

LobbyStack's Dokploy backups, R2 bucket names and server are not this deployment. Do not restore from them.

## Restore limits

This runbook recovers PostgreSQL and storage state. It does not restore routing, provider endpoints, sessions, rejected webhooks, or in-flight calls and messages.
