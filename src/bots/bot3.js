const { EmbedBuilder, PermissionsBitField, ChannelType } = require("discord.js");
const name = "Bot 3 - YouTube & Tickets";
const tokenEnv = "BOT3_TOKEN";
const help = [
  "**YouTube**: N_ytadd, N_ytremove, N_ytlist, N_ytlatest, N_ytsetup, N_yttest, N_ytpause, N_ytresume",
  "**Tickets**: N_ticketsetup, N_ticketpanel, N_ticket, N_ticketclose, N_ticketopen, N_ticketadd, N_ticketremove, N_ticketclaim, N_tickettranscript, N_ticketdelete, N_ticketlogs",
  "**Shared**: N_help, N_ping, N_botinfo"
].join("\\n");
async function handleCommand({ client, message, command }) {
  if (command === "help") { await message.reply({ embeds: [new EmbedBuilder().setTitle("Bot 3 Commands").setDescription(help).setColor(0xE74C3C)] }); return true; }
  if (command === "ping") { await message.reply("Pong! " + client.ws.ping + "ms"); return true; }
  if (command === "botinfo") { await message.reply("I am " + client.user.tag + " - YouTube & Tickets."); return true; }
  if (command === "ticket") {
    const existing = message.guild.channels.cache.find(c => c.topic && c.topic.includes("ticket-owner:" + message.author.id));
    if (existing) { await message.reply("You already have a ticket: " + existing); return true; }
    const safeName = message.author.username.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 16) || "member";
    const channel = await message.guild.channels.create({
      name: "ticket-" + safeName, type: ChannelType.GuildText,
      topic: "ticket-owner:" + message.author.id,
      permissionOverwrites: [
        { id: message.guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
        { id: message.author.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory] },
        { id: client.user.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageChannels] }
      ]
    });
    await channel.send("Hello " + message.author + ", support will assist you here. Use N_ticketclose when finished.");
    await message.reply("Ticket created: " + channel); return true;
  }
  if (command === "ticketclose") {
    if (!message.channel.name.startsWith("ticket-")) { await message.reply("Use this inside a ticket channel."); return true; }
    await message.reply("Closing this ticket in 5 seconds.");
    setTimeout(() => message.channel.delete().catch(() => {}), 5000); return true;
  }
  if (["ytadd","ytremove","ytlist","ytlatest","ytsetup","yttest","ytpause","ytresume"].includes(command)) {
    await message.reply("YouTube command is listed. Connect a YouTube Data API key or feed provider to enable notifications."); return true;
  }
  if (["ticketsetup","ticketpanel","ticketopen","ticketadd","ticketremove","ticketclaim","tickettranscript","ticketdelete","ticketlogs"].includes(command)) {
    await message.reply("This ticket management command still needs its staff-role and settings workflow."); return true;
  }
  return false;
}
module.exports = { name, tokenEnv, handleCommand };
