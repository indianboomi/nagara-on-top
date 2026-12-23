module.exports = {
  name: "Security", tokenEnv: "BOT4_TOKEN",
  categories: {
    Moderation: ["ban", "unban", "kick", "timeout", "untimeout", "warn", "warnings", "clear", "purge", "lock", "unlock"],
    Nuke: ["nuke", "channelclone", "channeldelete", "channelrecreate"],
    Security: ["security", "antiraid", "antispam", "antilink", "antiinvite", "antiscam", "antibot", "antimention", "lockdown", "unlockdown", "whitelist", "blacklist"],
    "Server statistics": ["serverstats", "memberstats", "channelstats", "rolelist"]
  },
  ownerOnly: ["ban", "unban", "kick", "timeout", "untimeout", "warn", "warnings", "clear", "purge", "lock", "unlock", "nuke", "channelclone", "channeldelete", "channelrecreate", "security", "antiraid", "antispam", "antilink", "antiinvite", "antiscam", "antibot", "antimention", "lockdown", "unlockdown", "whitelist", "blacklist"]
};
