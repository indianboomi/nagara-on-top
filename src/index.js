require("dotenv").config();
const { Client, GatewayIntentBits, Partials, EmbedBuilder } = require("discord.js");
const bots = [
  require("../bot1-community"), require("../bot2-fun"),
  require("../bot3-server"), require("../bot4-security")
];
const selectedSlot = process.env.BOT_SLOT;
const selectedBot = bots.find((bot, index) => "bot" + (index + 1) === selectedSlot);
if (!selectedBot) {
  console.error("[CONFIG ERROR] BOT_SLOT must be bot1, bot2, bot3 or bot4.");
  process.exit(1);
}
const intents = [
  GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers,
  GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent,
  GatewayIntentBits.GuildInvites, GatewayIntentBits.GuildVoiceStates
];
function buildHelp(bot) {
  const embed = new EmbedBuilder().setColor(0x5865F2)
    .setTitle(bot.name + " Bot — Commands")
    .setDescription("Prefix: N_\nUse N_help to view this list.");
  for (const [category, commands] of Object.entries(bot.categories)) {
    embed.addFields({ name: category, value: commands.map(c => "N_" + c).join(", ").slice(0, 1024) || "No commands yet" });
  }
  embed.addFields({ name: "Shared", value: "N_help, N_ping, N_botinfo" });
  return embed;
}
async function main() {
  const bot = selectedBot;
  const token = process.env[bot.tokenEnv];
  if (!token) {
    console.error("[CONFIG ERROR] " + bot.tokenEnv + " is not configured.");
    process.exit(1);
  }
  const client = new Client({ intents, partials: [Partials.Channel, Partials.GuildMember] });
  client.once("ready", () => {
    console.log("[ONLINE] " + bot.name + " as " + client.user.tag);
    client.user.setActivity("Nagara On Top | N_help");
  });
  client.on("messageCreate", async message => {
    if (!message.guild || message.author.bot || !/^n_/i.test(message.content.trim())) return;
    const [rawCommand] = message.content.trim().slice(2).split(/\s+/);
    const command = (rawCommand || "").toLowerCase();
    try {
      if (command === "help") return void await message.reply({ embeds: [buildHelp(bot)] });
      if (command === "ping") return void await message.reply("Pong! " + client.ws.ping + " ms");
      if (command === "botinfo") return void await message.reply("Nagara On Top — " + bot.name + " Bot");
      const known = Object.values(bot.categories).flat().includes(command);
      if (!known) return void await message.reply("Unknown command. Use N_help.");
      const ownerId = process.env.OWNER_ID;
      if (bot.ownerOnly.includes(command) && (!ownerId || message.author.id !== ownerId)) {
        return void await message.reply("This command is restricted to the bot owner.");
      }
      return void await message.reply("N_" + command + " is registered, but its feature handler is not enabled yet.");
    } catch (error) {
      console.error("[" + bot.name + "]", error);
      await message.reply("The command failed. Check the bot logs and permissions.").catch(() => {});
    }
  });
  await client.login(token);
}
main().catch(error => {
  console.error("[BOT FATAL]", error);
  process.exit(1);
});
