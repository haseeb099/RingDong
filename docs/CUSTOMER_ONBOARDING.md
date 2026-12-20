# Customer onboarding and first-customer operations

This guide documents RINGTOZ's end-to-end commercial customer journey, enforcement gates, recovery options, and the controlled launch procedure for onboarding the first paying customers.

## End-to-end customer journey (13 stages)

1. **Marketing discovery (`ringtoz.com`)**: Visitor reviews features, industry solutions, interactive demo, and USD plan cards (`Free`, `Starter`, `Pro`). Regional currency estimates stay hidden unless `NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED=true`.
2. **Plan selection**: Visitor selects Free, Starter (monthly/annual), or Pro (monthly/annual) from `/pricing` or starts directly from `/signup`.
3. **Account registration & email verification (`app.ringtoz.com/signup`)**:
   - Protected by Cloudflare Turnstile and IP/email rate limits.
   - Sends a 6-digit verification OTP to the customer's email (`REQUIRE_EMAIL_VERIFICATION=true`).
   - Recovery: resend code with cooldown timer or change email address before completing verification.
4. **Business workspace creation (`/onboarding`)**:
   - Verified user names their business, picks primary industry/template, time zone, and default caller language (`RuntimeLocale`).
   - Creates tenant-isolated rows in `businesses`, `business_memberships` (`owner`), `agents`, and `billing_accounts`.
5. **Subscription checkout (Polar)**:
   - Paid plan selection queues `billing.createCheckout` and redirects to Polar's hosted checkout with `external_customer_id = business:<businessId>`.
   - Incomplete checkouts never grant paid entitlements; the workspace stays on its current verified plan until Polar delivers a signed webhook.
6. **Verified webhook activation (`/api/webhooks/polar`)**:
   - Signature-verified, replay-checked Polar webhook writes `provider_events`, reconciles `billing_accounts` (`plan`, `subscription_status = 'active'`, `voice_included_seconds`), and logs `billing.subscription_reconciled` in `audit_logs`.
7. **AI receptionist configuration**:
   - Customer configures greeting, voice persona, escalation rules, booking services, and fallback transfer number in the agent settings flow.
8. **Business knowledge & operating hours**:
   - Customer sets weekly operating hours, holiday closures, FAQs, services, or imports pages from their public website (protected by SSRF-safe crawling).
9. **Telephone number setup**:
   - Customer either connects an existing business line via carrier call forwarding or claims/purchases a dedicated number (subject to mobile verification and plan/add-on entitlement).
10. **Browser and phone test call**:
    - Customer places an instant browser WebRTC test call from the dashboard (`LIVE_PROTOTYPE_ENABLED=true`) or dials their provisioned/forwarded number to test greeting, FAQ answers, and appointment booking.
11. **Live inbound call reception**:
    - Carrier SIP trunk / FQDN routes PSTN audio to the worker's GPT-Live controller (`/internal/live/attach`), enforcing plan minute allowances, max call duration, and concurrent call limits.
12. **Call history, transcripts, recordings, and usage**:
    - Completed calls write structured summaries, speaker-attributed transcripts, private S3 recordings (streamed via authenticated presigned Range requests), captured leads/appointments, and exact `usage_ledger` deductions visible on the dashboard.
13. **Ongoing billing and subscription management**:
    - Customer views current period voice minutes, upgrades/downgrades plans, updates payment methods, downloads invoices, or cancels via the Polar customer portal link from **Settings -> Billing**.

## Paid resource and abuse gates

- **Unverified accounts**: Blocked from workspace provisioning and phone number allocation until email OTP verification succeeds.
- **Incomplete or failed payments**: Checkout redirects alone grant nothing; failed renewals follow documented dunning/grace rules and restrict paid usage once the subscription expires or cancels.
- **Allowance exhaustion**: Starter and Pro bill metered overage per `billingPlanCatalog`; Free workspaces stop answering AI voice minutes once their 30-minute allowance is consumed and route callers cleanly per fallback policy.
- **Suspended workspaces**: Setting a workspace to `suspended` in `/platform` immediately returns `suspendedEntitlement()` (`allowed: false`) across voice, widget, and dashboard mutations.

## First paying customer launch procedure

Run this controlled sequence when onboarding the first commercial customer:

1. **Pre-flight check (Platform Owner)**:
   - Confirm `DEPLOYMENT_MODE=cloud`, `POLAR_SERVER=production`, `PLATFORM_ADMIN_EMAILS`, and `SECURITY_CONTACT_EMAIL` are active.
   - Open `https://<app-host>/platform` and verify **Provider health** shows `0` system errors and `0` failed webhooks.
   - Confirm OpenAI and Twilio/Telnyx spend alerts are armed.
2. **Guided customer onboarding**:
   - Have the customer register, complete email OTP verification, purchase Starter or Pro through Polar checkout, and confirm `/platform` shows their workspace under **Businesses** with `active` subscription status and recorded transaction in **Revenue**.
   - Assist or observe completion of business hours, FAQ knowledge, phone number connection, and one live inbound test call + appointment booking.
3. **First-week monitoring (within privacy boundaries)**:
   - Monitor aggregate call completion, duration, usage ledger deductions, webhook status, and error counts from `/platform` without accessing private recordings or transcripts unless the customer requests support troubleshooting.
4. **Support escalation and emergency controls**:
   - **Billing issue**: Verify `provider_events` in `/platform`, replay any delayed Polar webhook, and run `pnpm billing:reconcile-report`.
   - **Call routing issue**: Verify carrier SIP trunk status; if AI voice degrades, confirm calls forward cleanly to the customer's fallback business phone number.
   - **Emergency workspace suspension**: Use **Suspend** on `/platform` (`/api/platform/businesses/[businessId]/suspension`) to halt traffic for a single workspace immediately without affecting other customers, and **Reactivate** once resolved.
