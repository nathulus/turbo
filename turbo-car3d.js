/* Moteur 3D voiture Turbo — partagé Arcade */
(function (global) {
  function create(THREE) {
    function mesh(geo, material, x = 0, y = 0, z = 0, parent) {
      const m = new THREE.Mesh(geo, material);
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    }
    const gloss = (color, extra = {}) => new THREE.MeshPhongMaterial({ color, shininess: 90, specular: 0x777777, ...extra });
    const glow = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, ...extra });
    function profile(points, width, material, parent, y = 0, x = 0) {
      const shape = new THREE.Shape(points.map((p) => new THREE.Vector2(p[0], p[1])));
      const geo = new THREE.ExtrudeGeometry(shape, { depth: width - 0.16, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 3 });
      geo.translate(0, 0, -(width - 0.16) / 2);
      geo.rotateY(-Math.PI / 2);
      return mesh(geo, material, x, y, 0, parent);
    }
﻿/* voitures */
const SHAPES = { /* profils vus de côté : [z, y] */
  fleche: {label:'Flèche', w:2.0, body:[[-1.9,-.32],[1.75,-.32],[2.05,-.12],[1.9,.02],[.7,.24],[-1.3,.34],[-1.9,.3]], cabin:[[-1.25,.28],[.75,.18],[.05,.74],[-.7,.76]]},
  bloc:   {label:'Costaud', w:2.1, body:[[-1.9,-.32],[1.9,-.32],[2.0,.22],[1.7,.38],[-1.75,.42],[-1.95,.25]], cabin:[[-1.2,.36],[.55,.34],[.2,.88],[-1.0,.9]]},
  dune:   {label:'Dune', w:1.75, body:[[-1.7,-.25],[1.5,-.32],[2.0,-.05],[1.2,.2],[-1.4,.24],[-1.85,.05]], cabin:[[-.95,.18],[.65,.16],[.15,.92],[-.55,.95]]},
  pickup: {label:'Pick-up', w:2.0, body:[[-1.95,-.3],[1.9,-.3],[2.0,.15],[1.6,.3],[-1.95,.28]], cabin:[[-.2,.26],[1.15,.26],[.8,.9],[-.15,.92]],
    extra:(box,m) => { for (const x of [-.92,.92]) box(.12,.28,1.6, m.paint, x,.42,-1.1); box(1.9,.28,.12, m.paint, 0,.42,-1.9); box(1.2,.35,.7, m.accent, 0,.42,-1.15); }},
  fourgon:{label:'Fourgon', w:2.05, body:[[-1.95,-.3],[1.95,-.3],[2.0,.1],[1.6,.28],[-1.95,.3]], cabin:[[-1.9,.28],[1.35,.28],[.9,1.15],[-1.85,1.15]],
    extra:(box,m) => { for (const x of [-.76,.76]) box(.06,.5,1.7, m.paint, x,.72,-.9); }},
  taxi:   {label:'Taxi', w:2.0, body:[[-1.9,-.3],[1.9,-.3],[2.0,.08],[1.3,.25],[-1.9,.3]], cabin:[[-1.25,.28],[.8,.24],[.35,.82],[-.8,.84]],
    extra:(box,m) => { box(.7,.26,.35, m.light, 0,1.05,-.2); for (const x of [-1.03,1.03]) for (let i=0;i<8;i++) box(.05,.14,.22, i%2 ? m.dark : m.accent, x,.02,-.9+i*.22); }},
  retro:  {label:'Rétro', w:1.9, body:[[-1.9,-.22],[-1.5,-.32],[1.6,-.32],[2.05,-.08],[1.75,.28],[.9,.34],[-1.2,.3],[-1.85,.12]], cabin:[[-1.2,.28],[.55,.3],[.2,.82],[-.3,.94],[-.85,.78]],
    extra:(box,m) => { box(1.7,.1,.14, m.chrome, 0,-.2,2.1); box(.8,.2,.08, m.chrome, 0,.04,2.02); }},
  patrouille:{label:'Patrouille', w:2.05, body:[[-1.9,-.3],[1.9,-.3],[2.02,.1],[1.2,.28],[-1.9,.32]], cabin:[[-1.2,.3],[.75,.26],[.3,.8],[-.85,.82]],
    extra:(box,m) => { box(.5,.18,.3, m.red, -.3,1.0,-.25); box(.5,.18,.3, m.blue, .3,1.0,-.25); for (const x of [-.7,.7]) box(.12,.45,.12, m.dark, x,-.05,2.14); box(1.5,.1,.12, m.dark, 0,.08,2.14); }},
  bulle:  {label:'Bulle', w:1.95, body:[[-1.6,-.3],[1.6,-.3],[1.95,-.05],[1.7,.2],[1.0,.34],[-1.0,.34],[-1.7,.2],[-1.9,-.05]], cabin:[[-1.15,.3],[1.0,.3],[.8,.72],[.3,1.0],[-.45,1.02],[-.95,.76]],
    extra:(box,m,ball) => { for (const x of [-.7,.7]) ball(.2, m.light, x,.2,1.7); }},
  glacier:{label:'Glacier', w:2.0, body:[[-1.95,-.3],[1.95,-.3],[2.0,.2],[1.5,.4],[-1.95,.4]], cabin:[[-1.85,.38],[.9,.38],[.65,.98],[-1.8,.98]],
    extra:(box,m,ball) => { box(.18,.5,.18, m.chrome, 0,1.25,-.6); ball(.32, m.pink, 0,1.95,-.6); ball(.24, m.light, 0,2.35,-.6); box(.4,.35,.4, m.wood, 0,1.62,-.6); }},
  blinde: {label:'Blindé', w:2.3, body:[[-1.95,-.35],[1.7,-.35],[2.15,.05],[1.8,.4],[-1.75,.45],[-2.0,.15]], cabin:[[-1.3,.42],[.7,.42],[.35,.78],[-1.05,.8]],
    extra:(box,m,ball) => { ball(.42, m.accent, 0,.86,-.45); box(.18,.18,1.5, m.dark, 0,.98,.35); for (const x of [-1.2,1.2]) box(.14,.3,2.6, m.accent, x,.16,0); }},
  monoplace:{label:'Monoplace', w:1.15, body:[[-1.8,-.3],[1.2,-.3],[2.25,-.18],[2.2,-.08],[.7,.16],[-.9,.34],[-1.8,.28]], cabin:[[-.85,.3],[.35,.18],[-.05,.6],[-.55,.62]],
    extra:(box,m) => { box(2.5,.08,.45, m.accent, 0,-.26,2.1); for (const x of [-.85,.85]){ box(.55,.32,1.5, m.paint, x,-.08,-.25); box(.08,.25,.5, m.paint, x*1.45,-.18,2.1); } }},
  comete: {label:'Comète', w:1.5, body:[[-1.9,-.25],[1.1,-.3],[2.4,-.05],[1.1,.28],[-1.9,.32]], cabin:[[-.5,.26],[1.0,.24],[.55,.66],[0,.7]],
    extra:(box,m,ball) => { box(.08,.8,.8, m.accent, 0,.7,-1.55); for (const x of [-1,1]){ box(.7,.08,.9, m.accent, x*1.0,.05,-1.4); ball(.28, m.chrome, x*.55,.05,-1.8); ball(.12, m.light, x*1.35,.1,-.95); } }},
  buggy: {label:'Buggy', w:1.85, body:[[-1.7,-.28],[1.55,-.28],[1.85,-.05],[1.4,.22],[-1.45,.2],[-1.75,.0]], cabin:[[-.7,.18],[.55,.16],[.2,.72],[-.45,.74]],
    extra:(box,m) => { for (const x of [-.85,.85]) box(.08,.55,.08, m.chrome, x,.5,-.2); box(1.7,.08,.08, m.chrome, 0,.78,-.2); box(1.2,.2,.7, m.accent, 0,.05,-1.35); }},
  rallye: {label:'Rallye', w:1.9, body:[[-1.85,-.3],[1.7,-.3],[2.0,-.05],[1.55,.26],[.4,.32],[-1.55,.34],[-1.9,.12]], cabin:[[-1.05,.3],[.7,.26],[.25,.86],[-.75,.88]],
    extra:(box,m) => { box(1.5,.12,.35, m.dark, 0,.52,-1.55); for (const x of [-.95,.95]) box(.12,.22,.55, m.accent, x,.05,1.9); }},
  limo: {label:'Limousine', w:2.05, body:[[-2.6,-.28],[2.2,-.28],[2.35,.08],[1.8,.28],[-2.55,.3]], cabin:[[-2.2,.26],[1.4,.24],[1.05,.78],[-2.0,.8]],
    extra:(box,m) => { for (const z of [-.4,.5,1.3]) box(1.85,.04,.08, m.chrome, 0,.55,z); box(.5,.12,.2, m.light, 0,.9,-.6); }},
  kart: {label:'Kart', w:1.55, body:[[-1.35,-.22],[1.2,-.22],[1.45,-.02],[1.1,.18],[-1.15,.2],[-1.4,.0]], cabin:[[-.45,.16],[.35,.14],[.15,.52],[-.3,.54]],
    extra:(box,m) => { box(.7,.08,.55, m.dark, 0,.42,.2); box(.35,.2,.2, m.accent, 0,.28,.85); for (const x of [-.7,.7]) box(.12,.28,.12, m.chrome, x,.2,-1.05); }},
  muscle: {label:'Muscle', w:2.15, body:[[-2.0,-.32],[1.85,-.32],[2.15,-.05],[1.9,.18],[.9,.28],[-1.4,.34],[-2.05,.18]], cabin:[[-1.0,.3],[.55,.24],[.15,.78],[-.7,.82]],
    extra:(box,m) => { box(1.9,.08,.5, m.accent, 0,.05,1.95); box(1.4,.16,.7, m.dark, 0,.22,-1.55); for (const x of [-1.05,1.05]) box(.18,.22,.7, m.paint, x,.05,-1.7); }},
  camion: {label:'Camion', w:2.25, body:[[-2.1,-.35],[1.9,-.35],[2.05,.15],[1.5,.45],[-2.1,.42]], cabin:[[-.15,.42],[1.35,.42],[1.05,1.15],[-.1,1.18]],
    extra:(box,m) => { box(2.0,.55,1.5, m.accent, 0,.7,-1.0); for (const x of [-1.0,1.0]) box(.14,.4,1.4, m.dark, x,.55,-1.0); box(.5,.2,.25, m.light, 0,1.25,.55); }},
  hyper: {label:'Hyper', w:1.7, body:[[-1.85,-.22],[1.3,-.28],[2.35,-.08],[2.15,.12],[.6,.22],[-.9,.34],[-1.85,.28]], cabin:[[-.7,.28],[.55,.18],[.15,.58],[-.45,.62]],
    extra:(box,m,ball) => { box(2.2,.06,.35, m.accent, 0,-.18,2.05); for (const x of [-.95,.95]) box(.55,.1,1.4, m.paint, x,-.05,-.4); ball(.16, m.light, 0,.15,2.2); box(.12,.55,.7, m.accent, 0,.55,-1.55); }},
  ovni: {label:'Ovni', w:2.2, body:[[-1.6,-.15],[1.6,-.15],[1.9,.05],[1.2,.28],[-1.2,.28],[-1.9,.05]], cabin:[[-.55,.26],[.55,.26],[.35,.72],[-.35,.72]],
    extra:(box,m,ball) => { ball(.55, m.chrome, 0,.55,0); for (let i=0;i<6;i++){ const a=i/6*Math.PI*2; ball(.1, m.light, Math.cos(a)*1.15,.05,Math.sin(a)*1.15); } box(.2,.15,.2, m.accent, 0,-.05,0); }}
};
/* drapeaux des pays, dessinés en version simplifiée */
const COUNTRIES = [['fr','France'],['be','Belgique'],['ch','Suisse'],['ca','Canada'],['lu','Luxembourg'],['ma','Maroc'],['dz','Algérie'],['tn','Tunisie'],['sn','Sénégal'],['ci',"Côte d'Ivoire"],['cm','Cameroun'],['ml','Mali'],['es','Espagne'],['pt','Portugal'],['it','Italie'],['de','Allemagne'],['nl','Pays-Bas'],['gb','Royaume-Uni'],['us','États-Unis'],['br','Brésil'],['ar','Argentine'],['jp','Japon']];
function countryCanvas(code){
  const c = document.createElement('canvas'); c.width = 96; c.height = 64;
  const g = c.getContext('2d');
  const box = (color,x,y,w,h) => { g.fillStyle = color; g.fillRect(x,y,w,h); };
  const bg = color => box(color,0,0,96,64);
  const cols = (...list) => list.forEach((col,i) => box(col, i*96/list.length, 0, 96/list.length+1, 64));
  const rows = (...list) => list.forEach((col,i) => box(col, 0, i*64/list.length, 96, 64/list.length+1));
  const disc = (color,x,y,r) => { g.fillStyle = color; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); };
  const star = (color,x,y,r) => { g.fillStyle = color; g.beginPath(); for (let i=0;i<10;i++){ const a = i*Math.PI/5 - Math.PI/2, d = i%2 ? r*.4 : r; g.lineTo(x + Math.cos(a)*d, y + Math.sin(a)*d); } g.fill(); };
  const crescent = (color, under, x) => { disc(color,x,32,15); disc(under,x+5,32,12); };
  const stroke = (color,w,...pts) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); pts.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y)); g.stroke(); };
  ({
    fr:() => cols('#002395','#fff','#ed2939'), be:() => cols('#111','#fdda24','#ef3340'), it:() => cols('#009246','#fff','#ce2b37'),
    ci:() => cols('#f77f00','#fff','#009e60'), ml:() => cols('#14b53a','#fcd116','#ce1126'),
    de:() => rows('#111','#dd0000','#ffce00'), nl:() => rows('#ae1c28','#fff','#21468b'), lu:() => rows('#ed2939','#fff','#51ade5'),
    sn:() => { cols('#00853f','#fdef42','#e31b23'); star('#00853f',48,32,11); },
    cm:() => { cols('#007a5e','#ce1126','#fcd116'); star('#fcd116',48,32,11); },
    ch:() => { bg('#d52b1e'); box('#fff',40,14,16,36); box('#fff',30,24,36,16); },
    ca:() => { bg('#fff'); box('#d80621',0,0,24,64); box('#d80621',72,0,24,64); star('#d80621',48,32,17); box('#d80621',46,40,4,14); },
    ma:() => { bg('#c1272d'); g.strokeStyle = '#006233'; g.lineWidth = 3; g.beginPath(); for (let i=0;i<6;i++){ const a = i*4*Math.PI/5 - Math.PI/2; g.lineTo(48+Math.cos(a)*16, 33+Math.sin(a)*16); } g.stroke(); },
    dz:() => { cols('#006233','#fff'); crescent('#d21034','#fff',46); box('#fff',48,0,0,0); star('#d21034',55,32,7); },
    tn:() => { bg('#e70013'); disc('#fff',48,32,20); crescent('#e70013','#fff',46); star('#e70013',53,32,7); },
    es:() => { bg('#aa151b'); box('#f1bf00',0,16,96,32); },
    pt:() => { bg('#da291c'); box('#046a38',0,0,38,64); disc('#ffe900',38,32,13); disc('#fff',38,32,7); },
    gb:() => { bg('#012169'); stroke('#fff',13,[0,0],[96,64]); stroke('#fff',13,[96,0],[0,64]); stroke('#c8102e',5,[0,0],[96,64]); stroke('#c8102e',5,[96,0],[0,64]); stroke('#fff',22,[48,0],[48,64]); stroke('#fff',22,[0,32],[96,32]); stroke('#c8102e',12,[48,0],[48,64]); stroke('#c8102e',12,[0,32],[96,32]); },
    us:() => { rows(...Array.from({length:13},(_,i) => i%2 ? '#fff' : '#b22234')); box('#3c3b6e',0,0,42,35); for (let i=0;i<4;i++) for (let j=0;j<5;j++) star('#fff',5+j*8,5+i*8.5,3); },
    br:() => { bg('#009c3b'); g.fillStyle = '#ffdf00'; g.beginPath(); [[48,6],[90,32],[48,58],[6,32]].forEach(p => g.lineTo(...p)); g.fill(); disc('#002776',48,32,14); },
    ar:() => { rows('#74acdf','#fff','#74acdf'); disc('#f6b40e',48,32,8); },
    jp:() => { bg('#fff'); disc('#bc002d',48,32,19); }
  })[code]();
  return c;
}

/* accessoires : posés sur le toit (y = 0) ou à l'avant */
const HATS = [['none','Aucun'],['couronne','👑 Couronne'],['casquette','🧢 Casquette'],['hautdeforme','🎩 Haut-de-forme'],['fete','🥳 Chapeau de fête'],['cowboy','🤠 Cow-boy'],['noel','🎅 Bonnet'],['cornes','😈 Cornes'],['aureole','😇 Auréole'],['casque','🎧 Casque audio'],['helice','🚁 Hélice'],['noeud','🎀 Nœud'],['diademe','💎 Diadème'],['loup','🐺 Masque loup'],['moto','🏍️ Casque moto'],['blanc','🎩 Chapeau blanc'],['antenne','📡 Antenne'],['prop','🌀 Hélice top'],['beret','🪖 Béret'],['sombrero','👒 Sombrero'],['citrouille','🎃 Citrouille'],['pieuvre','🐙 Pieuvre'],['casquetteblanche','🧢 Casquette blanche'],['tiare','👑 Tiare']];
const FRONTS = [['none','Aucun'],['lunettes','🕶 Lunettes'],['moustache','🥸 Moustache'],['neznez','🔴 Nez rouge'],['sourire','😀 Sourire'],['bandeau','🩹 Bandeau'],['visiere','🥽 Visière'],['dents','🦷 Dents'],['masque','🎭 Masque'],['narines','🐽 Nez']];
function hatModel(kind){
  const g = new THREE.Group();
  const add = (geo, color, x=0, y=0, z=0) => mesh(geo, gloss(color), x,y,z, g);
  const cyl = (top, bottom, h, color, y) => add(new THREE.CylinderGeometry(top,bottom,h,24), color, 0,y,0);
  const ball = (radius, color, x,y,z) => add(new THREE.SphereGeometry(radius,16,12), color, x,y,z);
  const cube = (w,h,d,color,x,y,z) => add(new THREE.BoxGeometry(w,h,d), color, x,y,z);
  const dome = (radius, color) => add(new THREE.SphereGeometry(radius,24,12,0,Math.PI*2,0,Math.PI/2), color);
  const ring = (radius, tube, color, y) => { const m = add(new THREE.TorusGeometry(radius,tube,8,32), color, 0,y,0); m.rotation.x = Math.PI/2; return m; };
  if (kind === 'couronne'){
    add(new THREE.CylinderGeometry(.46,.42,.24,24,1,true), 0xffc400, 0,.12,0).material.side = THREE.DoubleSide;
    for (let i=0;i<7;i++){ const a = i/7*Math.PI*2, x = Math.cos(a)*.43, z = Math.sin(a)*.43;
      add(new THREE.ConeGeometry(.12,.32,8), 0xffc400, x,.4,z); ball(.06, i%2 ? 0xe0283c : 0x1668e8, x,.58,z); }
  } else if (kind === 'casquette'){
    dome(.48, 0xe0283c); cube(.62,.07,.55, 0xe0283c, 0,.04,.62); ball(.08, 0xffffff, 0,.49,0);
  } else if (kind === 'hautdeforme'){
    cyl(.62,.62,.06, 0x15171d, .03); cyl(.38,.36,.7, 0x15171d, .4); cyl(.375,.37,.14, 0xe0283c, .14);
  } else if (kind === 'fete'){
    add(new THREE.ConeGeometry(.36,.85,24), 0x7b3fe4, 0,.43,0); ring(.25,.04,0xffc400,.25); ring(.14,.035,0x00b8d4,.52); ball(.11, 0xff40d0, 0,.9,0);
  } else if (kind === 'cowboy'){
    cyl(.72,.72,.06, 0x8a5a2b, .03); cyl(.3,.4,.42, 0x8a5a2b, .27); cyl(.39,.4,.09, 0x3b2412, .12);
  } else if (kind === 'noel'){
    add(new THREE.ConeGeometry(.42,.8,24), 0xd61f2c, 0,.45,0); ring(.4,.11,0xffffff,.08); ball(.13, 0xffffff, 0,.9,0);
  } else if (kind === 'cornes'){
    for (const x of [-1,1]) add(new THREE.ConeGeometry(.16,.6,12), 0xd61f2c, x*.42,.26,0).rotation.z = -x*.5;
  } else if (kind === 'aureole'){
    ring(.45,.06,0xffe45c,.55).material = glow(0xffe45c);
  } else if (kind === 'casque'){
    add(new THREE.TorusGeometry(.55,.07,8,32,Math.PI), 0x15171d);
    for (const x of [-.55,.55]) cube(.22,.34,.34, 0x00b8d4, x,.08,0);
  } else if (kind === 'helice'){
    dome(.36, 0x22a85a); cyl(.04,.04,.3, 0x9aa3b2, .48); cube(1.2,.04,.16, 0xffc400, 0,.64,0); cube(.16,.04,1.2, 0xe0283c, 0,.65,0);
  } else if (kind === 'noeud'){
    for (const x of [-1,1]) add(new THREE.ConeGeometry(.26,.52,16), 0xff40a0, x*.28,.24,0).rotation.z = x*Math.PI/2;
    ball(.13, 0xff40a0, 0,.24,0);
  } else if (kind === 'diademe'){
    ring(.42,.05,0xffe45c,.2); for (let i=0;i<5;i++){ const a=i/5*Math.PI*2; ball(.07, i%2?0x4c9bff:0xffc400, Math.cos(a)*.42,.32,Math.sin(a)*.42); }
  } else if (kind === 'loup'){
    cube(.9,.45,.55, 0x1a1a1a, 0,.22,0); for (const x of [-.22,.22]) ball(.12, 0xff3030, x,.24,.28); cube(.35,.12,.2, 0x333, 0,.08,.28);
  } else if (kind === 'moto'){
    dome(.5, 0x1a2233); cube(.55,.18,.45, 0x1a2233, 0,.05,.35); ball(.08, 0x30c8ff, 0,.42,.2); for (const x of [-.35,.35]) cube(.08,.2,.25, 0xffc400, x,.18,.2);
  } else if (kind === 'blanc'){
    /* Topper blanc façon Rocket League */
    cyl(.82,.82,.05, 0xf7f8fc, .03); cyl(.34,.42,.48, 0xf7f8fc, .3); cyl(.44,.44,.07, 0xe4e8f0, .1);
    cube(.55,.06,.55, 0xf0f2f6, 0,.08,.55);
  } else if (kind === 'antenne'){
    cyl(.03,.03,1.1, 0x9aa3b2, .55); ball(.12, 0xff3050, 0,1.15,0);
  } else if (kind === 'prop'){
    cyl(.04,.04,.55, 0x9aa3b2, .35); cube(1.1,.05,.16, 0xf2f4f8, 0,.62,0); cube(.16,.05,1.1, 0xf2f4f8, 0,.63,0);
  } else if (kind === 'beret'){
    cyl(.55,.62,.12, 0x1a1a1a, .08); ball(.42, 0x1a1a1a, 0,.18,0); cube(.12,.08,.2, 0xe0283c, 0,.28,.35);
  } else if (kind === 'sombrero'){
    cyl(1.05,1.05,.05, 0xd4a017, .03); cyl(.32,.55,.42, 0xd4a017, .28); cyl(.55,.55,.1, 0xc23a24, .12);
  } else if (kind === 'citrouille'){
    ball(.55, 0xe8641c, 0,.35,0); cyl(.06,.08,.28, 0x2f5b34, .72); cube(.35,.12,.08, 0x1a1a1a, 0,.42,.48); cube(.12,.08,.08, 0x1a1a1a, -.18,.28,.5); cube(.12,.08,.08, 0x1a1a1a, .18,.28,.5);
  } else if (kind === 'pieuvre'){
    ball(.42, 0xb026ff, 0,.28,0); for (let i=0;i<6;i++){ const a=i/6*Math.PI*2; const t=add(new THREE.CylinderGeometry(.06,.1,.55,8), 0x9a1fe0, Math.cos(a)*.35, .05, Math.sin(a)*.35); t.rotation.z = Math.cos(a)*.7; t.rotation.x = Math.sin(a)*.7; }
    for (const x of [-.16,.16]) ball(.08, 0xffffff, x,.4,.3); for (const x of [-.16,.16]) ball(.04, 0x111, x,.4,.36);
  } else if (kind === 'casquetteblanche'){
    dome(.5, 0xf4f6fa); cube(.7,.08,.62, 0xf4f6fa, 0,.05,.68); cube(.55,.05,.1, 0x4c9bff, 0,.12,.2);
  } else if (kind === 'tiare'){
    ring(.4,.045,0xffe45c,.22); for (let i=0;i<8;i++){ const a=i/8*Math.PI*2; add(new THREE.ConeGeometry(.07,.28,6), 0xffe45c, Math.cos(a)*.4, .42, Math.sin(a)*.4); ball(.045, i%2?0x4c9bff:0xff40d0, Math.cos(a)*.4, .58, Math.sin(a)*.4); }
  }
  return g;
}
function addAccessories(body, cfg, shape){
  const top = Math.max(...shape.cabin.map(p => p[1]));
  const roof = shape.cabin.filter(p => p[1] > top - .16).map(p => p[0]);
  const lift = {taxi:.24, patrouille:.18, blinde:.46, camion:.55, limo:.1, ovni:.35}[cfg.shape] || 0;
  if (cfg.hat && cfg.hat !== 'none'){
    const hat = hatModel(cfg.hat);
    hat.position.set(0, top + .09 + lift, cfg.shape === 'glacier' ? .25 : (cfg.shape === 'ovni' ? 0 : (Math.min(...roof) + Math.max(...roof))/2));
    body.add(hat);
  }
  if (cfg.front === 'lunettes'){
    for (const x of [-.4,.4]) mesh(new THREE.BoxGeometry(.6,.3,.08), gloss(0x050505,{shininess:200, specular:0xffffff}), x,.2,2.14, body);
    mesh(new THREE.BoxGeometry(.24,.07,.08), gloss(0xffc400), 0,.28,2.14, body);
  } else if (cfg.front === 'moustache'){
    for (const x of [-1,1]){
      const half = mesh(new THREE.SphereGeometry(.2,16,12), gloss(0x3b2412), x*.3,-.1,2.12, body);
      half.scale.set(2,.65,.6); half.rotation.z = x*.25;
    }
  } else if (cfg.front === 'neznez') mesh(new THREE.SphereGeometry(.24,16,12), gloss(0xff2030), 0,.02,2.18, body);
  else if (cfg.front === 'sourire'){
    const smile = mesh(new THREE.TorusGeometry(.35,.07,8,24,Math.PI), gloss(0x15171d), 0,-.12,2.12, body);
    smile.rotation.x = Math.PI; smile.rotation.z = Math.PI;
  }   else if (cfg.front === 'bandeau'){
    mesh(new THREE.BoxGeometry(1.2,.16,.1), gloss(0xe0283c), 0,.35,2.05, body);
    mesh(new THREE.BoxGeometry(.2,.2,.12), gloss(0xffc400), 0,.35,2.08, body);
  } else if (cfg.front === 'visiere'){
    mesh(new THREE.BoxGeometry(1.35,.22,.14), gloss(0x050505,{shininess:200,specular:0xffffff}), 0,.42,2.0, body);
  } else if (cfg.front === 'dents'){
    for (let i=-2;i<=2;i++) mesh(new THREE.BoxGeometry(.16,.22,.1), gloss(0xf5f5f5), i*.22,-.05,2.16, body);
  } else if (cfg.front === 'masque'){
    mesh(new THREE.BoxGeometry(1.2,.55,.12), gloss(0x1a1a1a), 0,.18,2.05, body);
    for (const x of [-.28,.28]) mesh(new THREE.BoxGeometry(.28,.18,.08), gloss(0xff3030,{emissive:0xff3030,emissiveIntensity:.4}), x,.22,2.12, body);
  } else if (cfg.front === 'narines'){
    for (const x of [-.18,.18]) mesh(new THREE.SphereGeometry(.14,12,10), gloss(0xff8fc0), x,-.05,2.2, body);
  }
}

function flagTexture(kind){
  const c = document.createElement('canvas'); c.width = 96; c.height = 64;
  const g = c.getContext('2d');
  const fill = (color, x=0, y=0, w=96, h=64) => { g.fillStyle = color; g.fillRect(x,y,w,h); };
  const sign = (text, color) => { g.fillStyle = color; g.font = '48px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text,48,34); };
  if (kind === 'damier') for (let i=0;i<6;i++) for (let j=0;j<4;j++) fill((i+j)%2 ? '#111' : '#fff', i*16, j*16, 16, 16);
  else if (kind === 'tricolore') ['#1a3fa0','#fff','#e0283c'].forEach((col,i) => fill(col, i*32, 0, 32, 64));
  else if (kind === 'arcenciel') ['#e0283c','#f07818','#ffc400','#22a85a','#1668e8','#7b3fe4'].forEach((col,i) => fill(col, 0, i*64/6, 96, 11));
  else if (kind === 'flamme') ['#3a0a0a','#ff4a00','#ffc400'].forEach((col,i) => fill(col, 0, i*64/3, 96, 22));
  else {
    const pack = {coeur:['#fff','♥','#e0283c'], etoile:['#16245c','★','#ffc400'], eclair:['#15171d','ϟ','#ffe020'], pirate:['#111','☠','#fff'], couronne:['#7b1030','♛','#ffd040'], lune:['#0b1a33','☾','#e8f1ff'], dragon:['#1a0a28','⚔','#39ff14'], crane:['#111','☠','#ff3050']};
    const [bg, text, color] = pack[kind] || ['#222','?', '#fff'];
    fill(bg); sign(text, color);
  }
  return new THREE.CanvasTexture(c);
}
function buildCar(body, cfg, team){
  body.clear();
  const shape = SHAPES[cfg.shape] || SHAPES.fleche, half = shape.w/2;
  const paint = gloss(cfg.paint), accent = gloss(cfg.accent), dark = gloss(0x14161c);
  const glass = gloss(0x0b1c33, {shininess:200, specular:0xaaccff});
  profile(shape.body, shape.w, paint, body);
  profile(shape.cabin, shape.w*.72, glass, body);
  const [rearTop, frontTop] = [shape.cabin[3], shape.cabin[2]];
  const roofLen = frontTop[0] - rearTop[0];
  mesh(new THREE.BoxGeometry(shape.w*.74, .1, roofLen+.1), paint, 0, (rearTop[1]+frontTop[1])/2+.05, (rearTop[0]+frontTop[0])/2, body);
  if (cfg.decal && cfg.decal !== 'none'){
    const top = shape.body.slice(2);
    const band = top.concat(top.slice().reverse().map(p => [p[0], p[1]-.1]));
    if (cfg.decal === 'checker'){
      for (let i=0;i<5;i++) for (const x of [-.35,.35]) mesh(new THREE.BoxGeometry(.22,.05,.28), i%2?accent:dark, x, (rearTop[1]+frontTop[1])/2+.12, rearTop[0]+.2+i*.35, body);
    } else if (cfg.decal === 'arrows'){
      for (let i=0;i<4;i++) mesh(new THREE.BoxGeometry(.5,.05,.18), accent, 0, (rearTop[1]+frontTop[1])/2+.12, rearTop[0]+.25+i*.4, body);
    } else if (cfg.decal === 'hex'){
      for (const x of [-.4,0,.4]) mesh(new THREE.BoxGeometry(.28,.05, roofLen*.7), accent, x, (rearTop[1]+frontTop[1])/2+.12, (rearTop[0]+frontTop[0])/2, body);
    } else {
      for (const x of cfg.decal === 'twin' ? [-.3,.3] : [0]){
        const w = cfg.decal === 'twin' ? .24 : .46;
        profile(band, w, accent, body, .06, x);
        mesh(new THREE.BoxGeometry(w, .04, roofLen), accent, x, (rearTop[1]+frontTop[1])/2+.11, (rearTop[0]+frontTop[0])/2, body);
      }
    }
  }
  for (const x of [-1,1]){
    mesh(new THREE.BoxGeometry(.16,.2,2.2), accent, x*(half+.02), -.24, 0, body);          /* bas de caisse */
    mesh(new THREE.BoxGeometry(.42,.13,.1), glow(0xfff6c8), x*(half-.38), -.07, 2.04, body);   /* phares */
    mesh(new THREE.BoxGeometry(.46,.12,.1), glow(0xff2030), x*(half-.38), .12, -1.96, body);   /* feux */
    const pipe = mesh(new THREE.CylinderGeometry(.13,.13,.35,12), gloss(0x9aa3b2), x*.45, -.18, -1.98, body);
    pipe.rotation.x = Math.PI/2;
  }
  mesh(new THREE.BoxGeometry(shape.w*.9,.12,.35), dark, 0, -.3, 1.92, body);
  if (cfg.spoiler && cfg.spoiler !== 'none'){
    if (cfg.spoiler === 'wing'){
      for (const x of [-.75,.75]) mesh(new THREE.BoxGeometry(.12,.7,.18), dark, x, .55, -1.55, body);
      mesh(new THREE.BoxGeometry(shape.w+.4,.08,.7), accent, 0, .95, -1.55, body);
      for (const x of [-1,1]) mesh(new THREE.BoxGeometry(.1,.35,.7), paint, x*(half+.18), .95, -1.55, body);
    } else {
      const h = cfg.spoiler === 'high' ? .95 : .58;
      for (const x of [-.7,.7]) mesh(new THREE.BoxGeometry(.1, h-.25, .22), dark, x, (h+.25)/2, -1.65, body);
      mesh(new THREE.BoxGeometry(shape.w+.25,.09,.52), accent, 0, h, -1.72, body);
      for (const x of [-1,1]) mesh(new THREE.BoxGeometry(.08,.28,.56), paint, x*(half+.14), h, -1.72, body);
    }
  }
  const wheels = [], pivots = [];
  const tire = new THREE.CylinderGeometry(.5,.5,.42,24); tire.rotateZ(Math.PI/2);
  const rim = gloss(cfg.rimColor);
  for (const x of [-1,1]) for (const z of [-1.25,1.3]){
    const pivot = new THREE.Group(); pivot.position.set(x*1.17, -.3, z); body.add(pivot);
    const spin = new THREE.Group(); pivot.add(spin);
    mesh(tire, gloss(0x101014,{shininess:10, specular:0x222222}), 0,0,0, spin);
    const hub = mesh(new THREE.TorusGeometry(.32,.045,8,24), rim, x*.22,0,0, spin); hub.rotation.y = Math.PI/2;
    if (cfg.rims === 'disc'){
      const d = mesh(new THREE.CylinderGeometry(.3,.3,.04,24), rim, x*.22,0,0, spin); d.rotation.z = Math.PI/2;
      mesh(new THREE.BoxGeometry(.05,.1,.44), dark, x*.24,0,0, spin);
    } else if (cfg.rims === 'cross'){
      mesh(new THREE.BoxGeometry(.08,.55,.08), rim, x*.22,0,0, spin);
      mesh(new THREE.BoxGeometry(.08,.08,.55), rim, x*.22,0,0, spin);
    } else if (cfg.rims === 'turbo'){
      for (let i=0;i<7;i++){
        const arm = new THREE.Group(); arm.rotation.x = i/7*Math.PI*2; spin.add(arm);
        mesh(new THREE.BoxGeometry(.06,.3,.14), rim, x*.22,.16,0, arm);
      }
      const hub = mesh(new THREE.CylinderGeometry(.12,.12,.06,16), dark, x*.22,0,0, spin); hub.rotation.z = Math.PI/2;
    } else {
      const n = cfg.rims === 'star' ? 5 : 12;
      for (let i=0;i<n;i++){
        const arm = new THREE.Group(); arm.rotation.x = i/n*Math.PI*2; spin.add(arm);
        mesh(new THREE.BoxGeometry(.05,.31, n === 5 ? .11 : .035), rim, x*.22,.155,0, arm);
      }
    }
    mesh(new THREE.BoxGeometry(.5,.12,.85), paint, 0,.56,0, pivot);                      /* garde-boue */
    wheels.push(spin); if (z > 0) pivots.push(pivot);
  }
  if (team){
    const under = mesh(new THREE.PlaneGeometry(2.7,4.1), glow(team,{transparent:true, opacity:.35, depthWrite:false}), 0,-.74,0, body);
    under.rotation.x = -Math.PI/2;
  }
  if (shape.extra){
    const m = {paint, accent, dark, chrome:gloss(0xc8d0da,{shininess:200}), light:glow(0xfff2a8), red:glow(0xff2030), blue:glow(0x2060ff), pink:gloss(0xff8fc0), wood:gloss(0xd9a25c)};
    shape.extra((w,h,d,material,x,y,z) => mesh(new THREE.BoxGeometry(w,h,d), material, x,y,z, body), m,
      (radius,material,x,y,z) => mesh(new THREE.SphereGeometry(radius,16,12), material, x,y,z, body));
  }
  let flag = null;
  if (cfg.flag && cfg.flag !== 'none'){
    mesh(new THREE.CylinderGeometry(.035,.035,1.7,8), dark, -.8,1.05,-1.6, body);
    flag = new THREE.Group(); flag.position.set(-.8,1.6,-1.6); flag.rotation.y = .9; body.add(flag);
    mesh(new THREE.PlaneGeometry(1.05,.7), new THREE.MeshBasicMaterial({map:flagTexture(cfg.flag), side:THREE.DoubleSide}), 0,0,-.54, flag).rotation.y = Math.PI/2;
  }
  let country = null;
  if (cfg.country && cfg.country !== 'none'){
    mesh(new THREE.CylinderGeometry(.04,.04,2.3,8), dark, .95,1.35,-1.75, body);
    country = new THREE.Group(); country.position.set(.95,2.1,-1.75); country.rotation.y = .9; body.add(country);
    mesh(new THREE.PlaneGeometry(1.05,.7), new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(countryCanvas(cfg.country)), side:THREE.DoubleSide}), 0,0,-.54, country).rotation.y = Math.PI/2;
  }
  addAccessories(body, cfg, shape);
  body.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = true; });
  const flame = new THREE.Group(); flame.position.set(0,-.15,-2.15); body.add(flame);
  for (const [radius, len, color, opacity] of [[.36,1.9,cfg.flame,.6],[.18,1.1,0xffffff,.9]]){
    const cone = mesh(new THREE.ConeGeometry(radius,len,12), glow(color,{transparent:true, opacity, depthWrite:false}), 0,0,-len/2, flame);
    cone.rotation.x = -Math.PI/2;
  }
  flame.visible = false;
  return {flame, wheels, pivots, flag, country, color:new THREE.Color(cfg.flame)};
}

    return { buildCar };
  }

  function mount(el, getConfig) {
    if (!global.THREE) throw new Error('THREE manquant');
    const THREE = global.THREE;
    const { buildCar } = create(THREE);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a1024);
    scene.add(new THREE.HemisphereLight(0xdde8ff, 0x202030, 0.9));
    for (const [x, y, z, color, power] of [
      [6, 9, 6, 0xffffff, 0.8],
      [-8, 4, -5, 0x4c9bff, 0.9],
      [8, 3, -6, 0xff8a20, 0.5],
    ]) {
      const lamp = new THREE.DirectionalLight(color, power);
      lamp.position.set(x, y, z);
      scene.add(lamp);
    }
    function mesh(geo, material, x = 0, y = 0, z = 0, parent = scene) {
      const m = new THREE.Mesh(geo, material);
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    }
    const gloss = (color, extra = {}) => new THREE.MeshPhongMaterial({ color, shininess: 90, specular: 0x777777, ...extra });
    const glow = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, ...extra });
    mesh(new THREE.CylinderGeometry(3.6, 3.9, 0.35, 24), gloss(0x1b2645), 0, -0.98, 0, scene);
    const halo = mesh(new THREE.TorusGeometry(3.65, 0.05, 6, 32), glow(0x4c9bff), 0, -0.8, 0, scene);
    halo.rotation.x = Math.PI / 2;
    const grid = new THREE.GridHelper(40, 16, 0x2c3f70, 0x1a2548);
    grid.position.y = -1.15;
    scene.add(grid);
    const model = new THREE.Group();
    scene.add(model);
    model.rotation.y = 0.7;
    const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
    const ren = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25));
    el.appendChild(ren.domElement);
    let dirty = true;
    function resize() {
      const w = Math.max(1, el.clientWidth || 320);
      const h = Math.max(1, el.clientHeight || 220);
      ren.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      cam.position.set(0, 3.2, Math.max(11, 14 * (h / w)));
      cam.lookAt(0, -0.1, 0);
      dirty = true;
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    function dress(cfg) {
      const body = new THREE.Group();
      while (model.children.length) {
        const child = model.children[0];
        model.remove(child);
        child.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material.dispose();
          }
        });
      }
      model.add(body);
      const base = {
        shape: 'fleche', paint: 0x1668e8, accent: 0xf2f4f8, decal: 'stripe', rims: 'star',
        rimColor: 0xf2f4f8, spoiler: 'low', flag: 'none', country: 'none', hat: 'none',
        front: 'none', flame: 0x30c8ff, goal: 'classique',
      };
      buildCar(body, Object.assign(base, cfg || {}));
      dirty = true;
    }
    dress(typeof getConfig === 'function' ? getConfig() : getConfig);
    let drag = null, idle = 0, last = performance.now(), alive = true, visible = true, raf = 0;
    ren.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;cursor:grab';
    ren.domElement.addEventListener('pointerdown', (e) => {
      drag = e.clientX;
      ren.domElement.setPointerCapture(e.pointerId);
      dirty = true;
    });
    ren.domElement.addEventListener('pointerup', () => { drag = null; });
    ren.domElement.addEventListener('pointermove', (e) => {
      if (drag == null) return;
      model.rotation.y += (e.clientX - drag) * 0.01;
      drag = e.clientX;
      idle = 0;
      dirty = true;
    });
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => {
          visible = entries.some((e) => e.isIntersecting && e.intersectionRatio > 0.05);
          if (visible) dirty = true;
        }, { threshold: [0, 0.05, 0.2] })
      : null;
    if (io) io.observe(el);
    function onVis() {
      if (!document.hidden) dirty = true;
    }
    document.addEventListener('visibilitychange', onVis);
    function loop(t) {
      if (!alive) return;
      raf = requestAnimationFrame(loop);
      if (document.hidden || !visible) return;
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      idle += dt;
      if (drag == null && idle > 1.2) {
        model.rotation.y += 0.28 * dt;
        dirty = true;
      }
      if (!dirty) return;
      dirty = false;
      ren.render(scene, cam);
    }
    raf = requestAnimationFrame(loop);
    return {
      update(cfg) { dress(cfg); },
      destroy() {
        alive = false;
        cancelAnimationFrame(raf);
        ro.disconnect();
        if (io) io.disconnect();
        document.removeEventListener('visibilitychange', onVis);
        scene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material.dispose();
          }
        });
        ren.dispose();
        if (ren.domElement.parentNode) ren.domElement.parentNode.removeChild(ren.domElement);
      },
    };
  }

  global.TurboCar3D = { mount };
})(window);
