# Dokploy

RingDong does not run on LobbyStack's Dokploy host. That host, its project, its application ids and its buckets belong to LobbyStack. Do not point DNS, backups or a release script at `deploy.lobbystack.com`, `app.lobbystack.com` or `staging.lobbystack.com`.

Publish images from this repository and run them yourself. [Deploy RingDong on Railway](railway.md) is the path the template describes. [Run RingDong in production](../operations/running-ringdong.md) covers monitoring, backups and upstream fixes.

If you run your own Dokploy, set each application image to the tag CI pushed:

- `ghcr.io/haseeb099/ringdong-migrator:<tag>`
- `ghcr.io/haseeb099/ringdong-worker:<tag>`
- `ghcr.io/haseeb099/ringdong-admin:<tag>`

Run the migrator before you deploy the worker and the admin. Leave any schedule that pulls `ghcr.io/lobbystack/*` turned off.

The older cutover notes under `docs/operations/` describe LobbyStack's move. They are historical records, and their hostnames are not this deployment.
