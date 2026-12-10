/* Données garage / boîtes Turbo — partagées avec le lanceur Arcade */
(function (global) {
  const PAINTS = [0x1668e8,0x00b8d4,0x22a85a,0xc6e000,0xffc400,0xf07818,0xe0283c,0xd6249f,0x7b3fe4,0xf2f4f8,0x6b7280,0x15171d];
  const FLAMES = [0xffa020,0x30c8ff,0x60ff60,0xff40d0,0xffffff];
  const RARITY = [
    { name: 'Commun', color: '#b8c4d6' },
    { name: 'Rare', color: '#4c9bff' },
    { name: 'Épique', color: '#c46bff' },
    { name: 'Légendaire', color: '#ffc400' },
  ];
  const SHAPE_LABELS = {
    fleche: 'Flèche', bloc: 'Costaud', dune: 'Dune', pickup: 'Pick-up', fourgon: 'Fourgon',
    taxi: 'Taxi', retro: 'Rétro', patrouille: 'Patrouille', bulle: 'Bulle', glacier: 'Glacier',
    blinde: 'Blindé', monoplace: 'Monoplace', comete: 'Comète',
    buggy: 'Buggy', rallye: 'Rallye', limo: 'Limousine', kart: 'Kart',
    muscle: 'Muscle', camion: 'Camion', hyper: 'Hyper', ovni: 'Ovni',
  };
  const COUNTRIES = [['none','Aucun'],['fr','France'],['be','Belgique'],['ch','Suisse'],['ca','Canada'],['lu','Luxembourg'],['ma','Maroc'],['dz','Algérie'],['tn','Tunisie'],['sn','Sénégal'],['ci',"Côte d'Ivoire"],['cm','Cameroun'],['ml','Mali'],['es','Espagne'],['pt','Portugal'],['it','Italie'],['de','Allemagne'],['nl','Pays-Bas'],['gb','Royaume-Uni'],['us','États-Unis'],['br','Brésil'],['ar','Argentine'],['jp','Japon']];
  const HATS = [['none','Aucun'],['couronne','Couronne'],['casquette','Casquette'],['hautdeforme','Haut-de-forme'],['fete','Chapeau de fête'],['cowboy','Cow-boy'],['noel','Bonnet'],['cornes','Cornes'],['aureole','Auréole'],['casque','Casque audio'],['helice','Hélice'],['noeud','Nœud'],['diademe','Diadème'],['loup','Masque loup'],['moto','Casque moto'],['blanc','Chapeau blanc'],['antenne','Antenne'],['prop','Hélice top'],['beret','Béret'],['sombrero','Sombrero'],['citrouille','Citrouille'],['pieuvre','Pieuvre'],['casquetteblanche','Casquette blanche'],['tiare','Tiare']];
  const FRONTS = [['none','Aucun'],['lunettes','Lunettes'],['moustache','Moustache'],['neznez','Nez rouge'],['sourire','Sourire'],['bandeau','Bandeau'],['visiere','Visière'],['dents','Dents'],['masque','Masque'],['narines','Nez']];

  const LOOT = [
    ['shape','pickup','Pick-up',0], ['shape','fourgon','Fourgon',0], ['shape','taxi','Taxi',0], ['shape','retro','Rétro',0],
    ['shape','buggy','Buggy',0], ['shape','rallye','Rallye',0],
    ['shape','patrouille','Patrouille',1], ['shape','bulle','Bulle',1], ['shape','glacier','Glacier',1], ['shape','limo','Limousine',1], ['shape','kart','Kart',1],
    ['shape','blinde','Blindé',2], ['shape','monoplace','Monoplace',2], ['shape','muscle','Muscle',2], ['shape','camion','Camion',2],
    ['shape','comete','Comète',3], ['shape','hyper','Hyper',3], ['shape','ovni','Ovni',3],
    ['color',0x7dffcf,'Menthe',0], ['color',0xff9ecb,'Rose bonbon',0], ['color',0x16245c,'Bleu nuit',0], ['color',0xff6b35,'Corail',0],
    ['color',0xff4a00,'Lave',1], ['color',0x00f5d4,'Électrique',1], ['color',0xe8f1ff,'Arctique',1],
    ['color',0xb026ff,'Violet néon',2], ['color',0xff006e,'Fuchsia',2], ['color',0x1b1f24,'Carbone',2],
    ['color',0xd4a017,'Or',3], ['color',0x39ff14,'Plasma',3],
    ['flag','damier','Drapeau damier',0], ['flag','tricolore','Drapeau tricolore',0], ['flag','coeur','Drapeau cœur',0],
    ['flag','etoile','Drapeau étoile',1], ['flag','eclair','Drapeau éclair',1], ['flag','arcenciel','Drapeau arc-en-ciel',1], ['flag','lune','Drapeau lune',1],
    ['flag','pirate','Drapeau pirate',2], ['flag','dragon','Drapeau dragon',2], ['flag','flamme','Drapeau flamme',2],
    ['flag','couronne','Drapeau couronne',3], ['flag','crane','Drapeau crâne',3],
    ['goal','confettis','But : confettis',0], ['goal','neige','But : tempête de neige',1], ['goal','geyser','But : geyser',1],
    ['goal','pluie','But : pluie d\'étoiles',1], ['goal','feux','But : feux d\'artifice',2], ['goal','tourbillon','But : tourbillon',2],
    ['goal','laser','But : lasers',2], ['goal','supernova','But : supernova',3], ['goal','portail','But : portail',3],
    ['hat','diademe','Diadème',1], ['hat','loup','Masque loup',2], ['hat','moto','Casque moto',2],
    ['hat','blanc','Chapeau blanc',1], ['hat','antenne','Antenne',0], ['hat','prop','Hélice top',2], ['hat','beret','Béret',1],
    ['hat','sombrero','Sombrero',1], ['hat','citrouille','Citrouille',2], ['hat','pieuvre','Pieuvre',3],
    ['hat','casquetteblanche','Casquette blanche',1], ['hat','tiare','Tiare',2],
    ['front','sourire','Sourire',0], ['front','bandeau','Bandeau',1], ['front','visiere','Visière',1], ['front','dents','Dents',2],
    ['front','masque','Masque',2], ['front','narines','Nez',1],
    ['decal','checker','Déco damier',1], ['decal','arrows','Déco flèches',2], ['decal','hex','Déco hex',2],
    ['rims','turbo','Jantes turbo',1], ['rims','cross','Jantes croix',2],
    ['spoiler','wing','Aileron aile',2],
  ].map(([type, value, name, rarity]) => ({ id: type + ':' + value, type, value, name, rarity }));

  const lootOf = (type) => LOOT.filter((i) => i.type === type);
  const colors = PAINTS.concat(lootOf('color').map((i) => i.value));
  const freeShapes = ['fleche', 'bloc', 'dune'];

  const OPTIONS = {
    shape: ['Carrosserie', Object.keys(SHAPE_LABELS).map((k) => [k, SHAPE_LABELS[k]])],
    paint: ['Couleur principale', colors],
    accent: ['Couleur secondaire', colors],
    decal: ['Décoration', [['none', 'Aucune'], ['stripe', 'Bande'], ['twin', 'Double bande'], ['checker', 'Damier'], ['arrows', 'Flèches'], ['hex', 'Hex']]],
    rims: ['Jantes', [['star', 'Étoile'], ['disc', 'Pleines'], ['spokes', 'Rayons'], ['turbo', 'Turbo'], ['cross', 'Croix']]],
    rimColor: ['Couleur des jantes', colors],
    spoiler: ['Aileron', [['none', 'Aucun'], ['low', 'Bas'], ['high', 'Haut'], ['wing', 'Aile']]],
    country: ['Drapeau du pays', COUNTRIES],
    hat: ['Sur le toit', HATS],
    front: ['À l\'avant', FRONTS],
    flag: ['Drapeau fantaisie', [['none', 'Aucun']].concat(lootOf('flag').map((i) => [i.value, i.name.replace('Drapeau ', '')]))],
    flame: ['Couleur du boost', FLAMES],
    goal: ['Animation de but', [['classique', 'classique']].concat(lootOf('goal').map((i) => [i.value, i.name.replace('But : ', '')]))],
  };

  const TABS = {
    Voiture: ['shape'],
    Couleurs: ['paint', 'accent', 'rimColor', 'flame'],
    Style: ['decal', 'rims', 'spoiler', 'flag'],
    Pays: ['country'],
    Accessoires: ['hat', 'front'],
    But: ['goal'],
  };

  const BASE = {
    shape: 'fleche', paint: 0x1668e8, accent: 0xf2f4f8, decal: 'stripe', rims: 'star',
    rimColor: 0xf2f4f8, spoiler: 'low', flag: 'none', country: 'none', hat: 'none',
    front: 'none', flame: 0x30c8ff, goal: 'classique',
  };

  const ODDS = [[80, 18, 2, 0], [35, 50, 13, 2], [0, 45, 45, 10]];
  const BOX_NAMES = ['Commune', 'Rare', 'Épique'];
  const LEVELS = ['Facile', 'Moyen', 'Difficile'];
  /* Défis Turbo (progression partagée avec le jeu) */
  const TURBO_QUESTS = [
    [['played',1,'Termine un match Turbo'], ['touch',10,'Touche 10 fois le ballon'], ['pads',8,'Ramasse 8 boosts']],
    [['goals',3,'Marque 3 buts'], ['wins',1,'Gagne un match Turbo'], ['wall',8,'Roule 8 s sur les murs']],
    [['goals',7,'Marque 7 buts'], ['air',5,'Touche 5 fois le ballon en l\'air'], ['fast',2,'Marque 2 buts à +100 km/h'], ['solid',1,'Gagne en encaissant ≤ 1 but']],
  ];
  /* Défis Arcade (tous les jeux) */
  const HUB_QUESTS = [
    [['launch',1,'Lance une partie'], ['snake',1,'Joue à Snake'], ['online',1,'Crée un salon en ligne']],
    [['launch',3,'Lance 3 parties'], ['br',1,'Joue à Battle Royale'], ['players',1,'Ouvre le panneau Joueurs']],
    [['launch',5,'Lance 5 parties'], ['spike',1,'Joue à Spike Rush'], ['invite',1,'Invite un joueur']],
  ];

  function today() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }
  const SHOP_PRICES = [80, 160, 320, 600]; /* par rareté */
  /* Ordre : rares collées aux communs (near-miss). weight = chance relative. */
  const WHEEL = [
    { type: 'coins', amount: 40, label: '40 ¢', color: '#8fa3c7', weight: 26 },
    { type: 'coins', amount: 60, label: '60 ¢', color: '#ff9a3c', weight: 22 },
    { type: 'box', amount: 2, label: 'Boîte É', color: '#c46bff', weight: 2 },
    { type: 'coins', amount: 80, label: '80 ¢', color: '#4c9bff', weight: 16 },
    { type: 'box', amount: 0, label: 'Boîte C', color: '#b8c4d6', weight: 14 },
    { type: 'box', amount: 1, label: 'Boîte R', color: '#4c9bff', weight: 5 },
    { type: 'coins', amount: 120, label: '120 ¢', color: '#3ddc84', weight: 12 },
    { type: 'coins', amount: 200, label: '200 ¢', color: '#ffc400', weight: 3 },
  ];
  function pickWheelIndex() {
    const total = WHEEL.reduce((sum, item) => sum + (item.weight || 1), 0);
    let roll = Math.random() * total;
    for (let i = 0; i < WHEEL.length; i++) {
      roll -= WHEEL[i].weight || 1;
      if (roll <= 0) return i;
    }
    return WHEEL.length - 1;
  }

  function playerKey() {
    try {
      let id = localStorage.getItem('arcade-shop-id');
      if (!id) {
        id = 'p' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
        localStorage.setItem('arcade-shop-id', id);
      }
      const pseudo = (localStorage.getItem('arcade-pseudo') || '').trim().toLowerCase();
      return (pseudo || 'guest') + '|' + id;
    } catch (e) {
      return 'guest';
    }
  }
  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function loadProgress() {
    const progress = {
      day: '', stats: {}, done: [false, false, false], boxes: [0, 0, 0], owned: [],
      hubDone: [false, false, false], hubStats: {}, coins: 0, wheelDay: '',
      shopDay: '', shopIds: [], shopKey: '',
      career: {
        matches: 0, wins: 0, losses: 0, draws: 0,
        goals: 0, goalsAgainst: 0, opponents: 0, botsFaced: 0,
      },
    };
    try { Object.assign(progress, JSON.parse(localStorage.getItem('turbofoot-progress') || '{}')); } catch (e) {}
    if (!Array.isArray(progress.hubDone)) progress.hubDone = [false, false, false];
    if (!progress.hubStats || typeof progress.hubStats !== 'object') progress.hubStats = {};
    if (!Number.isFinite(progress.coins)) progress.coins = 0;
    if (typeof progress.wheelDay !== 'string') progress.wheelDay = '';
    if (typeof progress.shopDay !== 'string') progress.shopDay = '';
    if (typeof progress.shopKey !== 'string') progress.shopKey = '';
    if (!Array.isArray(progress.shopIds)) progress.shopIds = [];
    if (!progress.career || typeof progress.career !== 'object') progress.career = {};
    progress.career = {
      matches: +progress.career.matches || 0,
      wins: +progress.career.wins || 0,
      losses: +progress.career.losses || 0,
      draws: +progress.career.draws || 0,
      goals: +progress.career.goals || 0,
      goalsAgainst: +progress.career.goalsAgainst || 0,
      opponents: +progress.career.opponents || 0,
      botsFaced: +progress.career.botsFaced || 0,
    };
    return progress;
  }
  function recordMatch(progress, summary) {
    if (!progress.career) progress.career = {};
    const c = progress.career;
    c.matches = (c.matches || 0) + 1;
    if (summary.result === 'win') c.wins = (c.wins || 0) + 1;
    else if (summary.result === 'loss') c.losses = (c.losses || 0) + 1;
    else c.draws = (c.draws || 0) + 1;
    c.goals = (c.goals || 0) + (summary.goals || 0);
    c.goalsAgainst = (c.goalsAgainst || 0) + (summary.goalsAgainst || 0);
    c.opponents = (c.opponents || 0) + (summary.opponents || 0);
    c.botsFaced = (c.botsFaced || 0) + (summary.bots || 0);
    saveProgress(progress);
    return progress.career;
  }
  function saveProgress(progress) {
    try { localStorage.setItem('turbofoot-progress', JSON.stringify(progress)); } catch (e) {}
  }
  function ensureDay(progress) {
    const day = today();
    if (progress.day !== day) {
      progress.day = day;
      progress.stats = {};
      progress.done = [false, false, false];
      progress.hubStats = {};
      progress.hubDone = [false, false, false];
      progress.shopDay = '';
      progress.shopIds = [];
      saveProgress(progress);
    }
    return progress;
  }
  function rollDailyShop(progress) {
    ensureDay(progress);
    const day = today();
    const key = playerKey();
    if (
      progress.shopDay === day &&
      progress.shopKey === key &&
      Array.isArray(progress.shopIds) &&
      progress.shopIds.length
    ) {
      return progress.shopIds.map((id) => LOOT.find((i) => i.id === id)).filter(Boolean);
    }
    const rng = mulberry32(hashSeed(day + '|' + key));
    const pool = LOOT.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    const unowned = pool.filter((i) => !progress.owned.includes(i.id));
    const owned = pool.filter((i) => progress.owned.includes(i.id));
    const picks = [];
    for (const list of [unowned, owned]) {
      for (const item of list) {
        if (picks.length >= 6) break;
        picks.push(item.id);
      }
      if (picks.length >= 6) break;
    }
    progress.shopDay = day;
    progress.shopKey = key;
    progress.shopIds = picks;
    saveProgress(progress);
    return picks.map((id) => LOOT.find((i) => i.id === id)).filter(Boolean);
  }
  function dailyShop(progress) {
    return rollDailyShop(progress);
  }
  function pickDaily(pools, day) {
    const seed = [...day].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 100003, 7);
    return pools.map((pool, i) => pool[(seed + i * 7) % pool.length]);
  }
  function dailyTurboQuests(progress) {
    ensureDay(progress);
    return pickDaily(TURBO_QUESTS, progress.day);
  }
  function dailyHubQuests(progress) {
    ensureDay(progress);
    return pickDaily(HUB_QUESTS, progress.day);
  }
  function trackHub(progress, stat, amount) {
    ensureDay(progress);
    progress.hubStats[stat] = (progress.hubStats[stat] || 0) + (amount || 1);
    const list = dailyHubQuests(progress);
    let gained = null;
    list.forEach(([key, goal], i) => {
      if (!progress.hubDone[i] && (progress.hubStats[key] || 0) >= goal) {
        progress.hubDone[i] = true;
        progress.boxes[i] = (progress.boxes[i] || 0) + 1;
        gained = i;
      }
    });
    saveProgress(progress);
    return gained;
  }
  function lootFor(key, value) {
    const type = ['paint', 'accent', 'rimColor'].includes(key) ? 'color' : key;
    return LOOT.find((i) => i.type === type && i.value === value);
  }
  function unlocked(progress, key, value) {
    if (key === 'shape' && freeShapes.includes(value)) return true;
    if (['paint', 'accent', 'rimColor'].includes(key) && PAINTS.includes(value)) return true;
    if (key === 'flame' && FLAMES.includes(value)) return true;
    if (key === 'country') return true;
    if (key === 'goal' && value === 'classique') return true;
    if (key === 'flag' && value === 'none') return true;
    if (['decal', 'rims', 'spoiler', 'hat', 'front'].includes(key)) {
      const gated = lootFor(key, value);
      return !gated || progress.owned.includes(gated.id);
    }
    const item = lootFor(key, value);
    return !item || progress.owned.includes(item.id);
  }
  function loadCar(progress) {
    const config = { ...BASE };
    try {
      const saved = JSON.parse(localStorage.getItem('turbofoot-car') || '{}');
      for (const k in BASE) {
        if (saved && unlocked(progress, k, saved[k]) && OPTIONS[k][1].some((o) => (Array.isArray(o) ? o[0] : o) === saved[k])) {
          config[k] = saved[k];
        }
      }
    } catch (e) {}
    return config;
  }
  function saveCar(config) {
    try { localStorage.setItem('turbofoot-car', JSON.stringify(config)); } catch (e) {}
  }
  function drawItem(progress, box) {
    const left = LOOT.filter((i) => !progress.owned.includes(i.id));
    if (!left.length) return null;
    let roll = Math.random() * 100, rarity = 0;
    while (rarity < 3 && roll >= ODDS[box][rarity]) { roll -= ODDS[box][rarity]; rarity++; }
    const nearest = Math.min(...left.map((i) => Math.abs(i.rarity - rarity)));
    const pool = left.filter((i) => Math.abs(i.rarity - rarity) === nearest);
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function coinsFromBox(box) {
    return [25, 55, 110][box] || 25;
  }
  function openBox(progress, box) {
    if (!(progress.boxes[box] > 0)) return { ok: false, reason: 'empty' };
    progress.boxes[box]--;
    const coins = coinsFromBox(box);
    progress.coins = (progress.coins || 0) + coins;
    const item = drawItem(progress, box);
    if (item) progress.owned.push(item.id);
    saveProgress(progress);
    return { ok: true, item, coins, rarity: item ? item.rarity : box };
  }
  function canSpinWheel(progress) {
    return progress.wheelDay !== today();
  }
  function spinWheel(progress) {
    if (!canSpinWheel(progress)) return { ok: false, reason: 'already' };
    const index = pickWheelIndex();
    const reward = WHEEL[index];
    progress.wheelDay = today();
    if (reward.type === 'coins') progress.coins = (progress.coins || 0) + reward.amount;
    if (reward.type === 'box') progress.boxes[reward.amount] = (progress.boxes[reward.amount] || 0) + 1;
    saveProgress(progress);
    return { ok: true, index, reward };
  }
  function shopPrice(item) {
    return SHOP_PRICES[item.rarity] || 100;
  }
  function buyItem(progress, itemId) {
    rollDailyShop(progress);
    const item = LOOT.find((i) => i.id === itemId);
    if (!item) return { ok: false, reason: 'missing' };
    if (!(progress.shopIds || []).includes(item.id)) return { ok: false, reason: 'not_today' };
    if (progress.owned.includes(item.id)) return { ok: false, reason: 'owned' };
    const price = shopPrice(item);
    if ((progress.coins || 0) < price) return { ok: false, reason: 'coins' };
    progress.coins -= price;
    progress.owned.push(item.id);
    saveProgress(progress);
    return { ok: true, item, price };
  }

  global.TurboMeta = {
    RARITY, LOOT, OPTIONS, TABS, BASE, BOX_NAMES, PAINTS, FLAMES, LEVELS, WHEEL, SHOP_PRICES,
    loadProgress, saveProgress, loadCar, saveCar, lootFor, unlocked, drawItem,
    today, ensureDay, dailyTurboQuests, dailyHubQuests, trackHub, recordMatch,
    openBox, coinsFromBox, canSpinWheel, spinWheel, shopPrice, buyItem, dailyShop, playerKey,
  };
})(window);
