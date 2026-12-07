/* Catalogue des jeux + réglages du lanceur (fichier séparé) */
window.GAMES = [
  {
    id: 'turbo-foot',
    name: 'Turbo Foot',
    tagline: 'Foot en voiture · 1v1 / 2v2 en ligne',
    blurb: 'Charge, dribbles et buts en voiture. Crée un salon et joue avec tes potes.',
    file: 'games/turbo-foot.html',
    cover: 'assets/covers/turbo-foot.svg?v=2',
    accent: '#4c9bff',
    accent2: '#ff9a3c',
    online: true,
    players: '2–4',
    genre: 'Sport',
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
    blurb: 'Grandis, évite les murs, bats ton record. Simple, rapide, addictif.',
    file: 'games/snake.html',
    cover: 'assets/covers/snake.svg?v=2',
    accent: '#58c46a',
    accent2: '#d63c3c',
    online: false,
    players: '1',
    genre: 'Arcade',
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
    blurb: 'Atterris, loot, construis et survive à la tempête. Dernier debout gagne.',
    file: 'games/battle-royale.html',
    cover: 'assets/covers/battle-royale.svg?v=2',
    accent: '#7c5cff',
    accent2: '#ffe066',
    online: false,
    players: '1',
    genre: 'FPS',
    settings: [],
  },
  {
    id: 'spike-rush',
    name: 'Spike Rush 3D',
    tagline: 'FPS tactique · pose le spike',
    blurb: 'Pose le spike, flash, fumée, dash. Manches rapides contre des bots.',
    file: 'games/spike-rush.html',
    cover: 'assets/covers/spike-rush.svg?v=2',
    accent: '#ff4655',
    accent2: '#3ad6c4',
    online: false,
    players: '1',
    genre: 'Tactique',
    settings: [],
  },
];

window.getGame = function getGame(id) {
  return window.GAMES.find((g) => g.id === id) || window.GAMES[0];
};
