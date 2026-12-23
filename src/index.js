require("dotenv").config();
const { Client, GatewayIntentBits, Partials } = require("discord.js");
const bots = [require("./bots/bot1"), require("./bots/bot2"), require("./bots/bot3"), require("./bots/bot4")];
const intents = [
  GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers,
  GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent,
  GatewayIntentBits.GuildInvites, GatewayIntentBits.GuildVoiceStates
];

async function startBot(bot) {
  const token = process.env[bot.tokenEnv];
  if (!token) { console.warn("[SKIP] " + bot.name + ": " + bot.tokenEnv + " is not set."); return; }
  const client = new Client({ intents, partials: [Partials.Channel, Partials.GuildMember, Partials.Message] });
  client.once("ready", () => {
    console.log("[ONLINE] " + bot.name + " as " + client.user.tag);
    client.user.setActivity("Nagara On Top | N_help");
  });
  if (bot.installMonitoring) bot.installMonitoring(client);
  client.on("messageCreate", async message => {
    if (message.author.bot || !message.guild || !message.content.toLowerCase().startsWith("n_")) return;
    const parts = message.content.slice(2).trim().split(/\\s+/);
    const command = (parts.shift() || "").toLowerCase();
    try {
      const handled = await bot.handleCommand({ client, message, command, args: parts });
      if (!handled) await message.reply("Unknown command. Use N_help.");
    } catch (error) {
      console.error("[" + bot.name + "]", error);
      await message.reply("Command failed. Check bot logs and permissions.");
    }
  });
  try { await client.login(token); }
  catch (error) { console.error("[LOGIN ERROR] " + bot.name + ": " + error.message); }
}
(async () => {
  console.log("Starting Nagara On Top...");
  for (const bot of bots) await startBot(bot);
})();
