# Railway infrastructure

`railway.ts` refuses to apply. It used to describe LobbyStack's Railway project. Do not run `railway config apply` against that project. [Deploy RingDong on Railway](../docs/deployment/railway.md) is the deployment this repository publishes.

`railway.ts` owns the resources for the LobbyStack project (`lobbystack`, id `af0a130e-7b02-4fc0-94ef-b0ac45a0a0a6`) in the `staging` and `production` environments. It rejects any other project or environment. It uses the pinned `railway/iac` software development kit (SDK), not legacy per-service Config as Code.

Link the target environment before you plan:

```sh
railway link --project af0a130e-7b02-4fc0-94ef-b0ac45a0a0a6 --environment your_environment_id
railway config plan
railway config apply --yes
railway config plan --detailed-exit-code
```

Read the plan before you apply it. Don’t pass `--confirm-destructive` unless you mean to delete resources: removing a resource from this full-project definition deletes it from Railway. Railway manages the generated HTTPS domains itself, so the importer omits them.

`preserve()` keeps each secret in Railway. Declare every variable that exists only in a live environment (set through the dashboard or `railway variable set`) here with `preserve()` as well; otherwise the next plan treats it as undeclared and deletes it. Declare variables that exist in one environment only with a conditional spread, `...(production ? { KEY: preserve() } : {})`, so the other environment doesn’t receive an empty variable.

The definition declares Serverless (app sleeping) per environment to match the operational policy:

- Enabled in staging: `admin`, `worker`, `Postgres`, and `Redis`.
- Unset in production: every service.

Change these values only when you mean to. The setting applies on the next deploy of the service.

## Production application releases

CI publishes `ghcr.io/haseeb099/ringdong-migrator`, `ghcr.io/haseeb099/ringdong-admin` and `ghcr.io/haseeb099/ringdong-worker` after `main` passes its checks. Redeploy those images yourself. Nothing in this repository releases to LobbyStack's hosts.

## Definition notes

The definition pins Redis to `redis:7-alpine`. The Redis helper in the importer selected version 8 during the first preview; reject that upgrade in an infrastructure import.

See the [Railway Infrastructure as Code documentation](https://docs.railway.com/infrastructure-as-code) for the authoring model.

After you apply the production source rollout, the parser should report no production changes. The Redis database product owns its `/data` mount. Adding a service volume attachment caused perpetual drift in Railway CLI version 5.49.2. The live read-back confirmed the mount and password variable. Don’t convert Redis to a plain service: that plans a destructive resource replacement.

## Services

`template.ts` is the service graph for a RingDong Railway project. Railway's CLI and API can't apply a template, so create the services in your own Railway account and keep this file in step with them. Do not deploy [railway.com/deploy/lobbystack](https://railway.com/deploy/lobbystack). That template id (`c85ce52d-09f7-434e-a3ee-be1da2755622`) is LobbyStack's, and it installs their images.

`migrate`, `admin` and `worker` run `ghcr.io/haseeb099/ringdong-migrator:latest`, `ghcr.io/haseeb099/ringdong-admin:latest` and `ghcr.io/haseeb099/ringdong-worker:latest`. `public-images.yml` pushes those images after each commit to `main` that passes its checks. `autoUpdates` is null, so Railway does not redeploy on a nightly schedule. Redeploy when you want a new build.

Railway updates the three services in no fixed order when you redeploy them. A new `admin` or `worker` reports not ready until `migrate` has applied its image's migrations, so Railway keeps the previous deployment serving until then. A deployment still waiting after 300 seconds (`healthcheckTimeout`) fails, the previous one keeps serving, and you redeploy again after `migrate` finishes. [Deploy RingDong on Railway](../docs/deployment/railway.md#images) explains the timeout.

If a service still runs `ghcr.io/lobbystack/lobbystack-*:latest` or `morencyr/lobbystack-*` from Docker Hub, open **Settings > Source** and set the matching `ghcr.io/haseeb099/ringdong-*:latest` image. Leave auto-updates off, then deploy.

Update the template when you add or remove a service or a variable in `railway.ts`. Mark a user-supplied value as optional unless every deployment needs it. Generate secrets in the template with `${{secret(64)}}`.

The admin's `APP_BASE_URL` is the template's only public URL. Every other URL variable references it, with `${{APP_BASE_URL}}` on the admin and `${{admin.APP_BASE_URL}}` or another `admin` variable on the worker, so a custom domain needs one change. Keep new URL variables on that pattern. The self-hosting overview in `mintlify/` lists the variables a deployer sets after deploying; update it in all three languages when you change them.

The `migrate` service runs migrations as the `postgres` superuser, like Docker Compose. `0000_roles.sql` creates the application roles, and `bootstrap` gives them logins. Every other service connects as a scoped role.
