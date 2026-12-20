# Deploy RINGTOZ on Railway

RINGTOZ's hosted service runs on Railway from images this repository builds. The services live in RINGTOZ's Railway project. `https://railway.com/deploy/lobbystack` installs LobbyStack's images and turns on a nightly update. Do not use it.

Set `DEPLOYMENT_MODE=cloud` on every service. Production refuses to start with any other value.

## Images

`.github/workflows/public-images.yml` builds `admin`, `worker` and `migrator` and pushes them to GitHub Container Registry under the repository owner. On this repository the names are:

| Service | Image |
| --- | --- |
| migrate | `ghcr.io/haseeb099/ringdong-migrator:latest` |
| admin | `ghcr.io/haseeb099/ringdong-admin:latest` |
| worker | `ghcr.io/haseeb099/ringdong-worker:latest` |

A push to `main` that passes CI tags each image `latest`, `main` and `sha-<short sha>`. A published GitHub release also tags that version, such as `1.2.0` and `1.2`.

The workflow logs in to `ghcr.io` with `GITHUB_TOKEN` and requests `packages: write`. In the repository settings, under **Actions > General > Workflow permissions**, choose **Read and write permissions**.

Keep each package private. Anyone can pull a public package and run its own copy of RINGTOZ. A private package needs a GitHub token with `read:packages` as registry credentials on each Railway service. To make a public package private, add those credentials to `migrate`, `admin` and `worker` first, then open the package's **Package settings** on GitHub and change its visibility. Redeploy one service to check that Railway still pulls the image.

`.railway/template.ts` names the same three images and sets `autoUpdates` to null. Railway's CLI cannot apply a template, so create the services in RINGTOZ's Railway dashboard. Leave **Settings > Source > Configure Auto Updates** off. Redeploy `migrate`, then `admin` and `worker`, when you want a new build.

If a service still points at `ghcr.io/lobbystack/lobbystack-*:latest` or `morencyr/lobbystack-*` on Docker Hub, change **Settings > Source** to the matching `ghcr.io/haseeb099/ringdong-*:latest` image, leave auto-updates off, and deploy.

Railway starts each service on its own, so a new admin or worker can start before `migrate` has applied the migrations its image needs. Until then, the admin's `/api/health/ready` and the worker's `/health/ready` answer 503 and report the schema as `behind`. The new worker takes no jobs and no calls, and Railway keeps the previous admin and worker serving. The new admin and worker check the database again every 5 seconds, and take over once `migrate` finishes.

The template sets a 300-second health check timeout. If `migrate` hasn't run by then, Railway marks the new admin or worker deployment failed and the previous one keeps serving. Redeploy admin and worker after `migrate` finishes. Railway caps the timeout at 3,600 seconds, which can't cover a gap of several hours between services, so the template keeps 300 seconds. See [Railway's health checks](https://docs.railway.com/reference/healthchecks).

## Infrastructure as Code

`.railway/railway.ts` refuses to apply. It used to describe LobbyStack's Railway project. `.railway/template.ts` is the service graph for RINGTOZ's project: admin, worker, a separate migrator, PostgreSQL 16 with pgvector, Redis 7, two persistent volumes, and a private bucket. See `.railway/README.md`.

Legacy `apps/*/railway.json` files have been removed. Do not reintroduce per-service Config as Code. Review every IaC plan before applying, and preserve existing credentials with `preserve()`; never export secrets into source.

The admin reaches the worker's private hostname through `WORKER_INTERNAL_URL` to start GPT-Live calls. Only the admin needs a public domain. Phone calls reach OpenAI through the Twilio SIP trunk, so set `OPENAI_WEBHOOK_SECRET` on admin and `TWILIO_SIP_TRUNK_SID` on worker. See [the voice runtime](../voice/runtime.md).

## Configure shared variables

- Database: `DATABASE_URL` for the service's main role, plus a `LOBBYSTACK_<ROLE>_PASSWORD` for each other role the service uses. Services build those role URLs from `DATABASE_URL`'s host. Set `LOBBYSTACK_<ROLE>_DATABASE_URL` only to point a role at a different host. The migrator connects with `DATABASE_URL` as given.
- Redis: `REDIS_URL` and an environment-specific `REDIS_PREFIX`.
- Security: `BETTER_AUTH_SECRET`, `INTERNAL_SERVICE_SECRET`, `INTERNAL_SERVICE_TOKEN`, `ENCRYPTION_KEY`, and `OTP_HASH_SECRET`. Admin and worker both need `INTERNAL_SERVICE_TOKEN` for call handoff.
- GPT-Live: `LIVE_PROTOTYPE_ENABLED=true` and `OPENAI_API_KEY` on admin and worker, `OPENAI_WEBHOOK_SECRET` and `WORKER_INTERNAL_URL` on admin, and `TWILIO_SIP_TRUNK_SID` on worker. See [the voice runtime](../voice/runtime.md).
- Storage: set `STORAGE_PROVIDER=s3`, add Railway bucket references for `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, and `S3_BUCKET`, and set `S3_FORCE_PATH_STYLE=false`. Browsers upload documents straight to the bucket, so the admin adds a CORS rule that lets `APP_BASE_URL` and `AUTH_TRUSTED_ORIGINS` send `PUT` requests and keeps any rules already there. If the bucket key can't change CORS settings, add that rule yourself.
- Telemetry: set `OTEL_EXPORTER_OTLP_ENDPOINT` and `OTEL_EXPORTER_OTLP_HEADERS` on each application service, and set `SERVICE_VERSION` to the release SHA.

Provider credentials belong only on the services that use them. Follow `.env.example` for the complete variable names without copying development placeholder values.

## Deploy services in order

1. Provision PostgreSQL, Redis, and the bucket.
2. Configure Redis AOF persistence and `noeviction`.
3. Bootstrap the least-privilege database roles with `docker/postgres/init/roles.sh` using the managed PostgreSQL administrator connection. This is a privileged, user-run operation.
4. Run the separate migrator, applying migrations twice and checking database consistency and RLS. Deploy worker with only worker/dispatcher database credentials after migration succeeds.
5. Deploy admin.
6. Run the smoke, RLS, telemetry, webhook, storage, realtime, privacy, and Playwright certification checks.

Telemetry exporter failure must not affect readiness. Configure retention and sampling in the OTLP backend.

## Twilio callback signatures

Set `TWILIO_SMS_WEBHOOK_URL` and `TWILIO_STATUS_CALLBACK_URL` on admin to their public HTTPS endpoints. Set the same status callback endpoint on worker so delivery updates are requested. These non-secret URLs are declared in `.railway/railway.ts`. Railway may present an internal request URL to Next.js, so signature validation reconstructs the public endpoint while retaining the incoming query string, including `notificationId`, `messageId`, or `operatorDeliveryId`. Query values remain covered by signature verification.

Keep disposable Twilio credentials in Railway and declare them with `preserve()` for admin and worker.
