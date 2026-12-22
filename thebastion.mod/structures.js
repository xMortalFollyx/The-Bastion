// Every building the player puts up, in Bastion colours and Greco-Roman style.
//
// Each one starts from the game's own model, so doors, windows, night lights, moving parts and the places where people sit and
// work stay exactly where the game expects them. Its surfaces are repainted, and the architecture is then set out from its
// own layout: tiled gables with pediments on the roofs, columns where posts stood, pilasters that keep clear of doors and
// windows, bronze cornices, and shields.
import { AS_ONE, NAMES, SMALL } from './structure-list.js';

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
const SPINS = /blade|fan|rotor|sail|hub|dish|arm$/i;
const MILITARY = /Turret|Sam[SLR]|GunNest|AtGun|at_gun|Mortar|Bunker|fobWall|Gate|Watchtower|Radar|Barrier|Militia|MotorPool|MilGarage|Armory|Army|colonyBarracks|Quonset|Ammo|DrillYard|Muster|Police|Recruit|Weapons|Airbase|^def_|Hesco|Generator|fobBattery|Container|Comms|droneSentry|Searchlight|Floodlight|Procure|deepDrill|RadioMast|RadioTower|LightTower/;
// Models whose surface names mean something else.
const ODD = [
  [/^fob(Landing|Mule)Pad$/, { edge: 'tint', corner: 'pavers', rim: 'tint', ring: 'tint' }, 'tint'], [/^fobShipPad$|^colonyAirbase$/, { pad: 'tint', strip: 'tint' }], [/^fob(Habitat|Battery)$|^enemyBurnBarrel$|^moonHabPod$/, { shell: 'plate' }], [/^deepDrillRig$/, { shell: 'plate', roof: 'plate' }],
  [/^fobTent$/, { wall: 'cloth', roof: 'cloth', gable: 'cloth', net: 'stripes' }], [/Drum|Crate|^cacheContainer$|^fobContainer$|CargoNet/, { side: 'plate', wall: 'plate', front: 'plate', panel: 'plate', top: 'plate', roof: 'plate', lid: 'plate', end: 'plate' }],
  [/^colony(Park|QuietGarden|TeaGarden|Plaza)$/, { crown: null, bed: null }], [/^colonyGovOffice$/, { band: 'pavers' }], [/^colonyWaterReclaim$/, { htank: 'plate' }], [/^siteHermitShack$/, { corr: 'marble' }],
];
function surfaceFor(name, military, id) {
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
  constructor(P, own, kinds, military, posts = []) { this.posts = posts; this.P = P; this.own = own; this.kinds = kinds; this.military = military; this.stock = new Map(); }
  // A tile for a surface: one the model already has, or a new one while there is room (the game allows 16).
  tile(kind) {
    if (this.stock.has(kind)) return this.stock.get(kind);
    let name = [...this.kinds].find(([n, k]) => k === kind && this.P.tiles.has(n))?.[0];
    if (!name && this.P.tiles.size < 16) { name = 'tb-' + kind; paintOn(this.P, name, kind); }
    if (!name) for (const other of { column: ['plain', 'marble', 'pavers'], plain: ['column', 'marble', 'pavers'], marble: ['plain', 'pavers', 'basalt'], basalt: ['marble', 'iron'], bronze: ['key', 'pavers'], key: ['bronze'], shield: ['bronze', 'key'], tiles: ['cloth', 'brick'], iron: ['plate', 'basalt'] }[kind] || []) {
      name = [...this.kinds].find(([n, k]) => k === other && this.P.tiles.has(n))?.[0] || this.stock.get(other); if (name) break;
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
  fobLampPost(b) { b.box('bronze', -.14, .14, 1, 1.12, -.14, .14); },
};
const NO_ROOF = /Turret|WaterTower|Sam|Gun|Mortar|at_gun|Pad$|Airbase|Stall|Cart|LeanTo|Tent|HermitShack|SolarField|Solar|Tub|Container$|deepDrill|FarmTunnels|Greenhouse|Generator|Battery|Drum|HabPod|moonHab|Watchtower|Monument|Fence|Lamp|Light|Kiosk|FoodStall|TarpLean|HoloTheatre|ScrapWorks|MotorPool/;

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
  P.tile(name, t => { t._ctx.drawImage(kind === 'flag' ? flag() : kind === 'shield' ? shield() : surface(kind), t.x0, t.y0); if (kind === 'flag' || kind === 'shield' || kind === 'door' || kind === 'plate') t._prop._fix = true; }, options);
}

function rebuild(P, original, id, plain) {
  const military = MILITARY.test(id), kinds = new Map(), alias = new Map(), posts = [], had = P.parts.length;
  // Surfaces the game moves or lights by name must keep a surface of their own.
  const named = JSON.stringify([original.sway, original.glow, original.emitters]) || '';
  // The original draws into this stand-in, which repaints surfaces and turns posts into columns on the way.
  const stage = new Proxy(P, { get(target, key, self) {
    if (key === 'tile') return (name, draw, options) => {
      let kind = surfaceFor(name, military, id); if (plain && kind === 'tiles' && !/roof|shingle/i.test(name)) kind = 'plate'; kinds.set(name, kind || 'keep');
      if (kind && kind !== 'tint' && !SPINS.test(name)) {
        const same = !named.includes('"' + name + '"') && [...kinds].find(([n, k]) => n !== name && k === kind && P.tiles.has(n))?.[0];
        if (same) { alias.set(name, same); return name; }
        paintOn(P, name, kind, options); return name;
      }
      P.tile(name, t => { draw(t); if (kind === 'tint') tint(t, military); }, options); return name;
    };
    if (key === 'tiles') return P.tiles;
    if (key === 'add') return (name, geometry, options) => {
      const n = P.parts.length; P.add(alias.get(name) || name, geometry, options);
      const part = P.parts[n]; part.computeBoundingBox(); let kind = kinds.get(name); const { min, max } = part.boundingBox, box = [min.x, max.x, min.y, max.y, min.z, max.z];
      if ((/^(post|timber|pole|pillar|column)$/.test(name) || /^(trim|frame|stone|render)$/.test(name) && Math.min(wide(box), deep(box)) > .13) && wide(box) < .34 && deep(box) < .34 && tall(box) > 1.55 && tall(box) < 4.6 && posts.length < 24 && !plain && !NO_ROOF.test(id)) { P.parts.pop(); P.partTile.pop(); posts.push(box); }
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
  const own = P.parts.slice(had).map(p => p.userData?.tb).filter(Boolean), b = new Builder(P, own, new Map([...kinds].filter(([n]) => P.tiles.has(n))), military, posts);
  if (!P.origin) { // the game centres a model on its bounds, so take them before anything is added
    const m = [...own.map(p => p.box), ...posts], lo = i => Math.min(...m.map(q => q[i])), hi = i => Math.max(...m.map(q => q[i])); P.origin = [(lo(0) + hi(1)) / 2, (lo(4) + hi(5)) / 2];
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
  const made = new Set(), ids = [...new Set([...Object.values(NAMES), ...Object.values(AS_ONE).flat(), ...Object.values(SMALL)])];
  const big = new Set([...Object.values(NAMES), ...Object.values(AS_ONE).flat()]);
  await forge.ensureRecipes(ids);
  for (const id of ids) {
    const original = forge.getRecipe(id); if (!original?.build) continue;
    const { json, ...rest } = original;
    api.registerRecipe(api.id + ':' + id, { ...rest, id: api.id + ':' + id, build: P => rebuild(P, original, id, !big.has(id)) }); made.add(id);
  }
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
