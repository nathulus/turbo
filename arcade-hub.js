/* Client Hub Arcade : présence, invitations, salons (code dans le lanceur) */
(function (global) {
  function wsUrl() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    return proto + '//' + location.host + '/ws';
  }

  function createHub(opts) {
    const api = {
      id: null,
      name: '',
      online: [],
      connected: false,
      socket: null,
      room: null,
    };

    let sock = null;
    let heart = null;
    let reconnectTimer = null;

    function emit(type, detail) {
      if (typeof opts.onEvent === 'function') opts.onEvent(type, detail);
    }

    function send(data) {
      if (sock && sock.readyState === 1) {
        try { sock.send(JSON.stringify(data)); } catch (_) {}
      }
    }

    function handle(msg) {
      if (!msg || !msg.type) return;
      if (msg.type === 'pong') return;
      if (msg.type === 'hub-welcome') {
        api.id = msg.id;
        api.name = msg.name;
        api.online = msg.online || [];
        api.connected = true;
        emit('welcome', msg);
        emit('presence', api.online);
        return;
      }
      if (msg.type === 'hub-presence') {
        api.online = msg.online || [];
        emit('presence', api.online);
        return;
      }
      if (msg.type === 'hub-invite') {
        emit('invite', msg);
        return;
      }
      if (msg.type === 'hub-invite-sent') {
        emit('invite-sent', msg);
        return;
      }
      if (msg.type === 'hub-invite-declined') {
        emit('invite-declined', msg);
        return;
      }
      if (msg.type === 'hub-invite-cancelled') {
        emit('invite-cancelled', msg);
        return;
      }
      if (msg.type === 'hub-join-request') {
        emit('join-request', msg);
        return;
      }
      if (msg.type === 'hub-join-sent') {
        emit('join-sent', msg);
        return;
      }
      if (msg.type === 'hub-join-declined') {
        emit('join-declined', msg);
        return;
      }
      if (msg.type === 'hub-join-accepted') {
        emit('join-accepted', msg);
        return;
      }
      if (msg.type === 'hub-join-cancelled') {
        emit('join-cancelled', msg);
        return;
      }
      if (msg.type === 'match-ready') {
        emit('match-ready', msg);
        return;
      }
      if (msg.type === 'created' || msg.type === 'joined' || msg.type === 'rejoined') {
        api.room = {
          code: msg.code,
          playerId: msg.id,
          slot: msg.slot,
          hostId: msg.hostId || (msg.lobby && msg.lobby.players && msg.lobby.players[0] ? msg.lobby.players[0].id : msg.id),
          lobby: msg.lobby,
          game: msg.game || (msg.lobby && msg.lobby.game) || null,
          settings: (msg.lobby && msg.lobby.settings) || {},
        };
        if (msg.lobby && msg.lobby.players) {
          const host = msg.lobby.players.find((p) => p.slot === 0) || msg.lobby.players[0];
          if (host && !msg.hostId) api.room.hostId = host.id;
        }
        emit(msg.type === 'created' ? 'room-created' : 'room-joined', {
          ...msg,
          hostId: api.room.hostId,
          lobby: msg.lobby,
        });
        emit('lobby', msg.lobby);
        return;
      }
      if (msg.type === 'lobby') {
        const lobby = msg.lobby
          ? { ...msg.lobby, settings: (msg.lobby && msg.lobby.settings) || msg.settings || {} }
          : null;
        if (api.room) {
          api.room.lobby = lobby;
          if (lobby && lobby.game) api.room.game = lobby.game;
          if (lobby && lobby.settings) api.room.settings = lobby.settings;
        }
        emit('lobby', lobby);
        return;
      }
      if (msg.type === 'party-go') {
        emit('party-go', msg);
        return;
      }
      if (msg.type === 'peer-left' || msg.type === 'host-left') {
        emit(msg.type, msg);
        return;
      }
      if (msg.type === 'error') {
        emit('error', msg);
      }
    }

    function connect(name) {
      api.name = name;
      if (sock && (sock.readyState === 0 || sock.readyState === 1)) {
        send({ type: 'hub-hello', name, status: api.room ? 'lobby' : 'idle', game: api.room && api.room.game, roomCode: api.room && api.room.code });
        return;
      }
      clearTimeout(reconnectTimer);
      try { if (sock) sock.close(); } catch (_) {}
      sock = new WebSocket(wsUrl());
      api.socket = sock;
      sock.onopen = () => {
        send({ type: 'hub-hello', name: api.name, status: 'idle' });
        clearInterval(heart);
        heart = setInterval(() => send({ type: 'ping' }), 20000);
      };
      sock.onmessage = (e) => {
        try { handle(JSON.parse(e.data)); } catch (_) {}
      };
      sock.onclose = () => {
        api.connected = false;
        api.room = null;
        clearInterval(heart);
        emit('disconnected');
        reconnectTimer = setTimeout(() => {
          if (api.name) connect(api.name);
        }, 2500);
      };
      sock.onerror = () => emit('error', { text: 'Connexion hub impossible.' });
    }

    api.connect = connect;
    api.send = send;
    api.invite = (targetId, game, settings) => send({ type: 'hub-invite', targetId, game, settings });
    api.respondInvite = (inviteId, accept) => send({ type: 'hub-invite-response', inviteId, accept: !!accept });
    api.requestJoin = (targetId) => send({ type: 'hub-join-request', targetId });
    api.respondJoin = (requestId, accept) => send({ type: 'hub-join-response', requestId, accept: !!accept });
    api.setStatus = (status, game, roomCode) => send({ type: 'hub-hello', name: api.name, status, game, roomCode });
    api.createRoom = (opts) => send({
      type: 'create',
      name: api.name,
      game: (opts && opts.game) || 'turbo-foot',
      max: (opts && opts.max) || 2,
      settings: (opts && opts.settings) || {},
    });
    api.joinRoom = (code) => send({ type: 'join', code, name: api.name });
    api.setGame = (game) => send({ type: 'set-game', game });
    api.setSettings = (settings) => send({ type: 'set-settings', settings: settings || {} });
    api.setReady = (ready) => send({ type: 'ready', ready: !!ready });
    api.startParty = () => send({ type: 'start-party' });
    api.rejoinRoom = (code, id) => send({ type: 'rejoin', code, id, name: api.name });
    api.leaveRoom = () => {
      send({ type: 'leave-room' });
      api.room = null;
      send({ type: 'hub-hello', name: api.name, status: 'idle' });
    };
    api.disconnect = () => {
      clearTimeout(reconnectTimer);
      clearInterval(heart);
      api.name = '';
      api.room = null;
      try { if (sock) sock.close(); } catch (_) {}
    };
    return api;
  }

  global.ArcadeHub = { createHub, wsUrl };
})(window);
