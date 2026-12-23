const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const name = "Bot 4 - Security";
const tokenEnv = "BOT4_TOKEN";
const help = [
  "**Security**: N_security, N_securitystatus, N_securitylogs, N_securitysetup",
  "**Protection**: N_antiraid, N_antispam, N_antilink, N_antiinvite, N_antiscam, N_antibot, N_antifake, N_antimention, N_antiwebhook, N_anticaps",
  "**Emergency/admin**: N_lockdown, N_unlockdown, N_whitelist, N_blacklist, N_securityalert, N_raidmode, N_backup, N_restore, N_permissions, N_auditlogs",
  "**Shared**: N_help, N_ping, N_botinfo"
].join("\\n");
const recent = new Map();
function installMonitoring(client) {
  client.on("messageCreate", message => {
    if (!message.guild || message.author.bot) return;
    const key = message.guild.id + ":" + message.author.id;
    const now = Date.now();
    const times = (recent.get(key) || []).filter(t => now - t < 7000);
    times.push(now); recent.set(key, times);
    if (times.length === 7) console.warn("[SECURITY ALERT] Possible spam by " + message.author.tag + " in " + message.guild.name);
  });
}
async function handleCommand({ client, message, command }) {
  if (command === "help") { await message.reply({ embeds: [new EmbedBuilder().setTitle("Bot 4 Commands").setDescription(help).setColor(0xE74C3C)] }); return true; }
  if (command === "ping") { await message.reply("Pong! " + client.ws.ping + "ms"); return true; }
  if (command === "botinfo") { await message.reply("I am " + client.user.tag + " - Security."); return true; }
  if (command === "securitystatus" || command === "security") { await message.reply("Security bot is online. Configure protection policies before enabling automatic enforcement."); return true; }
  if (["securitylogs","securitysetup","antiraid","antispam","antilink","antiinvite","antiscam","antibot","antifake","antimention","antiwebhook","anticaps","lockdown","unlockdown","whitelist","blacklist","securityalert","raidmode","backup","restore","permissions","auditlogs"].includes(command)) {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) { await message.reply("You need Manage Server permission."); return true; }
    await message.reply("This security command is listed; its configurable policy, persistence and enforcement still need implementation."); return true;
  }
  return false;
}
module.exports = { name, tokenEnv, handleCommand, installMonitoring };
