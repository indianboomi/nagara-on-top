# Nagara On Top

Four independent Discord bots. All use the N_ message-command prefix.

## Bot layout
1. Bot 1: Greetings, Invite Tracker and Rules
2. Bot 2: Music and Moderation
3. Bot 3: YouTube and Tickets
4. Bot 4: Security

## Requirements
- Node.js 20+
- Four separate Discord applications/bots and their tokens
- A host that keeps Node.js running

## Setup
1. Clone this repository.
2. Run npm install.
3. Copy .env.example to .env.
4. Add each token to BOT1_TOKEN, BOT2_TOKEN, BOT3_TOKEN or BOT4_TOKEN.
5. Enable Message Content Intent and Server Members Intent in the Discord Developer Portal. Bot 1 invite tracking also needs the Guild Invites intent and appropriate server permissions.
6. Invite each bot with only the permissions it needs.
7. Run npm start.

Never commit .env, bot tokens or API keys.

## Command help
Run N_help in each bot. N_ping and N_botinfo are shared.

## Important implementation status
This is an initial runnable scaffold, not a finished production suite.
- Bot 1: help/ping/info and routing exist. Persistent welcome/goodbye settings, invite attribution/storage and rules configuration remain to be implemented.
- Bot 2: help/ping/info and N_clear exist. Full moderation handlers/logs and music playback provider remain to be implemented.
- Bot 3: help/ping/info, basic ticket creation and ticket closing exist. YouTube notifications and advanced ticket workflows remain to be implemented.
- Bot 4: help/ping/info/status and basic in-memory spam signal logging exist. Configurable security policies, persistent allow/deny lists, alert delivery and lockdown remain to be implemented.

A command appearing in N_help does not mean its protection or integration is active. Finish and test each feature before using it on a live server.
