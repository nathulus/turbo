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
/** @type {Map<string, {code:string, max:number, started:boolean, hostId:string, players:Array}>} */
const rooms = new Map();
let nextId = 1;

function send(ws, data) {
  if (ws && ws.readyState === 1) {
    try { ws.send(JSON.stringify(data)); } catch (_) {}
  }
}

function cleanName(name) {
  return String(name || 'Joueur')
    .replace(/[^\wÀ-ÿ \-]/gi, '')
    .trim()
    .slice(0, 12) || 'Joueur';
}

function lobbyOf(room) {
  return {
    max: room.max,
    started: room.started,
    players: room.players.map(p => ({ id: p.id, name: p.name, slot: p.slot })),
  };
}

function broadcast(room, data, exceptWs) {
  for (const p of room.players) {
    if (p.ws !== exceptWs) send(p.ws, data);
  }
}

function freeSlot(room) {
  const used = new Set(room.players.map(p => p.slot));
  for (let i = 0; i < room.max; i++) if (!used.has(i)) return i;
  return -1;
}

function leave(ws) {
  const code = ws.roomCode;
  if (!code) return;
  const room = rooms.get(code);
  if (!room) return;
  const idx = room.players.findIndex(p => p.ws === ws);
  if (idx < 0) return;
  const leaving = room.players[idx];
  room.players.splice(idx, 1);
  ws.roomCode = null;
  ws.playerId = null;

  if (!room.players.length) {
    rooms.delete(code);
    return;
  }

  if (leaving.id === room.hostId) {
    broadcast(room, { type: 'host-left', text: 'L’hôte a quitté. Salon fermé.' });
    for (const p of room.players.slice()) {
      try { p.ws.close(); } catch (_) {}
    }
    rooms.delete(code);
    return;
  }

  broadcast(room, { type: 'lobby', lobby: lobbyOf(room) });
  if (room.started) {
    broadcast(room, { type: 'peer-left', text: `${leaving.name} a quitté la partie.` });
  }
}

wss.on('connection', (ws) => {
  ws.roomCode = null;
  ws.playerId = null;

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
      let max = +msg.max === 4 ? 4 : 2;
      const name = cleanName(msg.name);
      if (code.length !== 4) {
        send(ws, { type: 'error', text: 'Code invalide.' });
        return;
      }
      if (rooms.has(code) && rooms.get(code).players.length) {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        do {
          code = '';
          for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
        } while (rooms.has(code));
      }
      const id = 'p' + (nextId++);
      const player = { id, name, ws, slot: 0 };
      const room = { code, max, started: false, hostId: id, players: [player] };
      rooms.set(code, room);
      ws.roomCode = code;
      ws.playerId = id;
      send(ws, { type: 'created', code, id, slot: 0, lobby: lobbyOf(room) });
      return;
    }

    if (msg.type === 'join') {
      leave(ws);
      const code = String(msg.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
      const name = cleanName(msg.name);
      const room = rooms.get(code);
      if (!room || !room.players.length) {
        send(ws, { type: 'error', text: 'Salon introuvable. Vérifie le code.' });
        return;
      }
      if (room.started) {
        send(ws, { type: 'error', text: 'La partie a déjà commencé.' });
        return;
      }
      if (room.players.length >= room.max) {
        send(ws, { type: 'error', text: 'Salon déjà plein.' });
        return;
      }
      const slot = freeSlot(room);
      if (slot < 0) {
        send(ws, { type: 'error', text: 'Salon déjà plein.' });
        return;
      }
      const id = 'p' + (nextId++);
      const player = { id, name, ws, slot };
      room.players.push(player);
      ws.roomCode = code;
      ws.playerId = id;
      send(ws, { type: 'joined', code, id, slot, lobby: lobbyOf(room) });
      broadcast(room, { type: 'lobby', lobby: lobbyOf(room) }, ws);
      return;
    }

    if (msg.type === 'toHost') {
      const room = rooms.get(ws.roomCode);
      if (!room) return;
      const host = room.players.find(p => p.id === room.hostId);
      if (!host) return;
      send(host.ws, { type: 'from', from: ws.playerId, slot: room.players.find(p => p.ws === ws)?.slot, payload: msg.payload });
      return;
    }

    if (msg.type === 'toAll') {
      const room = rooms.get(ws.roomCode);
      if (!room) return;
      const me = room.players.find(p => p.ws === ws);
      if (!me || me.id !== room.hostId) return; // seul l'hôte diffuse l'état
      broadcast(room, { type: 'from', from: me.id, payload: msg.payload }, ws);
      return;
    }

    if (msg.type === 'started') {
      const room = rooms.get(ws.roomCode);
      if (!room) return;
      const me = room.players.find(p => p.ws === ws);
      if (!me || me.id !== room.hostId) return;
      room.started = true;
      return;
    }
  });

  ws.on('close', () => leave(ws));
  ws.on('error', () => leave(ws));
});

server.listen(PORT, () => {
  console.log(`Turbo Foot prêt sur le port ${PORT}`);
});
