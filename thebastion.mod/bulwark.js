// The MSV Bulwark as a great Bastion war galley: a planked hull with rows of oars, towers with red roofs, a lighthouse, a
// scrolled prow with the bow cannon as its ram, and a curling stern.
//
// The real ship stays exactly where it is. The galley is built around and below it, and follows it: it grows with every
// new section, leaves room for pods, dock arms, rings and outside modules, and anything that stands above a room folds away
// as soon as that room is looked at. Nothing here can be clicked, so building and selecting work as before.
import { loft } from './kestrel.js';

const C = { pitch: 0x17181f, plank: 0x262630, plank2: 0x1e1e27, deck: 0x3a302b, deck2: 0x322a26, bronze: 0xc8922e, brass: 0xe8bd5a,
  red: 0xa3181d, red2: 0x86131a, stone: 0xb6a68b, stone2: 0x9b8c74, cream: 0xe6d9bd, iron: 0x59606b, black: 0x0c0d12,
  lamp: 0xffd58a, ember: 0xff3b22, sky: 0x6fc0ff };
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = k => k * k * (3 - 2 * k);

// ---- A small model maker: flat-shaded triangles, coloured per face, in two materials (lit and glowing).
class Mason {
  constructor() { this.lit = { p: [], n: [], c: [] }; this.glow = { p: [], n: [], c: [] }; this.at = [0, 0, 0]; }
  tri(a, b, c, color, glow = false) {
    const out = glow ? this.glow : this.lit, [ox, oy, oz] = this.at;
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n);
    if (l < 1e-9) return;
    // Colours are given as seen on screen; the renderer wants them linear.
    const rgb = [color >> 16 & 255, color >> 8 & 255, color & 255].map(x => (x / 255) ** 2.2);
    for (const q of [a, b, c]) { out.p.push(q[0] + ox, q[1] + oy, q[2] + oz); out.n.push(n[0] / l, n[1] / l, n[2] / l); out.c.push(...rgb); }
  }
  quad(a, b, c, d, color, glow) { this.tri(a, b, c, color, glow); this.tri(a, c, d, color, glow); }
  // Eight corners: the first four go round one end, the last four round the other in the same order.
  hexa(v, color, glow) {
    const mid = [0, 1, 2].map(k => v.reduce((s, q) => s + q[k], 0) / 8);
    for (const f of [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]) {
      const q = f.map(i => v[i]), u = [0, 1, 2].map(k => q[1][k] - q[0][k]), w = [0, 1, 2].map(k => q[2][k] - q[0][k]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const out = [0, 1, 2].reduce((s, k) => s + n[k] * ((q[0][k] + q[2][k]) / 2 - mid[k]), 0) >= 0;
      out ? this.quad(q[0], q[1], q[2], q[3], color, glow) : this.quad(q[3], q[2], q[1], q[0], color, glow);
    }
  }
  box(x0, x1, y0, y1, z0, z1, color, glow) {
    this.hexa([[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], color, glow);
  }
  // A square bar from a to b.
  bar(a, b, r, color, glow) {
    const d = [0, 1, 2].map(k => b[k] - a[k]), l = Math.hypot(...d) || 1, t = d.map(v => v / l), up = Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
    let s = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]]; const sl = Math.hypot(...s); s = s.map(v => v / sl);
    const w = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]];
    const ring = o => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => [0, 1, 2].map(k => o[k] + (s[k] * i + w[k] * j) * r));
    this.hexa([...ring(a), ...ring(b)], color, glow);
  }
  // Rings of radius r at height y, round the vertical axis at x, z.
  lathe(x, z, rows, seg = 8, spin = Math.PI / 8) {
    const at = (r, y, i) => [x + r * Math.cos(spin + i / seg * TAU), y, z + r * Math.sin(spin + i / seg * TAU)];
    for (let j = 0; j + 1 < rows.length; j++) {
      const [r0, y0] = rows[j], [r1, y1, color, alt, glow] = rows[j + 1];
      for (let i = 0; i < seg; i++) this.quad(at(r0, y0, i), at(r1, y1, i), at(r1, y1, i + 1), at(r0, y0, i + 1), alt && i % 2 ? alt : color, glow);
    }
  }
  // A flat band that follows a path in the x-y plane, w wide in z and h thick, both changing along it.
  band(path, color, edge) {
    const cut = path.map(([x, y, w, h], i) => {
      const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l * h / 2, ny = (b[0] - a[0]) / l * h / 2;
      return (z0, z1, k = 1) => [[x - nx * k, y - ny * k, z0], [x + nx * k, y + ny * k, z0], [x + nx * k, y + ny * k, z1], [x - nx * k, y - ny * k, z1]];
    });
    for (let i = 0; i + 1 < path.length; i++) {
      const w0 = path[i][2] / 2, w1 = path[i + 1][2] / 2;
      this.hexa([...cut[i](-w0, w0), ...cut[i + 1](-w1, w1)], typeof color === 'function' ? color(i) : color);
      if (edge) for (const s of [-1, 1]) this.hexa([...cut[i](s * w0 - .9, s * w0 + .9, 1.5), ...cut[i + 1](s * w1 - .9, s * w1 + .9, 1.5)], edge);
    }
  }
  // A shield with the Spartan mark, facing sideways (z) or up (y).
  shield(x, y, z, s, r, face) {
    const seg = 12, at = (q, i, d) => [x + q * Math.cos(i / seg * TAU), y + q * Math.sin(i / seg * TAU), z + s * d];
    for (let i = 0; i < seg; i++) {
      const [i0, i1] = s > 0 ? [i, i + 1] : [i + 1, i];
      this.tri([x, y, z + s * 1.0], at(r * .8, i0, .8), at(r * .8, i1, .8), face);
      this.quad(at(r * .8, i0, .8), at(r, i0, .5), at(r, i1, .5), at(r * .8, i1, .8), C.bronze);
      this.quad(at(r, i0, .5), at(r, i0, -.6), at(r, i1, -.6), at(r, i1, .5), C.bronze);
    }
    for (const k of [-1, 1]) this.bar([x, y + r * .5, z + s * 1.1], [x + k * r * .42, y - r * .48, z + s * 1.1], r * .09, C.brass);
  }
}

// ---- The hull's lines. x runs from stern to bow.
const BOW = 142;
function lines(tail) {
  const stern = tail - 74;
  const half = x => x > 48 ? 64 * Math.sqrt(Math.max(0, 1 - ((x - 48) / (BOW - 48)) ** 2)) ** 1.15 : x < stern + 46 ? 40 + 24 * ease(clamp((x - stern) / 46, 0, 1)) : 64;
  const top = x => x > 72 ? -12 + 15 * ((x - 72) / (BOW - 72)) ** 2 : x < stern + 30 ? -12 + 7 * ((stern + 30 - x) / 30) ** 2 : -12;
  const keel = x => x > 60 ? -56 + 22 * ((x - 60) / (BOW - 60)) ** 2 : x < stern + 60 ? -56 + 26 * ((stern + 60 - x) / 60) ** 2 : -56;
  return { stern, half, top, keel };
}

function hullShape(m, L, blocked) {
  const xs = []; for (let x = L.stern; x < BOW - .5; x += x > 96 ? 3 : 8) xs.push(x); xs.push(BOW);
  const strakes = [[1, 0, C.red], [1.01, .10, C.bronze], [1.02, .14, C.plank], [1.0, .28, C.plank2], [.97, .42, C.plank], [.90, .56, C.plank2], [.76, .72, C.plank], [.5, .88, C.pitch], [0, 1, C.pitch]];
  const at = (x, [w, d], s) => { const t = L.top(x); return [x, t + (L.keel(x) - t) * d, s * L.half(x) * w]; };
  for (let i = 0; i + 1 < xs.length; i++) for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [xs[i], xs[i + 1]] : [xs[i + 1], xs[i]];
    for (let j = 0; j + 1 < strakes.length; j++) m.quad(at(a, strakes[j + 1], s), at(b, strakes[j + 1], s), at(b, strakes[j], s), at(a, strakes[j], s), strakes[j][2]);
    // Side deck, well below the lowest room floor
    const y = x => L.top(x) - .8;
    for (let k = 0; k < 6; k++) m.quad([a, y(a), s * L.half(a) * k / 6], [a, y(a), s * L.half(a) * (k + 1) / 6].map(v => v), [b, y(b), s * L.half(b) * (k + 1) / 6], [b, y(b), s * L.half(b) * k / 6], (k + i) % 2 ? C.deck : C.deck2);
  }
  // Stern board
  for (const s of [-1, 1]) for (let j = 0; j + 1 < strakes.length; j++) {
    const a = at(L.stern, strakes[j], s), b = at(L.stern, strakes[j + 1], s), a0 = [a[0], a[1], 0], b0 = [b[0], b[1], 0];
    s > 0 ? m.quad(a0, a, b, b0, C.plank2) : m.quad(b0, b, a, a0, C.plank2);
  }
  // Rail, lattice and shields. Gaps are left wherever something sticks out of the ship.
  for (const s of [-1, 1]) {
    let n = 0;
    for (let x = L.stern + 2; x < BOW - 14; x += 8) {
      const x1 = x + 8, z0 = s * L.half(x), z1 = s * L.half(x1), y0 = L.top(x), y1 = L.top(x1);
      m.bar([x, y0 + .2, z0], [x1, y1 + .2, z1], .9, C.bronze);
      n++;
      if (blocked(x - 2, x1 + 2, s)) continue;
      m.bar([x, y0 + 7, z0], [x1, y1 + 7, z1], .75, C.bronze);
      m.bar([x, y0, z0], [x1, y1 + 7, z1], .4, C.cream); m.bar([x, y0 + 7, z0], [x1, y1, z1], .4, C.cream); m.bar([x, y0, z0], [x, y0 + 7, z0], .55, C.brass);
      if (n % 2 && x < 92) m.shield(x + 4, (y0 + y1) / 2 + 2.6, (z0 + z1) / 2 + s * 1.2, s, 4.3, n % 4 === 1 ? C.red : C.black);
    }
  }
}

function prow(m, L) {
  // Stem post: up from the ram, sweeping forward and curling back over the deck
  const up = [[136, -30, 9, 9], [143, -14, 9, 9], [150, 4, 8.500, 8], [155, 22, 8, 7], [155, 38, 7.500, 6.500], [149, 50, 7, 6], [139, 55, 6.500, 5.500], [130, 51, 6, 5], [127, 43, 5.500, 4.500], [131, 37, 5, 4], [137, 38, 4, 3.500], [138, 43, 3, 3]];
  m.band(up, C.pitch, C.bronze);
  // The cannon runs out through a bronze collar, with ram blades round it
  for (const [y, z] of [[-10.5, 7], [-10.5, -7], [-33, 8], [-33, -8], [-22, 14], [-22, -14]]) {
    m.hexa([[128, y - 2.6, z - 2.6], [128, y + 2.6, z - 2.6], [128, y + 2.6, z + 2.6], [128, y - 2.6, z + 2.6], [168, y - .3, z * .92 - .3], [168, y + .3, z * .92 - .3], [168, y + .3, z * .92 + .3], [168, y - .3, z * .92 + .3]], C.bronze);
  }
  for (const s of [-1, 1]) {
    // Cheeks and the ship's burning eyes
    const e = x => s * (L.half(x) + .6);
    m.hexa([[100, -11, e(100)], [100, -1, e(100)], [100, -1, e(100) + s * 1.500], [100, -11, e(100) + s * 1.500], [122, -9, e(122)], [122, 4, e(122)], [122, 4, e(122) + s * 1.500], [122, -9, e(122) + s * 1.500]], C.pitch);
    m.hexa([[105, -7.5, e(105) + s * 1.4], [105, -3, e(105) + s * 1.4], [105, -3, e(105) + s * 2.4], [105, -7.5, e(105) + s * 2.4], [118, -5, e(118) + s * 1.4], [118, -.5, e(118) + s * 1.4], [118, -.5, e(118) + s * 2.4], [118, -5, e(118) + s * 2.4]], C.ember, true);
  }
}

function tower(m, x, z, base, mast) {
  m.lathe(x, z, [[7.500, base], [6.6, base + 4, C.stone2], [5.8, base + 5, C.bronze], [5.2, base + 34, C.stone, C.stone2], [7.2, base + 38, C.stone2], [7.2, base + 41, C.stone], [5, base + 41, C.stone2], [4, base + 41, C.stone2], [3.8, base + 49, C.stone, C.stone2], [5.2, base + 50, C.bronze], [0, base + 63, C.red, C.red2]]);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; m.box(x + 6.6 * Math.cos(a) - 1, x + 6.6 * Math.cos(a) + 1, base + 41, base + 43.500, z + 6.6 * Math.sin(a) - 1, z + 6.6 * Math.sin(a) + 1, C.stone); }
  for (const y of [14, 24]) for (let i = 0; i < 4; i++) { const a = i / 4 * TAU, r = 5.3; m.box(x + r * Math.cos(a) - .8, x + r * Math.cos(a) + .8, base + y, base + y + 4, z + r * Math.sin(a) - .8, z + r * Math.sin(a) + .8, C.lamp, true); }
  if (!mast) return m.bar([x, base + 62, z], [x, base + 68, z], .5, C.brass);
  // Mast, sloping yard and the sail furled under it in the mod's crimson and cream
  m.bar([x, base + 60, z], [x, base + 88, z], .9, C.deck); m.lathe(x, z, [[0, base + 86], [1.8, base + 88, C.brass], [0, base + 92, C.brass]], 6);
  const a = [x - 44, base + 68, z], b = [x + 30, base + 86, z], p = k => a.map((v, i) => v + (b[i] - v) * k);
  m.bar(a, b, .8, C.deck);
  for (let i = 0; i < 14; i++) { const q0 = p(.03 + i * .067), q1 = p(.03 + (i + 1) * .067), r = 1.5 + .5 * Math.sin(i * 1.9); q0[1] -= 2; q1[1] -= 2; m.bar(q0, q1, r, i % 2 ? C.cream : C.red); }
  for (const [k, dx] of [[.05, -16], [.95, 16]]) m.bar(p(k), [x + dx, base + 3, z], .16, C.stone2);
}

function lighthouse(m, x, y) {
  m.lathe(x, 0, [[8, y], [8, y + 3, C.stone2], [5.500, y + 5, C.bronze], [4.4, y + 46, C.stone, C.stone2], [7, y + 49, C.bronze], [7, y + 51, C.stone], [3, y + 51, C.stone2], [3, y + 53, C.bronze]], 10);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; m.bar([x + 6.6 * Math.cos(a), y + 51, 6.6 * Math.sin(a)], [x + 6.6 * Math.cos(a), y + 54, 6.6 * Math.sin(a)], .35, C.brass); }
  // A Spartan bearing a lit globe
  m.box(x - 1.2, x + 1.2, y + 53, y + 58, -1.8, 1.8, C.bronze); m.box(x - 1.6, x + 1.6, y + 58, y + 63, -2.3, 2.3, C.bronze); m.box(x - 1.3, x + 1.3, y + 63, y + 65.500, -1.3, 1.3, C.brass); m.box(x - 2.2, x + 1.2, y + 65, y + 67, -.4, .4, C.red);
  for (const s of [-1, 1]) m.bar([x, y + 62, s * 2.4], [x, y + 69, s * 3.4], .7, C.bronze);
  const R = 4.6, cy = y + 72; const rows = []; for (let i = 0; i <= 8; i++) { const t = -Math.PI / 2 + i / 8 * Math.PI; rows.push([R * Math.cos(t), cy + R * Math.sin(t), C.sky, 0x9ad4ff, true]); }
  m.lathe(x, 0, rows, 12);
}

// A long house with lit windows and a tiled roof, standing on a room's own roof.
function house(m, x0, x1, z0, z1, y) {
  const mid = (z0 + z1) / 2, h = y + 4, top = y + 9.500, o = .9;
  m.box(x0, x1, y, h, z0, z1, C.stone2); m.box(x0 - .3, x1 + .3, y, y + .8, z0 - .3, z1 + .3, C.bronze);
  for (let x = x0 + 2.4; x < x1 - 2; x += 4.2) for (const z of [z0, z1]) m.box(x, x + 1.7, y + 1.4, y + 3.3, z - .15, z + .15, C.lamp, true);
  const n = Math.max(2, Math.round((x1 - x0) / 2));
  for (let i = 0; i < n; i++) {
    const a = x0 - o + (x1 - x0 + 2 * o) * i / n, b = x0 - o + (x1 - x0 + 2 * o) * (i + 1) / n, c = i % 2 ? C.red : C.red2;
    m.quad([a, h, z1 + o], [b, h, z1 + o], [b, top, mid], [a, top, mid], c); m.quad([b, h, z0 - o], [a, h, z0 - o], [a, top, mid], [b, top, mid], c);
  }
  m.tri([x1 + .1, h, z1], [x1 + .1, h, z0], [x1 + .1, top - .4, mid], C.stone); m.tri([x0 - .1, h, z0], [x0 - .1, h, z1], [x0 - .1, top - .4, mid], C.stone);
  m.bar([x0 - o, top, mid], [x1 + o, top, mid], .45, C.bronze);
}

// The curling stern. In the tail section's own space, so it moves with it. The engines stay clear underneath.
function sternCurl(m) {
  m.band([[-44, 7, 44, 5], [-62, 9, 44, 6], [-80, 15, 42, 7], [-94, 27, 39, 7], [-101, 43, 35, 6.500], [-99, 60, 31, 6], [-89, 73, 27, 5.500], [-74, 79, 23, 5], [-60, 76, 19, 4.500], [-52, 67, 15, 4], [-55, 58, 12, 3.500], [-62, 57, 9, 3], [-64, 62, 6, 2.500]], i => i % 2 ? C.plank : C.pitch, C.bronze);
  for (const s of [-1, 1]) { m.bar([-60, 11, s * 20], [-84, 32, s * 17], 1, C.bronze); m.shield(-70, 1, s * 35.5, s, 6.500, C.red); }
}

const OAR = 47;
function oarModel(m) {
  m.bar([0, 0, -2], [0, 0, OAR - 10], .55, C.stone2); m.hexa([[-.4, -.5, OAR - 12], [-.4, .5, OAR - 12], [.4, .5, OAR - 12], [.4, -.5, OAR - 12], [-2.1, -.35, OAR], [-2.1, .35, OAR], [2.1, .35, OAR], [2.1, -.35, OAR]], C.pitch);
  m.box(-.35, .35, .42, .75, OAR - 9, OAR - .8, C.sky, true);
}

async function emblem(api) {
  const image = new Image(); image.crossOrigin = 'anonymous'; image.src = api.url + 'title/emblem.png'; await image.decode();
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#c8922e'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#15161c'; g.fillRect(10, 10, 236, 236); g.drawImage(image, 18, 14, 220, 220);
  return c;
}

class Galley {
  constructor(view, crest) {
    this.v = view; this.crest = crest; this.key = ''; this.t = 0; this.stroke = 0; this.out = 1; this.parts = [];
    const mesh = view.hull.tail.children.find(o => o.isMesh && !o.isInstancedMesh);
    let proto = Object.getPrototypeOf(mesh.geometry); while (Object.getPrototypeOf(Object.getPrototypeOf(proto)) !== Object.prototype && Object.getPrototypeOf(proto).setAttribute) proto = Object.getPrototypeOf(proto);
    this.T = { Group: view.ship.constructor, Mesh: mesh.constructor, Geometry: proto.constructor };
    view.scene.traverse(o => { if (o.isInstancedMesh) this.T.Many ||= o.constructor; });
    const own = (from, name) => { const k = from.clone(); k.name = name; k.map = null; k.vertexColors = true; k.color.setHex(0xffffff); k.needsUpdate = true; return k; };
    this.lit = own(view.game.M.metal, 'bastion:galley'); this.lit.emissive?.setHex(0x07080c); this.glow = own(view.game.M.lampOn, 'bastion:galley-lamps');
    this.root = new this.T.Group(); this.root.name = 'bastion:galley';
    this.aft = new this.T.Group(); this.aft.name = 'bastion:galley-stern';
  }
  mesh(data, material, cast) {
    const g = new this.T.Geometry(), A = this.v.hull.tail.children.find(o => o.isMesh).geometry.attributes.position.constructor;
    g.setAttribute('position', new A(new Float32Array(data.p), 3)); g.setAttribute('normal', new A(new Float32Array(data.n), 3)); g.setAttribute('color', new A(new Float32Array(data.c), 3));
    const o = new this.T.Mesh(g, material); o.castShadow = cast; o.receiveShadow = material === this.lit; return o;
  }
  add(parent, make, info = null) {
    const m = new Mason(); make(m);
    const g = new this.T.Group(); if (info?.foot) g.position.y = info.foot;
    if (info?.foot) m.at = [0, 0, 0];
    for (const [d, mat] of [[m.lit, this.lit], [m.glow, this.glow]]) if (d.p.length) g.add(this.mesh(d, mat, mat === this.lit));
    parent.add(g);
    if (info) this.parts.push({ g, k: 1, ...info });
    return g;
  }
  clear() {
    for (const r of [this.root, this.aft]) { r.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); r.removeFromParent(); for (const c of [...r.children]) r.remove(c); }
    this.parts = []; this.oars = null;
  }
  // What sticks out of the ship, and on which side: [x0, x1, side]
  obstacles() {
    const v = this.v, out = [];
    for (const n of v.hub.growth?.nodes || []) {
      if (!['sponson', 'dockArm', 'ring'].includes(n.type)) continue;
      const r = v.rectOf('n:' + n.id)?.r; if (!r) continue;
      for (const s of n.type === 'ring' ? [-1, 1] : [Math.sign(r[2] + r[3]) || 1]) out.push([r[0] - 4, r[1] + 4, s, n.type]);
    }
    for (const [id, h] of Object.entries(v.holders)) if (h.r?.kind === 'hull' && v.hub.slots[id]) out.push([h.r.x0 - 3, h.r.x1 + 3, Math.sign(h.r.cz) || 1, 'module']);
    return out;
  }
  sign() {
    const h = this.v.hub;
    return (h.growth?.nodes || []).map(n => n.id + (n.built ? 1 : 0) + (n.side || 0)).join() + '|' + Object.entries(h.slots).map(([k, s]) => k + s.type).join() + '|' + Math.round(this.v.hull.tail.position.x);
  }
  build() {
    this.clear();
    const v = this.v, tail = v.hull.tail.position.x, L = lines(tail), obs = this.obstacles();
    const blocked = (a, b, s) => obs.some(o => o[2] === s && o[0] < b && o[1] > a);
    this.add(this.root, m => { hullShape(m, L, blocked); prow(m, L); });
    // Towers: two pairs at the command block, one pair at the front of each section behind it
    const spots = []; for (const s of [-1, 1]) { spots.push([-25, 47 * s, true], [40, 47 * s, true]); }
    for (const n of v.hub.growth?.nodes || []) if (n.type === 'spine' && n.built) { const r = v.rectOf('n:' + n.id)?.r; if (r) for (const s of [-1, 1]) spots.push([(r[0] + r[1]) / 2, 60 * s, (n.seg | 0) % 2 === 1]); }
    for (const [x, z, mast] of spots) if (!blocked(x - 8, x + 8, Math.sign(z))) this.add(this.root, m => tower(m, x, z, 0, mast), { foot: -12.500, x0: x - 8, x1: x + 8, z0: z - 8, z1: z + 8 });
    this.add(this.root, m => lighthouse(m, -72, 0), { foot: 6.500, x0: -80, x1: -64, z0: -8, z1: 8 });
    // Houses on the roofs
    const roofs = v.deck.roofs, tiers = v.hub.growth?.nodes || [];
    for (const [id, x0, x1, s] of [['hangar', -6, 26, 1], ['med', -26, -10, 1], ['barracks', -50, -30, 1], ['reactor', -77, -54, 1], ['bridge', 31, 48, 1], ['cargo', -14, 26, -1], ['fab', -46, -18, -1], ['hydro', -77, -50, -1], ['bridge', 31, 48, -1]])
      if (roofs[id]) this.add(this.root, m => house(m, x0, x1, s > 0 ? 22 : -33, s > 0 ? 33 : -22, 0), { foot: 7.500, room: id });
    for (const n of tiers) if (n.type === 'spine' && n.built && !tiers.some(d => d.parent === n.id && d.mount === 'up')) {
      const r = v.rectOf('n:' + n.id)?.r; if (r) for (const s of [-1, 1]) this.add(this.root, m => house(m, r[0] + 5, r[1] - 5, s > 0 ? 16 : -27, s > 0 ? 27 : -16, 0), { foot: 7.500, node: n.id });
    }
    this.add(this.aft, sternCurl, { stern: true, foot: .01, x0: tail - 100, x1: tail - 44, z0: -24, z1: 24 });
    this.crestOn(this.aft);
    // Oars, two banks a side
    this.places = []; const m = new Mason(); oarModel(m);
    for (const s of [-1, 1]) for (let bank = 0; bank < 2; bank++) for (let x = L.stern + 16 + bank * 3; x < 92; x += 6)
      if (!blocked(x - 3, x + 3, s)) this.places.push({ x, y: L.top(x) - 8 - bank * 7, z: s * (L.half(x) + .4), s, bank });
    this.oars = [[m.lit, this.lit], [m.glow, this.glow]].map(([d, mat]) => {
      const one = this.mesh(d, mat, false), many = new this.T.Many(one.geometry, mat, Math.max(1, this.places.length));
      many.count = this.places.length; many.frustumCulled = false; many.receiveShadow = mat === this.lit; many.name = 'bastion:oars'; this.root.add(many); return many;
    });
    v.ship.add(this.root); v.hull.tail.add(this.aft);
    this.row();
  }
  crestOn(parent) {
    const T = this.T, sample = this.v.globe?.material?.map || this.v.game.M.metal.map; if (!sample) return;
    if (!this.paint) {
      const tex = sample.clone(); tex.source = new sample.source.constructor(this.crest); tex.colorSpace = this.v.game.M.metal.map?.colorSpace || 'srgb'; tex.flipY = true;
      tex.repeat?.set(1, 1); tex.offset?.set(0, 0); tex.generateMipmaps = true; tex.minFilter = 1008; tex.magFilter = 1006; tex.anisotropy = 8; tex.mipmaps = []; tex.needsUpdate = true;
      this.paint = this.v.game.M.metal.clone(); this.paint.name = 'bastion:crest'; this.paint.map = tex; this.paint.color.setHex(0xffffff); this.paint.emissive?.setHex(0x202020); this.paint.needsUpdate = true;
    }
    // Laid flat over the tail section, upright as the ship is first seen
    const x0 = -73, x1 = -37, z0 = -18, z1 = 18, y = 17, A = this.v.hull.tail.children.find(o => o.isMesh).geometry.attributes.position.constructor, g = new T.Geometry();
    const p = [[x0, y, z1, 0, 0], [x1, y, z1, 1, 0], [x1, y, z0, 1, 1], [x0, y, z1, 0, 0], [x1, y, z0, 1, 1], [x0, y, z0, 0, 1]];
    g.setAttribute('position', new A(new Float32Array(p.flatMap(q => q.slice(0, 3))), 3)); g.setAttribute('normal', new A(new Float32Array(p.flatMap(() => [0, 1, 0])), 3)); g.setAttribute('uv', new A(new Float32Array(p.flatMap(q => q.slice(3))), 2));
    const o = new T.Mesh(g, this.paint); o.receiveShadow = true; parent.add(o);
    this.add(parent, m => { m.box(x0 - 1.500, x1 + 1.500, y - 2.500, y - .1, z0 - 1.500, z1 + 1.500, C.bronze); for (const x of [x0 + 2, x1 - 2]) for (const z of [z0 + 2, z1 - 2]) m.box(x - 1, x + 1, 8, y - 2, z - 1, z + 1, C.stone); });
  }
  row() {
    if (!this.oars) return;
    const out = ease(this.out), amp = .10 + .34 * this.power, A = this.oars[0].instanceMatrix.array;
    this.places.forEach((o, i) => {
      const f = this.stroke - o.x * .022 - o.bank * .5, turn = out * (-.16 + amp * Math.cos(f)) , dip = (.10 + out * .42) + out * (.05 + .13 * this.power) * Math.sin(f), ship = (1 - out) * (OAR - 7);
      const a = (o.s > 0 ? 0 : Math.PI) + turn * o.s, ca = Math.cos(a), sa = Math.sin(a), cd = Math.cos(dip), sd = Math.sin(dip), n = i * 16;
      const Z = [sa * cd, -sd, ca * cd];
      A[n] = ca; A[n + 1] = 0; A[n + 2] = -sa; A[n + 3] = 0; A[n + 4] = sa * sd; A[n + 5] = cd; A[n + 6] = ca * sd; A[n + 7] = 0; A[n + 8] = Z[0]; A[n + 9] = Z[1]; A[n + 10] = Z[2]; A[n + 11] = 0;
      A[n + 12] = o.x - Z[0] * ship; A[n + 13] = o.y - Z[1] * ship; A[n + 14] = o.z - Z[2] * ship; A[n + 15] = 1;
    });
    this.oars[1].instanceMatrix.array.set(A); for (const m of this.oars) m.instanceMatrix.needsUpdate = true;
  }
  update(dt) {
    const v = this.v; dt = Math.min(dt || 0, .1);
    // Has the ship changed? Asked a few times a second, and at once when the tail section moves.
    const x = v.hull.tail.position.x; this.ask = (this.ask ?? 0) - dt;
    if (this.ask <= 0 || x !== this.tailX) { this.ask = .2; this.tailX = x; this.now = this.sign(); }
    const key = this.now; if (key !== this.key || this.root.parent !== v.ship || this.aft.parent !== v.hull.tail) { this.key = key; this.power ??= 0; this.build(); }
    const inside = v.rig.zoom < 252 || v.level != null || !!v.furnPick || !!v.decor?.active, building = inside || v.tab === 'build' || !!v.sel || !!v.preview?.ghost;
    const nodeOf = id => !id ? null : id.startsWith('n:') ? id.slice(2) : id.includes(':') ? id.split(':')[0] : 'core';
    const seen = [v.hover, v.sel].filter(Boolean), near = seen.map(id => v.rectOf(id)?.r).filter(Boolean);
    for (const p of this.parts) {
      // A house goes the moment its roof does. Towers fold down when they stand near what is looked at.
      if (p.room || p.node) { p.g.visible = !(inside || (p.room ? seen.includes(p.room) || v.deck.roofs[p.room]?.visible === false : seen.some(id => nodeOf(id) === p.node))); continue; }
      const down = p.stern ? inside : building || near.some(r => p.x0 < r[1] + 22 && p.x1 > r[0] - 22 && p.z0 < r[3] + 40 && p.z1 > r[2] - 40);
      p.k = clamp(p.k + (down ? -dt : dt) * (down ? 4.500 : 1.6), 0, 1);
      p.g.visible = p.k > .01; p.g.scale.y = Math.max(.01, ease(p.k));
    }
    // Oars: a slow idle in orbit, full strokes under way, pulled in while building or looking inside and when landed.
    const ship = v.campaign?.ship, moving = !!ship && ship.state !== 'orbit';
    this.power += ((moving ? 1 : 0) - this.power) * Math.min(1, dt * .8);
    this.out = clamp(this.out + (building || ship?.landed ? -dt : dt) * 1.1, 0, 1);
    this.stroke = (this.stroke + dt * (.7 + 1.9 * this.power)) % (TAU * 100);
    for (const m of this.oars) m.visible = !inside;
    if (!inside) this.row();
  }
}

// Bastion colours for the real ship's plating. Rooms keep the game's own, so they are as easy to read as before.
function repaint(view) {
  const plain = view.lookColours;
  view.lookColours = function () {
    plain.call(this);
    if (this.look === 'founder') return;
    for (const [key, color] of [['metal', 0x646672], ['metalDark', 0x454752], ['metalRust', 0x8c2420], ['hazard', C.bronze], ['wallC', 0x5a5660]]) {
      const from = this.M[key]; if (!from) continue;
      const own = from.clone(); own.name = 'ship:' + key + ':bastion'; own.color.setHex(color); this.MS[key] = own;
    }
    this.X.radiator.color.setHex(0x8e1c20); this.X.solar.color.setHex(0x9a2226); this.X.engine.color.setHex(0xffa24a); this.X.plume.color.setHex(0xe8642c); this.X.plumeCore.color.setHex(0xffd9a0);
  };
  view.look = 'bastion:first'; view.relook(true);
}

// The same ship in small, for the galaxy map: bow to +x, about eight metres long.
function chart(P) {
  const T = Object.fromEntries(['pitch', 'deck', 'bronze', 'red', 'stone', 'sky'].map(k => [k, P.tile(k, t => { t.fill(C[k]).mottle(.04); })]));
  P.origin = [0, 0];
  loft(P, T.pitch, -2.6, 1.6, .1, .8, 2.3, .8, 2.3, 0, .6); loft(P, T.pitch, 1.6, 4, .1, .8, 2.3, .9, .15, .15, .6); loft(P, T.pitch, -2.6, -3.7, .1, .8, 2.3, .8, 1.3, .15, .6);
  loft(P, T.bronze, -2.6, 1.6, .86, .1, 2.4, .1, 2.4, 0, 1); loft(P, T.bronze, 1.6, 4, .86, .1, 2.4, .1, .2, .2, 1); loft(P, T.bronze, -2.6, -3.7, .86, .1, 2.4, .1, 1.4, .15, 1);
  P.box(T.deck, 4.6, .3, 1.4, -.5, .92, 0);
  for (const s of [-1, 1]) {
    P.box(T.red, 3.8, .28, .42, -.5, 1.2, s * .48);
    for (const x of [-1.8, 1]) { P.cyl(T.stone, .17, 1.3, x, .9, s * .92, { seg: 8 }); P.cone(T.red, .26, .5, x, 2.2, s * .92, { seg: 8 }); }
    for (let i = 0; i < 12; i++) P.box(i % 2 ? T.sky : T.bronze, .07, .05, 1.3, -2.7 + i * .36, .42, s * 1.7, { rx: s * .32 });
  }
  P.cyl(T.stone, .17, 1.8, -.9, 1.2, 0, { seg: 8 }); P.sphere(T.sky, .24, -.9, 3.2, 0);
  P.pipe(T.bronze, [[-3.3, 1, 0], [-4.1, 1.7, 0], [-4, 2.6, 0], [-3.1, 2.9, 0], [-2.8, 2.4, 0]], .2, { radial: 6, seg: 12 });
  P.pipe(T.bronze, [[3.9, .7, 0], [4.5, 1.4, 0], [4.3, 2.1, 0], [3.7, 1.9, 0]], .13, { radial: 6, seg: 10 }); P.cyl(T.bronze, .13, 1.5, 4.5, .45, 0, { rz: Math.PI / 2, center: true, seg: 8 });
}

export async function bastionBulwark(api) {
  try {
    api.registerRecipe(api.id + ':bulwarkChart', { bbox: [9, 3.6, 4.6], build: chart });
    api.patchTable({ table: 'SHIPS', patch: { bulwark: { marker: api.id + ':bulwarkChart' } } });
  } catch (error) { api.warn('bulwark on the galaxy map: ' + error); }
  const crest = await emblem(api), turn = globalThis.__bastionBulwark = {};
  const attach = view => {
    if (globalThis.__bastionBulwark !== turn || !view?.ship || !view.hull?.tail || !view.rectOf || view.__bastionGalley === turn) return null;
    view.__bastionGalley = turn;
    try { repaint(view); } catch (error) { api.warn('bulwark colours: ' + error); }
    const galley = new Galley(view, crest); let failed = false;
    return { update(dt) {
      if (failed) return;
      if (globalThis.__bastionBulwark !== turn) { failed = true; galley.clear(); return; }
      // If a game update ever breaks this, the plain ship is still there underneath.
      try { galley.update(dt); } catch (error) { failed = true; galley.clear(); api.warn('bulwark: ' + error); }
    } };
  };
  api.registerSystem({ name: 'bulwark', shipView: attach });
}
