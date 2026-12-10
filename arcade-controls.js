/* Contrôles partagés Arcade — clavier + manette (modifiables dans le lanceur) */
(function (global) {
  const STORAGE = 'arcade-controls-v1';
  const LEGACY = 'turbofoot-keys';

  const ACTIONS = {
    up: 'Avancer / Haut',
    down: 'Reculer / Bas',
    left: 'Gauche',
    right: 'Droite',
    jump: 'Saut / Action A',
    boost: 'Boost / Action B',
    drift: 'Dérapage',
    rollL: 'Tonneau gauche',
    rollR: 'Tonneau droite',
    cam: 'Caméra',
    pause: 'Pause',
    reset: 'Reset / Se remettre',
  };

  const DEFAULTS = {
    up: [['KeyW', 'Z'], ['ArrowUp', '↑']],
    down: [['KeyS', 'S'], ['ArrowDown', '↓']],
    left: [['KeyA', 'Q'], ['ArrowLeft', '←']],
    right: [['KeyD', 'D'], ['ArrowRight', '→']],
    jump: [['Space', 'Espace']],
    boost: [['ShiftLeft', 'Maj gauche'], ['ShiftRight', 'Maj droite']],
    drift: [['KeyX', 'X'], ['KeyC', 'C']],
    rollL: [['KeyQ', 'A']],
    rollR: [['KeyE', 'E']],
    cam: [['KeyF', 'F']],
    pause: [['KeyP', 'P']],
    reset: [['KeyR', 'R']],
  };

  /* Mapping manette standard (Xbox / SDL) */
  const PAD = {
    A: 0, B: 1, X: 2, Y: 3,
    LB: 4, RB: 5, LT: 6, RT: 7,
    SELECT: 8, START: 9,
    LS: 10, RS: 11,
    UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15,
  };

  let padPrev = Object.create(null);
  let padConnected = false;

  function copy(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function load() {
    const out = copy(DEFAULTS);
    try {
      const raw = localStorage.getItem(STORAGE) || localStorage.getItem(LEGACY);
      if (raw) Object.assign(out, JSON.parse(raw));
    } catch (e) {}
    return out;
  }

  function save(binds) {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(binds));
      localStorage.setItem(LEGACY, JSON.stringify(binds));
    } catch (e) {}
  }

  function reset() {
    const binds = copy(DEFAULTS);
    save(binds);
    return binds;
  }

  function labelOf(code, key) {
    const special = {
      Space: 'Espace',
      ShiftLeft: 'Maj gauche',
      ShiftRight: 'Maj droite',
      ControlLeft: 'Ctrl gauche',
      ControlRight: 'Ctrl droite',
      AltLeft: 'Alt',
      ArrowUp: '↑',
      ArrowDown: '↓',
      ArrowLeft: '←',
      ArrowRight: '→',
    };
    return special[code] || (key && key.length === 1 ? key.toUpperCase() : code);
  }

  function has(binds, action, code) {
    return (binds[action] || []).some((k) => k[0] === code);
  }

  function assign(binds, action, code, label) {
    const old = binds[action] || [];
    for (const other in binds) {
      if (other === action) continue;
      binds[other] = (binds[other] || []).filter((k) => k[0] !== code);
      if (!binds[other].length) binds[other] = old.length ? copy(old) : copy(DEFAULTS[other] || [['KeyX', 'X']]);
    }
    binds[action] = [[code, label || labelOf(code)]];
    save(binds);
    return binds;
  }

  function names(binds, action) {
    return (binds[action] || []).map((k) => k[1]).join(' / ');
  }

  function held(binds, keys, action) {
    return (binds[action] || []).some((k) => keys[k[0]]) ? 1 : 0;
  }

  function deadzone(v, dz) {
    const z = dz == null ? 0.18 : dz;
    if (Math.abs(v) < z) return 0;
    const s = Math.sign(v);
    return s * Math.min(1, (Math.abs(v) - z) / (1 - z));
  }

  function btn(gp, i) {
    const b = gp.buttons[i];
    if (!b) return false;
    return !!(b.pressed || b.value > 0.45);
  }

  function btnVal(gp, i) {
    const b = gp.buttons[i];
    if (!b) return 0;
    return Math.max(b.pressed ? 1 : 0, b.value || 0);
  }

  function firstPad() {
    try {
      const list = navigator.getGamepads ? navigator.getGamepads() : [];
      for (let i = 0; i < list.length; i++) if (list[i] && list[i].connected) return list[i];
    } catch (e) {}
    return null;
  }

  function readPad() {
    const gp = firstPad();
    padConnected = !!gp;
    if (!gp) return null;
    const lx = deadzone(gp.axes[0] || 0);
    const ly = deadzone(gp.axes[1] || 0);
    const rx = deadzone(gp.axes[2] || 0);
    const ry = deadzone(gp.axes[3] || 0);
    return {
      gp,
      lx, ly, rx, ry,
      a: btn(gp, PAD.A),
      b: btn(gp, PAD.B),
      x: btn(gp, PAD.X),
      y: btn(gp, PAD.Y),
      lb: btn(gp, PAD.LB),
      rb: btn(gp, PAD.RB),
      lt: btnVal(gp, PAD.LT),
      rt: btnVal(gp, PAD.RT),
      select: btn(gp, PAD.SELECT),
      start: btn(gp, PAD.START),
      dpadUp: btn(gp, PAD.UP),
      dpadDown: btn(gp, PAD.DOWN),
      dpadLeft: btn(gp, PAD.LEFT),
      dpadRight: btn(gp, PAD.RIGHT),
    };
  }

  /* Entrée analogique + boutons pour Turbo / jeux directionnels */
  function padInput() {
    const p = readPad();
    if (!p) return null;
    const throttle = Math.max(-1, Math.min(1, -p.ly + (p.dpadUp ? 1 : 0) - (p.dpadDown ? 1 : 0)));
    const steer = Math.max(-1, Math.min(1, -p.lx + (p.dpadLeft ? 1 : 0) - (p.dpadRight ? 1 : 0)));
    const roll = (p.rb ? 1 : 0) - (p.lb ? 1 : 0);
    return {
      throttle,
      steer,
      roll,
      jump: p.a,
      boost: p.rt > 0.3 || p.b,
      drift: p.x || p.lt > 0.35,
      cam: p.y,
      pause: p.start,
      reset: p.select,
      connected: true,
    };
  }

  /* Déclencheurs one-shot (caméra / pause / reset) */
  function padEdges() {
    const p = readPad();
    const now = {
      cam: !!(p && p.y),
      pause: !!(p && p.start),
      reset: !!(p && p.select),
      jump: !!(p && p.a),
    };
    const edges = {
      cam: now.cam && !padPrev.cam,
      pause: now.pause && !padPrev.pause,
      reset: now.reset && !padPrev.reset,
      jump: now.jump && !padPrev.jump,
      connected: !!p,
    };
    padPrev = now;
    return edges;
  }

  /* Directions discrètes pour Snake / Pac-Man */
  function padDir() {
    const p = readPad();
    if (!p) return null;
    const ax = Math.abs(p.lx) > Math.abs(p.ly) ? p.lx : 0;
    const ay = Math.abs(p.ly) >= Math.abs(p.lx) ? p.ly : 0;
    if (p.dpadUp || ay < -0.45) return [0, -1];
    if (p.dpadDown || ay > 0.45) return [0, 1];
    if (p.dpadLeft || ax < -0.45) return [-1, 0];
    if (p.dpadRight || ax > 0.45) return [1, 0];
    return null;
  }

  function isConnected() {
    return !!firstPad();
  }

  try {
    addEventListener('gamepadconnected', () => { padConnected = true; });
    addEventListener('gamepaddisconnected', () => { padConnected = !!firstPad(); });
  } catch (e) {}

  global.ArcadeControls = {
    STORAGE,
    ACTIONS,
    DEFAULTS,
    PAD,
    load,
    save,
    reset,
    labelOf,
    has,
    assign,
    names,
    held,
    copy,
    readPad,
    padInput,
    padEdges,
    padDir,
    isConnected,
    deadzone,
  };
})(window);
