# Troubleshoot RINGTOZ setup

Find the case that matches what the user saw, and work through it with them. RINGTOZ runs the service. When a fix here doesn't work, the user emails [hello@ringtoz.com](mailto:hello@ringtoz.com) from the address they sign in with, as [Get help](https://docs.ringtoz.com/help/get-help) describes.

## Sign-up

- **The user can't sign in**: select **Forgot password** on the sign-in page.
- **The number step won't verify the mobile**: try another mobile number.

## Test call

The browser test call doesn't start, or never connects:

1. Check that the browser allowed the microphone for `app.ringtoz.com` in its site settings.
2. Close other apps or tabs that hold the microphone, such as a video call.
3. Try another browser.
4. If the call starts and then drops, try again on another network. Some office networks and VPNs block the call's audio.

If the call still fails, the user emails support with the time of the attempt.

## Connecting this assistant

- **The sign-in page never opens**: check the server URL is exactly `https://app.ringtoz.com/api/mcp`, and that the client supports Streamable HTTP.
- **The business isn't in the list**: only owners and admins can connect an assistant. The user asks an owner for that role under **Settings** > **Team**.
- **A tool answers that it isn't allowed**: the connection lacks that permission. The user disconnects it under **MCP connections** in **Settings** > **API keys**, then connects again and checks the permission.
- **An API request answers `401`**: the key is wrong, revoked or missing. The user creates a new one under **Settings** > **API keys**.

## Phone calls

- **Calling the number doesn't reach the agent**: check the number shows on the agent's **Channels** page. Then check the sidebar: if the trial has ended, the user needs a plan for the number to answer again.
- **Forwarded calls don't arrive**: call the RINGTOZ number directly first. If that works, the forwarding at the user's carrier needs fixing; see [phone-numbers.md](phone-numbers.md).
