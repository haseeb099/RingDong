# Production setup

Use this checklist before a paid multi-tenant deployment takes a signup or a payment. Set the values on the admin and the worker. A production process refuses to start when `DEPLOYMENT_MODE` is missing, `development`, or any value other than `cloud` or `self_hosted_standard`.

## Mode and sign-up

Set `DEPLOYMENT_MODE=cloud` on the admin and the worker before the first account exists. In `cloud`, each business is billed on a Polar plan. `self_hosted_standard` gives every business unlimited use and lets the first account rename the site. `.env.example` and `docker-compose.yml` default to `cloud`. `docker-compose.quickstart.yml` sets `self_hosted_standard` for a private install. Use the quickstart file for a private install, and use `docker-compose.yml` for the paid service.

`.railway/template.ts` sets `DEPLOYMENT_MODE=self_hosted_standard` and `REQUIRE_EMAIL_VERIFICATION=false`. Override both in the Railway service variables before the first signup.

Production requires the emailed sign-up code when `REQUIRE_EMAIL_VERIFICATION` is unset. Docker Compose defaults it to `true`. Set it to `false` when you intend to skip the code.

Set `APP_BASE_URL` to the public `https` origin of the admin. Turnstile, auth cookies, and the Polar webhook URL all use it.

## Polar

Create a Polar organization. Polar is the merchant of record for the hosted plans.

Create one recurring product for each paid row. Copy its ID into the variable. The app shows prices from `billingPlanCatalog` in `packages/shared/src/billing.ts`. Give the Polar products these USD prices, or change that file before you charge anyone.

| Plan | Price | Voice included | Overage | Variable |
| --- | --- | --- | --- | --- |
| Free | $0 | 30 minutes | not billed | none |
| Starter monthly | $30 | 150 minutes | $0.20 per minute | `POLAR_STARTER_MONTHLY_PRODUCT_ID` |
| Starter annual | $288 | 150 minutes | $0.20 per minute | `POLAR_STARTER_ANNUAL_PRODUCT_ID` |
| Pro monthly | $100 | 500 minutes | $0.18 per minute | `POLAR_PRO_MONTHLY_PRODUCT_ID` |
| Pro annual | $960 | 500 minutes | $0.18 per minute | `POLAR_PRO_ANNUAL_PRODUCT_ID` |

Also set `POLAR_ACCESS_TOKEN`, `POLAR_ORGANIZATION_ID`, and `POLAR_WEBHOOK_SECRET`.

In Polar, add a webhook endpoint at `https://<APP_BASE_URL host>/api/webhooks/polar` and use the same secret as `POLAR_WEBHOOK_SECRET`.

On staging, run a checkout, the webhook, a plan change, a cancellation, and a failed payment in Polar's sandbox before a live charge.

Optional products are in [Configure Polar billing](providers/polar.md):

- `POLAR_EXTRA_NUMBERS_PRODUCT_ID` for metered extra numbers
- six `POLAR_PARTNER_*` products, priced from `partnerTierCatalog` in `packages/shared/src/billing.ts`: Starter $49 per month or $468 per year, Growth $199 per month or $1,908 per year, Scale $499 per month or $4,788 per year

`/pricing/self-hosted/` and the self-hosted view of `/white-label/` show a buy button when `SELF_HOSTED_SUPPORT_*_CHECKOUT_URL` is an https link from your Polar organization. Set the matching `SELF_HOSTED_SUPPORT_*_PRODUCT_ID` to that product so the webhook treats it as support. Leave the URLs empty when you do not sell those plans. The buttons then stay off.

## Turnstile

Sign-up calls Cloudflare Turnstile. When `APP_BASE_URL` is not localhost, a missing `TURNSTILE_SECRET_KEY` rejects the request. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` for the admin build. Docker Compose passes it as a build argument. Set `TURNSTILE_SECRET_KEY` at runtime.

## Email

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, and `EMAIL_FROM` to a mailbox on your domain. Publish SPF, DKIM, and DMARC for that domain so the verification code is delivered.

## Secrets

Generate a unique random value of at least 32 characters for each name below. Production refuses a missing value, a shorter value, or a value that starts with `replace-with-` for the names the process checks at startup.

The admin checks `BETTER_AUTH_SECRET`, `INTERNAL_SERVICE_SECRET`, `INTERNAL_SERVICE_TOKEN`, `WIDGET_SESSION_SECRET`, `ENCRYPTION_KEY`, and `OTP_HASH_SECRET`. It also checks `LOCAL_STORAGE_SIGNING_SECRET` when `STORAGE_PROVIDER` is not `s3`.

The worker checks `ENCRYPTION_KEY`, `OTP_HASH_SECRET`, and `LOCAL_STORAGE_SIGNING_SECRET` when you are not on S3. Use the same `ENCRYPTION_KEY` and `OTP_HASH_SECRET` on both processes.

Generate `NUMBER_CLAIM_TOKEN_SECRET` and `NUMBER_TRIAL_MARK_SECRET`. A cloud admin gives no free trial numbers without a usable trial-mark secret.

Generate one password of at least 32 characters for each database role: `LOBBYSTACK_APP_PASSWORD`, `LOBBYSTACK_AUTH_PASSWORD`, `LOBBYSTACK_WORKER_PASSWORD`, `LOBBYSTACK_DISPATCHER_PASSWORD`, `LOBBYSTACK_MIGRATOR_PASSWORD`, `LOBBYSTACK_READONLY_PASSWORD`.

Store `ENCRYPTION_KEY` somewhere other than the host. If you lose it, you lose the data it encrypted.

## OpenAI

Set `OPENAI_API_KEY` on the admin and the worker. Voice calls need a project with GPT-Live access. Set `OPENAI_PROJECT_ID` and `OPENAI_WEBHOOK_SECRET`.

Set a hard usage limit and an alert on the OpenAI project. The free plan includes 30 voice minutes, and onboarding can hand out a trial phone number. You pay OpenAI and the carrier for those minutes and for each trial number.

## Twilio or Telnyx

For Twilio, set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_SIP_TRUNK_SID`, and `TWILIO_VERIFY_SERVICE_SID` (the mobile code during onboarding). A UK number needs your regulatory bundle in `TWILIO_GB_BUNDLE_SID`.

For Telnyx, set `TELNYX_API_KEY` and the profile IDs in [Voice runtime](voice/runtime.md).

Set a spending limit on the carrier account.

## Storage

Set `STORAGE_PROVIDER=s3`, `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, and `S3_SECRET_ACCESS_KEY`. Set `S3_ENDPOINT` for a non-AWS endpoint, and `S3_FORCE_PATH_STYLE=true` when that endpoint expects path-style URLs. Turn on bucket versioning or backups. Call recordings are copied into this bucket.

## Analytics

Leave `NEXT_PUBLIC_POSTHOG_HOST` and `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` empty until the project is yours. The browser sends nothing while the host is empty. Server error tracking, once a project key is set and `POSTHOG_HOST` is empty, uses `https://us.i.posthog.com`. Set `POSTHOG_HOST` to your ingestion host, such as `https://eu.i.posthog.com`, when the project lives there. Keep every host off `https://ts.lobbystack.com`.

Set `SELF_HOSTED_SUPPORT_*_CHECKOUT_URL` in the environment that builds the admin. Those two marketing pages are prerendered, so a URL set only at runtime does not appear until the next build.

## Before the first signup

Read the admin and worker logs. The `startup.config` line includes `deploymentMode`, and for this service it should be `cloud`. Create an account after Polar, Turnstile, email, and the secrets above are in place. Then run a sandbox payment.
