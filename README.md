# RINGTOZ

RINGTOZ is a hosted AI receptionist. It answers phone calls and website chats for businesses, books appointments, takes messages and transfers callers to a person. Businesses sign up at [app.ringtoz.com](https://app.ringtoz.com). Partners resell it to their own clients from the partner console, under their own brand.

RINGTOZ runs the only deployment. This repository holds the source of that service and the tooling the engineering team uses to build, test and release it. Customers get an account on the hosted service, never a copy of the software.

<table>
  <tr>
    <td width="50%"><img src=".github/readme/dashboard-light.png" alt="RINGTOZ dashboard Home for a family clinic, with its phone number, booked value, upcoming appointments and follow-ups"></td>
    <td width="50%"><img src=".github/readme/white-label-light.png" alt="The partner console under an agency's own brand, listing six client businesses with their owners and usage this month"></td>
  </tr>
  <tr>
    <td align="center">The dashboard each business sees</td>
    <td align="center">The partner console</td>
  </tr>
</table>

## Product surfaces

| Surface | Where |
| --- | --- |
| Marketing site | [ringtoz.com](https://ringtoz.com), served by `apps/admin` on the `MARKETING_HOSTS` hostnames |
| Dashboard and partner console | [app.ringtoz.com](https://app.ringtoz.com) |
| REST API and OpenAPI spec | `https://app.ringtoz.com/api/v1`, with the spec at `/api/v1/openapi.json` |
| MCP server | `https://app.ringtoz.com/api/mcp` |
| Help Center | [docs.ringtoz.com](https://docs.ringtoz.com), from `mintlify/` |
| Website chat widget | `/embed.js` and `/embed/[key]` on the dashboard host |

Voice runs on OpenAI GPT-Live over Twilio or Telnyx numbers. The agent behind tool calls and website chat runs on an OpenAI-compatible endpoint, `gpt-6-luna` by default.

## Repository layout

RINGTOZ is a TypeScript monorepo on PostgreSQL and Redis. [AGENTS.md](AGENTS.md) describes each workspace in detail.

| Path | What it holds |
| --- | --- |
| `apps/admin` | Next.js dashboard, partner console, HTTP API, MCP server, widget and marketing site |
| `apps/worker` | Queued jobs, outbox dispatch and every live call |
| `packages/agent-core` | The receptionist agent shared by calls and chats, with its tools |
| `packages/domain` | Business logic such as booking, messages and billing |
| `packages/db` | Drizzle schema, migrations, database roles and row-level security |
| `packages/providers` | Twilio, Telnyx, calendar, email and embedding adapters |
| `packages/embed` | The widget loader bundle |
| `packages/web-voice` | The browser test call hook and voice orb |
| `packages/cli` | The `lobbystack` command, which works through the v1 API |
| `packages/contracts`, `jobs`, `shared`, `telemetry` | Shared contracts, queue jobs, utilities and the telemetry event registry |
| `integrations/zapier` | The Zapier integration, outside the pnpm workspace |
| `plugins/lobbystack` | The AI assistant plugin that helps customers set up their hosted account |
| `mintlify` | The Help Center |
| `docs` | ADRs, architecture, deployment, operations, voice and telemetry notes |

[GLOSSARY.md](GLOSSARY.md) defines the domain terms. The [ADRs](docs/adr) record the main decisions.

## Local development

You need Node 26, pnpm 12.15.0 and Docker. On Windows, switch the clone to LF line endings first, as [Run and debug on your desktop](docs/voice/local-debugging.md#keep-linux-line-endings-on-windows) describes.

```bash
pnpm install
pnpm env:generate
docker compose up -d postgres redis
pnpm db:migrate
pnpm dev
```

`pnpm env:generate` writes `.env` from `.env.example` with new secrets. Put your own keys and overrides in `.env.local`, which Git ignores. `pnpm dev` starts the admin on port 13000 and the worker on 13002. Browser test calls need `LIVE_PROTOTYPE_ENABLED=true` and `OPENAI_API_KEY` on both.

`.env.example` sets `DEPLOYMENT_MODE=cloud`, so a local business runs on the free plan. For unlimited local usage, set `DEPLOYMENT_MODE=self_hosted_standard` in `.env.local`. Only local development and tests accept that value, and production refuses to start with it.

Mock providers cover routine work without Twilio, AI, calendar or email credentials. [Run and debug on your desktop](docs/voice/local-debugging.md) covers Mailpit, seeded businesses, VS Code debugging and real test calls through a tunnel.

Other commands:

| Command | Use |
| --- | --- |
| `pnpm dev:admin`, `pnpm dev:worker` | Run one app |
| `pnpm db:seed` | Add the demo business |
| `pnpm widget:embed:build` | Rebuild the widget loader. Commit `apps/admin/public/embed/embed.js` with it |
| `pnpm lobbystack <command>` | Run the CLI from source |

## Testing

Run these before you open a pull request:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm e2e:local
```

- Run one test file with `pnpm --filter @lobbystack/<workspace> exec vitest run <path>`.
- `*.integration.test.ts` files run only when `LOBBYSTACK_RELIABILITY_TEST_DATABASE_URL` points at a dedicated test database. `pnpm test:reliability` runs the main set.
- After a change to migrations or row-level security, also run `pnpm db:check` and `pnpm db:verify-rls` against the test database.
- After a change to GPT-Live instructions, the call controller or how calls end, run `pnpm voice:eval`. See [Test a voice change](docs/voice/testing.md).

[AGENTS.md](AGENTS.md) lists the full expectations, including e2e coverage for new features and telemetry tests.

## Deployment

RINGTOZ's hosted service runs on Railway. After a push to `main` passes CI, GitHub Actions builds the `admin`, `worker` and `migrator` images and pushes them to GitHub Container Registry. The team then redeploys `migrate`, followed by `admin` and `worker`.

- [Deploy RINGTOZ on Railway](docs/deployment/railway.md): the services, image tags and shared variables
- [Releases](docs/deployment/dokploy-release.md): image tags and rollback
- [Production setup](docs/PRODUCTION_SETUP.md): the checklist before a service takes signups and payments
- [Run RINGTOZ in production](docs/operations/running-ringtoz.md): monitoring, backups and upstream merges
- [Serve the marketing site](docs/deployment/marketing-site.md) and [partner domains](docs/deployment/partner-domains.md)

Production refuses to start unless `DEPLOYMENT_MODE=cloud`.

## Licence

See [LICENSE](LICENSE) for the licence and copyright notices that cover this code, and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for third-party code it includes.
