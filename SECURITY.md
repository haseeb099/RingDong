# Security policy

This policy covers RINGTOZ's hosted service: the customer dashboard, partner console, and platform console at `app.ringtoz.com`, the HTTP API, MCP server, and website chat widget, the marketing site at `ringtoz.com`, and the Help Center at `docs.ringtoz.com`.

## Reporting a vulnerability

Report security vulnerabilities privately through the contact published at `/.well-known/security.txt` on the hosted service (configured via the `SECURITY_CONTACT_EMAIL` environment variable). Do not post unpatched vulnerabilities in public issues, forums, or social media.

Include:

- Affected hostname, route, endpoint, or commit
- Step-by-step reproduction instructions
- Potential security or privacy impact

While testing, do not access, modify, or delete another customer's data, and do not degrade service availability.

## Security controls

- Enforce PostgreSQL row-level security (`ENABLE` + `FORCE ROW LEVEL SECURITY`) across tenant tables with role-separated database credentials.
- Verify inbound billing, telephony, and OAuth webhooks with cryptographic signatures and replay-window checks.
- Validate CSRF origins on cookie-authenticated state-changing requests and enforce HTTP security headers (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).
- Keep API keys, webhook secrets, and provider credentials server-side only and encrypt stored integration tokens at rest.
- Redact secrets and personal data from structured logs and telemetry.
- Keep call recording disabled unless explicitly enabled, with caller disclosure enabled by default.
