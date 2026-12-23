const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const name = "Bot 1 - Greetings, Invite & Rules";
const tokenEnv = "BOT1_TOKEN";
const help = [
  "**Greetings**: N_welcome, N_goodbye, N_welcomechannel, N_goodbyechannel, N_welcomemessage, N_goodbyemessage, N_welcomeimage, N_autorole",
  "**Invite tracker**: N_invites, N_inviter, N_inviteinfo, N_invitetop, N_invitesync, N_invitesettings, N_fakeinvites, N_invitebonus",
  "**Rules**: N_rules, N_setrules, N_ruleschannel, N_rulesembed, N_rulesaccept, N_rulesupdate",
  "**Shared**: N_help, N_ping, N_botinfo"
].join("\\n");
async function handleCommand({ client, message, command }) {
  if (command === "help") { await message.reply({ embeds: [new EmbedBuilder().setTitle("Bot 1 Commands").setDescription(help).setColor(0x5865F2)] }); return true; }
  if (command === "ping") { await message.reply("Pong! " + client.ws.ping + "ms"); return true; }
  if (command === "botinfo") { await message.reply("I am " + client.user.tag + " - Greetings, Invite & Rules."); return true; }
  if (command === "rules") { await message.reply("Server rules have not been configured yet."); return true; }
  if (["welcome","goodbye","welcomechannel","goodbyechannel","welcomemessage","goodbyemessage","welcomeimage","autorole","setrules","ruleschannel","rulesembed","rulesaccept","rulesupdate","invitesync","invitesettings","invitebonus"].includes(command)) {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) { await message.reply("You need Manage Server permission."); return true; }
    await message.reply("This setup command is listed but its persistent configuration still needs implementation."); return true;
  }
  if (["invites","inviter","inviteinfo","invitetop","fakeinvites"].includes(command)) {
    await message.reply("Invite tracking storage and attribution are not enabled yet. The bot needs Manage Server permission and invite access."); return true;
  }
  return false;
}
module.exports = { name, tokenEnv, handleCommand };
