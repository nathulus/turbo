const path = require('path');
const http = require('http');
const express = require('express');
const { WebSocketServer } = require('ws');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
  if (req.path === '/' || req.path.endsWith('.html') || req.path.endsWith('.js')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    res.setHeader('Pragma', 'no-cache');
  }
  next();
});

app.use(express.static(path.join(__dirname), {
  etag: false,
  lastModified: false,
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html') || filePath.endsWith('.js')) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    }
  },
}));

app.get('/', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
  res.sendFile(path.join(__dirname, 'index.html'));
});

const wss = new WebSocketServer({ server, path: '/ws' });

/** @type {Map<string, {code:string, max:number, started:boolean, hostId:string, players:Array, game?:string}>} */
const rooms = new Map();
/** @type {Map<string, {id:string, name:string, ws:any, status:string, roomCode:string|null, game:string|null}>} */
const online = new Map();
/** @type {Map<string, any>} */
const invites = new Map();
/** @type {Map<string, any>} */
const joinRequests = new Map();

let nextId = 1;
let nextInvite = 1;
let nextJoinReq = 1;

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

function makeCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  do {
    s = '';
    for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
  } while (rooms.has(s));
  return s;
}

function publicOnline() {
  return [...online.values()].map((u) => ({
    id: u.id,
    name: u.name,
    status: u.status,
    roomCode: u.status === 'lobby' ? u.roomCode : null,
    game: u.game,
  }));
}

function broadcastPresence() {
  const list = publicOnline();
  for (const u of online.values()) {
    send(u.ws, { type: 'hub-presence', online: list });
  }
}

function lobbyOf(room) {
  return {
    max: room.max,
    started: room.started,
    players: room.players.map((p) => ({ id: p.id, name: p.name, slot: p.slot })),
  };
}

function broadcast(room, data, exceptWs) {
  for (const p of room.players) {
    if (p.ws !== exceptWs) send(p.ws, data);
  }
}

function freeSlot(room) {
  const used = new Set(room.players.map((p) => p.slot));
  for (let i = 0; i < room.max; i++) if (!used.has(i)) return i;
  return -1;
}

function setPresence(ws, patch) {
  const u = online.get(ws.hubId);
  if (!u) return;
  Object.assign(u, patch);
  broadcastPresence();
}

function hubUnregister(ws) {
  if (!ws.hubId) return;
  const id = ws.hubId;
  online.delete(id);
  ws.hubId = null;
  for (const [k, inv] of [...invites.entries()]) {
    if (inv.fromId === id || inv.toId === id) {
      invites.delete(k);
      const otherId = inv.fromId === id ? inv.toId : inv.fromId;
      const other = online.get(otherId);
      if (other) send(other.ws, { type: 'hub-invite-cancelled', inviteId: k, reason: 'Joueur déconnecté' });
    }
  }
  for (const [k, req] of [...joinRequests.entries()]) {
    if (req.fromId === id || req.toId === id) {
      joinRequests.delete(k);
      const otherId = req.fromId === id ? req.toId : req.fromId;
      const other = online.get(otherId);
      if (other) send(other.ws, { type: 'hub-join-cancelled', requestId: k, reason: 'Joueur déconnecté' });
    }
  }
  broadcastPresence();
}

function leave(ws) {
  const code = ws.roomCode;
  if (!code) return;
  const room = rooms.get(code);
  if (!room) return;
  const idx = room.players.findIndex((p) => p.ws === ws);
  if (idx < 0) return;
  const leaving = room.players[idx];
  room.players.splice(idx, 1);
  ws.roomCode = null;
  ws.playerId = null;

  if (ws.hubId) {
    setPresence(ws, { status: 'idle', roomCode: null, game: null });
  }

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
  ws.hubId = null;

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(String(raw)); } catch (_) { return; }
    if (!msg || !msg.type) return;

    if (msg.type === 'ping') {
      send(ws, { type: 'pong' });
      return;
    }

    /* ===== HUB / PRÉSENCE ===== */
    if (msg.type === 'hub-hello') {
      const name = cleanName(msg.name);
      const status = ['idle', 'lobby', 'playing'].includes(msg.status) ? msg.status : 'idle';
      if (!ws.hubId) {
        const id = 'u' + (nextId++);
        ws.hubId = id;
        online.set(id, {
          id,
          name,
          ws,
          status,
          roomCode: ws.roomCode || null,
          game: msg.game || null,
        });
        send(ws, { type: 'hub-welcome', id, name, online: publicOnline() });
      } else {
        const u = online.get(ws.hubId);
        if (u) {
          u.name = name;
          u.status = status;
          u.roomCode = status === 'lobby' ? (ws.roomCode || msg.roomCode || null) : null;
          u.game = msg.game || null;
        }
        send(ws, { type: 'hub-welcome', id: ws.hubId, name, online: publicOnline() });
      }
      broadcastPresence();
      return;
    }

    if (msg.type === 'hub-invite') {
      const from = online.get(ws.hubId);
      const to = online.get(String(msg.targetId || ''));
      if (!from || !to) {
        send(ws, { type: 'error', text: 'Joueur introuvable ou hors ligne.' });
        return;
      }
      if (to.id === from.id) return;
      if (to.status !== 'idle') {
        send(ws, { type: 'error', text: `${to.name} n’est pas disponible (déjà en salon/partie).` });
        return;
      }
      const inviteId = 'i' + (nextInvite++);
      const game = String(msg.game || 'turbo-foot');
      const settings = msg.settings && typeof msg.settings === 'object' ? msg.settings : {};
      invites.set(inviteId, {
        id: inviteId,
        fromId: from.id,
        toId: to.id,
        game,
        settings,
        at: Date.now(),
      });
      send(to.ws, {
        type: 'hub-invite',
        inviteId,
        from: { id: from.id, name: from.name },
        game,
        settings,
      });
      send(ws, { type: 'hub-invite-sent', inviteId, to: { id: to.id, name: to.name } });
      return;
    }

    if (msg.type === 'hub-invite-response') {
      const invite = invites.get(String(msg.inviteId || ''));
      if (!invite) {
        send(ws, { type: 'error', text: 'Invitation expirée.' });
        return;
      }
      if (ws.hubId !== invite.toId) return;
      invites.delete(invite.id);
      const from = online.get(invite.fromId);
      const to = online.get(invite.toId);
      if (!from || !to) {
        if (from) send(from.ws, { type: 'hub-invite-cancelled', inviteId: invite.id, reason: 'Joueur hors ligne' });
        if (to) send(to.ws, { type: 'hub-invite-cancelled', inviteId: invite.id, reason: 'Joueur hors ligne' });
        return;
      }
      if (!msg.accept) {
        send(from.ws, { type: 'hub-invite-declined', inviteId: invite.id, by: to.name });
        send(to.ws, { type: 'hub-invite-declined', inviteId: invite.id, by: to.name, self: true });
        return;
      }
      const code = makeCode();
      const max = +invite.settings.max === 4 ? 4 : 2;
      send(from.ws, {
        type: 'match-ready',
        role: 'host',
        code,
        game: invite.game,
        settings: { ...invite.settings, max: String(max) },
        with: { id: to.id, name: to.name },
      });
      send(to.ws, {
        type: 'match-ready',
        role: 'guest',
        code,
        game: invite.game,
        settings: { ...invite.settings, max: String(max) },
        with: { id: from.id, name: from.name },
        delayMs: 900,
      });
      return;
    }

    if (msg.type === 'hub-join-request') {
      const from = online.get(ws.hubId);
      const to = online.get(String(msg.targetId || ''));
      if (!from || !to) {
        send(ws, { type: 'error', text: 'Joueur introuvable.' });
        return;
      }
      if (to.status !== 'lobby' || !to.roomCode) {
        send(ws, { type: 'error', text: `${to.name} n’a pas de salon ouvert.` });
        return;
      }
      const room = rooms.get(to.roomCode);
      if (!room || room.started || room.players.length >= room.max) {
        send(ws, { type: 'error', text: 'Salon indisponible ou plein.' });
        return;
      }
      const requestId = 'j' + (nextJoinReq++);
      joinRequests.set(requestId, {
        id: requestId,
        fromId: from.id,
        toId: to.id,
        code: to.roomCode,
        at: Date.now(),
      });
      send(to.ws, {
        type: 'hub-join-request',
        requestId,
        from: { id: from.id, name: from.name },
        code: to.roomCode,
      });
      send(ws, { type: 'hub-join-sent', requestId, to: { id: to.id, name: to.name } });
      return;
    }

    if (msg.type === 'hub-join-response') {
      const req = joinRequests.get(String(msg.requestId || ''));
      if (!req) {
        send(ws, { type: 'error', text: 'Demande expirée.' });
        return;
      }
      if (ws.hubId !== req.toId) return;
      joinRequests.delete(req.id);
      const from = online.get(req.fromId);
      const to = online.get(req.toId);
      if (!msg.accept) {
        if (from) send(from.ws, { type: 'hub-join-declined', requestId: req.id, by: to ? to.name : 'Hôte' });
        return;
      }
      const room = rooms.get(req.code);
      if (!room || room.started || room.players.length >= room.max) {
        if (from) send(from.ws, { type: 'error', text: 'Salon plus disponible.' });
        return;
      }
      if (from) {
        send(from.ws, {
          type: 'match-ready',
          role: 'guest',
          code: req.code,
          game: room.game || 'turbo-foot',
          settings: {},
          with: { id: to.id, name: to.name },
          delayMs: 200,
        });
      }
      send(ws, { type: 'hub-join-accepted', requestId: req.id, by: from ? from.name : 'Joueur' });
      return;
    }

    /* ===== SALONS DE JEU ===== */
    if (msg.type === 'create') {
      leave(ws);
      let code = String(msg.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
      const max = +msg.max === 4 ? 4 : 2;
      const name = cleanName(msg.name);
      if (code.length !== 4) code = makeCode();
      if (rooms.has(code) && rooms.get(code).players.length) {
        if (msg.code) {
          send(ws, { type: 'error', text: 'Ce code de salon est déjà pris.' });
          return;
        }
        code = makeCode();
      }
      const id = 'p' + (nextId++);
      const player = { id, name, ws, slot: 0 };
      const room = {
        code,
        max,
        started: false,
        hostId: id,
        players: [player],
        game: msg.game || 'turbo-foot',
      };
      rooms.set(code, room);
      ws.roomCode = code;
      ws.playerId = id;
      if (ws.hubId) setPresence(ws, { status: 'lobby', roomCode: code, game: room.game });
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
      if (ws.hubId) setPresence(ws, { status: 'lobby', roomCode: code, game: room.game || 'turbo-foot' });
      send(ws, { type: 'joined', code, id, slot, lobby: lobbyOf(room) });
      broadcast(room, { type: 'lobby', lobby: lobbyOf(room) }, ws);
      return;
    }

    if (msg.type === 'toHost') {
      const room = rooms.get(ws.roomCode);
      if (!room) return;
      const host = room.players.find((p) => p.id === room.hostId);
      if (!host) return;
      send(host.ws, {
        type: 'from',
        from: ws.playerId,
        slot: room.players.find((p) => p.ws === ws)?.slot,
        payload: msg.payload,
      });
      return;
    }

    if (msg.type === 'toAll') {
      const room = rooms.get(ws.roomCode);
      if (!room) return;
      const me = room.players.find((p) => p.ws === ws);
      if (!me || me.id !== room.hostId) return;
      broadcast(room, { type: 'from', from: me.id, payload: msg.payload }, ws);
      return;
    }

    if (msg.type === 'started') {
      const room = rooms.get(ws.roomCode);
      if (!room) return;
      const me = room.players.find((p) => p.ws === ws);
      if (!me || me.id !== room.hostId) return;
      room.started = true;
      for (const p of room.players) {
        if (p.ws.hubId) {
          const u = online.get(p.ws.hubId);
          if (u) {
            u.status = 'playing';
            u.roomCode = room.code;
          }
        }
      }
      broadcastPresence();
      return;
    }
  });

  ws.on('close', () => {
    hubUnregister(ws);
    leave(ws);
  });
  ws.on('error', () => {
    hubUnregister(ws);
    leave(ws);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Arcade Hub prêt sur le port ${PORT}`);
});
