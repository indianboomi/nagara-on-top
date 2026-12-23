const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const name = "Bot 2 - Music & Moderation";
const tokenEnv = "BOT2_TOKEN";
const help = [
  "**Music**: N_play, N_pause, N_resume, N_skip, N_stop, N_queue, N_nowplaying, N_volume, N_loop, N_shuffle, N_join, N_leave, N_lyrics",
  "**Moderation**: N_ban, N_unban, N_kick, N_mute, N_unmute, N_warn, N_warnings, N_clear, N_lock, N_unlock, N_slowmode, N_modlogs",
  "**Shared**: N_help, N_ping, N_botinfo"
].join("\\n");
async function handleCommand({ client, message, command, args }) {
  if (command === "help") { await message.reply({ embeds: [new EmbedBuilder().setTitle("Bot 2 Commands").setDescription(help).setColor(0x3498DB)] }); return true; }
  if (command === "ping") { await message.reply("Pong! " + client.ws.ping + "ms"); return true; }
  if (command === "botinfo") { await message.reply("I am " + client.user.tag + " - Music & Moderation."); return true; }
  if (command === "clear") {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) { await message.reply("You need Manage Messages permission."); return true; }
    const amount = Number(args[0]);
    if (!Number.isInteger(amount) || amount < 1 || amount > 100) { await message.reply("Usage: N_clear 1-100"); return true; }
    const deleted = await message.channel.bulkDelete(amount, true);
    await message.channel.send("Deleted " + deleted.size + " message(s).");
    return true;
  }
  if (["ban","unban","kick","mute","unmute","warn","warnings","lock","unlock","slowmode","modlogs"].includes(command)) {
    await message.reply("This moderation command is listed; full handler, role checks and audit logging still need implementation."); return true;
  }
  if (["play","pause","resume","skip","stop","queue","nowplaying","volume","loop","shuffle","join","leave","lyrics"].includes(command)) {
    await message.reply("Music command is listed. Playback requires a configured voice/audio provider."); return true;
  }
  return false;
}
module.exports = { name, tokenEnv, handleCommand };
