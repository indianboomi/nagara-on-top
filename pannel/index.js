const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { fork } = require('child_process');
const path = require('path');
const fs = require('fs');
const config = require('./config.json');

require('dotenv').config({ path: path.join(__dirname, config.envPath) });

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

const PORT = process.env.PANEL_PORT || config.port || 3000;
const OWNER_ID = process.env.OWNER_ID;
const PREFIX = process.env.PREFIX || config.prefix || 'N_';

const processes = {};
const logs = [];
const MAX_LOGS = 100;

const botStates = {};
for (const [key, bot] of Object.entries(config.bots)) {
  botStates[key] = {
    ...bot,
    online: false,
    pid: null,
    startedAt: null
  };
}

function addLog(botKey, message, type = 'info') {
  const entry = {
    time: new Date().toLocaleTimeString(),
    bot: botKey,
    message: message.toString().trim(),
    type
  };
  if (!entry.message) return;
  logs.push(entry);
  if (logs.length > MAX_LOGS) logs.shift();
  io.emit('log', entry);
}

function startBot(botKey) {
  const botConfig = config.bots[botKey];
  if (!botConfig || processes[botKey]) return;

  const scriptPath = path.join(__dirname, botConfig.path);
  if (!fs.existsSync(scriptPath)) {
    addLog(botKey, `File not found: ${botConfig.path}`, 'error');
    return;
  }

  try {
    const child = fork(scriptPath, [], {
      cwd: path.dirname(scriptPath),
      silent: true,
      env: { ...process.env }
    });

    processes[botKey] = child;
    botStates[botKey].online = true;
    botStates[botKey].pid = child.pid;
    botStates[botKey].startedAt = Date.now();
    addLog(botKey, `Started (PID: ${child.pid})`, 'success');

    child.stdout.on('data', (data) => addLog(botKey, data, 'info'));
    child.stderr.on('data', (data) => addLog(botKey, data, 'error'));

    child.on('exit', (code) => {
      delete processes[botKey];
      botStates[botKey].online = false;
      botStates[botKey].pid = null;
      botStates[botKey].startedAt = null;
      addLog(botKey, `Stopped (exit code: ${code})`, code === 0 ? 'info' : 'error');
      io.emit('stateUpdate', botStates);
    });
  } catch (err) {
    addLog(botKey, `Failed to start: ${err.message}`, 'error');
  }

  io.emit('stateUpdate', botStates);
}

function stopBot(botKey) {
  if (!processes[botKey]) return;
  processes[botKey].kill('SIGTERM');
}

function restartBot(botKey) {
  if (processes[botKey]) {
    processes[botKey].once('exit', () => {
      setTimeout(() => startBot(botKey), 500);
    });
    stopBot(botKey);
  } else {
    startBot(botKey);
  }
}

// Owner login endpoint
app.post('/api/auth', (req, res) => {
  const { userId } = req.body;
  if (!OWNER_ID) {
    return res.status(500).json({ success: false, message: 'OWNER_ID is missing in root .env file.' });
  }
  if (userId && userId === OWNER_ID) {
    return res.json({ success: true });
  }
  return res.status(403).json({ success: false, message: 'Access denied: Invalid Owner ID.' });
});

// Real-time WebSocket controls
io.on('connection', (socket) => {
  socket.emit('init', {
    prefix: PREFIX,
    ownerConfigured: Boolean(OWNER_ID),
    bots: botStates,
    logs
  });

  socket.on('botAction', ({ action, botKey, ownerId }) => {
    if (!OWNER_ID || ownerId !== OWNER_ID) return;

    if (action === 'start') startBot(botKey);
    if (action === 'stop') stopBot(botKey);
    if (action === 'restart') restartBot(botKey);
    if (action === 'startAll') Object.keys(config.bots).forEach(startBot);
    if (action === 'stopAll') Object.keys(config.bots).forEach(stopBot);
    if (action === 'clearLogs') {
      logs.length = 0;
      io.emit('logsCleared');
    }
  });
});

// Clean shutdown of child bots when panel stops
process.on('SIGINT', () => {
  Object.values(processes).forEach((child) => child.kill('SIGTERM'));
  process.exit(0);
});

server.listen(PORT, () => {
  console.log(`\n==================================================`);
  console.log(`🌐 Panel live at: http://localhost:${PORT}`);
  console.log(`👑 Owner ID: ${OWNER_ID || 'NOT SET IN .env'}`);
  console.log(`⚡ Prefix: ${PREFIX}`);
  console.log(`==================================================\n`);
});
