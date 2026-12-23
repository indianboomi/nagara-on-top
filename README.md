# Nagara On Top — Four Discord Bots

Four independent Discord bots. All use the N_ message-command prefix and share N_help, N_ping and N_botinfo.

## Exact bot layout

| Bot | Folder | Feature groups |
|---|---|---|
| Bot 1 | bot1-community/ | Welcome, invite tracking, levels, roles |
| Bot 2 | bot2-fun/ | Money/economy, music, fake Nitro simulation, games, Demon Slayer games, Truth & Dare |
| Bot 3 | bot3-server/ | Temporary voice channels, YouTube, tickets, server creation and backup/restore |
| Bot 4 | bot4-security/ | Moderation, channel nuke tools, security and server statistics |

## Run locally

1. Install Node.js 20 or newer.
2. Run npm install.
3. Copy .env.example to .env.
4. Add the four bot tokens and the owner's Discord user ID.
5. Enable Message Content Intent and Server Members Intent in the Discord Developer Portal. Invite tracking also needs the Guild Invites intent and appropriate permissions.
6. Invite each bot to your server with only the permissions it needs.
7. Run npm start. Run npm run check for syntax checks.

## Owner-only access

Set OWNER_ID to the Discord user ID of the project owner. Commands in each bot's ownerOnly list are blocked for everyone else. Also keep Discord role permissions and bot permissions minimal.

## Current implementation status

This is the foundation and command registry, not a completed production bot suite. N_help, N_ping and N_botinfo work. Other listed commands are registered but return a "not enabled yet" response until their real handlers, storage, integrations and tests are implemented.

Fake Nitro is a harmless in-server simulation only. It must never collect credentials, imitate a real Nitro redemption page, or distribute scam links.

Channel nuke/recreate and backup/restore need owner authorization, confirmation prompts, audit logs and allowlists before activation. Music requires a supported audio source/provider and voice connection. YouTube notifications require a feed/API integration and persistent subscriptions. Invite and level tracking require persistent storage.

Never commit .env, tokens, API keys, database passwords or backup archives.
