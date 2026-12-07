/* Client Hub Arcade : présence, invitations, demandes de rejoindre */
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
      if (msg.type === 'error') {
        emit('error', msg);
      }
    }

    function connect(name) {
      api.name = name;
      if (sock && (sock.readyState === 0 || sock.readyState === 1)) {
        send({ type: 'hub-hello', name, status: 'idle' });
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
        clearInterval(heart);
        emit('disconnected');
        reconnectTimer = setTimeout(() => {
          if (api.name) connect(api.name);
        }, 2500);
      };
      sock.onerror = () => emit('error', { text: 'Connexion hub impossible.' });
    }

    api.connect = connect;
    api.invite = (targetId, game, settings) => send({ type: 'hub-invite', targetId, game, settings });
    api.respondInvite = (inviteId, accept) => send({ type: 'hub-invite-response', inviteId, accept: !!accept });
    api.requestJoin = (targetId) => send({ type: 'hub-join-request', targetId });
    api.respondJoin = (requestId, accept) => send({ type: 'hub-join-response', requestId, accept: !!accept });
    api.setStatus = (status, game, roomCode) => send({ type: 'hub-hello', name: api.name, status, game, roomCode });
    api.disconnect = () => {
      clearTimeout(reconnectTimer);
      clearInterval(heart);
      api.name = '';
      try { if (sock) sock.close(); } catch (_) {}
    };
    return api;
  }

  global.ArcadeHub = { createHub, wsUrl };
})(window);
