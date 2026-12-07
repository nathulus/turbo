/* Catalogue des jeux + réglages du lanceur (fichier séparé) */
window.GAMES = [
  {
    id: 'turbo-foot',
    name: 'Turbo Foot',
    tagline: 'Foot en voiture · 1v1 / 2v2 en ligne',
    file: 'games/turbo-foot.html',
    accent: '#4c9bff',
    accent2: '#ff9a3c',
    online: true,
    settings: [
      {
        key: 'diff',
        label: 'Difficulté bots',
        type: 'select',
        options: [
          { value: '0', label: 'Facile' },
          { value: '1', label: 'Normal' },
        ],
        default: '1',
      },
      {
        key: 'dur',
        label: 'Durée',
        type: 'select',
        options: [
          { value: '120', label: '2 min' },
          { value: '180', label: '3 min' },
          { value: '300', label: '5 min' },
        ],
        default: '180',
      },
      {
        key: 'max',
        label: 'Joueurs',
        type: 'select',
        options: [
          { value: '2', label: '2 joueurs — 1v1' },
          { value: '4', label: '4 joueurs — 2v2' },
        ],
        default: '2',
        hostOnly: true,
      },
    ],
  },
  {
    id: 'snake',
    name: 'Snake',
    tagline: 'Classique · score & record local',
    file: 'games/snake.html',
    accent: '#58c46a',
    accent2: '#d63c3c',
    online: false,
    settings: [
      {
        key: 'speed',
        label: 'Vitesse de départ',
        type: 'select',
        options: [
          { value: '140', label: 'Lent' },
          { value: '110', label: 'Normal' },
          { value: '80', label: 'Rapide' },
        ],
        default: '110',
      },
      {
        key: 'theme',
        label: 'Thème',
        type: 'select',
        options: [
          { value: 'auto', label: 'Auto' },
          { value: 'light', label: 'Clair' },
          { value: 'dark', label: 'Sombre' },
        ],
        default: 'auto',
      },
    ],
  },
  {
    id: 'battle-royale',
    name: 'Battle Royale',
    tagline: 'FPS 3D · zone, loot, construction',
    file: 'games/battle-royale.html',
    accent: '#7c5cff',
    accent2: '#ffe066',
    online: false,
    settings: [],
  },
  {
    id: 'spike-rush',
    name: 'Spike Rush 3D',
    tagline: 'FPS tactique · pose le spike',
    file: 'games/spike-rush.html',
    accent: '#ff4655',
    accent2: '#3ad6c4',
    online: false,
    settings: [],
  },
];

window.getGame = function getGame(id) {
  return window.GAMES.find((g) => g.id === id) || window.GAMES[0];
};
