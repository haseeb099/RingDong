---
name: setup
description: Sets up a RINGTOZ AI receptionist account for a business on RINGTOZ's hosted service, connects this assistant to the business through the RINGTOZ MCP server, gets the agent to a browser test call, and troubleshoots setup. Use when the user asks to set up, try, configure or fix their RINGTOZ receptionist, or to add a phone number to it.
---

# Set up RINGTOZ

RINGTOZ is a hosted AI receptionist. The user's business gets an account at `https://app.ringtoz.com`, where its agent answers calls. There is nothing to install. Your job is to prepare the business's details, guide the user through the steps only they can do, connect to the business, and get the agent to a test call the user approves.

Only the user can create the account, verify their email and mobile, and pay. Never ask for their password, and never ask them to paste an API key into the conversation.

## 1. Gather the business's details

Ask for the business's name, website, opening hours, main services, callers' language, and the phone number that should take urgent calls. Read the website first and ask only for what's missing.

Then reply with a short plan: what you'll do, what the user will do, and what it costs. RINGTOZ's free plan needs no card. The plans are at `https://docs.ringtoz.com/billing/plans`. Wait for the user's OK.

## 2. Create the account

The user signs up at `https://app.ringtoz.com/signup` and follows onboarding. Write the greeting and business details for them to paste. [The setup guide](https://docs.ringtoz.com/quickstart) lists each step:

1. Create the account with an email and password.
2. Name the business, and enter its website or select **I don't have a website**.
3. Pick the agent's phone number. Without a paid plan, the number starts a 14-day free trial. Leave real callers off it for now.
4. On **Meet your agent**, test the agent in the browser and allow the microphone when the browser asks.
5. Select **Go to dashboard**.

A reseller who wants their own brand signs up at `https://app.ringtoz.com/partner/signup` instead. Point them to `https://docs.ringtoz.com/white-label/overview`.

Done when the user reaches **Home** in the dashboard.

## 3. Connect to the business

If you can add MCP servers, add `https://app.ringtoz.com/api/mcp` with Streamable HTTP. The user signs in, picks the business, and chooses what you can do. You can then read calls, update opening hours and add knowledge. [The MCP server guide](https://docs.ringtoz.com/ai/mcp) lists the tools.

For a client that can't sign in with OAuth, the user creates a key under **Settings** > **API keys** and saves it where you can read it, such as an environment variable. The REST API at `https://app.ringtoz.com/api/v1` follows the spec at `https://app.ringtoz.com/api/v1/openapi.json`. Treat that spec as the source of truth.

If you can do neither, tell the user exactly where to click in the dashboard.

Done when you can read the business's details back.

## 4. Set up the agent

Set the greeting, opening hours, services, knowledge and rules from step 1. Then have the user run a browser test call: **Hear your agent** on **Home** starts one. Fix what they don't like, and test again.

If the call doesn't start, read [references/troubleshooting.md](references/troubleshooting.md).

## 5. Go live

Treat the business as a test until the user approves the agent. Don't buy a plan, buy a number or forward a real line until they say so. When they do, follow [references/phone-numbers.md](references/phone-numbers.md).

Tell the user about these limits before they count on them:

- The agent doesn't reply to text messages.
- It can't copy someone's voice. The user picks one of the voices on the agent's **Name, greeting and voice** page.
- Website chat isn't part of the hosted plans.
