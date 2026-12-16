/* Menu Échap commun : reprendre, touches, quitter vers l'Arcade. */
(function (global) {
  const shell = { paused: false };
  let root = null;
  let keyPane = null;
  let waiting = null;

  function css() {
    if (document.getElementById('arcade-shell-css')) return;
    const s = document.createElement('style');
    s.id = 'arcade-shell-css';
    s.textContent = [
      '#arcadeEsc{position:fixed;top:max(10px,env(safe-area-inset-top));right:12px;z-index:80;border:1px solid #ffffff2e;background:#0c1018e6;color:#fff;font:800 13px system-ui,sans-serif;padding:8px 12px;border-radius:10px;cursor:pointer}',
      '#arcadeShell{position:fixed;inset:0;z-index:79;display:none;align-items:center;justify-content:center;background:#05070ccc;backdrop-filter:blur(6px)}',
      '#arcadeShell.on{display:flex}',
      '#arcadeShell .card{width:min(420px,calc(100% - 28px));background:#121826;color:#f4f1ea;border:1px solid #ffffff22;border-radius:18px;padding:18px;display:grid;gap:10px;font-family:system-ui,sans-serif}',
      '#arcadeShell h2{margin:0;font-size:28px;letter-spacing:.06em}',
      '#arcadeShell p{margin:0;color:#b7b1a6;font-size:13px}',
      '#arcadeShell button{border:0;border-radius:12px;padding:12px 14px;font:800 15px system-ui,sans-serif;cursor:pointer;background:#ffffff14;color:#fff}',
      '#arcadeShell button.gold{background:linear-gradient(180deg,#fff6d8,#e8c56b);color:#1a1204}',
      '#arcadeShell .keys{display:none;max-height:46vh;overflow:auto;gap:6px}',
      '#arcadeShell .keys.on{display:grid}',
      '#arcadeShell .keys button{text-align:left;display:flex;justify-content:space-between;gap:8px;font-weight:700}',
      '#arcadeShell .keys button.wait{outline:1px solid #e8c56b}'
    ].join('');
    document.head.appendChild(s);
  }

  function renderKeys() {
    if (!keyPane) return;
    const AC = global.ArcadeControls;
    if (!AC) {
      keyPane.innerHTML = '<p>Les touches se règlent depuis l’Arcade.</p>';
      return;
    }
    const binds = AC.load();
    keyPane.innerHTML = '';
    Object.keys(AC.ACTIONS).forEach((action) => {
      const b = document.createElement('button');
      b.type = 'button';
      if (waiting === action) b.className = 'wait';
      b.innerHTML = '<span>' + AC.ACTIONS[action] + '</span><span>' + (waiting === action ? 'Appuie…' : AC.names(binds, action)) + '</span>';
      b.onclick = () => {
        waiting = action;
        renderKeys();
      };
      keyPane.appendChild(b);
    });
  }

  function open() {
    shell.paused = true;
    if (root) root.classList.add('on');
    try { if (document.exitPointerLock) document.exitPointerLock(); } catch (e) {}
    global.dispatchEvent(new CustomEvent('arcade-shell', { detail: { paused: true } }));
  }

  function close() {
    shell.paused = false;
    waiting = null;
    if (root) root.classList.remove('on');
    if (keyPane) keyPane.classList.remove('on');
    global.dispatchEvent(new CustomEvent('arcade-shell', { detail: { paused: false } }));
  }

  function toggle() {
    if (shell.paused) close();
    else open();
  }

  function mount() {
    if (document.getElementById('arcadeEsc')) return;
    css();
    const btn = document.createElement('button');
    btn.id = 'arcadeEsc';
    btn.type = 'button';
    btn.textContent = 'Échap';
    btn.addEventListener('click', (e) => { e.stopPropagation(); toggle(); });
    root = document.createElement('div');
    root.id = 'arcadeShell';
    root.innerHTML = '<div class="card"><h2>Pause</h2><p>Échap ouvre ce menu dans tous les jeux.</p><button type="button" class="gold" data-act="resume">Reprendre</button><button type="button" data-act="keys">Modifier les touches</button><div class="keys" id="arcadeKeys"></div><button type="button" data-act="quit">Quitter</button></div>';
    document.body.appendChild(root);
    document.body.appendChild(btn);
    keyPane = root.querySelector('#arcadeKeys');
    root.addEventListener('click', (e) => {
      const act = e.target && e.target.dataset ? e.target.dataset.act : '';
      if (act === 'resume') close();
      if (act === 'quit') location.href = '../index.html';
      if (act === 'keys') {
        keyPane.classList.toggle('on');
        renderKeys();
      }
    });
  }

  global.addEventListener('keydown', (e) => {
    if (waiting && e.code !== 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      const AC = global.ArcadeControls;
      if (AC) {
        const binds = AC.load();
        AC.assign(binds, waiting, e.code, AC.labelOf(e.code, e.key));
        global.dispatchEvent(new CustomEvent('arcade-controls-changed'));
      }
      waiting = null;
      renderKeys();
      return;
    }
    if (e.code === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      toggle();
      return;
    }
    if (shell.paused) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);

  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);
  global.ArcadeShell = shell;
})(window);
