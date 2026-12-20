# Deployment guide

RINGTOZ runs as a centrally hosted SaaS platform with two stateless application services (`admin` and `worker`), PostgreSQL 16 with `pgvector` and forced row-level security, Redis 7, and private S3-compatible object storage.

## Environment separation

Maintain three isolated environments with separate databases, Redis instances, storage buckets, webhook secrets, and provider keys:

| Environment | Purpose | `DEPLOYMENT_MODE` | `POLAR_SERVER` | Telephony & OpenAI |
| --- | --- | --- | --- | --- |
| Development | Local feature work and automated tests | `cloud` (or `self_hosted_standard` in local unit fixtures) | `sandbox` | Local fakes or dev project keys |
| Staging | Pre-release certification and Polar sandbox lifecycle | `cloud` | `sandbox` | Dedicated staging subaccount and OpenAI project |
| Production | Live paying customers | `cloud` | `production` | Dedicated production carrier account and OpenAI project |

Never point staging or local services at production PostgreSQL, Redis, S3 buckets, or live Polar webhooks.

## Pre-deployment CI gates

Every release candidate must pass the automated GitHub Actions workflows (`.github/workflows/ci.yml` and `.github/workflows/production-readiness.yml`) before building or promoting production images:

1. `pnpm install --frozen-lockfile`
2. `pnpm typecheck`
3. `pnpm lint`
4. `pnpm telemetry:coverage`
5. `pnpm test` (unit and PostgreSQL/Redis integration suites)
6. `pnpm build` and `pnpm admin:prerender-check`
7. `pnpm db:migrate`, `pnpm db:check`, and `VERIFY_RLS_BEHAVIOR=true pnpm db:verify-rls`
8. `pnpm e2e:local`
9. `pnpm audit --prod --audit-level=high`

## Standard deployment procedure

### 1. Capture a pre-deploy backup

Before applying database migrations in staging or production, capture and verify a fresh PostgreSQL and storage backup following [Backup and restore](BACKUP_RESTORE.md). Do not apply destructive schema changes without a verified backup and owner approval.

### 2. Build immutable container images

Build versioned images pinned to the commit SHA (`SERVICE_VERSION=<git-sha>`):

```bash
docker build -f Dockerfile.migrator --build-arg SERVICE_VERSION="$GIT_SHA" -t ringtoz-migrator:"$GIT_SHA" .
docker build -f Dockerfile.admin --build-arg SERVICE_VERSION="$GIT_SHA" --build-arg NEXT_PUBLIC_APP_URL="$NEXT_PUBLIC_APP_URL" --build-arg NEXT_PUBLIC_SITE_URL="$NEXT_PUBLIC_SITE_URL" --build-arg NEXT_PUBLIC_TURNSTILE_SITE_KEY="$NEXT_PUBLIC_TURNSTILE_SITE_KEY" -t ringtoz-admin:"$GIT_SHA" .
docker build -f Dockerfile.worker --build-arg SERVICE_VERSION="$GIT_SHA" -t ringtoz-worker:"$GIT_SHA" .
```

### 3. Apply database migrations

Run the migrator container once using `lobbystack_migrator` / superuser credentials. The migrator acquires an advisory lock (`lobbystack:migrations`), applies pending SQL files in `SCHEMA_MIGRATIONS`, and runs `bootstrap` to synchronize role login passwords:

```bash
pnpm db:migrate
pnpm db:check
VERIFY_RLS_BEHAVIOR=true pnpm db:verify-rls
```

### 4. Roll out `worker` and `admin`

1. Deploy `worker` first when adding new outbox handlers or background job processors. Wait for `GET /health/ready` on the worker port (`3002`) to return HTTP `200`.
2. Deploy `admin` next. Wait for `GET /api/health/live` and `GET /api/health/ready` to return HTTP `200`.
3. Inspect startup logs on both services:
   - Confirm `startup.config` reports `"deploymentMode":"cloud"` and empty `missing` arrays for required production capabilities.
   - Confirm `assertDatabaseRole` passes (neither `admin` nor `worker` runs with superuser or `BYPASSRLS` privileges).

### 5. Post-deployment smoke verification

Run the non-destructive production smoke check against the deployed URL:

```bash
SMOKE_BASE_URL=https://app.ringtoz.com pnpm smoke:production
```

Verify marketing routes (`https://ringtoz.com`), sign-in (`https://app.ringtoz.com/login`), platform console (`https://app.ringtoz.com/platform`), and webhook health metrics before closing the deployment window.
