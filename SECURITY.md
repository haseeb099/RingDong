# Security policy

This policy covers RINGTOZ's hosted service: the dashboard and partner console at `app.ringtoz.com`, its API, MCP server and website chat widget, the marketing site and the Help Center. RINGTOZ runs the only deployment, so every report concerns that service or the code in this repository.

## Reporting

Report security issues privately to the maintainers. Don't post them in a public issue, a forum or social media.

Include:

- the affected page, endpoint or commit
- reproduction steps
- expected impact

Don't access, change or delete data that isn't yours, and don't degrade the service while you test.

## Security principles

- Verify inbound webhooks and OAuth callbacks.
- Keep secrets out of the browser bundle.
- Encrypt stored provider credentials and tokens.
- Redact sensitive data from logs and telemetry.
- Keep call recording off by default.
