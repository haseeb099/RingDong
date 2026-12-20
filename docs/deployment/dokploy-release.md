# Releases

RINGTOZ does not release to LobbyStack's Dokploy. `.github/workflows/dokploy-release.yml` runs only when `github.repository` is `lobbystack/lobbystack`. `pnpm release:dokploy` exits unless `ALLOW_LOBBYSTACK_DOKPLOY_RELEASE=1`, which you should leave unset.

Images are published by `.github/workflows/public-images.yml` to:

- `ghcr.io/haseeb099/ringdong-migrator`
- `ghcr.io/haseeb099/ringdong-admin`
- `ghcr.io/haseeb099/ringdong-worker`

A push to `main` that passes CI tags `latest`. RINGTOZ's Railway services run those images; see [Deploy RINGTOZ on Railway](railway.md).

## Roll back to the previous release

Set each service's image to the previous `sha-<short sha>` tag and redeploy `migrate`, then `admin` and `worker`.

## Release from GitLab CI

RINGTOZ does not release from GitLab CI or to LobbyStack's Dokploy. The image workflow on GitHub Actions is the release.
