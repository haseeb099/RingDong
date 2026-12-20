# Dokploy

RINGTOZ does not run on LobbyStack's Dokploy host. That host, its project, its application ids and its buckets belong to LobbyStack. Do not point DNS, backups or a release script at `deploy.lobbystack.com`, `app.lobbystack.com` or `staging.lobbystack.com`.

RINGTOZ's hosted service runs on Railway: see [Deploy RINGTOZ on Railway](railway.md). [Run RINGTOZ in production](../operations/running-ringtoz.md) covers monitoring, backups and upstream fixes.

If the RINGTOZ team moves the service to a Dokploy server of its own, set each application image to the tag CI pushed:

- `ghcr.io/haseeb099/ringdong-migrator:<tag>`
- `ghcr.io/haseeb099/ringdong-worker:<tag>`
- `ghcr.io/haseeb099/ringdong-admin:<tag>`

Run the migrator before you deploy the worker and the admin, and set `DEPLOYMENT_MODE=cloud` on the admin and the worker. Leave any schedule that pulls `ghcr.io/lobbystack/*` turned off.

The older cutover notes under `docs/operations/` describe LobbyStack's move. They are historical records, and their hostnames are not this deployment.
