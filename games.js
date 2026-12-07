/* Catalogue des jeux + réglages du lanceur (fichier séparé) */
window.GAMES = [
  {
    id: 'turbo-foot',
    name: 'Turbo Foot',
    tagline: 'Foot en voiture · 1v1 / 2v2',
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
    id: 'coming-soon',
    name: 'Bientôt',
    tagline: 'Un prochain jeu arrive ici',
    file: null,
    accent: '#6b7280',
    accent2: '#9aa8bd',
    online: false,
    disabled: true,
    settings: [],
  },
];

window.getGame = function getGame(id) {
  return window.GAMES.find((g) => g.id === id) || window.GAMES[0];
};
