// Every building the player puts up, in Bastion colours and Greco-Roman style.
//
// Each one starts from the game's own model, so doors, windows, night lights, moving parts and the places where people sit and
// work stay exactly where the game expects them. Its surfaces are repainted, and the architecture is then set out from its
// own layout: tiled gables with pediments on the roofs, columns where posts stood, pilasters that keep clear of doors and
// windows, bronze cornices, and shields.
import { healer } from './medic.js';
import { AS_ONE, LOOSE, NAMES, SMALL } from './structure-list.js';

const S = 256, TAU = Math.PI * 2, HALF = Math.PI / 2;
const INK = { marble: [214, 203, 180], basalt: [62, 63, 74], bronze: [186, 134, 48], red: [158, 34, 30], iron: [52, 54, 63] };
const hex = ([r, g, b], k = 1) => `rgb(${r * k | 0},${g * k | 0},${b * k | 0})`;

// ---- Surfaces. Each is painted once and copied, which is far quicker than the game's own worn-metal painting.
const seeded = n => () => (n = Math.imul(n, 1664525) + 1013904223 >>> 0) / 4294967296;
function sheet(draw, grain = 10) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }), r = seeded(77);
  draw(g, r);
  const d = g.getImageData(0, 0, S, S), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const n = (r() - .5) * grain; a[i] += n; a[i + 1] += n; a[i + 2] += n; }
  g.putImageData(d, 0, 0); return c;
}
const blocks = (ink, rows, line, vary) => (g, r) => {
  const h = S / rows; g.fillStyle = hex(ink, .72); g.fillRect(0, 0, S, S);
  for (let j = 0; j < rows; j++) for (let x = j % 2 ? -h : 0; x < S; x += h * 2) {
    g.fillStyle = hex(ink, 1 - vary / 2 + r() * vary); g.fillRect(x + line, j * h + line, h * 2 - line * 2, h - line * 2);
    g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x + line, j * h + line, h * 2 - line * 2, 2);
  }
};
const PAINT = {
  marble: () => sheet(blocks(INK.marble, 6, 1.5, .14), 9),
  basalt: () => sheet(blocks(INK.basalt, 6, 1.5, .22), 8),
  brick: () => sheet(blocks([142, 66, 46], 14, 1.2, .3), 12),
  column: () => sheet(g => { for (let x = 0; x < S; x++) { const k = .80 + .22 * Math.abs(Math.sin(x / S * Math.PI * 12)); g.fillStyle = hex(INK.marble, k); g.fillRect(x, 0, 1, S); } }, 6),
  plain: () => sheet(g => { g.fillStyle = hex([224, 214, 192]); g.fillRect(0, 0, S, S); g.fillStyle = 'rgba(120,100,70,.18)'; g.fillRect(0, S - 26, S, 26); g.fillRect(0, 0, S, 8); }, 8),
  tiles: () => sheet((g, r) => {
    g.fillStyle = '#4a1512'; g.fillRect(0, 0, S, S); const w = S / 16, h = S / 10;
    for (let j = 0; j < 10; j++) for (let i = 0; i < 16; i++) {
      const k = .78 + r() * .34, f = g.createLinearGradient(i * w, 0, (i + 1) * w, 0); f.addColorStop(0, hex([112, 30, 26], k)); f.addColorStop(.45, hex([164, 50, 40], k)); f.addColorStop(1, hex([120, 32, 27], k));
      g.fillStyle = f; g.fillRect(i * w + .5, j * h, w - 1, h - 2.5); g.fillStyle = 'rgba(20,4,4,.45)'; g.fillRect(i * w, (j + 1) * h - 3.5, w, 3.5);
    }
  }, 12),
  bronze: () => sheet(g => { const f = g.createLinearGradient(0, 0, 0, S); f.addColorStop(0, '#d9a545'); f.addColorStop(.5, '#b07c2a'); f.addColorStop(1, '#8b5f1e'); g.fillStyle = f; g.fillRect(0, 0, S, S); }, 14),
  iron: () => sheet((g, r) => { g.fillStyle = hex(INK.iron); g.fillRect(0, 0, S, S); for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(150,160,190,${.04 + r() * .06})`; g.fillRect(0, r() * S, S, 2 + r() * 10); } }, 10),
  plate: () => sheet(g => { g.fillStyle = '#2b2c36'; g.fillRect(0, 0, S, S); g.strokeStyle = '#b98832'; g.lineWidth = 7; g.strokeRect(9, 9, S - 18, S - 18); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(16, 16, S - 32, 80); }, 9),
  pavers: () => sheet((g, r) => { g.fillStyle = '#80735e'; g.fillRect(0, 0, S, S); for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { g.fillStyle = hex((i + j) % 2 ? [178, 164, 138] : [160, 146, 122], .92 + r() * .16); g.fillRect(i * 51.2 + 1.5, j * 51.2 + 1.5, 48.2, 48.2); } }, 12),
  timber: () => sheet((g, r) => { g.fillStyle = '#5d3d24'; g.fillRect(0, 0, S, S); for (let j = 0; j < 8; j++) { g.fillStyle = hex([104, 68, 40], .8 + r() * .35); g.fillRect(0, j * 32 + 1.5, S, 29); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(30,14,4,.18)'; g.fillRect(r() * S, j * 32 + 3 + r() * 24, 30 + r() * 90, 1.6); } } }, 10),
  clay: () => sheet(g => { g.fillStyle = '#a9552f'; g.fillRect(0, 0, S, S); g.fillStyle = '#1e1613'; g.fillRect(0, 74, S, 12); g.fillRect(0, 150, S, 7); for (let x = 0; x < S; x += 32) { g.fillRect(x + 6, 100, 5, 38); g.fillRect(x + 6, 100, 22, 5); g.fillRect(x + 23, 100, 5, 24); g.fillRect(x + 14, 119, 14, 5); } }, 9),
  canvas: () => sheet((g, r) => { g.fillStyle = '#e9e1cd'; g.fillRect(0, 0, S, S); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${r() < .5 ? '120,96,60' : '255,255,255'},.06)`; g.fillRect(r() * S, 0, 3 + r() * 14, S); } }, 9),
  medical: () => sheet(g => healer(g), 5),
  ember: () => sheet(g => { g.fillStyle = '#ff4a26'; g.fillRect(0, 0, S, S); }, 0),
  black: () => sheet(g => { g.fillStyle = '#0c0d11'; g.fillRect(0, 0, S, S); }, 3),
  door: () => sheet(g => {
    g.fillStyle = '#5c1512'; g.fillRect(0, 0, S, S); g.strokeStyle = '#c08c34'; g.lineWidth = 12; g.strokeRect(6, 6, S - 12, S - 12); g.lineWidth = 6; g.beginPath(); g.moveTo(S / 2, 0); g.lineTo(S / 2, S); g.stroke();
    g.fillStyle = '#d8a748'; for (let j = 0; j < 5; j++) for (const x of [44, 90, 166, 212]) { g.beginPath(); g.arc(x, 34 + j * 47, 8, 0, TAU); g.fill(); }
  }, 8),
  key: () => sheet(g => { // Greek key
    g.fillStyle = '#1b1c24'; g.fillRect(0, 0, S, S); g.strokeStyle = '#c9973a'; g.lineWidth = 6;
    for (let y = 0; y < S; y += 64) { g.fillStyle = '#c9973a'; g.fillRect(0, y + 1, S, 4); for (let x = 0; x < S; x += 64) { g.beginPath(); g.moveTo(x, y + 54); g.lineTo(x + 52, y + 54); g.lineTo(x + 52, y + 16); g.lineTo(x + 16, y + 16); g.lineTo(x + 16, y + 40); g.lineTo(x + 36, y + 40); g.lineTo(x + 36, y + 28); g.stroke(); } }
  }, 8),
  cloth: () => sheet((g, r) => { g.fillStyle = '#8c1b1c'; g.fillRect(0, 0, S, S); for (let i = 0; i < 22; i++) { g.fillStyle = `rgba(${r() < .5 ? '30,0,0' : '255,120,90'},.07)`; g.fillRect(r() * S, 0, 4 + r() * 18, S); } g.fillStyle = '#c08c34'; g.fillRect(0, 0, S, 9); g.fillRect(0, S - 14, S, 14); }, 12),
  stripes: () => sheet(g => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#e4d6b6' : '#961f1f'; g.fillRect(i * 32, 0, 32, S); } g.fillStyle = '#c08c34'; g.fillRect(0, S - 10, S, 10); }, 9),
  sand: () => sheet((g, r) => { g.fillStyle = '#a58f69'; g.fillRect(0, 0, S, S); for (let i = 0; i < 500; i++) { g.fillStyle = r() < .5 ? 'rgba(70,52,30,.12)' : 'rgba(255,240,205,.12)'; g.fillRect(r() * S, r() * S, 2 + r() * 14, 2); } }, 12),
};
const done = {}, surface = name => done[name] ||= PAINT[name]();
let crest = null;
const flag = () => done.flag ||= sheet(g => { g.fillStyle = '#8c1b1c'; g.fillRect(0, 0, S, S); g.strokeStyle = '#c9973a'; g.lineWidth = 12; g.strokeRect(6, 6, S - 12, S - 12); g.drawImage(crest, 42, 30, 172, 190); }, 5);
const shield = () => done.shield ||= sheet(g => { g.fillStyle = '#c9973a'; g.fillRect(0, 0, S, S); g.fillStyle = '#17181f'; g.beginPath(); g.arc(128, 128, 104, 0, TAU); g.fill(); g.translate(128, 128); g.rotate(-HALF); g.drawImage(crest, -78, -88, 156, 170); g.setTransform(1, 0, 0, 1, 0, 0); }, 4);

// ---- Which surface a named part of the game's model gets.
const KEEP = /leaf|shrub|crown$|crops|seedling|beans|algae|pond|spray|film|litBay|cell$|car[AB]?$|cush|lawn|green|foliage|plant|flower|grass|produce|fruit|veg|crop|soil|dirt|earth|mud|water|lamp|glow|flame|ember|lens|screen|solar|glass|window|^win$|pane$|ribbon|clock|cross|holo|cyan|violet|bulb|^lit$|onAir|meat|grain|gravel|^ore|rubble|scrap|menu|machine|^tub$|bloom|butt|round|beacon|amber|bottle|fpane|poster|notice|curtain|ash|goods|sack|ingot|bark|hay|coal|algae|hedge|tree|pool|skin|fur|bread|shelf|racks?|tools|rope|cable|wire|mesh|rubber|tyre|tire|hose|paper|chalk|target|pitch|field|path|ground|stump|logs?$/i;
const RULES = [
  [/^f?roof|shingle|^slate|^top$|^canopy|^shell$|^soffit/i, 'tiles'], [/^flag|^banner|^drape|pennant/i, 'flag'], [/^hazard|^haz$|^band|^stripe|^kerb|^skirt|^fascia/i, 'key'],
  [/^awn|^awning/i, 'stripes'], [/^canvas|^canvA|^tarp|^cloth|^flap|^tent|^net$|^tilt$/i, 'cloth'], [/^door|^shutter/i, 'door'], [/^bag|^sandbag|^split$/i, 'sand'],
  [/^brick|^chimney|^stack$|^furnace/i, 'brick'], [/^wall|^render|^side$|^siding|^stucco|^plaster|^end$|^gable|^hut$|^office|^front$|^inside|^block$|^fpale|^fconc|^stone|^conc|^tower$|^unit$|^panel|^header|^lobby|^corner|^shelter/i, 'wall'],
  [/^pad$|^pave|^slab|^apron|^yard|^plinth|^step|^riser|^footing|^foot$|^floor|^flat$|^base$|^coping|^bay$/i, 'pavers'],
  [/^trim|^ftrim|^frame|^edge|^rim|^ring|^cap$|^lid|^crown|^brass|^bronze|^gold|^emblem|^mark$|^relief|^rail$|^fribs|^plaque/i, 'bronze'],
  [/^armou?r|^plate|^olive|^box$|^cabinet|^body|^hull|^engine|^tank$|^drum|^barrel|^can$|^cab$|^crateOlive|^contOlive|^xfmr|^drab|^chest|^grey|^booth|^shield|^jacket|^mustard/i, 'plate'],
  [/^steel|^iron|^dark|^fdark|^dk$|^post$|^pole|^galv|^pipe|^mast|^leg$|^vent|^louvre|^grate|^grille|^fan$|^fixture|^gun|^fstruct|^skid|^valve|^barrelM|^rebar|^tube|^duct|^grid/i, 'iron'],
];
// Parts of the game's model that are left out because the Bastion builds something else there: sandbags, tyres, chain-link.
const DROP = {
  fobTurret: /^bag/, fobMortarTurretBase: /^bag/, fobMortarPitBase: /^(bag|tyre|tarp)/, fobGunNestBase: /^bag/, def_at_gun_base: /^bag/, fobGunNestHead: /^rag/,
  fobFarmField: /^post$/, colonyFarmPivot: /^post$/, colonyScrapWorks: /^mesh$/, colBSalvageDepot: /^mesh$/, fobGardenBeds: /^(plank|blue)$/, dropPod: /^cap$|^teal$/,
};
const SPINS = /blade|fan|rotor|sail|hub|dish|arm$|^boom$/i;
const MILITARY = /Turret|Sam[SLR]|GunNest|AtGun|at_gun|Mortar|Bunker|fobWall|Gate|Watchtower|Radar|Barrier|Militia|MotorPool|MilGarage|Armory|Army|colonyBarracks|Quonset|Ammo|DrillYard|Muster|Police|Recruit|Weapons|Airbase|^def_|Hesco|Generator|fobBattery|Container|Comms|droneSentry|Searchlight|Floodlight|Procure|deepDrill|RadioMast|RadioTower|LightTower/;
// Models whose surface names mean something else.
const ODD = [
  [/^fob(Landing|Mule)Pad$/, { edge: 'tint', corner: 'pavers', rim: 'tint', ring: 'tint' }, 'tint'], [/^fobShipPad$|^colonyAirbase$/, { pad: 'tint', strip: 'tint' }], [/^fob(Habitat|Battery)$|^enemyBurnBarrel$|^moonHabPod$/, { shell: 'plate' }], [/^deepDrillRig$/, { shell: 'plate', roof: 'plate' }],
  [/^fobFarmField$/, { header: 'bronze', steel: 'bronze', pipe: 'bronze' }], [/^colonyFarmPivot$/, { tower: 'marble', boom: 'bronze', wall: 'marble', tank: 'plate' }], [/^colonyFarmTerrace$/, { stone: 'marble', plank: 'marble' }],
  [/^colonyFarmTunnels$/, { skin: null, steel: 'bronze', board: 'timber', drum: 'clay', box: 'plate' }], [/^fobGreenhouse$/, { skid: 'marble', steel: 'bronze', timber: 'marble', tank: 'clay' }], [/^colonyAlgaeFarm$/, { rack: 'bronze', pad: 'pavers', sign: 'key' }],
  [/^fobGardenBeds$/, { walk: 'pavers', pipe: 'bronze' }], [/^colonyScrapWorks$/, { steel: 'bronze', sign: 'key', post: 'iron', hazard: 'key' }], [/^colBSalvageDepot$/, { galv: 'iron', steel: 'bronze', crane: 'plate', office: 'marble', sign: 'key', block: 'marble', deck: 'pavers', mixed: '=fe' }],
  [/^colonySalvageShed$/, { frame: 'bronze', sign: 'key', wall: 'marble', timber: 'timber', panel: 'plate', crate: '=timber', tyre: 'iron', lamp: '=window' }], [/^colonySmallSmelter$/, { sign: 'key', iron: 'iron', timber: 'timber', coke: 'iron', cable: 'iron' }], [/^fobExtractor$/, { amber: 'iron', steel: 'bronze', hazard: 'key', drab: 'plate' }],
  [/^def_at_gun|^fob(GunNest|Mortar|Cannon|Aa|Sam|Meteor|Turret)/, { armor: 'plate', shield: 'plate', wing: 'plate', bustle: 'plate', drum: 'bronze', jacket: 'bronze', dish: 'bronze', horn: 'bronze', panel: 'key', box: 'plate', frame: 'iron', carriage: 'iron', tread: null, face: 'bronze', foot: 'basalt', pad: 'basalt', skirt: 'key', deck: 'pavers', floor: 'pavers', round: 'bronze', brass: null, plate: 'iron', front: 'basalt', plank: 'timber', crate: 'plate', cab: 'marble', dirt: 'pavers' }],
  [/^assaultDropPod$/, { shell: 'plate', cell: null, seat: 'cloth', door: 'door', jamb: 'bronze', skirt: 'key', nozzle: null, dark: 'iron' }], [/^dropEscapePod$/, { hull: 'plate', nose: 'plate', band: 'key', inside: null, seat: 'cloth', chute: 'stripes', amber: null, dk: 'iron' }],
  [/^dropPod$/, { outer: 'plate', inner: 'cloth', ring: 'bronze', rack: 'iron', dk: 'iron', crate: 'plate' }],
  [/^fobTent$/, { wall: 'cloth', roof: 'cloth', gable: 'cloth', net: 'stripes' }], [/Drum|Crate|^cacheContainer$|^fobContainer$|CargoNet/, { side: 'plate', wall: 'plate', front: 'plate', panel: 'plate', top: 'plate', roof: 'plate', lid: 'plate', end: 'plate' }],
  [/^colony(Park|QuietGarden|TeaGarden|Plaza)$/, { crown: null, bed: null }], [/^colonyGovOffice$/, { band: 'pavers' }], [/^colonyWaterReclaim$/, { htank: 'plate' }], [/^siteHermitShack$/, { corr: 'marble' }],
];
// The game marks its medical buildings with a red cross, which the law protects: they carry the Bastion's own sign instead.
const CARE = /Med|Clinic|Hospital|Casualty|Triage|^dropPod$/, CROSS = /^(cross|med)$/, STAMPS = { fobMedTent: { crate: [78, 60, 100] } };
function stampOn(t, x0, y0, size) { // a surface keeps its own copy of its picture while it is drawn, so go through that
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); healer(g, 0, 0, size); const d = g.getImageData(0, 0, size, size).data;
  t.pixels((x, y, old) => { const u = x - x0, v = y - y0; if (u < 0 || v < 0 || u >= size || v >= size) return old; const i = (v * size + u) * 4; return [d[i], d[i + 1], d[i + 2]]; });
}
function surfaceFor(name, military, id) {
  if (CROSS.test(name) && CARE.test(id)) return 'medical';
  for (const [test, to, rest] of ODD) if (test.test(id)) { if (name in to) return to[name]; if (rest && !KEEP.test(name)) return rest; }
  if (KEEP.test(name)) return null;
  for (const [test, to] of RULES) if (test.test(name)) return to === 'wall' ? military ? 'basalt' : 'marble' : to;
  return 'tint';
}
// Anything without a rule keeps its drawing, but its army greens and workshop blues become Bastion iron and crimson.
function tint(t, military) {
  t.pixels((x, y, [r, g, b]) => {
    const hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = (r * 3 + g * 5 + b * 2) / 10, s = hi ? (hi - lo) / hi : 0;
    if (s > .1 && g >= r * .97 && g > b) return [l * .52, l * .53, l * .64];
    if (s > .12 && b >= r) return military ? [l * .5, l * .52, l * .66] : [l * 1.25, l * .32, l * .28];
    return s < .14 ? [l * 1.06, l * 1.01, l * .92] : [r * 1.02, g * .92, b * .84];
  });
}

// ---- Building work. "own" are the parts of the game's model: { name, kind, box: [x0,x1,y0,y1,z0,z1] }.
const wide = b => b[1] - b[0], tall = b => b[3] - b[2], deep = b => b[5] - b[4];
const hits = (b, c, m = 0) => b[0] < c[1] + m && b[1] > c[0] - m && b[2] < c[3] + m && b[3] > c[2] - m && b[4] < c[5] + m && b[5] > c[4] - m;
class Builder {
  constructor(P, own, kinds, military, posts = [], gone = []) { this.gone = gone; this.posts = posts; this.P = P; this.own = own; this.kinds = kinds; this.military = military; this.stock = new Map(); }
  // A tile for a surface: one the model already has, or a new one while there is room (the game allows 16).
  tile(kind) {
    if (this.stock.has(kind)) return this.stock.get(kind);
    let name = [...this.kinds].find(([n, k]) => k === kind && !SPINS.test(n) && this.P.tiles.has(n))?.[0];
    if (!name && this.P.tiles.size < 16) { name = 'tb-' + kind; paintOn(this.P, name, kind); }
    if (!name) for (const other of { column: ['plain', 'marble', 'pavers'], plain: ['column', 'marble', 'pavers'], marble: ['plain', 'pavers', 'basalt'], basalt: ['marble', 'iron'], bronze: ['key', 'pavers'], key: ['bronze'], shield: ['bronze', 'key'], tiles: ['cloth', 'brick'], iron: ['plate', 'basalt'], timber: ['brick', 'cloth'], clay: ['brick', 'bronze'], cloth: ['flag', 'tiles', 'key'], flag: ['cloth', 'key'], ember: ['cloth', 'bronze'], black: ['iron', 'plate'], plate: ['iron', 'basalt'] }[kind] || []) {
      name = [...this.kinds].find(([n, k]) => k === other && !SPINS.test(n) && this.P.tiles.has(n))?.[0] || this.stock.get(other); if (name) break;
    }
    name ||= [...this.P.tiles.keys()][0]; this.stock.set(kind, name); return name;
  }
  box(kind, x0, x1, y0, y1, z0, z1, o) { if (x1 - x0 > .005 && y1 - y0 > .005 && z1 - z0 > .005) this.P.box(this.tile(kind), x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, y0, (z0 + z1) / 2, o); }
  column(x, z, y0, y1, r) {
    const h = y1 - y0; if (h < .7) return;
    const k = Math.min(1, h / 2.4), a = r * 2.7;
    this.P.box(this.tile('plain'), a, .12 * k, a, x, y0, z); this.P.cyl(this.tile('column'), r, h - .3 * k, x, y0 + .12 * k, z, { rTop: r * .82, seg: 9 });
    this.P.cyl(this.tile('bronze'), r * .95, .08 * k, x, y1 - .20 * k, z, { rTop: r * 1.3, seg: 9 }); this.P.box(this.tile('plain'), a, .12 * k, a, x, y1 - .12 * k, z);
  }
  // A block turned about its own middle
  turned(kind, w, h, d, x, y, z, yaw) { this.P.box(this.tile(kind), w, h, d, x, y, z, { ry: yaw }); }
  hoop(kind, x0, x1, y0, y1, z0, z1, t) { this.box(kind, x0, x1, y0, y1, z0, z0 + t); this.box(kind, x0, x1, y0, y1, z1 - t, z1); this.box(kind, x0, x0 + t, y0, y1, z0 + t, z1 - t); this.box(kind, x1 - t, x1, y0, y1, z0 + t, z1 - t); }
  ball(kind, r, x, y, z, o) { this.P.sphere(this.tile(kind), r, x, y, z, { seg: 8, rings: 5, ...o }); }
  // Blocks of stone in a ring, wherever the sandbags stood, capped in bronze; every other one can carry a shield.
  ring(r, h, n, every = 0, depth = .3, kind = 'basalt') {
    const w = 2 * r * Math.tan(Math.PI / n) * .97;
    for (let i = 0; i < n; i++) {
      const a = (i + .5) / n * TAU, x = Math.sin(a) * r, z = Math.cos(a) * r;
      if (!this.gone.some(q => Math.hypot(Math.max(q[0] - x, 0, x - q[1]), Math.max(q[4] - z, 0, z - q[5])) < .16)) continue;
      this.turned(kind, w, h, depth, x, 0, z, a); this.turned('bronze', w * 1.03, .05, depth + .05, x, h, z, a);
      if (every && i % every === 0) this.disc(x + Math.sin(a) * (depth / 2 + .03), h * .52, z + Math.cos(a) * (depth / 2 + .03), h * .42, a);
    }
  }
  // A helmet crest: a fan of crimson in a bronze holder, front to back along x, or side to side with "across".
  crest(x, y, z, r, tall, across = false, from = -1.15, to = 1.15, n = 7) {
    for (let i = 0; i < n; i++) {
      const a = from + (to - from) * i / (n - 1), step = (to - from) / (n - 1), put = (kind, d, w, h, t) => { const u = Math.sin(a) * d, v = y + Math.cos(a) * d; across ? this.P.box(this.tile(kind), t, h, w, x, v, z + u, { rx: a, center: true }) : this.P.box(this.tile(kind), w, h, t, x + u, v, z, { rz: -a, center: true }); };
      put('bronze', r, r * step * 1.1, tall * .22, tall * .34); put('cloth', r + tall * .58, (r + tall * .7) * step * 1.02, tall, tall * .2);
    }
  }
  amphora(x, z, y, k = 1) { const c = this.tile('clay'), P = this.P; P.cyl(c, .06 * k, .12 * k, x, y, z, { rTop: .13 * k, seg: 9 }); P.cyl(c, .13 * k, .26 * k, x, y + .12 * k, z, { rTop: .17 * k, seg: 9 }); P.cyl(c, .17 * k, .12 * k, x, y + .38 * k, z, { rTop: .06 * k, seg: 9 }); P.cyl(c, .055 * k, .13 * k, x, y + .5 * k, z, { seg: 8 }); P.cyl(this.tile('bronze'), .085 * k, .035 * k, x, y + .63 * k, z, { seg: 8 }); }
  standard(x, z, y, h, along = 'x') { // a crimson banner with the crest on a bronze-tipped pole
    this.P.cyl(this.tile('iron'), .04, h, x, y, z, { seg: 6 }); this.ball('bronze', .08, x, y + h + .04, z); const w = h * .26, t = .02, y1 = y + h - .12, y0 = y1 - h * .42;
    along === 'x' ? (this.box('bronze', x - w - .04, x + w + .04, y1, y1 + .05, z - .03, z + .03), this.box('flag', x - w, x + w, y0, y1, z + .02, z + .02 + t)) : (this.box('bronze', x - .03, x + .03, y1, y1 + .05, z - w - .04, z + w + .04), this.box('flag', x + .02, x + .02 + t, y0, y1, z - w, z + w));
  }
  // A low wall round a plot, with a gap where "open" says: { x1: [from, to] } and so on.
  plot(x0, x1, z0, z1, h, open = {}, kind = 'marble', t = .2, post = h + .75) {
    const run = (axis, at, a0, a1, gap) => { for (const [p, q] of gap ? [[a0, gap[0]], [gap[1], a1]] : [[a0, a1]]) if (q - p > .1) for (const [k, y0, y1, e] of [[kind, 0, h, 0], ['bronze', h, h + .05, .03]]) axis === 'x' ? this.box(k, at - t / 2 - e, at + t / 2 + e, y0, y1, p, q) : this.box(k, p, q, y0, y1, at - t / 2 - e, at + t / 2 + e);
      if (gap) for (const g of gap) { const [x, z] = axis === 'x' ? [at, g] : [g, at]; this.column(x, z, 0, post, .12); this.ball('bronze', .1, x, post + .06, z); } };
    run('x', x1, z0, z1, open.x1); run('x', x0, z0, z1, open.x0); run('z', z1, x0, x1, open.z1); run('z', z0, x0, x1, open.z0);
    for (const x of [x0, x1]) for (const z of [z0, z1]) { this.box(kind, x - .17, x + .17, 0, h + .22, z - .17, z + .17); this.box('bronze', x - .2, x + .2, h + .22, h + .28, z - .2, z + .2); this.ball('bronze', .13, x, h + .38, z); }
  }
  scarecrow(x, z, y, yaw = 0) { // stands guard over the crops
    const P = this.P, c = Math.cos(yaw), s = Math.sin(yaw), at = (a, b) => [x + a * c + b * s, z + b * c - a * s], put = (kind, w, h, d, a, v, b) => { const [q, r] = at(a, b); P.box(this.tile(kind), w, h, d, q, y + v, r, { ry: yaw }); };
    put('timber', .07, 1.7, .07, 0, 0, 0); put('timber', 1.1, .06, .06, 0, 1.18, 0); put('plate', .36, .46, .2, 0, .82, 0); put('cloth', .5, .85, .04, 0, .42, -.14); put('cloth', .34, .26, .22, 0, .58, 0);
    this.ball('plate', .17, x, y + 1.5, z, { sy: 1.15 }); put('black', .16, .16, .05, 0, 1.38, .15); put('bronze', .3, .04, .34, 0, 1.53, 0); put('bronze', .03, .16, .05, 0, 1.38, .18);
    for (let i = 0; i < 6; i++) { const a = -1.5 + i * .5, [q, r] = at(0, Math.sin(a + .3) * -.24); P.box(this.tile('cloth'), .05, .14, .13, q, y + 1.52 + Math.cos(a + .3) * .24, r, { ry: yaw, center: true }); }
    const [q, r] = at(-.42, .16); this.disc(q, y + 1.0, r, .3, yaw); const [m, n] = at(.5, .08); P.cyl(this.tile('timber'), .02, 1.9, m, y + .1, n, { seg: 5 }); P.cone(this.tile('bronze'), .05, .22, m, y + 2, n, { seg: 4 });
  }
  disc(x, y, z, r, yaw) { // a crested shield facing out along yaw (0 is +z, a quarter turn is +x)
    const P = this.P, o = { center: true, seg: 14, uvWhole: true, rx: HALF, ry: 0 };
    const g = P.cyl(this.tile('shield'), r, .07, 0, 0, 0, { ...o }), part = P.parts[P.parts.length - 1], p = part.attributes.position, n = part.attributes.normal;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    for (const [q, dx, dy, dz] of [[p, x, y, z], [n, 0, 0, 0]]) for (let i = 0; i < q.count; i++) { const a = q.getX(i), b = q.getZ(i); q.setXYZ(i, a * c + b * s + dx, q.getY(i) + dy, b * c - a * s + dz); }
    return g;
  }
  // A quad or triangle prism between two ends of a gable. axis 'x': the ridge runs along x.
  slope(kind, axis, a0, a1, b0, y0, b1, y1, t) {
    const mid = (a0 + a1) / 2, L = a1 - a0, db = b1 - b0, dy = y1 - y0, W = Math.hypot(db, dy), an = Math.atan2(dy, db), b = (b0 + b1) / 2, y = (y0 + y1) / 2;
    axis === 'x' ? this.P.box(this.tile(kind), L, t, W, mid, y, b, { rx: -an, center: true }) : this.P.box(this.tile(kind), W, t, L, b, y, mid, { rz: an, center: true });
  }
  pediment(axis, at, out, b0, b1, y0, y1, fill) { // the triangle at a gable's end, facing out (+1 or -1)
    const m = (b0 + b1) / 2, h = y1 - y0, d = .16, a0 = Math.min(at, at + out * d), a1 = Math.max(at, at + out * d), t = Math.min(.2, .1 + h * .07);
    if (fill) for (let i = 0, n = 6; i < n; i++) { const k0 = i / n, k1 = (i + 1) / n, w = (b1 - b0) / 2 * (1 - (k0 + k1) / 2); const q = Math.min(at, at + out * .07), r = Math.max(at, at + out * .07); axis === 'x' ? this.box('plain', q, r, y0 + h * k0, y0 + h * k1, m - w, m + w) : this.box('plain', m - w, m + w, y0 + h * k0, y0 + h * k1, q, r); }
    axis === 'x' ? this.box('bronze', a0, a1, y0 - t * .6, y0 + t * .5, b0, b1) : this.box('bronze', b0, b1, y0 - t * .6, y0 + t * .5, a0, a1);
    this.slope('bronze', axis, a0, a1, b0, y0, m, y1, t); this.slope('bronze', axis, a0, a1, m, y1, b1, y0, t);
    const c = (a0 + a1) / 2, put = (b, y, r) => axis === 'x' ? this.P.sphere(this.tile('bronze'), r, c, y, b, { seg: 8, rings: 5 }) : this.P.sphere(this.tile('bronze'), r, b, y, c, { seg: 8, rings: 5 });
    put(m, y1 + .16, .13);
    if (h > .62) { const f = at + out * .13, r = Math.min(.62, h * .3), y = y0 + h * .37; axis === 'x' ? this.disc(f, y, m, r, out * HALF) : this.disc(m, y, f, r, out > 0 ? 0 : Math.PI); }
  }
  gable(r, y0, h, axis) { // a whole new tiled roof over rect r = [x0,x1,z0,z1]
    const [a0, a1, b0, b1] = axis === 'x' ? r : [r[2], r[3], r[0], r[1]], m = (b0 + b1) / 2;
    this.box('plain', r[0] + .06, r[1] - .06, y0 - .16, y0 + .02, r[2] + .06, r[3] - .06);
    this.slope('tiles', axis, a0, a1, b0, y0, m, y0 + h, .1); this.slope('tiles', axis, a0, a1, m, y0 + h, b1, y0, .1);
    axis === 'x' ? this.box('bronze', a0, a1, y0 + h - .02, y0 + h + .1, m - .09, m + .09) : this.box('bronze', m - .09, m + .09, y0 + h - .02, y0 + h + .1, a0, a1);
    this.pediment(axis, a1 - .14, 1, b0, b1, y0 + .02, y0 + h, true); this.pediment(axis, a0 + .14, -1, b0, b1, y0 + .02, y0 + h, true);
  }
  // Pilasters round a body, wherever nothing is in the way.
  pilasters(body, y0, y1) {
    const h = y1 - y0; if (h < 1.5) return;
    const big = h > 5, r = big ? .2 : .14, step = big ? 2.6 : 1.9, busy = this.own.filter(p => !/^(marble|basalt|bronze|iron|pavers|tiles|brick)$/.test(p.kind) || (tall(p.box) > .3 && Math.min(wide(p.box), deep(p.box)) > .35));
    for (const [axis, at, out, a0, a1] of [['x', body[1], 1, body[2], body[3]], ['x', body[0], -1, body[2], body[3]], ['z', body[3], 1, body[0], body[1]], ['z', body[2], -1, body[0], body[1]]]) {
      const n = Math.max(1, Math.round((a1 - a0) / step));
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, f = at + out * .04, x = axis === 'x' ? f : a, z = axis === 'x' ? a : f;
        const room = [x - r - .05, x + r + .05, y0 + .35, y1 - .35, z - r - .05, z + r + .05];
        if (busy.some(p => hits(p.box, room)) || this.posts.some(q => hits(q, room, .1))) continue;
        this.column(x, z, y0, y1, r);
      }
      // Cornice under the eaves
      const c0 = Math.min(at - .02, at + out * .17), c1 = Math.max(at - .02, at + out * .17);
      for (const [kind, lo, hi, w] of [['plain', y1 - .02, y1 + .16, 0], ['bronze', y1 + .16, y1 + .24, .05]]) axis === 'x' ? this.box(kind, c0 - w, c1 + w, lo, hi, a0 - .17 - w, a1 + .17 + w) : this.box(kind, a0 - .17 - w, a1 + .17 + w, lo, hi, c0 - w, c1 + w);
    }
  }
}

// ---- Buildings with a design of their own, on top of the repaint.
const merlons = (b, x0, x1, y, z0, z1, n, kind) => { for (let i = 0; i < n; i++) { const w = (x1 - x0) / (n * 2 - 1), x = x0 + i * 2 * w; b.box(kind, x, x + w, y, y + .34, z0, z1); b.box('bronze', x - .02, x + w + .02, y + .34, y + .39, z0 - .02, z1 + .02); } };
function stoneTower(b, half, y0, y1) { // walls round a lattice tower's legs, leaving the platform as it was
  const kind = 'basalt', t = .16;
  for (const s of [-1, 1]) { b.box(kind, -half, half, y0, y1, s > 0 ? half - t : -half, s > 0 ? half : -half + t); b.box(kind, s > 0 ? half - t : -half, s > 0 ? half : -half + t, y0, y1, -half, half); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.column(x * half, z * half, y0, y1, .15);
  for (const y of [y0, (y0 + y1) / 2, y1 - .16]) { const w = half + .09; for (const s of [-1, 1]) { b.box('bronze', -w, w, y, y + .13, s > 0 ? half : -w, s > 0 ? w : -half); b.box('bronze', s > 0 ? half : -w, s > 0 ? w : -half, y, y + .13, -w, w); } }
  b.box('door', half + .01, half + .06, y0 + .13, y0 + 1.75, -.42, .42); b.disc(half + .1, y0 + (y1 - y0) * .72, 0, .42, HALF); b.disc(0, y0 + (y1 - y0) * .72, half + .1, .42, 0);
}
const OWN = {
  fobWatchtower(b) { stoneTower(b, 1.06, .1, 3.6); b.P.cone(b.tile('tiles'), 1.85, .8, 0, 5.72, 0, { seg: 4, ry: Math.PI / 4 }); b.P.sphere(b.tile('bronze'), .13, 0, 6.6, 0, { seg: 8, rings: 5 }); },
  colonyWatchtower(b) { stoneTower(b, 1.2, .1, 5.72); b.P.sphere(b.tile('bronze'), .14, 0, 8.95, 0, { seg: 8, rings: 5 }); },
  fobWall(b) { merlons(b, -2, 2, 2.56, -.14, .38, 4, 'basalt'); for (const x of [-1.95, 0, 1.95]) b.box('column', x - .13, x + .13, 0, 2.6, .3, .47); b.disc(-.98, 1.45, .44, .5, 0); b.disc(.98, 1.45, .44, .5, 0); },
  fobGate(b) { for (const x of [-1.8, 1.8]) { b.disc(x, 2.1, .44, .2, 0); b.box('bronze', x - .24, x + .24, 2.62, 2.76, -.2, .44); } b.disc(0, .8, .2, .42, 0); },
  fobBarrier(b) { b.disc(0, .74, .23, .36, 0); b.box('bronze', -1.5, 1.5, 1.24, 1.32, -.22, .22); },
  fobHesco(b) { b.box('bronze', -1.62, 1.62, 1.0, 1.1, .5, .56); },
  colonyMonument(b) { // the statue becomes a Spartan: crested helmet, round shield, spear
    const parts = b.own.filter(p => p.kind === 'bronze' && p.box[2] > 2.8), top = Math.max(...parts.map(p => p.box[3])), head = parts.filter(p => p.box[2] > 4.6 && wide(p.box) < .6 && deep(p.box) < .6 && tall(p.box) < .6 && tall(p.box) > .2)[0]?.box || [-.2, .2, 5.1, 5.5, -.2, .2];
    const x = (head[0] + head[1]) / 2, z = (head[4] + head[5]) / 2, y = head[3];
    for (let i = 0; i < 9; i++) { const a = -.5 + i / 8 * 2.9; b.P.box(b.tile('cloth'), .16, .26, .09, x + Math.cos(a) * .27, y - .16 + Math.sin(a) * .3, z, { rz: a - HALF, center: true }); }
    b.disc(.55, 3.9, .32, .5, HALF);
  },
  // Turrets. Shields and crests ride on the heads, so they turn with the guns; stone and bronze replace the sandbags.
  fobTurret(b) { b.ring(.78, .36, 8, 2, .24); b.crest(-.14, 1.5, 0, .1, .2, false, -1.2, 1.2, 6); b.disc(-.12, 1.3, .2, .15, 0); },
  fobAaTurretBase(b) { for (const s of [-1, 1]) { b.box('basalt', -1.3, 1.3, .12, .9, s > 0 ? 1.2 : -1.3, s > 0 ? 1.3 : -1.2); b.box('basalt', s > 0 ? 1.2 : -1.3, s > 0 ? 1.3 : -1.2, .12, .9, -1.2, 1.2); b.disc(0, .5, s * 1.34, .28, s > 0 ? 0 : Math.PI); for (const z of [-1, 1]) b.column(s * 1.32, z * 1.32, .12, .92, .11); } b.disc(1.34, .5, 0, .28, HALF); },
  fobAaTurretHead(b) { for (const s of [-1, 1]) b.disc(.06, .56, s * .51, .26, s > 0 ? 0 : Math.PI); b.crest(-.12, .86, 0, .12, .24, false, -1.3, .5, 5); },
  fobCannonTurretBase(b) { b.disc(1.42, .4, 0, .23, HALF); b.disc(0, .4, 1.42, .23, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) { b.box('basalt', x * .95 - .14, x * .95 + .14, .71, .84, z * .95 - .14, z * .95 + .14); b.ball('bronze', .13, x * .95, .95, z * .95); } },
  fobCannonTurretHead(b) { for (const s of [-1, 1]) { b.disc(-.12, .4, s * .66, .29, s > 0 ? 0 : Math.PI); b.box('bronze', -.78, .1, .66, .72, s > 0 ? .5 : -.58, s > 0 ? .58 : -.5); } b.crest(-.3, .68, 0, .3, .26, false, -1.25, 1.05, 9); for (const z of [-.2, .2]) b.box('ember', .69, .72, .52, .57, z - .1, z + .1); },
  fobMeteorTurretHead(b) { for (const s of [-1, 1]) b.disc(.05, .66, s * .59, .25, s > 0 ? 0 : Math.PI); b.crest(-.3, 1.36, 0, .3, .22, false, -1.5, .1, 6); },
  fobMortarTurretBase(b) { b.ring(1.24, .5, 8, 2, .26); },
  fobMortarTurretHead(b) { b.disc(.05, .36, -.26, .2, Math.PI); b.disc(.1, .3, .53, .19, 0); b.P.cyl(b.tile('bronze'), .13, .05, .72, 1.27, 0, { seg: 10, rz: -.64, center: true }); },
  fobMortarPitBase(b) { b.ring(1.36, .5, 8, 2, .3); },
  fobGunNestBase(b) { b.ring(.82, .48, 8, 1, .22); },
  fobGunNestHead(b) { for (const z of [-.27, .27]) b.disc(.47, 1.1, z, .2, HALF); b.crest(.35, 1.3, 0, .3, .2, true, -1.15, 1.15, 8); },
  def_at_gun_base(b) { b.ring(.98, .44, 9, 2, .22); },
  def_at_gun_head(b) { for (const z of [-.33, .33]) b.disc(.25, .42, z, .2, HALF); b.crest(.1, .58, 0, .26, .17, true, -1.1, 1.1, 7); },
  fobSamLauncher(b) { for (const s of [-1, 1]) b.disc(.05, .74, s * .68, .28, s > 0 ? 0 : Math.PI); },
  fobSamSiteBase(b) { for (const [x, z] of [[1.82, 1.82], [1.82, -1.82]]) { b.column(x, z, .15, 1.15, .12); b.ball('bronze', .13, x, 1.24, z); } b.disc(-1.35, .72, -1.87, .3, Math.PI); b.disc(-1.94, .72, -1.36, .3, -HALF); },
  // Farms: walled plots, jars by the gate and a hoplite scarecrow
  fobFarmField(b) { b.plot(-5.86, 5.86, -4.86, 4.86, .42, { x1: [-1.1, 1.1], z1: [-1, 1] }); b.scarecrow(5.32, -2.7, .05, HALF); for (const [x, z, k] of [[5.4, 1.75, .95], [5.35, 2.15, .75], [5.42, -4.35, .9]]) b.amphora(x, z, .06, k); b.standard(5.4, 4.3, .05, 2.3, 'z'); },
  colonyFarmPivot(b) { b.plot(-5.86, 5.86, -4.86, 4.86, .4, { x1: [-1.1, 1.1] }); b.gable([-6, -4.32, -4.95, -3.35], 1.8, .55, 'z'); for (const x of [-.44, .44]) for (const z of [-.44, .44]) b.column(x, z, .37, 2.56, .13); b.box('basalt', -.75, .75, .08, .37, -.75, .75); b.scarecrow(5.3, 2.4, .08, HALF); for (const [z, k] of [[-2.6, .9], [-2.2, .7]]) b.amphora(5.35, z, .1, k); },
  colonyFarmTerrace(b) { for (const [x, y] of [[-2, 1.35], [1, .9], [3.6, .45]]) for (const z of [-2.86, 2.86]) { b.box('basalt', x - .17, x + .17, 0, y + .16, z - .16, z + .16); b.amphora(x, z, y + .16, .75); } for (const [y0, y1, x] of [[.83, 1.28, -1.97], [.38, .83, 1.03], [.02, .38, 3.63]]) b.box('key', x - .02, x + .03, y0, y1, -2.68, 2.68); b.gable([3.72, 5.04, -3.08, -1.62], 1.98, .5, 'z'); b.scarecrow(4.5, 0, .04, HALF); },
  colonyFarmTunnels(b) { for (const z of [-2, 0, 2]) { b.disc(4.95, 2.05, z, .3, HALF); for (const s of [-.82, .82]) b.column(4.92, z + s, .06, 1.75, .09); } for (const z of [-1, 1]) b.amphora(4.6, z * 1.35, .06, .85); b.standard(-4.4, 2.3, .06, 2.3, 'z'); },
  fobGreenhouse(b) { for (const [x, s] of [[2.98, 1], [-2.3, -1]]) { b.pediment('x', x - s * .14, s, -1.95, 1.95, 2.55, 3.45, false); } b.disc(2.98, 2.72, 0, .32, HALF); for (const z of [-1.75, 1.75]) b.column(3.02, z, 0, 2.5, .13); for (const z of [-1, 1]) b.amphora(3.18, z, 0, .9); },
  colonyAlgaeFarm(b) { for (const z of [-2.75, -.95, .85]) b.column(-5, z, .12, 2.4, .13); b.gable([-5.12, -3.4, -2.98, 1.08], 2.7, .55, 'z'); for (const x of [-1.4, .56, 2.6, 4.4]) b.column(x, 1.5, .12, 2.42, .1); b.box('bronze', -3.3, 4.5, 2.42, 2.52, 1.38, 1.62); b.plot(-.05, 4.55, 1.72, 2.88, .42, {}, 'marble', .12); b.disc(4.95, 1.62, .4, .3, HALF); b.standard(-1.6, 2.4, .12, 2.2, 'x'); },
  fobGardenBeds(b) { for (const z of [-1, 0, 1]) { for (const s of [-.38, .38]) b.box('marble', -1.76, 1.96, 0, .3, z + s - .035, z + s + .035); for (const x of [-1.72, 1.92]) { b.box('marble', x - .04, x + .04, 0, .3, z - .38, z + .38); for (const s of [-.38, .38]) { b.box('basalt', x - .07, x + .07, 0, .36, z + s - .07, z + s + .07); b.box('bronze', x - .08, x + .08, .36, .4, z + s - .08, z + s + .08); } } } b.box('bronze', -1.92, -1.84, .06, .14, -1.2, 1.2); b.amphora(-1.95, -1.25, 0, .8); b.amphora(-1.95, 1.25, 0, .65); },
  // Salvage: walled yards under a bronze gantry
  colonyScrapWorks(b) { b.plot(-3.88, 3.88, -2.88, 2.88, .95, { x1: [-1.5, 1.5] }, 'marble', .18, 2.3); for (const z of [-1.5, 1.5]) b.box('plain', 3.7, 4.0, 2.3, 2.42, z - .2, z + .2); b.pediment('x', 3.8, 1, -1.75, 1.75, 2.82, 3.5, true); b.gable([-3.98, -2.22, -2.98, -.92], 2.3, .6, 'z'); for (const x of [-2.16, 2.16]) for (const z of [-2.45, 2.45]) b.column(x, z, .08, 3.95, .16); for (const s of [-1, 1]) for (const x of [-2.9, -1.3, .3, 1.9]) b.disc(x, .55, s * 2.99, .32, s > 0 ? 0 : Math.PI); for (const z of [-2.2, 2.2]) b.disc(3.99, .55, z, .3, HALF); },
  colBSalvageDepot(b) { b.plot(-5.86, 5.86, -4.86, 4.86, 1.15, { x1: [-.5, 2.8] }, 'marble', .2, 2.7); b.gable([2.62, 5.58, -4.38, -2.02], 2.72, .85, 'x'); for (const x of [2.9, 4.1, 5.3]) b.column(x, -2.08, .38, 2.6, .12); for (const s of [-1, 1]) for (const x of [-4.4, -2.2, 0, 2.2, 4.4]) b.disc(x, .66, s * 4.98, .36, s > 0 ? 0 : Math.PI); for (const [x, z] of [[-1.75, -1.82]]) for (const y of [1.6, 5.3]) b.box('bronze', x - .62, x + .62, y, y + .16, z - .56, z + .56); b.standard(5.4, 4.2, .08, 3, 'z'); b.standard(5.4, -1.3, .08, 3, 'z'); },
  colonySalvageShed(b) { for (const z of [-1.86, -.55, .76]) b.column(.82, z, .08, 2.1, .11); b.disc(-.8, 1.4, .87, .34, 0); b.disc(-2.46, 1.5, -.55, .4, -HALF); b.standard(2.3, 1.75, .06, 2.2, 'z'); },
  colonySmallSmelter(b) { for (const x of [-1.85, .05]) for (const z of [-1.5, .5]) b.column(x, z, .1, 2.0, .13); b.hoop('bronze', -2.02, .22, 2.3, 2.44, -1.67, .67, .16); b.disc(-.9, 1.25, .62, .42, 0); b.disc(-1.98, 1.25, -.5, .42, -HALF); },
  fobExtractor(b) { for (const s of [-1, 1]) { for (const z of [-1, 1]) { b.box('basalt', s * 1.8 - .16, s * 1.8 + .16, .3, .75, z * 1.8 - .16, z * 1.8 + .16); b.ball('bronze', .14, s * 1.8, .88, z * 1.8); } } b.disc(-.45, 2.2, 1.06, .42, 0); b.hoop('bronze', -1.5, .6, 3.2, 3.34, -1.27, .87, .1); b.standard(1.72, 1.35, .3, 2.2, 'z'); },
  // Supply pod: a bronze-bound jar of a pod, its four petals open round the stores, under a helmet crest
  dropPod(b) { const P = b.P; P.cyl(b.tile('plate'), .6, .2, 0, 2.25, 0, { seg: 12, rTop: .56 }); P.sphere(b.tile('plate'), .56, 0, 2.45, 0, { seg: 12, rings: 7, sy: .62 }); P.cyl(b.tile('bronze'), .63, .07, 0, 2.22, 0, { seg: 12 }); b.crest(0, 2.3, 0, .52, .24, false, -1.35, 1.35, 10); for (let i = 0; i < 4; i++) { const a = i * HALF, x = Math.sin(a), z = Math.cos(a); b.disc(x * .6, 2.42, z * .6, .15, a); b.turned('bronze', .1, .12, .1, x * .98, .22, z * .98, a); } },
  dropEscapePod(b) { b.disc(.05, 1.35, -1.02, .34, Math.PI); b.crest(-.1, 1.15, 0, .95, .26, false, -.9, .9, 8); },
  // Drop pod: a Spartan helmet four metres tall that falls out of the sky. The hatch stays where the game puts it.
  assaultDropPod(b) {
    const P = b.P, bronze = b.tile('bronze');
    P.cyl(bronze, .775, .11, 0, 1.98, 0, { seg: 16, rTop: .74 }); P.cyl(bronze, .80, .09, 0, .56, 0, { seg: 16 });
    b.crest(0, 1.95, 0, .80, .52, true, -1.95, .62, 13);                                             // the plume, brow to nape
    P.box(b.tile('black'), .78, .24, .08, 0, 2.2, .63, { rx: -.42, center: true });
    for (const s of [-1, 1]) {
      P.box(b.tile('ember'), .29, .075, .06, s * .2, 2.2, .67, { rx: -.42, rz: s * .22, center: true });      // burning eyes over the hatch
      P.box(bronze, .42, .085, .13, s * .2, 2.34, .60, { rx: -.42, rz: s * .2, center: true });
      const a = s * .70; b.turned('plate', .30, 1.42, .10, Math.sin(a) * .80, .58, Math.cos(a) * .80, a); b.turned('bronze', .07, 1.42, .12, Math.sin(s * .57) * .84, .58, Math.cos(s * .57) * .84, s * .57); // cheek guards beside it
      b.disc(s * .83, 1.32, -.06, .43, s * HALF);
    }
    P.box(bronze, .10, .46, .10, 0, 2.2, .69, { rx: -.42, center: true });
  },
  fobLampPost(b) { b.box('bronze', -.14, .14, 1, 1.12, -.14, .14); },
};
// Models that share nothing with the game's own but their size and purpose.
const NEW = {
  // The colony ambulance: a hooded wagon out of a medieval roadside, black steel and bronze under white canvas, drawn by a
  // helmeted drive unit instead of a horse. Same length, width and lamp bar as the game's.
  decoAmbulance(b) {
    const P = b.P, t = k => b.tile(k); P.origin = [0, 0];
    // Spoked wheels with a burning hub: small in front, tall behind
    for (const [x, r] of [[1.0, .44], [-1.45, .58]]) for (const s of [-1, 1]) {
      const z = s * .93; P.torus(t('iron'), r - .05, .055, x, r, z, { seg: 18 }); P.torus(t('bronze'), r - .11, .028, x, r, z, { seg: 18 });
      for (let i = 0; i < 5; i++) P.box(t('timber'), (r - .1) * 2, .065, .05, x, r, z, { rz: i * Math.PI / 5, center: true });
      P.cyl(t('bronze'), .13, .16, x, r, z, { rx: HALF, center: true, seg: 10 }); P.cyl(t('ember'), .065, .19, x, r, z, { rx: HALF, center: true, seg: 8 });
      P.box(t('plate'), r * 1.5, .06, .24, x, r * 2 + .05, z, { center: true }); P.box(t('bronze'), r * 1.54, .025, .26, x, r * 2 + .09, z, { center: true });
    }
    for (const x of [1.0, -1.45]) P.box(t('iron'), .12, .12, 1.8, x, x > 0 ? .38 : .5, 0);
    // The bed: planks between bronze rails, raked out like a cart's
    b.box('iron', -2.3, 1.55, .62, .74, -.55, .55); b.box('timber', -2.4, 1.3, .74, .86, -.84, .84); b.box('ember', -2.1, 1.2, .585, .62, -.3, .3);
    for (const s of [-1, 1]) {
      P.box(t('plate'), 3.6, .52, .07, -.6, 1.08, s * .90, { rx: s * .16, center: true }); P.box(t('bronze'), 3.7, .07, .10, -.6, 1.34, s * .945, { center: true }); P.box(t('key'), 3.6, .10, .03, -.6, .93, s * .915, { rx: s * .16, center: true });
      for (const x of [-2.3, -.6, 1.15]) P.box(t('bronze'), .07, .58, .10, x, 1.08, s * .92, { rx: s * .16, center: true });
      b.disc(-1.45, 1.13, s * .97, .20, s > 0 ? 0 : Math.PI); b.disc(.28, 1.13, s * .97, .20, s > 0 ? 0 : Math.PI);
    }
    // The hood: canvas over bronze hoops, the healer's sign on each side and on top
    const R = .93, y0 = 1.36, n = 8, x0 = -2.42, x1 = .92, w = 2 * R * Math.tan(Math.PI / n / 2) * 1.03;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (i + .5) / n - HALF, y = y0 + Math.cos(a) * R * 1.12, z = Math.sin(a) * R;
      P.box(t('canvas'), x1 - x0, .05, w * 1.08, (x0 + x1) / 2, y, z, { rx: a, center: true });
      for (const x of [x0 + .03, x0 + .83, x0 + 1.67, x0 + 2.5, x1 - .03]) P.box(t('bronze'), .07, .07, w * 1.16, x, y0 + Math.cos(a) * R * 1.15, Math.sin(a) * R * 1.03, { rx: a, center: true });
    }
    for (const s of [-1, 1]) P.box(t('medical'), .74, .74, .03, -1.17, 1.78, s * .925, { rx: s * -.30, center: true, uvWhole: true });
    P.box(t('medical'), .80, .03, .80, -1.17, y0 + R * 1.12 + .055, 0, { center: true, uvWhole: true }); P.box(t('medical'), .03, .72, .72, -2.46, 1.72, 0, { center: true, uvWhole: true, rx: 0 });
    b.box('canvas', -2.44, -2.41, .9, 1.4, -.8, .8); b.box('canvas', -2.44, -2.41, 1.4, 2.0, -.78, .78); b.box('canvas', -2.44, -2.41, 2.0, 2.3, -.5, .5);
    for (const s of [-1, 1]) b.box('cloth', -2.48, -2.44, .86, 2.05, s > 0 ? .46 : -.72, s > 0 ? .72 : -.46);
    b.box('timber', -2.49, -2.30, .40, .47, -.45, .45); for (const z of [-.40, .36]) b.box('iron', -2.40, -2.34, .47, .76, z, z + .05);
    // Driver's box under the front of the hood
    b.box('plate', .95, 1.55, .86, 1.36, -.72, .72); b.box('cloth', .98, 1.34, 1.36, 1.44, -.62, .62); P.box(t('black'), .05, .62, 1.36, 1.5, 1.72, 0, { rz: .30, center: true }); P.box(t('bronze'), .07, .06, 1.46, 1.40, 2.03, 0, { center: true }); for (const s of [-1, 1]) P.box(t('bronze'), .07, .72, .06, 1.5, 1.7, s * .70, { rz: .30, center: true });
    // Shafts, and between them the drive unit: a Spartan helmet for a horse's head
    for (const s of [-1, 1]) { P.pipe(t('timber'), [[1.3, .82, s * .62], [1.9, .86, s * .60], [2.4, 1.02, s * .50]], .05, { radial: 6, seg: 5 }); P.cyl(t('bronze'), .07, .12, 2.42, 1.03, s * .50, { rz: HALF, center: true, seg: 8 }); }
    P.box(t('iron'), .55, .16, .5, 1.62, .55, 0); P.sphere(t('plate'), .36, 2.02, .98, 0, { seg: 12, rings: 8, sy: 1.1 }); P.box(t('plate'), .34, .52, .56, 2.12, .72, 0, { center: true }); P.box(t('black'), .06, .34, .40, 2.31, .80, 0, { center: true });
    P.box(t('bronze'), .10, .06, .56, 2.32, 1.04, 0, { center: true }); P.box(t('bronze'), .09, .34, .06, 2.36, .86, 0, { center: true });
    for (const s of [-1, 1]) { P.box(t('ember'), .05, .05, .15, 2.345, .92, s * .12, { rx: s * .25, center: true }); P.box(t('plate'), .12, .40, .14, 2.30, .68, s * .22, { center: true }); P.cyl(t('bronze'), .10, .05, 2.0, .98, s * .36, { rx: HALF, center: true, seg: 8 }); }
    b.crest(2.02, .98, 0, .40, .20, false, -1.5, .75, 9);
    // The lamp bar stays where the game flashes it
    b.box('bronze', .62, .82, 2.41, 2.46, -.66, .66); for (const z of [-.45, 0, .45]) b.box('ember', .61, .83, 2.46, 2.55, z - .15, z + .15);
  },
};
const NO_ROOF = /Turret|WaterTower|Sam|Gun|Mortar|at_gun|Pad$|Airbase|Stall|Cart|LeanTo|Tent|HermitShack|SolarField|Solar|Tub|Container$|deepDrill|FarmTunnels|Greenhouse|Generator|Battery|Drum|HabPod|moonHab|Watchtower|Monument|Fence|Lamp|Light|Kiosk|FoodStall|TarpLean|HoloTheatre|ScrapWorks|MotorPool|SalvageDepot|FarmPivot|FarmTerrace|AlgaeFarm|FarmField|GardenBeds|^drop|DropPod/;

export { Builder, PAINT, sheet }; // for vehicles.js
function architecture(b, id) {
  const { own } = b, 
    // A deck is a roof when no wall stands on it.
    open = p => !own.some(({ kind, box: q }) => (/marble|basalt|brick|plate/.test(kind) || (Math.max(wide(q), deep(q)) > 1.5 && tall(q) > 1.5)) && tall(q) > 1 && q[3] > p.box[3] + .9 && q[0] < p.box[1] - .3 && q[1] > p.box[0] + .3 && q[4] < p.box[5] - .3 && q[5] > p.box[4] + .3),
    roofs = own.filter(p => p.box[3] > 1.9 && (p.kind === 'tiles' ? tall(p.box) > .42 || open(p) : p.deck && open(p))), all = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
  for (const { box } of own) for (let i = 0; i < 6; i += 2) { all[i] = Math.min(all[i], box[i]); all[i + 1] = Math.max(all[i + 1], box[i + 1]); }
  const clip = r => [Math.max(r[0], all[0] - .1), Math.min(r[1], all[1] + .1), Math.max(r[2], all[4] - .1), Math.min(r[3], all[5] + .1)];
  const tops = [];
  if (!NO_ROOF.test(id)) {
    // Roofs that are already gabled: finish the ends
    const slopes = roofs.filter(p => tall(p.box) > .42 && wide(p.box) > 1.2 && deep(p.box) > 1), used = new Set();
    for (const p of slopes) for (const q of slopes) {
      if (p === q || used.has(p) || used.has(q)) continue;
      const a = p.box, c = q.box, near = (i, m = .12) => Math.abs(a[i] - c[i]) < m;
      if (!near(2, .2) || !near(3, .2)) continue;
      const axis = near(0) && near(1) && Math.min(Math.abs(a[5] - c[4]), Math.abs(c[5] - a[4])) < .35 ? 'x' : near(4) && near(5) && Math.min(Math.abs(a[1] - c[0]), Math.abs(c[1] - a[0])) < .35 ? 'z' : null;
      if (!axis) continue;
      used.add(p); used.add(q);
      const r = [Math.min(a[0], c[0]), Math.max(a[1], c[1]), Math.min(a[4], c[4]), Math.max(a[5], c[5])], y0 = a[2] + .06, y1 = a[3];
      const [e0, e1, b0, b1] = axis === 'x' ? r : [r[2], r[3], r[0], r[1]];
      b.pediment(axis, e1 - .1, 1, b0, b1, y0, y1, true); b.pediment(axis, e0 + .1, -1, b0, b1, y0, y1, true);
      tops.push({ r, y: y0 });
    }
    // Flat roofs: give the big ones a gable, and porches a small one that faces out
    const flats = roofs.filter(p => !used.has(p) && tall(p.box) < .62).map(p => p.box).sort((p, q) => wide(q) * deep(q) - wide(p) * deep(p));
    for (const f of flats) {
      const area = wide(f) * deep(f), short = Math.min(wide(f), deep(f));
      if (tops.some(t => t.r[0] < f[1] - .3 && t.r[1] > f[0] + .3 && t.r[2] < f[5] - .3 && t.r[3] > f[4] + .3 && t.y > f[2] - .8)) continue;
      if (tops.some(t => { const ox = Math.min(t.r[1], f[1]) - Math.max(t.r[0], f[0]), oz = Math.min(t.r[3], f[5]) - Math.max(t.r[2], f[4]); return ox > 0 && oz > 0 && ox * oz > .6 * (t.r[1] - t.r[0]) * (t.r[3] - t.r[2]) && f[2] < t.y + 2; })) continue;
      const porch = area < 8 || short < 2.3; if (porch && tall(f) > .25) continue; if (short < .9 || Math.max(wide(f), deep(f)) < 1.8) continue;
      let y = f[3]; for (const { box: q, kind } of own) if (/marble|basalt|bronze|key|brick|pavers/.test(kind) && q[3] > y && q[3] < f[3] + .7 && q[0] < f[1] + .3 && q[1] > f[0] - .3 && q[4] < f[5] + .3 && q[5] > f[4] - .3 && tall(q) < 1.1) y = q[3];
      const r = clip([f[0] - .16, f[1] + .16, f[4] - .16, f[5] + .16]), w = r[1] - r[0], d = r[3] - r[2];
      if (porch) { // face away from the middle of the building
        const cx = (f[0] + f[1]) / 2 - (all[0] + all[1]) / 2, cz = (f[4] + f[5]) / 2 - (all[4] + all[5]) / 2;
        if (own.some(p => p.box[2] < y + .1 && p.box[3] > y + 1.4 && p.box[0] < r[1] - .3 && p.box[1] > r[0] + .3 && p.box[4] < r[3] - .3 && p.box[5] > r[2] + .3)) continue;
        const axis = Math.abs(cx) / all[1] > Math.abs(cz) / all[5] ? 'x' : 'z', across = axis === 'x' ? d : w; if (across < 1.7) continue;
        b.gable(r, y + .02, Math.min(1.1, across * .24), axis); tops.push({ r, y, porch: true });
      } else { b.gable(r, y + .02, Math.min(2.6, Math.min(w, d) * .24 + .1), w >= d ? 'x' : 'z'); tops.push({ r, y }); }
    }
    // Pilasters round the walls under each main roof
    const walls = own.filter(p => /marble|basalt|brick|plate/.test(p.kind) && tall(p.box) > 1.5 && p.box[2] < 1.3 && Math.max(wide(p.box), deep(p.box)) > 1.4);
    for (const t of tops) {
      if (t.porch) continue;
      const under = walls.filter(({ box: q }) => q[0] > t.r[0] - .3 && q[1] < t.r[1] + .3 && q[4] > t.r[2] - .3 && q[5] < t.r[3] + .3); if (!under.length) continue;
      const body = [Math.min(...under.map(p => p.box[0])), Math.max(...under.map(p => p.box[1])), Math.min(...under.map(p => p.box[4])), Math.max(...under.map(p => p.box[5]))];
      if (body[1] - body[0] < 1.6 || body[3] - body[2] < 1.6) continue;
      b.pilasters(body, Math.min(...under.map(p => p.box[2])), Math.min(t.y, Math.max(...under.map(p => p.box[3]))) - .12);
    }
  }
  // Lone hipped roofs get a finial, tall drums a bronze belt
  for (const p of roofs) if (tall(p.box) > .6 && !tops.some(t => t.r[0] < p.box[1] && t.r[1] > p.box[0] && t.r[2] < p.box[5] && t.r[3] > p.box[4]) && Math.abs(wide(p.box) - deep(p.box)) < .3) b.P.sphere(b.tile('bronze'), .12, (p.box[0] + p.box[1]) / 2, p.box[3] + .06, (p.box[4] + p.box[5]) / 2, { seg: 8, rings: 5 });
  OWN[id]?.(b);
}

function paintOn(P, name, kind, options) {
  P.tile(name, t => { t._ctx.drawImage(kind === 'flag' ? flag() : kind === 'shield' || kind === 'hub' ? shield() : surface(kind), t.x0, t.y0); if (kind === 'flag' || kind === 'shield' || kind === 'hub' || kind === 'door' || kind === 'plate' || kind === 'medical') t._prop._fix = true; }, options);
}

function rebuild(P, original, id, plain) {
  // Which surfaces are lamps and lit windows is decided by a model's name, so have the lights worked out under the original's.
  const { bake } = P;
  if (typeof bake === 'function' && P.recipeId) P.bake = function (...args) { const own = this.recipeId; this.recipeId = id; try { return bake.apply(this, args); } finally { this.recipeId = own; } };
  const military = MILITARY.test(id), kinds = new Map(), alias = new Map(), posts = [], gone = [], had = P.parts.length;
  // Surfaces the game moves or lights by name must keep a surface of their own.
  const named = JSON.stringify([original.sway, original.glow, original.emitters]) || '';
  // The original draws into this stand-in, which repaints surfaces and turns posts into columns on the way.
  const stage = new Proxy(P, { get(target, key, self) {
    if (key === 'tile') return (name, draw, options) => {
      let kind = surfaceFor(name, military, id); if (DROP[id]?.test(name)) kind = '=';
      if (kind?.[0] === '=') { const to = P.tiles.has(kind.slice(1)) ? kind.slice(1) : [...P.tiles.keys()][0]; if (to) { alias.set(name, to); kinds.set(name, 'keep'); return name; } kind = null; }
      if (plain && kind === 'tiles' && !/roof|shingle/i.test(name)) kind = 'plate'; kinds.set(name, kind || 'keep');
      if (kind && kind !== 'tint' && !SPINS.test(name)) {
        const same = !named.includes('"' + name + '"') && [...kinds].find(([n, k]) => n !== name && k === kind && P.tiles.has(n))?.[0];
        if (same) { alias.set(name, same); return name; }
        paintOn(P, name, kind, options); return name;
      }
      const stamp = STAMPS[id]?.[name];
      P.tile(name, t => { draw(t); if (kind === 'tint') tint(t, military); if (stamp) stampOn(t, ...stamp); }, options); return name;
    };
    if (key === 'tiles') return P.tiles;
    if (key === 'add') return (name, geometry, options) => {
      const n = P.parts.length; P.add(alias.get(name) || name, geometry, options);
      const part = P.parts[n]; part.computeBoundingBox(); let kind = kinds.get(name); const { min, max } = part.boundingBox, box = [min.x, max.x, min.y, max.y, min.z, max.z];
      if (DROP[id]?.test(name)) { P.parts.pop(); P.partTile.pop(); gone.push(box); }
      else if ((/^(post|timber|pole|pillar|column)$/.test(name) || /^(trim|frame|stone|render)$/.test(name) && Math.min(wide(box), deep(box)) > .13) && wide(box) < .34 && deep(box) < .34 && tall(box) > 1.55 && tall(box) < 4.6 && posts.length < 24 && !plain && !NO_ROOF.test(id)) { P.parts.pop(); P.partTile.pop(); posts.push(box); }
      else {
        // A roof deck or a floor that shares its surface with the trim is not made of bronze.
        let deck = false; const slab = geometry.attributes.position.count <= 36;
        if ((kind === 'bronze' || kind === 'key') && wide(box) * deep(box) > 3 && tall(box) < .8 && (slab || box[3] < 1.9)) {
          kind = 'pavers'; let to = [...kinds].find(([q, k]) => k === kind && P.tiles.has(q))?.[0];
          if (!to && P.tiles.size < 16) { to = 'tb-' + kind; paintOn(P, to, kind); kinds.set(to, kind); }
          if (to) { P.parts.pop(); P.partTile.pop(); P.add(to, geometry, options); P.parts[n].computeBoundingBox(); deck = slab && box[3] > 1.9; }
        }
        P.parts[n].userData = { tb: { name, kind, box, deck } };
      }
      return self;
    };
    return Reflect.get(target, key, self);
  } });
  original.build(stage);
  const own = P.parts.slice(had).map(p => p.userData?.tb).filter(Boolean), b = new Builder(P, own, new Map([...kinds].filter(([n]) => P.tiles.has(n))), military, posts, gone);
  if (!P.origin) { // the game centres a model on its bounds, so take them before anything is added
    const m = [...own.map(p => p.box), ...posts, ...gone], lo = i => Math.min(...m.map(q => q[i])), hi = i => Math.max(...m.map(q => q[i])); P.origin = [(lo(0) + hi(1)) / 2, (lo(4) + hi(5)) / 2];
  }
  if (plain) return;
  for (const q of posts) b.column((q[0] + q[1]) / 2, (q[4] + q[5]) / 2, q[2], q[3], Math.min(.15, .06 + tall(q) * .03));
  try { architecture(b, id); } catch (error) { console.warn('[thebastion] ' + id + ': ' + error); }
}

// The game hands every model it is about to need to a background worker, which cannot run a mod's code: it fails, the game
// asks again, and the building stays invisible for half a minute. So watch that queue and build this mod's models here
// instead, a few milliseconds at a time, as soon as they are asked for.
function forgeOnDemand(api, forge) {
  if (typeof forge.forgeQueueInfo !== 'function' || typeof forge.buildProp !== 'function') return;
  const turn = globalThis.__bastionForge = {}, own = api.id + ':', failed = new Set();
  const mine = id => typeof id === 'string' && id.startsWith(own) && !failed.has(id) && !forge.isForged(id);
  const timer = setInterval(() => {
    if (globalThis.__bastionForge !== turn) return clearInterval(timer);
    const q = forge.forgeQueueInfo(), want = [q.inFlight, q.inFlight2, ...(q.pool || []), ...(q.queue || [])].filter(mine);
    if (!want.length) return;
    const start = performance.now();
    for (const id of new Set(want)) {
      try { const made = forge.buildProp(id); if (made?.material?.map) forge.queueUpload?.(made.material.map); }
      catch (error) { failed.add(id); api.warn(id + ': ' + error); }
      if (performance.now() - start > 10) break;
    }
  }, 40);
}

export async function bastionStructures(api) {
  const urls = [...document.querySelectorAll('script[type="module"][src],link[rel="modulepreload"]')].map(e => e.src || e.href).concat(performance.getEntriesByType('resource').map(e => e.name));
  const boot = urls.find(u => /\/assets\/boot-[\w-]+\.js(\?|$)/.test(u));
  const forge = boot && Object.values(await import(boot)).find(p => p && typeof p === 'object' && typeof p.getRecipe === 'function' && typeof p.ensureRecipes === 'function' && typeof p.registerRecipe === 'function');
  if (!forge) return api.warn('buildings: this version of the game is not supported yet; they keep their own look');
  crest = new Image(); crest.crossOrigin = 'anonymous'; crest.src = api.url + 'title/emblem.png'; await crest.decode();
  const made = new Set(), ids = [...new Set([...Object.values(NAMES), ...Object.values(AS_ONE).flat(), ...LOOSE, ...Object.values(SMALL)])];
  const big = new Set([...Object.values(NAMES), ...Object.values(AS_ONE).flat(), ...LOOSE]);
  await forge.ensureRecipes(ids);
  for (const id of ids) {
    const original = forge.getRecipe(id); if (!original?.build) continue;
    const { json, ...rest } = original;
    api.registerRecipe(api.id + ':' + id, { ...rest, id: api.id + ':' + id, build: P => rebuild(P, original, id, !big.has(id)) }); made.add(id);
  }
  for (const [id, draw] of Object.entries(NEW)) { api.registerRecipe(api.id + ':' + id, { build: P => draw(new Builder(P, [], new Map(), true)) }); made.add(id); }
  forgeOnDemand(api, forge);
  const table = api.getTable('BUILDABLES'), patch = {};
  for (const [row, prop] of Object.entries(NAMES)) if (table[row]?.prop === prop && made.has(prop)) patch[row] = { prop: api.id + ':' + prop };
  for (const [prop, parts] of Object.entries(AS_ONE)) for (const [row, now] of Object.entries(table)) if (now.prop === prop && parts.every(p => made.has(p))) patch[row] = { prop: api.id + ':' + prop };
  api.patchTable({ table: 'BUILDABLES', onError: 'skip', patch });
  // The benches, bins, sheds and crates a colony puts round its buildings: repainted only
  try {
    const now = api.getTable('COLONY_PROPS'), small = {};
    for (const [key, prop] of Object.entries(SMALL)) if (now[key] === prop && made.has(prop)) small[key] = api.id + ':' + prop;
    api.patchTable({ table: 'COLONY_PROPS', onError: 'skip', patch: small });
  } catch (error) { api.warn('small colony props: ' + error); }
}
