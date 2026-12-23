const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { fork } = require('child_process');
const path = require('path');
const crypto = require('crypto');
const config = require('./config.json');

require('dotenv').config({ path: path.join(__dirname, config.envPath) });

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = Number(process.env.PANEL_PORT || process.env.PORT || config.port || 3000);
const PANEL_PASSWORD = process.env.PANEL_PASSWORD || '';
const PREFIX = process.env.PREFIX || config.prefix || 'N_';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const sessions = new Map();
const failedLogins = new Map();
const processes = Object.create(null);
const logs = [];
const MAX_LOGS = 150;
const production = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const botStates = {};
for (const [key, bot] of Object.entries(config.bots)) {
  botStates[key] = { ...bot, online: false, pid: null, startedAt: null };
}

function parseCookies(header = '') {
  return Object.fromEntries(header.split(';').map(part => part.trim()).filter(Boolean).map(part => {
    const index = part.indexOf('=');
    return index < 0 ? [part, ''] : [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
  }));
}
function sessionFromRequest(req) {
  const token = parseCookies(req.headers.cookie).nagara_panel_session;
  if (!token) return null;
  const session = sessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    sessions.delete(token);
    return null;
  }
  return token;
}
function requireOwner(req, res, next) {
  if (!sessionFromRequest(req)) return res.status(401).json({ success: false, message: 'Please sign in again.' });
  next();
}
function sameOrigin(req, res, next) {
  const origin = req.get('origin');
  if (origin) {
    try {
      if (new URL(origin).host !== req.get('host')) return res.status(403).json({ success: false, message: 'Invalid request origin.' });
    } catch {
      return res.status(403).json({ success: false, message: 'Invalid request origin.' });
    }
  }
  next();
}
function addLog(botKey, message, type = 'info') {
  const entry = { time: new Date().toLocaleTimeString(), bot: botKey, message: String(message).trim(), type };
  if (!entry.message) return;
  logs.push(entry);
  if (logs.length > MAX_LOGS) logs.shift();
  io.emit('log', entry);
}
function emitState() { io.emit('stateUpdate', botStates); }

function startBot(botKey) {
  const botConfig = config.bots[botKey];
  if (!botConfig || processes[botKey]) return;
  if (!process.env[botConfig.tokenEnv]) {
    addLog(botKey, 'Cannot start: ' + botConfig.tokenEnv + ' is not configured in hosting secrets.', 'error');
    return;
  }
  const scriptPath = path.resolve(__dirname, botConfig.path);
  try {
    const child = fork(scriptPath, [], {
      cwd: path.resolve(__dirname, '..'),
      silent: true,
      env: { ...process.env, BOT_SLOT: botKey }
    });
    processes[botKey] = child;
    botStates[botKey].online = true;
    botStates[botKey].pid = child.pid;
    botStates[botKey].startedAt = Date.now();
    addLog(botKey, 'Starting process (PID: ' + child.pid + ')', 'success');
    child.stdout.on('data', data => addLog(botKey, data, 'info'));
    child.stderr.on('data', data => addLog(botKey, data, 'error'));
    child.on('error', error => addLog(botKey, 'Process error: ' + error.message, 'error'));
    child.on('exit', code => {
      if (processes[botKey] === child) delete processes[botKey];
      botStates[botKey].online = false;
      botStates[botKey].pid = null;
      botStates[botKey].startedAt = null;
      addLog(botKey, 'Process exited (code: ' + code + ')', code === 0 ? 'info' : 'error');
      emitState();
    });
  } catch (error) {
    addLog(botKey, 'Failed to start: ' + error.message, 'error');
  }
  emitState();
}
function stopBot(botKey) {
  if (!config.bots[botKey] || !processes[botKey]) return;
  addLog(botKey, 'Stopping process...', 'info');
  processes[botKey].kill('SIGTERM');
}
function restartBot(botKey) {
  if (!config.bots[botKey]) return;
  const child = processes[botKey];
  if (!child) return startBot(botKey);
  child.once('exit', () => setTimeout(() => startBot(botKey), 700));
  stopBot(botKey);
}
function stopAll() { for (const key of Object.keys(config.bots)) stopBot(key); }

app.post('/api/auth', sameOrigin, (req, res) => {
  if (!PANEL_PASSWORD) return res.status(503).json({ success: false, message: 'Set PANEL_PASSWORD in hosting secrets before signing in.' });
  const ip = req.ip;
  const attempt = failedLogins.get(ip) || { count: 0, lockedUntil: 0 };
  if (attempt.lockedUntil > Date.now()) return res.status(429).json({ success: false, message: 'Too many attempts. Wait ten minutes and try again.' });
  const supplied = Buffer.from(String(req.body.password || ''));
  const expected = Buffer.from(PANEL_PASSWORD);
  const valid = supplied.length === expected.length && crypto.timingSafeEqual(supplied, expected);
  if (!valid) {
    attempt.count += 1;
    if (attempt.count >= 6) { attempt.count = 0; attempt.lockedUntil = Date.now() + 10 * 60 * 1000; }
    failedLogins.set(ip, attempt);
    return res.status(401).json({ success: false, message: 'Incorrect panel password.' });
  }
  failedLogins.delete(ip);
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { expiresAt: Date.now() + SESSION_TTL_MS });
  res.cookie('nagara_panel_session', token, { httpOnly: true, secure: production, sameSite: 'strict', path: '/', maxAge: SESSION_TTL_MS });
  return res.json({ success: true });
});
app.get('/api/session', (req, res) => res.json({ authenticated: Boolean(sessionFromRequest(req)) }));
app.post('/api/logout', sameOrigin, requireOwner, (req, res) => {
  const token = sessionFromRequest(req);
  if (token) sessions.delete(token);
  res.clearCookie('nagara_panel_session', { httpOnly: true, secure: production, sameSite: 'strict', path: '/' });
  res.json({ success: true });
});
app.get('/api/state', requireOwner, (req, res) => res.json({ prefix: PREFIX, bots: botStates, logs }));
app.post('/api/bots/action', sameOrigin, requireOwner, (req, res) => {
  const { action, botKey } = req.body || {};
  if (action === 'clearLogs') { logs.length = 0; io.emit('logsCleared'); return res.json({ success: true }); }
  if (action === 'startAll') { Object.keys(config.bots).forEach(startBot); return res.json({ success: true }); }
  if (action === 'stopAll') { stopAll(); return res.json({ success: true }); }
  if (!config.bots[botKey]) return res.status(400).json({ success: false, message: 'Unknown bot.' });
  if (action === 'start') startBot(botKey);
  else if (action === 'stop') stopBot(botKey);
  else if (action === 'restart') restartBot(botKey);
  else return res.status(400).json({ success: false, message: 'Unknown action.' });
  res.json({ success: true });
});

io.use((socket, next) => {
  const token = parseCookies(socket.handshake.headers.cookie).nagara_panel_session;
  const session = token && sessions.get(token);
  if (!session || session.expiresAt < Date.now()) return next(new Error('Unauthorized'));
  next();
});
io.on('connection', socket => socket.emit('init', { prefix: PREFIX, bots: botStates, logs }));

function shutdown() {
  stopAll();
  setTimeout(() => server.close(() => process.exit(0)), 1500).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
server.listen(PORT, () => {
  console.log('Nagara On Top owner panel listening on port ' + PORT);
  if (!PANEL_PASSWORD) console.warn('PANEL_PASSWORD is not configured; owner login is disabled.');
});
