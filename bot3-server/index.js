module.exports = {
  name: "Server", tokenEnv: "BOT3_TOKEN",
  categories: {
    "Voice channels": ["vcsetup", "vccreate", "vcname", "vclimit", "vcprivacy", "vcdelete"],
    YouTube: ["ytadd", "ytremove", "ytlist", "ytsetup", "yttest"],
    Tickets: ["ticket", "ticketpanel", "ticketclose", "ticketopen", "ticketadd", "ticketremove", "ticketclaim", "tickettranscript"],
    "Server tools": ["servercreate", "serverbackup", "serverrestore", "backupinfo"]
  },
  ownerOnly: ["vcsetup", "vcname", "vclimit", "vcprivacy", "vcdelete", "ytadd", "ytremove", "ytsetup", "ticketpanel", "ticketadd", "ticketremove", "ticketclaim", "tickettranscript", "servercreate", "serverbackup", "serverrestore"]
};
