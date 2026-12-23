module.exports = {
  name: "Fun", tokenEnv: "BOT2_TOKEN",
  categories: {
    Money: ["balance", "daily", "weekly", "work", "pay", "deposit", "withdraw", "leaderboard"],
    Music: ["play", "pause", "resume", "skip", "stop", "queue", "nowplaying", "volume", "loop", "shuffle", "leave"],
    "Fake Nitro (simulation only)": ["fakenitro", "nitroclaim", "nitroprofile"],
    Games: ["game", "rps", "coinflip", "dice"],
    "Demon Slayer": ["dsprofile", "dsfight", "dstrain", "dsinventory"],
    "Truth & Dare": ["truth", "dare", "tdstart", "tdstop"]
  },
  ownerOnly: ["economysettings", "musicsettings", "gamesettings"]
};
