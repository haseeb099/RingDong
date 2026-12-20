# SaaS-only transformation report

Branch: `feature/saas-only-transformation`, not pushed. Nothing has been deployed, no repository setting has changed, and no customer data has been touched.

RINGTOZ now presents itself only as a managed, hosted service. Customers can no longer find a way to install, self-host, fork or buy support for their own copy. Production refuses to start in any mode except `cloud`, and no stored business setting can lift plan limits there. Existing support subscribers keep their subscriptions until they end, and every financial record stays as it was.

## Commits

| Commit | What it does |
| --- | --- |
| `922f312e` | Carries over the work left uncommitted from earlier sessions: the marketing redesign (which deleted the blog), the earlier GitHub cleanup, and regional plan prices. It's committed separately so the review below can ignore it. |
| `ea95b538` | Requires `cloud` in production and retires self-hosted support sales. |
| `1f933fdd` | Rewrites the repository docs for a managed service and deletes the public install. |
| `dc4e8342` | Rewrites the Help Center in English, French and Spanish. |
| `da670988` | Removes self-hosted wording from the public API descriptions and regenerates `openapi.json`. |
| `7b050aec` | Makes the marketing site sell only the managed service, in four languages, with redirects and a regression test. |
| `d58f304c` | Rebrands the MCP registry listing and fixes the Zapier consent help text. |
| `78a88f71` | Drops the self-hosting questions from the knowledge search benchmark. |

## Audit baseline

Before any change, the working tree held 437 uncommitted changes from earlier sessions. Commit `922f312e` records them as found. The audit then found self-hosting, open-source and GitHub material in these places:

- the marketing site: a self-hosted pricing page, support plans, self-hosted and open-source solution pages, a self-hosted view on the white-label page, footer and navbar links, landing-page copy, FAQs, Markdown twins, `llms.txt`, `webmcp.js` and the agent-discovery documents;
- the Help Center: six self-hosting pages and two "Build on RINGTOZ" pages in each language, a GitHub navbar link, and server setup steps on 83 other pages;
- billing: a priced support catalog with checkout links, `SELF_HOSTED_SUPPORT_*` settings, and a sale log event;
- runtime: a production `self_hosted_standard` mode that gave every business unlimited use and let the first account rebrand the site;
- the repository: a one-command `quickstart.sh`, `docker-compose.quickstart.yml`, community templates, and an open-source README, CONTRIBUTING and plugin;
- the dashboard: a "Self-host" plan label and notice in four languages.

## Marketing site, navigation and footer

The footer and navbar no longer link self-hosting or self-hosted support. Landing pages, solution pages, FAQs, scenes, feature pages, structured data in `seo.ts`, the Markdown twins, `llms.txt`, `webmcp.js` and `agent-discovery.ts` no longer describe RINGTOZ as open source or self-hostable, in English, French, Spanish and Serbian. The about page lost its code-repository scene; its hero now uses the call-summary scene.

## Pricing

The self-hosted pricing page, the Premium and Enterprise support plans and their comparison tables are gone. The Free, Starter, Pro and Enterprise prices are unchanged. The regional currency display from `922f312e` uses estimated prices that still need your approval (see "Open decisions").

## White label

The hosted partner tiers stay. The toggle to a self-hosted edition, its support plans and the "run it on your own servers" section are gone from the page and from `/white-label.md`.

## Removed routes and redirects

Each route redirects with a 301 in all four languages, with and without the trailing slash. Their Markdown twins redirect too, and no `generateStaticParams` can build them.

| Removed route | Redirects to | Markdown twin redirects to |
| --- | --- | --- |
| `/pricing/self-hosted/` | `/pricing/` | `/pricing.md` |
| `/solutions/self-hosted-ai-receptionist/` | `/solutions/` | `/solutions/` |
| `/solutions/open-source-ai-receptionist/` | `/solutions/` | `/solutions/` |

The redirects live in `MARKETING_REDIRECTS` in `apps/admin/src/marketing/response-headers.ts` (used by the marketing proxy) and in `apps/admin/next.config.ts`. The Help Center adds 72 redirects of its own in `mintlify/docs.json`, covering `self-hosting/*` and `build/*` in each language.

## Billing

- `packages/shared/src/selfHostedSupport.ts` is replaced by `retiredSupportProducts.ts`. The support catalog, prices and checkout-link helper are gone.
- `retiredSupportProduct()` still recognizes the `SELF_HOSTED_SUPPORT_*_PRODUCT_ID` settings. An existing subscriber's webhooks therefore stay "sells nothing", and reconcile never turns them into a plan or tier, or ends a hosted plan because of them.
- The `selfHostedSupport` payload key stays, because stored provider events already carry it and `billing.ts` and `partnerBilling.ts` read it.
- The `SELF_HOSTED_SUPPORT_*_CHECKOUT_URL` settings are gone from `.env.example` and `docker-compose.yml`. Keep each `*_PRODUCT_ID` set while any customer still holds that subscription.
- The webhook route used to log `ops.billing.support_plan_purchased`. It now warns `ops.billing.retired_support_subscription_created` when Polar creates a new support subscription, which means a checkout link is still live in Polar.
- No subscription was cancelled and no record was deleted.

## Deployment mode

- `assertProductionDeploymentMode` accepts only `cloud` when `NODE_ENV=production`. Admin and worker both refuse to start otherwise. The self-hosted warning (`deploymentModeWarning`) is gone.
- `enforcedDeploymentMode()` treats every business as `cloud` in production, whatever `businesses.deployment_mode` says. `effectiveBillingPlan`, the shared-SMS sender gate and new-business creation in `tenancy.ts` use it.
- In production, a billing row whose plan is `self_host` no longer grants unlimited use either.
- `self_hosted_standard` and `development` remain for local work and tests. Many tests and local debugging use them as an unlimited fixture.
- Both Railway definitions now set `DEPLOYMENT_MODE=cloud`.
- No migration was added or changed. Before you deploy, run this audit against production. Any row it returns was billed as unlimited before this change and will be billed as cloud after it:

```sql
SELECT id, name, deployment_mode FROM businesses WHERE deployment_mode <> 'cloud';
SELECT business_id, plan, subscription_state FROM billing_accounts WHERE plan IN ('self_host', 'self_hosted_standard');
```

## Help Center

The Help Center lost all six self-hosting pages and both build pages in English, French and Spanish, plus the GitHub navbar link. 83 pages no longer mention server setup, source code or forking. The "Self-host" plan card is gone from billing. New translated "Get help" and "Security and privacy" pages sit in a new Help group. `mint validate` and `mint broken-links --check-anchors` pass.

## Blog and changelog

The four `telnyx-self-hosting` changelog entries are deleted, and the white-label changelog no longer mentions self-hosting. Commit `922f312e` had already deleted all 240 blog files before this work began (see "Open decisions").

## SEO and machine-readable resources

`llms.txt`, the Markdown twins, `/.well-known/api-catalog`, the OpenAPI listing in `agent-discovery.ts`, the MCP resource list, the agent skill, `webmcp.js`, JSON-LD in `seo.ts`, translated paths and the page registry no longer list the retired pages. The site search index rebuilt with 164 pages in four languages. `mintlify/api-reference/openapi.json` has no self-hosted wording. `server.json` now names `com.ringtoz/ringtoz` at `https://app.ringtoz.com/api/mcp` and has no GitHub repository link. Nothing in the repository publishes it.

## Public distribution scripts and workflows

`scripts/quickstart.sh` and `docker-compose.quickstart.yml` are deleted. These stay, because production depends on them:

- `.github/workflows/public-images.yml`, which publishes the `ghcr.io/haseeb099/ringdong-{admin,worker,migrator}` images Railway runs;
- `scripts/verify-public-image.sh`, which that workflow runs;
- `.railway/`, RINGTOZ's own production setup.

Making those image packages private is a GitHub setting. Give Railway `read:packages` credentials first, as `docs/deployment/railway.md` explains. CI jobs are unchanged; `scripts/ci-push-path-check.mjs` reports the push path unchanged.

## README, CONTRIBUTING, SECURITY and issue templates

`README.md` now documents the product, the layout, local development, testing and deployment for the team. `CONTRIBUTING.md` is an internal workflow note. `SECURITY.md` is a reporting policy for the hosted service. `CODE_OF_CONDUCT.md` and both public issue templates are deleted; the pull request template stays. The plugin manifests and setup skill now describe signing up for a hosted account.

## Licensing

Nothing changed. `LICENSE` is MIT with copyright lines for "LobbyStack contributors" and "RINGTOZ". `THIRD_PARTY_NOTICES.md` covers shadcn-admin. `package.json`, the Zapier package and both plugin manifests declare MIT, and the images carry an MIT label. MIT requires the notice to travel with any copy you distribute; running a hosted service distributes no copy, but any image or bundle you hand out must keep it. This report doesn't claim the code is proprietary.

## Legacy branding

The `@lobbystack/*` package names, database roles, migration names, `LOBBYSTACK_*` environment variables, the `LobbyStack-Business` header and the `lobbystack` CLI package name are unchanged, as requested. Customer-visible LobbyStack text found in this pass was rebranded: the startup branding message, `server.json`, and Help Center example variables (the CLI's real `LOBBYSTACK_*` variables keep their names).

## Localization

Every copy change landed in English, French, Spanish and Serbian on the site and dashboard, and in English, French and Spanish in the Help Center. No translation was replaced with English. The dashboard plan label and notice now read "Unlimited" and "This workspace has no usage limits or billing." in four languages.

## SaaS features kept

Hosted plans, Polar checkout and webhooks, partner tiers and the white-label console, browser and phone calls, website chat, the public API, MCP server, CLI, Zapier integration, telemetry and the marketing site all build and pass their tests. Support-subscription webhooks still route correctly for existing customers.

## Verification

| Check | Result |
| --- | --- |
| `pnpm typecheck` | Passes in every workspace. |
| `pnpm lint` | 0 errors, 26 warnings, all in files this work didn't touch. |
| `@lobbystack/admin` tests | 484 files, 4,385 tests pass. |
| `@lobbystack/shared`, `providers`, `cli`, `agent-core`, `db`, `telemetry`, `contracts`, `jobs`, `embed`, `web-voice` tests | Pass. |
| `@lobbystack/worker` tests | 451 pass. `documentExtraction.thread.test.ts` crashed once with a Windows access violation and passes when run alone. |
| `@lobbystack/domain` tests | 1,665 pass. 3 fail on Windows checkouts only (see below). |
| Worker and admin production builds, marketing postbuild | Pass. |
| `pnpm admin:prerender-check` | Fails on `/site/[locale]/blog/[slug]`, because commit `922f312e` deleted every blog post. |
| `mint validate`, `mint broken-links --check-anchors` | Pass. |

Regression tests added:

- `packages/shared/src/deploymentMode.test.ts`: production rejects every mode but `cloud`, and every business counts as cloud in production.
- `packages/domain/src/server/entitlement.test.ts`: a stored non-cloud mode or a `self_host` billing row can't lift limits in production.
- `packages/shared/src/retiredSupportProducts.test.ts`: retired products are still recognized, and the shared package exports no support catalog or checkout helper.
- `apps/admin/src/marketing/retired-routes.test.ts`: every retired route and twin returns a 301 in every language; the pages are absent from the registry, twins, `llms.txt`, `webmcp.js` and agent discovery; marketing copy in four languages mentions no self-hosting, `github.com`, open source or MIT.
- `apps/admin/next.config.test.ts`: the retired-route redirects.
- `apps/admin/app/api/webhooks/polar/route.test.ts`: the retired-subscription warning and webhook routing.

What didn't run:

- `pnpm e2e:local`: it needs bash, Docker and the full local stack, which this Windows machine didn't run.
- The `*.integration.test.ts` suites (1,295 tests skipped): they need `LOBBYSTACK_RELIABILITY_TEST_DATABASE_URL`.
- `pnpm db:check` and `pnpm db:verify-rls`: no migration or RLS changed.
- `pnpm voice:eval` and `pnpm voice:call`: no GPT-Live instruction or call controller changed.
- The admin `build` script itself, because it sets `NODE_ENV` the Unix way. I ran the same `next build` and postbuild with the variables set from PowerShell.

The three Windows-only domain failures come from `core.autocrlf=true`. CRLF line endings stop the corpus loader from stripping Help Center front matter (`corpus.test.ts`), and `internalNotes.privacy.test.ts` compares `/` paths against `\` paths. `mintlify/settings/account.mdx`, which trips the first, hasn't changed on this branch. Run them on Linux CI to confirm.

## Remaining intentional references

- Internal code comments and test names that say "self-hosted" for the local and test mode, mostly in `packages/domain` and `packages/shared/src/billing.ts`. No customer sees them.
- Applied migrations under `packages/db/migrations/`, which can't be rewritten.
- Redirect sources in `next.config.ts`, `response-headers.ts` and `mintlify/docs.json`, which have to name the retired paths.
- `packages/domain/src/evals/knowledgeSearch/marketingPages.v1.json`, a frozen snapshot of the old site used as benchmark data, and the fictional "Northwind Desk" self-hosting passages in the `self-host-minutes` and `caller-premise` voice eval scenarios.
- ADRs and historical records, with a superseded note on ADR 0001.
- `seo/seo-graph.ts`, which keeps the MIT notice for ported code.
- Third-party links such as the MCP Inspector on GitHub.

## Open decisions

1. **Blog.** All 240 blog files were deleted before this work began, so the prerender check fails and `pnpm build` won't pass. Restore the blog, or let me remove the blog post route.
2. **Regional prices.** The GBP, EUR, CAD and AUD prices are display estimates, and Polar still charges in USD. Approve or replace them before launch.
3. **Security contact.** `SECURITY.md` has no address. Confirm whether reports go to `hello@ringtoz.com`.
4. **CLI distribution.** The Help Center tells customers to email hello@ringtoz.com for the CLI, because it isn't published.
5. **Licence and upstream.** Decide whether the repository and image packages should be private, whether RINGTOZ's own code needs a different licence, whether RINGTOZ may keep the LobbyStack identifiers, and whether you will keep merging upstream changes.
6. **MCP registry.** Publishing `server.json` as `com.ringtoz/ringtoz` needs domain verification on ringtoz.com.

## Before you deploy

1. Run the audit queries in "Deployment mode" against production.
2. Set `DEPLOYMENT_MODE=cloud` on every production service.
3. Archive the support products and their checkout links in Polar, and keep their `*_PRODUCT_ID` settings while subscribers remain.
4. Run `pnpm e2e:local` and the integration suites in CI.
