module.exports = {
  name: "Community", tokenEnv: "BOT1_TOKEN",
  categories: {
    Greetings: ["welcome", "goodbye", "welcomechannel", "goodbyechannel", "welcomemessage", "autorole"],
    "Invite tracker": ["invites", "inviter", "inviteinfo", "invitetop", "invitesync", "fakeinvites"],
    Level: ["rank", "level", "leaderboard", "levelsettings"],
    Roles: ["role", "roleadd", "roleremove", "autorole"]
  },
  ownerOnly: ["welcome", "goodbye", "welcomechannel", "goodbyechannel", "welcomemessage", "autorole", "invitesync", "levelsettings", "roleadd", "roleremove"]
};
