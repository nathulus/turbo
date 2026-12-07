/* Connexion salon / rejoin pour jeux de plateau */
(function (global) {
  function wsUrl() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    return proto + '//' + location.host + '/ws';
  }

  function connectParty(opts) {
    const api = {
      sock: null,
      id: null,
      slot: null,
      code: null,
      hostId: null,
      lobby: null,
      send(data) {
        if (api.sock && api.sock.readyState === 1) {
          try { api.sock.send(JSON.stringify(data)); } catch (_) {}
        }
      },
      close() {
        try { if (api.sock) api.sock.close(); } catch (_) {}
      },
    };

    const sock = new WebSocket(wsUrl());
    api.sock = sock;
    sock.addEventListener('open', () => {
      if (opts.rejoin) {
        api.send({ type: 'rejoin', code: opts.code, id: opts.id, name: opts.name || 'Joueur' });
      } else if (opts.host) {
        api.send({
          type: 'create',
          name: opts.name || 'Joueur',
          game: opts.game || 'puissance-4',
          max: 2,
          code: opts.code || undefined,
        });
      } else {
        api.send({ type: 'join', code: opts.code, name: opts.name || 'Joueur' });
      }
    });
    sock.addEventListener('message', (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch (_) { return; }
      if (msg.type === 'created' || msg.type === 'joined' || msg.type === 'rejoined') {
        api.id = msg.id;
        api.slot = msg.slot;
        api.code = msg.code;
        api.lobby = msg.lobby;
        if (msg.hostId) api.hostId = msg.hostId;
        if (msg.lobby && !api.hostId) {
          /* host = slot 0 typically; store from lobby later via party-go */
        }
      }
      if (msg.type === 'lobby') api.lobby = msg.lobby;
      if (typeof opts.onMessage === 'function') opts.onMessage(msg);
    });
    sock.addEventListener('close', () => {
      if (typeof opts.onClose === 'function') opts.onClose();
    });
    return api;
  }

  function saveSession(data) {
    try { sessionStorage.setItem('arcade-party', JSON.stringify(data)); } catch (_) {}
  }
  function loadSession() {
    try { return JSON.parse(sessionStorage.getItem('arcade-party') || 'null'); } catch (_) { return null; }
  }
  function clearSession() {
    try { sessionStorage.removeItem('arcade-party'); } catch (_) {}
  }

  global.PartyNet = { connectParty, saveSession, loadSession, clearSession, wsUrl };
})(window);
