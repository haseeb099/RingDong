# Engineering workflow

This repository is internal to the RINGTOZ engineering team. [AGENTS.md](AGENTS.md) holds the working rules for people and coding agents: architecture boundaries, coding style, design system, localization, testing and database migrations. [README.md](README.md) covers local setup.

## Make a change

1. Write a spec in `docs/specs/` for a larger change, as [docs/agents/issue-tracker.md](docs/agents/issue-tracker.md) describes.
2. Add tests for the paths the change affects.
3. Update the docs, and add or update an ADR when a decision changes.
4. Run `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` and `pnpm e2e:local`, then open a pull request with the template's checklist.

Run `pnpm db:check` and `pnpm db:verify-rls` after you change migrations, roles or row-level security.

## CI

CI runs the replacement validation (`replacement-pr / replacement-validate`, about 30 minutes) on a pull request that changes the shared packages, scripts, worker source, `apps/admin/src/lib`, database init scripts, dependencies, or the CI workflows. The `replacement-changes` job in `.github/workflows/ci.yml` lists the paths. Every push to `main` runs it too, before the images publish.

After you edit a workflow in `.github/workflows`, run `node scripts/ci-push-path-check.mjs`. It compares the working tree with `origin/main` for a push to `main` on `haseeb099/RingDong`, and it follows `ci.yml` into each reusable workflow that push calls. Exit 0 means that push still publishes `ghcr.io/haseeb099/ringdong-admin`, `ghcr.io/haseeb099/ringdong-worker` and `ghcr.io/haseeb099/ringdong-migrator`. The five differences in `PUBLISH_CUTOVER_DIFFERENCES` in `scripts/ci-push-path-check.mjs` are that cutover against the older LobbyStack `main`, and they also exit 0. Any other difference exits 1.
