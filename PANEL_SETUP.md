# Owner Panel Setup

The panel keeps Gemini's existing dashboard design and runs each Discord bot as a separate process.

## Local setup (Node.js 20+)

From the repository root:

```bash
npm install
cd pannel
npm install
cd ..
```

Create a root `.env` file (do not commit it) and set:

- `PANEL_PASSWORD`: a long, unique password used only for the web panel.
- `PANEL_PORT`: optional; defaults to `3000`.
- `NODE_ENV=production` when served over HTTPS.
- `BOT1_TOKEN`, `BOT2_TOKEN`, `BOT3_TOKEN`, `BOT4_TOKEN`: Discord bot tokens.
- `OWNER_ID`: Discord user ID used by owner-only bot commands.

Start the panel from the repository root:

```bash
npm run panel
```

Open `http://localhost:3000`.

## Deploying as a single Node service

Use the repository root as the service's root directory so the bot runtime and shared bot configuration files are available.

- Build command: `npm install && cd pannel && npm install`
- Start command: `npm run panel`
- Runtime: Node.js 20 or newer.
- Set `PANEL_PASSWORD`, all four bot tokens, and `OWNER_ID` as private environment variables in the hosting provider. Never put real credentials in GitHub.
- Set `NODE_ENV=production` when the service has HTTPS enabled. The panel session cookie is then marked Secure.
- Expose the service's assigned HTTP port; the panel reads `PORT` only through `PANEL_PORT`, defaulting to 3000. Set `PANEL_PORT` to the port required by your host.

## Discord Developer Portal

For the current bot runner, enable the privileged **Server Members Intent** and **Message Content Intent** for each bot where required. Invite each bot to the server with only the permissions its eventual features need. Do not grant Administrator by default.

## Security and current feature status

- Panel login uses a password stored in the host's secret environment variables, an HttpOnly/SameSite session cookie, login throttling, and authenticated Socket.IO connections.
- Bot control requests are authenticated server-side; the browser no longer sends a claimed Discord owner ID.
- Sessions and live logs are in memory. A panel restart signs the owner out and clears the recent log buffer.
- The dashboard can start, stop, and restart the four bot processes. The bot command catalog is still a scaffold: most listed feature handlers have not yet been implemented.
- Run the panel behind HTTPS in production. Do not expose it over plain public HTTP.
