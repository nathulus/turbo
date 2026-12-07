const path = require('path');
const http = require('http');
const express = require('express');
const { WebSocketServer } = require('ws');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname)));
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const wss = new WebSocketServer({ server, path: '/ws' });
/** @type {Map<string, {host: import('ws').WebSocket|null, guest: import('ws').WebSocket|null}>} */
const rooms = new Map();

function send(ws, data) {
  if (ws && ws.readyState === 1) {
    try { ws.send(JSON.stringify(data)); } catch (_) {}
  }
}

function otherOf(room, ws) {
  if (!room) return null;
  if (room.host === ws) return room.guest;
  if (room.guest === ws) return room.host;
  return null;
}

function leave(ws) {
  const code = ws.roomCode;
  if (!code) return;
  const room = rooms.get(code);
  if (!room) return;
  const mate = otherOf(room, ws);
  if (room.host === ws) room.host = null;
  if (room.guest === ws) room.guest = null;
  ws.roomCode = null;
  ws.role = null;
  send(mate, { type: 'peer-left' });
  if (!room.host && !room.guest) rooms.delete(code);
}

wss.on('connection', (ws) => {
  ws.roomCode = null;
  ws.role = null;

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(String(raw)); } catch (_) { return; }
    if (!msg || !msg.type) return;

    if (msg.type === 'ping') {
      send(ws, { type: 'pong' });
      return;
    }

    if (msg.type === 'create') {
      leave(ws);
      let code = String(msg.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
      if (code.length !== 4) {
        send(ws, { type: 'error', text: 'Code invalide.' });
        return;
      }
      if (rooms.has(code) && (rooms.get(code).host || rooms.get(code).guest)) {
        // nouveau code si collision
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        do {
          code = '';
          for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
        } while (rooms.has(code));
      }
      rooms.set(code, { host: ws, guest: null });
      ws.roomCode = code;
      ws.role = 'host';
      send(ws, { type: 'created', code });
      return;
    }

    if (msg.type === 'join') {
      leave(ws);
      const code = String(msg.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
      const room = rooms.get(code);
      if (!room || !room.host) {
        send(ws, { type: 'error', text: 'Salon introuvable. Vérifie le code.' });
        return;
      }
      if (room.guest) {
        send(ws, { type: 'error', text: 'Salon déjà plein.' });
        return;
      }
      room.guest = ws;
      ws.roomCode = code;
      ws.role = 'guest';
      send(ws, { type: 'joined', code });
      send(room.host, { type: 'peer-joined' });
      return;
    }

    if (msg.type === 'relay') {
      const room = rooms.get(ws.roomCode);
      const mate = otherOf(room, ws);
      if (!mate) return;
      send(mate, { type: 'relay', payload: msg.payload });
      return;
    }
  });

  ws.on('close', () => leave(ws));
  ws.on('error', () => leave(ws));
});

server.listen(PORT, () => {
  console.log(`Turbo Foot prêt sur le port ${PORT}`);
});
