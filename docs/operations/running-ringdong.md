# Run RingDong in production

[Deploy RingDong on Railway](../deployment/railway.md) names the images and the services. This page is what you add around that deployment before customers use it: error reports, an uptime check, backups, and a remote for LobbyStack's security fixes.

## Error monitoring

The repository does not include a monitoring service. Set one of these on both admin and worker:

- PostHog error tracking, with `POSTHOG_API_KEY`. Failed jobs and unhandled exceptions are sent there. [Respond to critical alerts](alerts.md) lists the conditions worth paging on.
- An OpenTelemetry collector, with `OTEL_EXPORTER_OTLP_ENDPOINT` and `OTEL_EXPORTER_OTLP_HEADERS`. A collector that is down does not fail `/api/health/ready`.

## Uptime checks

Probe from outside the host, about once a minute, and alert when the status is anything other than 200.

- Admin: `https://<your domain>/api/health/ready`
- Worker: `http://<worker host>:3002/health/ready`

A 200 means Postgres, Redis, storage and the schema are ready. A 503 means one of those checks failed. The admin also serves `/api/health/live`, which only says the process is up. Use the ready URL for the uptime check. Keep the worker probe on a private network or a tunnel you control. The worker port does not need to be public.

## Backups

Back up Postgres and the file bucket. Redis holds queues, and you can start it empty after a restore. PostgreSQL and the bucket hold the durable data.

On Docker Compose, [Back up and restore](backup-restore.md) dumps the database and copies storage. On Railway or another host, turn on that host's Postgres backups (point-in-time recovery or a scheduled dump) and versioning or a scheduled copy of the bucket.

Keep a copy of `ENCRYPTION_KEY` outside the server and outside the backup that holds the database. The key decrypts stored secrets. A database backup without the key cannot be read. Put the key in a password manager or a second secrets vault, and write down which deployment it belongs to.

Before you take customers, restore one backup onto a spare database and a spare bucket. Start admin against that copy and open a record you know was in the dump. [Back up and restore](backup-restore.md) has the Compose commands and the checks that follow a restore (`pnpm db:check`, `pnpm db:verify-rls`, and a storage sample).

## Security fixes from LobbyStack

This repository started as a copy of [lobbystack/lobbystack](https://github.com/lobbystack/lobbystack). Add that repository as a second remote and merge `main` when you want upstream fixes:

```bash
git remote add upstream https://github.com/lobbystack/lobbystack.git
git fetch upstream
git merge upstream/main
```

Edits you have made in the same lines will conflict. Keep those edits small. After the merge, wait for CI to publish new images, then redeploy `migrate`, then `admin` and `worker`.
