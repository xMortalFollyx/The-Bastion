// The rest of the Bastion's aircraft, each a Greek ship that suits its work and rows through the sky like the Kestrel and the Kite.
// Gunship: a black war galley with fighting towers. Bomber: a siege galley of two hulls under one sail. Cargo shuttle: a round
// merchantman. Mule: a great grain ship. Tiltrotor: a black hospital ship under sail-rotors. Kestrel Light, K1LL Murda and
// Opossum, flown from colonies: a small bireme, a scout with a sail-rotor at her masthead and an open troop galley.
// Bows face +x. Lengths, widths, doors, ramp, guns and seats follow the game's own; performance is unchanged, but for the rate of fire (volley.js).
import { crewShip, emblem, loft, oarMatrix, shape } from './kestrel.js';
import { flame, jet } from './kite.js';
import { healer } from './medic.js';
import { arm, ballista, bay, FIRE, orbCage, orbCore, swivel } from './volley.js';

const HALF = Math.PI / 2, both = f => { f(-1); f(1); }, X = { rz: HALF, center: true }, Z = { rx: HALF, center: true };

// ---- Surfaces. "look" is the hull: black or timber.
function paints(P, art, look) {
  const made = {}, flat = (base, m = .07) => k => { k.fill(base).mottle(m); };
  const plank = (base, line, gap = 26) => k => { k.fill(base).mottle(.07); for (let y = 0; y < 256; y += gap) k.rect(0, y, 256, 2, line); for (let i = 0; i < 26; i++) k.rect(i * 97 % 230, 6 + i * 53 % 244, 40 + i * 7 % 60, 1, line); };
  const mark = (base, seams, u0, v0, u1, v1) => k => {
    k.fill(base).mottle(.05);
    k.pixels((x, y, c) => { const u = Math.round((x - u0) / (u1 - u0) * 256), v = Math.round((y - v0) / (v1 - v0) * 256); if (u < 0 || v < 0 || u > 255 || v > 255) return c; const i = (v * 256 + u) * 4, a = art[i + 3] / 255; return [0, 1, 2].map(n => c[n] * (1 - a) + art[i + n] * a); });
    if (seams) for (let i = 1; i < 8; i++) { k.rect(i * 32 - 1, 0, 2, 256, seams); k.rect(0, i * 32 - 1, 256, 2, seams); }
  };
  const draw = {
    hull: look === 'black' ? plank(0x17191f, 0x343943, 32) : plank(0x8a5530, 0x6d4122),
    keel: plank(0x1b1613, 0x0c0a09), deck: plank(look === 'black' ? 0x3a3430 : 0xa9743f, look === 'black' ? 0x211d1a : 0x8a5a32),
    pale: plank(0xb07c46, 0x8a5a32), gold: flat(0xc8922e), red: flat(0xa31519), black: flat(0x101116, .04), white: flat(0xf1ebdd, .04), steel: flat(0x747c88), ember: flat(0xff3a24, 0),
    fire: FIRE, plasma: flat(0x6fd4ff, 0), clay: k => { k.fill(0xb5653a).mottle(.08); k.rect(0, 96, 256, 14, 0x1b1613).rect(0, 122, 256, 6, 0x1b1613); },
    sail: mark(look === 'black' ? 0x17191f : 0xf0ead9, look === 'black' ? 'rgba(150,30,34,.55)' : 'rgba(60,42,30,.55)', 74, 62, 182, 184), crest: mark(0x17191f, null, 0, 0, 256, 256),
    medical: k => { healer(k._ctx, k.x0, k.y0); k._prop._fix = true; },
    vane: k => { k.fill(0xb0262a).mottle(.05); for (let i = 1; i < 6; i++) k.rect(0, i * 42, 256, 3, 'rgba(60,42,30,.5)'); }, spar: plank(0xb07c46, 0x8a5a32)
  };
  return new Proxy(made, { get: (_, name) => made[name] ||= P.tile(name, draw[name]) });
}

// ---- Pieces every ship shares
// Slide everything drawn since "from" across the ship (for a second hull)
const slide = (P, from, dz) => { for (const part of P.parts.slice(from)) { const p = part.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + dz); } };
// A hull: dark below, planked above, fine at the bow and swept up at the stern. Returns how far out its side is at a height.
function hull(P, T, { x0, x1, tip, g, h, w, nose = w * .14, rise = h * .12, aft = 1.4, up = h * .5, tuck = .42, band = 'red' }) {
  const k = h * .38, wide = f => (f < .38 ? w * .84 * (tuck + (1 - tuck) * f / .38) : w * (.84 + .16 * (f - .38) / .62)) / 2;
  loft(P, T.keel, x0, x1, g, k + .02, w * .84, k + .02, w * .84, 0, tuck); loft(P, T.keel, x1, tip, g, k + .02, w * .84, k, nose * .8, rise, tuck);
  loft(P, T.hull, x0, x1, g + k, h - k, w, h - k, w, 0, .84); loft(P, T.hull, x1, tip, g + k, h - k, w, h - k + rise * .6, nose, rise, .84);
  if (aft) { loft(P, T.keel, x0, x0 - aft, g, k + .02, w * .84, k + .02, w * .44, up, tuck); loft(P, T.hull, x0, x0 - aft, g + k, h - k, w, h - k, w * .5, up, .84); }
  const line = (tile, f, r) => both(s => {
    const y = g + h * f, z = wide(f) + r * .3; P.box(tile, x1 - x0, r * 1.7, r * 1.4, (x0 + x1) / 2, y, s * z, { center: true });
    P.pipe(tile, [[x1 - .02, y, s * z], [tip - .02, y + rise + (f > .9 ? rise * .6 : 0), s * (nose / 2 + r * .3)]], r * .8, { radial: 5, seg: 1 });
    if (aft) P.pipe(tile, [[x0 + .02, y, s * z], [x0 - aft, y + up, s * (z * .5 + r * .2)]], r * .8, { radial: 5, seg: 1 });
  });
  const r = .035 + h * .018; line(T.gold, 1, r); line(T[band], .78, r * .9); line(T.gold, .38, r * .7);
  return wide;
}
// Painted eyes on the taper of the bow
function eyes(P, T, { x1, tip, g, h, w, nose = w * .14, rise = h * .12 }, r, at = .45, f = .68) {
  const slope = (w * .97 - nose) / 2 / (tip - x1), a = Math.atan(slope), c = Math.cos(a), q = Math.sin(a), x = x1 + (tip - x1) * at, y = g + h * f + rise * at;
  both(s => { for (const [k, tile, out] of [[1.2, T.gold, 0], [1, T.black, .02], [.84, T.white, .04], [.56, T.ember, .06], [.28, T.black, .08]]) shape(P.cyl(tile, r * k, .06, 0, 0, 0, { ...Z, seg: 14 }), (px, py, pz) => [x + px * 1.3 * c + pz * s * q * s + out * q, y + py, s * (w * .485 * (.84 + .16 * (f - .38) / .62) / .97 - at * slope * (tip - x1) + .02 + out * c) + pz * c - px * 1.3 * q * s]); });
}
// The three-bladed bronze ram
function ram(P, T, x, y, k = 1) { loft(P, T.gold, x - .9 * k, x + .95 * k, y, .52 * k, .5 * k, .18 * k, .12 * k, .1 * k, 1); for (const d of [0, .17, .34]) P.box(T.gold, .6 * k, .05 * k, .62 * k, x + .36 * k, y + .06 * k + d * k, 0); }
// A stem curling back over the bow, and the stern's fan of tails
function stem(P, T, x, y, k = 1, tile = 'hull') { P.pipe(T[tile], [[0, 0, 0], [.34, .7, 0], [.42, 1.4, 0], [.18, 1.9, 0], [-.24, 2.0, 0], [-.5, 1.72, 0], [-.36, 1.46, 0], [-.14, 1.54, 0]].map(([a, b]) => [x + a * k, y + b * k, 0]), .11 * k, { radial: 7, seg: 22 }); P.box(T.gold, .3 * k, .12 * k, .3 * k, x + .26 * k, y + .55 * k, 0, { rz: -.35, center: true }); }
function fan(P, T, x, y, k = 1, w = .3, tile = 'gold') { for (const i of [-1, 0, 1]) P.pipe(i ? T[tile] : T.gold, [[0, 0, 1], [-.8, .7, 1], [-1.15, 1.5, 1.1], [-.8, 2.15 - Math.abs(i) * .25, 1.5], [-.2, 2.2 - Math.abs(i) * .4, 2]].map(([a, b, c]) => [x + a * k, y + b * k, i * w * c * k]), .075 * k, { radial: 6, seg: 12 }); }
function steering(P, T, x, y, z, k = 1) { both(s => { P.pipe(T.pale, [[x + 1.1 * k, y + .3 * k, s * z], [x, y - .2 * k, s * (z + .3 * k)], [x - .8 * k, y - 1.1 * k, s * (z + .4 * k)]], .05 * k, { radial: 5, seg: 5 }); P.box(T.black, .9 * k, .32 * k, .06 * k, x - .85 * k, y - 1.15 * k, s * (z + .4 * k), { rz: .85, center: true }); }); }
function shield(P, T, x, y, z, s, n, r = .27) { P.cyl(T.gold, r, .07, x, y, z, { ...Z, seg: 14 }); P.cyl([T.red, T.black][n % 2], r * .82, .1, x, y, z, { ...Z, seg: 14 }); for (const k of [-1, 1]) P.box(T.gold, r * .18, r * .9, .03, x + k * r * .2, y, z + s * .055, { center: true, rz: k * .42 }); }
function shields(P, T, x0, x1, y, z, r = .27) { const n = Math.floor((x1 - x0) / (r * 2.15)) + 1; both(s => { for (let i = 0; i < n; i++) shield(P, T, n > 1 ? x0 + (x1 - x0) * i / (n - 1) : x0, y, s * z, s, i, r); }); }
const skids = (P, T, x0, x1, z, g, in_) => both(s => { P.box(T.steel, x1 - x0, .09, .18, (x0 + x1) / 2, 0, s * z); for (const x of [x0 + .5, x1 - .5]) P.pipe(T.steel, [[x, g + .15, s * in_], [x, .06, s * z]], .06, { radial: 5, seg: 1 }); });
// A bellied square sail on mast and yard, one picture across it. y: deck; top: the yard
function sail(P, T, x, y, top, W, H, { mast = .08, brail = true } = {}) {
  P.cyl(T.pale, mast, top - y + .25, x, y, 0, { seg: 8, rTop: mast * .7 }); P.cyl(T.pale, mast * .65, W + .4, x + mast, top, 0, { ...Z, seg: 7 }); P.box(T.gold, mast * 2.4, mast * 2.4, mast * 2.4, x, top + .3, 0, { center: true }); P.box(T.red, .85, .24, .03, x - .45, top + .26, 0);
  const N = 4, w = W / N, h = H / 4;
  for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) {
    const z0 = -W / 2 + i * w, y1 = top - .04 - j * h, part = P.box(T.sail, .04, h, w, 0, 0, 0, { uvWhole: true }), uv = part.attributes.uv, p = part.attributes.position;
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (let n = 0; n < p.count; n++) { u0 = Math.min(u0, uv.getX(n)); u1 = Math.max(u1, uv.getX(n)); v0 = Math.min(v0, uv.getY(n)); v1 = Math.max(v1, uv.getY(n)); }
    for (let n = 0; n < p.count; n++) { const a = p.getZ(n) / w + .5, b = p.getY(n) / h; uv.setXY(n, u0 + (u1 - u0) * (i + a) / N, v0 + (v1 - v0) * (3 - j + b) / 4); }
    shape(part, (px, py, pz) => { const a = pz / w + .5, v = (j + 1 - py / h) / 4, b = Math.sin(Math.PI * Math.min(1, v * 1.02)) * H * .17, lift = brail && j === 3 ? (1 - py / h) * h * .3 * (1 - Math.sin(Math.PI * a)) : 0; return [x + mast * 2 + px + b, y1 - h + py + lift, z0 + a * w]; });
  }
  both(s => { P.pipe(T.keel, [[x + mast, top, s * W / 2], [x - H * .9, y + .1, s * W * .36]], .018, { radial: 4, seg: 1 }); P.pipe(T.keel, [[x + .12, top - H, s * W / 2], [x - .3, y + .1, s * W * .42]], .016, { radial: 4, seg: 1 }); });
}
// A fighting tower: timbered walls, bronze bands, slits, a crenellated top and a shield on each side
function tower(P, T, x, y, l, h, w, wall = 'hull') {
  P.box(T[wall], l, h, w, x, y, 0); P.box(T.gold, l + .1, .08, w + .1, x, y + h - .04, 0); P.box(T.gold, l + .06, .06, w + .06, x, y, 0);
  both(s => { P.box(T.black, l * .16, h * .34, .04, x - l * .3, y + h * .4, s * w / 2); P.box(T.black, l * .16, h * .34, .04, x + l * .3, y + h * .4, s * w / 2); shield(P, T, x, y + h * .5, s * (w / 2 + .03), s, 0, Math.min(h * .33, l * .24)); P.box(T.black, .04, h * .28, w * .22, x + s * l / 2, y + h * .42, w * .22); P.box(T.black, .04, h * .28, w * .22, x + s * l / 2, y + h * .42, -w * .22); });
  const n = Math.max(2, Math.round(l / .5)), m = Math.max(2, Math.round(w / .5));
  for (let i = 0; i < n; i++) both(s => P.box(T[wall], l / n * .56, .2, .1, x - l / 2 + (i + .5) * l / n, y + h + .03, s * (w / 2 - .05))); for (let i = 0; i < m; i++) both(s => P.box(T[wall], .1, .2, w / m * .56, x + s * (l / 2 - .05), y + h + .03, -w / 2 + (i + .5) * w / m));
}
// A cabin with a pitched roof of red cloth
function cabin(P, T, x, y, l, h, w, roof = 'red') { P.box(T.hull, l, h, w, x, y, 0); P.box(T.gold, l + .08, .06, w + .08, x, y + h - .03, 0); const a = Math.atan2(h * .5, w / 2), d = Math.hypot(h * .5, w / 2) + .12; both(s => { P.box(T[roof], l + .2, .06, d, x, y + h * 1.25 + .03, s * w * .25, { rx: s * a, center: true }); P.box(T.black, l * .5, h * .36, .04, x, y + h * .42, s * w / 2); }); P.box(T.gold, l + .26, .1, .1, x, y + h * 1.5 + .02, 0); both(s => shape(P.box(T.hull, .05, h * .5, w, x + s * (l / 2 - .02), 0, 0), (px, py, pz) => [px, y + h + py, pz * (1 - py / (h * .5))])); }
// Where each ship's ballista hangs (forward, up, across) and its size
const BOWS = { gunship: [3.35, .50, 0, 1, { post: .3 }], light: [2.85, .42, 0, .9, { post: .3 }], murda: [3.3, .45, 0, .78, { post: .32 }], opossum: [4.84, .62, 0, 1.2, { post: .4 }] };
const bow = (P, T, name, loaded) => { const [x, y, z, k, o] = BOWS[name]; swivel(P, T, x, y, z, k, o.post); if (loaded) ballista(P, T, x, y, z, k, { loaded }); }; // a rowing hull gets a moving one from volley.js
// Rocket tubes, bound in bronze like a quiver
function quiver(P, T, x, y, z, r = .24, l = 1.5) { P.cyl(T.red, r, l, x, y, z, { ...X, seg: 12 }); for (const d of [-.42, .42]) P.cyl(T.gold, r * 1.1, .08, x + d * l, y, z, { ...X, seg: 12 }); P.cyl(T.black, r * .9, .03, x + l / 2, y, z, { ...X, seg: 12 }); for (let i = 0; i < 6; i++) P.cyl(T.steel, r * .2, .05, x + l / 2 + .02, y + Math.cos(i * 1.047) * r * .55, z + Math.sin(i * 1.047) * r * .55, { ...X, seg: 6 }); }
const amphora = (P, T, x, y, z, k = 1) => { P.cyl(T.clay, .07 * k, .3 * k, x, y, z, { rTop: .2 * k, seg: 9 }); P.cyl(T.clay, .2 * k, .28 * k, x, y + .3 * k, z, { rTop: .08 * k, seg: 9 }); P.cyl(T.clay, .07 * k, .2 * k, x, y + .56 * k, z, { rTop: .1 * k, seg: 8 }); both(s => P.pipe(T.clay, [[x, y + .7 * k, z + s * .08 * k], [x, y + .68 * k, z + s * .19 * k], [x, y + .44 * k, z + s * .17 * k]], .025 * k, { radial: 4, seg: 4 })); };
// A rotor of cloth sails on spars, like a Cretan windmill laid flat. It turns.
function rotor(P, T, x, y, z, R, n, rps) {
  for (let i = 0; i < n; i++) {
    const a = i * Math.PI * 2 / n, c = Math.cos(a), s = Math.sin(a), turn = ([u, v, q]) => [x + u * c - v * s, y + q, z + u * s + v * c];
    P.pipe(T.spar, [[.1, 0, 0], [R, 0, 0]].map(turn), R * .014 + .015, { radial: 5, seg: 1 });
    shape(P.box(T.vane, 1, .03, 1, 0, 0, 0), (px, py, pz) => turn([R * (.16 + .82 * (px + .5)), (pz + .5) * R * (.12 + .30 * (px + .5)) * (px > 0 ? 1 : .8), .02 + py - (pz + .5) * R * .05]));
  }
  P.cyl(T.gold, R * .07 + .04, .2, x, y - .1, z, { seg: 10 }); P.cone(T.gold, R * .05 + .04, .3, x, y + .1, z, { seg: 10 });
  P.spin = { tiles: [T.vane, T.spar], pivot: [x, y, z], axis: [0, 1, 0], rps, phase: false };
}
// ---- Oars. bank: { xs, y, z, reach, slope }
function oar(P, T, L, style, lit, place) {
  const k = .7 + L * .1;
  if (lit) { P.box(T.ember, .21 * k, .036, .72 * k, 0, 0, L + .38 * k, { center: true }); return; }
  const parts = [P.pipe(style === 'black' ? T.steel : T.pale, [[0, 0, -.35], [0, 0, L * .5], [0, 0, L]], .04 * k, { radial: 5, seg: 2 }), P.box(style === 'white' ? T.white : T.black, .26 * k, .055, .8 * k, 0, 0, L + .38 * k, { center: true }), P.box(style === 'white' ? T.gold : T.red, .265 * k, .06, .06, 0, 0, L + .04, { center: true })];
  if (style === 'black') parts.push(P.box(T.ember, .2 * k, .03, .7 * k, 0, -.04, L + .38 * k, { center: true }));
  if (place) for (const part of parts) shape(part, place);
}
const rows = (from, to, n, gaps = []) => Array.from({ length: n }, (_, i) => from + (to - from) * i / (n - 1)).filter(x => !gaps.some(([a, b]) => x > a && x < b));
const oarsOf = banks => banks.flatMap((k, bank) => [-1, 1].flatMap(s => k.xs.map((x, i) => ({ s, bank, i, x, y: k.y, z: s * k.z }))));
function oarsIn(P, T, ship, mode) {
  for (const o of ship.oars) {
    P.cyl(T.gold, .08, .08, o.x, o.y, o.z, { ...Z, seg: 7 }); if (mode === 'none') continue; const k = ship.banks[o.bank], m = oarMatrix(o, 0, .1, 0, k.reach * .94);
    oar(P, T, k.reach, ship.look, false, (x, y, z) => [0, 1, 2].map(n => m[n] * x + m[4 + n] * y + m[8 + n] * z + m[12 + n]));
  }
}

// ---- The ships
const SHIPS = {
  // Gunship: towers fore and aft, a rotary gun under the ram and quivers of rockets along her sides
  gunship: {
    look: 'black', banks: [{ xs: rows(-3.3, 1.9, 7), y: 1.45, z: 1.04, reach: 2.2, slope: .24 }, { xs: rows(-3.0, 2.2, 7), y: 1.88, z: 1.1, reach: 2.75, slope: .34 }], lift: [[-2, .7, 0], [.4, .7, 0]], cruise: [],
    draw(P, T, loaded) {
      const H = { x0: -3.7, x1: 2.6, tip: 4.9, g: .75, h: 1.5, w: 2.2, aft: 1.4 }; hull(P, T, H); eyes(P, T, H, .25); skids(P, T, -2.6, 2.4, 1.15, .75, .5); P.box(T.deck, 6.2, .06, 1.9, -.6, 2.25, 0);
      ram(P, T, 5.0, .95, .95); stem(P, T, 4.75, 2.3, .85); bow(P, T, 'gunship', loaded); tower(P, T, 2.0, 2.28, 1.3, 1.0, 1.5); tower(P, T, -2.7, 2.28, 1.5, 1.25, 1.6);
      both(s => { P.pipe(T.gold, [[-2.7, 3.75, s * .3], [-1.9, 4.05, s * .28], [-1.3, 4.15, s * .27]], .06, { radial: 6, seg: 3 }); quiver(P, T, .2, 1.12, s * 1.28, .2, 1.5); }); P.box(T.gold, .3, .3, .9, -2.7, 3.55, 0);
      shields(P, T, -1.6, 1.1, 2.5, 1.12, .25); sail(P, T, -.35, 2.28, 5.35, 3.6, 2.0); fan(P, T, -4.7, 2.85, .85, .28); steering(P, T, -4.5, 2.6, .85, .85); for (const x of [-2.2, .2]) P.box(T.ember, 1.1, .04, .5, x, .72, 0);
    }
  },
  // Bomber: two galleys bound by one deck, with her bombs hung beneath it
  bomber: {
    look: 'timber', banks: [{ xs: rows(-6.6, 4.8, 13), y: 1.75, z: 5.1, reach: 2.2, slope: .24 }, { xs: rows(-6.2, 5.2, 13), y: 2.3, z: 5.2, reach: 2.8, slope: .34 }],
    jets: [[-8.3, 2.2, -2.25, 1.2], [-8.3, 2.2, -.8, 1.2], [-8.3, 2.2, .8, 1.2], [-8.3, 2.2, 2.25, 1.2]], lift: [],
    draw(P, T, loaded) {
      const H = { x0: -7.0, x1: 5.8, tip: 9.1, g: .7, h: 2.2, w: 2.5, aft: 1.7 };
      for (const z of [-3.95, 3.95]) {
        const from = P.parts.length; hull(P, T, H); eyes(P, T, H, .36); P.box(T.deck, 12.6, .06, 2.2, -.6, 2.88, 0); ram(P, T, 9.2, 1.0, 1.25); stem(P, T, 8.95, 2.95, 1.0); fan(P, T, -8.3, 3.8, 1.1, .28);
        tower(P, T, 4.6, 2.9, 1.7, 1.35, 1.8); P.box(T.steel, 7, .12, .5, -1, 0, 0); for (const x of [-3.6, 1.6]) P.box(T.steel, .3, .8, .3, x, 0, 0); slide(P, from, z);
      }
      P.box(T.keel, 11.2, .35, 5.8, -2.0, 1.85, 0); P.box(T.deck, 11.2, .12, 5.8, -2.0, 2.2, 0); P.box(T.gold, .14, .5, 5.8, 3.62, 1.85, 0); for (const x of [-6.6, -3.4, -.2, 2.8]) P.box(T.pale, .3, .18, 7.4, x, 2.86, 0);
      // The bombs: orbs of Greek fire in steel cradles
      for (const x of [-3.6, -1.6, .4]) both(s => { orbCore(P, T, x, 1.05, s, .72); orbCage(P, T, x, 1.05, s, .72); for (const d of [-.8, .8]) P.pipe(T.steel, [[x + d, 1.84, s], [x + d, .95, s], [x + d * .5, .42, s]], .06, { radial: 5, seg: 6 }); }); P.box(T.black, 5.6, .04, 3.6, -1.6, 1.83, 0);
      tower(P, T, -4.3, 2.32, 2.2, 1.7, 2.4); ballista(P, T, -4.7, 4.85, 0, 1, { flip: -1, loaded: true }); P.box(T.gold, .8, .5, .8, -4.5, 4.2, 0);
      sail(P, T, -.6, 2.32, 8.1, 7.6, 3.9, { mast: .16 }); shields(P, T, -6.2, 3.2, 3.22, 5.22, .36); steering(P, T, -7.6, 3.2, 5.0, 1.1); for (const j of SHIPS.bomber.jets) jet(P, T, j); P.box(T.keel, 1.4, .3, 5.4, -7.4, 1.9, 0);
    }
  },
  // Cargo shuttle: a fat round merchantman with her wares on deck
  shuttle: {
    look: 'timber', banks: [{ xs: [-2.9, -2.2, -1.5, 1.7, 2.3], y: 1.75, z: 2.2, reach: 2.3, slope: .26 }], lift: [[-2, .7, 0], [1.6, .7, 0]], cruise: [],
    draw(P, T, loaded) {
      const H = { x0: -2.9, x1: 1.9, tip: 4.4, g: .65, h: 1.9, w: 4.5, nose: 1.0, aft: 1.5, tuck: .55, rise: .45 }; hull(P, T, H); eyes(P, T, H, .32, .5); skids(P, T, -2.6, 2.2, 1.9, .65, 1.0); P.box(T.deck, 5.2, .06, 4.0, -.5, 2.55, 0);
      both(s => { P.box(T.gold, 1.64, 1.34, .05, .4, .95, s * 2.12); P.box(T.crest, 1.46, 1.18, .06, .4, 1.03, s * 2.16); for (let i = 0; i < 12; i++) P.box(T.pale, .06, .42, .06, -2.8 + i * .42, 2.55, s * 2.16); P.box(T.pale, 4.8, .08, .1, -.5, 2.97, s * 2.16); for (const x of [-2.0, 1.5]) P.box(T.ember, 1.2, .04, .7, x, .62, s * .6); });
      // Wares: wine and oil forward, crates and bales aft
      for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) amphora(P, T, .55 + i * .44, 2.58, -1.35 + j * .45 + (i % 2) * .1, .92); for (const [x, z, a, h, d] of [[-1.3, -1.1, 1.0, .8, .9], [-1.3, 1.0, 1.1, .7, 1.1], [-1.2, -.05, .8, .55, .8]]) { P.box(T.pale, a, h, d, x, 2.58, z); P.box(T.gold, a + .04, .06, d + .04, x, 2.58 + h * .7, z); P.box(T.red, .08, h + .03, d + .05, x, 2.58, z); }
      cabin(P, T, -2.95, 2.75, 1.2, .95, 2.2); stem(P, T, 4.2, 3.05, .8); sail(P, T, -.2, 2.58, 6.2, 5.2, 2.7, { mast: .11 }); steering(P, T, -3.9, 2.9, 1.5, .95);
      // The goose's head that merchantmen carried at the stern
      P.pipe(T.white, [[-4.2, 3.3, 0], [-4.95, 3.9, 0], [-5.0, 4.8, 0], [-4.5, 5.25, 0], [-4.05, 5.0, 0]], .13, { radial: 7, seg: 14 }); P.sphere(T.white, .22, -4.0, 4.95, 0, { seg: 9, rings: 6 }); P.cone(T.gold, .1, .42, -3.62, 4.86, 0, { rz: -HALF - .2, center: true, seg: 7 }); both(s => P.sphere(T.black, .045, -3.9, 5.02, s * .18, { seg: 6, rings: 4 }));
    }
  },
  // Mule: the great grain ship, three banks of oars, two masts and towers, and a hold with a ramp at the stern
  mule: {
    look: 'timber', banks: [{ xs: rows(-7.8, 6.2, 15, [[1, 3.2]]), y: 3.45, z: 3.2, reach: 2.4, slope: .16 }, { xs: rows(-7.5, 6.5, 15, [[1, 3.2]]), y: 4.15, z: 3.4, reach: 2.95, slope: .24 }, { xs: rows(-7.2, 6.8, 15, [[1, 3.2]]), y: 4.8, z: 3.55, reach: 3.4, slope: .32 }],
    jets: [[-10.0, 5.25, -2.35, 1.45], [-10.0, 5.25, 2.35, 1.45]], lift: [[4.8, 2, 1.6], [4.8, 2, -1.6], [-4.8, 2, 1.6], [-4.8, 2, -1.6]],
    draw(P, T, loaded) {
      const H = { x0: -8.9, x1: 6.9, tip: 11.4, g: 2.1, h: 3.9, w: 7.2, nose: 1.2, aft: 0, tuck: .72, rise: .6 }; hull(P, T, H); eyes(P, T, H, .62, .42); P.box(T.deck, 15.6, .08, 6.6, -1, 5.98, 0);
      // Legs
      for (const x of [6.0, -6.6]) both(s => { P.pipe(T.steel, [[x, 2.5, s * 2.2], [x + Math.sign(x) * .7, 1.3, s * 3.3], [x + Math.sign(x) * 1.0, .2, s * 4.0]], .2, { radial: 7, seg: 4 }); P.pipe(T.gold, [[x - Math.sign(x) * 1.4, 2.3, s * 2.0], [x + Math.sign(x) * .7, 1.2, s * 3.3]], .1, { radial: 6, seg: 1 }); P.cyl(T.steel, .8, .26, x + Math.sign(x) * 1.0, 0, s * 4.0, { seg: 12 }); P.cyl(T.gold, .5, .1, x + Math.sign(x) * 1.0, .26, s * 4.0, { seg: 12 }); });
      // The hold, open at the stern
      P.box(T.black, .06, 1.7, 5.0, -8.93, 2.55, 0); P.box(T.gold, .14, .14, 5.3, -8.95, 2.46, 0); P.box(T.gold, .14, .14, 5.3, -8.95, 4.25, 0); both(s => { P.box(T.gold, .14, 1.9, .16, -8.95, 2.46, s * 2.58); P.box(T.ember, .05, .1, 1.2, -8.97, 4.05, s * 1.2); P.box(T.gold, 1.94, 1.84, .05, 2.1, 3.05, s * 3.36); P.box(T.crest, 1.74, 1.64, .06, 2.1, 3.15, s * 3.42); });
      for (const j of SHIPS.mule.jets) { jet(P, T, j); P.box(T.keel, 1.2, .5, 1.0, -9.0, 5.0, j[2]); }
      ram(P, T, 11.3, 2.7, 1.7); stem(P, T, 11.1, 6.2, 1.35); shields(P, T, -8.2, 6.5, 6.35, 3.62, .45);
      tower(P, T, 6.0, 6.0, 2.2, 1.9, 3.6); tower(P, T, -2.6, 6.0, 2.4, 2.2, 3.8); cabin(P, T, -6.6, 6.0, 3.0, 1.5, 4.2); P.box(T.gold, 2.7, .06, 2.7, 2.2, 6.04, 0); P.box(T.crest, 2.5, .06, 2.5, 2.2, 6.08, 0, { ry: -HALF });
      sail(P, T, .3, 6.0, 12.4, 8.6, 4.7, { mast: .2 }); sail(P, T, 8.0, 6.4, 10.2, 4.0, 2.4, { mast: .12 }); fan(P, T, -8.6, 6.1, 1.7, .55, 'hull'); steering(P, T, -8.2, 5.8, 3.6, 1.7);
      for (const x of [4.2, 0, -4.4]) both(s => P.box(T.ember, 1.8, .05, .7, x, 2.07, s * 1.2));
    }
  },
  // Tiltrotor: the hospital ship, black, bronze and crimson, with the healer's staff for a mast and a sail-rotor on each wing
  tiltrotor: {
    look: 'black', banks: [{ xs: rows(-3.6, 2.6, 8), y: 1.35, z: 1.15, reach: 2.0, slope: .22 }], lift: [[-.3, 3.45, 6.1], [-.3, 3.45, -6.1]], cruise: [],
    draw(P, T, loaded) {
      const H = { x0: -4.0, x1: 3.0, tip: 5.5, g: .55, h: 1.75, w: 2.6, aft: 1.6 }; hull(P, T, H); eyes(P, T, H, .27); skids(P, T, -2.6, 2.6, 1.3, .55, .55); ram(P, T, 5.35, .85, .8); stem(P, T, 5.3, 2.35, .85, 'gold'); fan(P, T, -5.3, 3.0, 1.0, .32);
      P.box(T.deck, 6.8, .06, 2.3, -.5, 2.28, 0);
      // The ward: a crimson awning on bronze hoops, the healer's sign on each side
      for (let i = 0; i < 7; i++) { const a = -1.35 + i * .45; P.box(T.red, 3.4, .05, .56, -2.2, 2.55 + Math.cos(a) * 1.12, Math.sin(a) * 1.14, { rx: a, center: true }); } for (const x of [-3.9, -2.75, -1.65, -.5]) P.pipe(T.gold, Array.from({ length: 9 }, (_, i) => { const a = -HALF + i * Math.PI / 8; return [x, 2.4 + Math.cos(a) * 1.3, Math.sin(a) * 1.22]; }), .04, { radial: 5, seg: 14 });
      both(s => { P.box(T.medical, .95, .95, .05, -2.2, 2.28, s * 1.24, { uvWhole: true }); P.box(T.gold, 1.7, .05, .06, 1.2, 2.05, s * 1.34); });
      // The wing: one great yard, bound in bronze, with its stays
      P.box(T.hull, 1.3, .2, 12.2, .2, 2.5, 0); P.box(T.red, 1.36, .24, 2.8, .2, 2.48, 0); both(s => { for (const z of [2.0, 3.2, 4.4, 5.6]) P.box(T.gold, 1.36, .26, .12, .2, 2.47, s * z); P.cyl(T.gold, .42, .3, .2, 2.4, s * 6.1, { seg: 12 }); P.pipe(T.keel, [[.2, 2.6, s * 5.6], [.2, 4.7, 0]], .02, { radial: 4, seg: 1 }); for (const x of [-.2, .6]) P.pipe(T.gold, [[x, 1.5, s * 1.25], [x, 2.5, s * 2.9]], .05, { radial: 5, seg: 1 }); P.cyl(T.ember, .07, .1, 1.0, 2.6, s * 5.9, { ...X, seg: 8 }); });
      P.box(T.hull, 1.1, .3, 1.7, .2, 2.68, 0); P.cyl(T.gold, .07, 3.3, .2, 2.7, 0, { seg: 8 }); P.sphere(T.gold, .15, .2, 6.05, 0, { seg: 8, rings: 6 });
      P.pipe(T.red, Array.from({ length: 34 }, (_, i) => { const a = i * .52, k = i / 33; return [.2 + Math.cos(a) * (.26 - k * .06), 3.2 + k * 2.45, Math.sin(a) * (.26 - k * .06)]; }).concat([[.55, 5.85, .1], [.75, 5.8, .1]]), .065, { radial: 6, seg: 80 });
      cabin(P, T, 2.3, 2.3, 1.3, .8, 1.7); steering(P, T, -5.1, 2.8, .8, .85); for (const x of [-2.2, 1.0]) P.box(T.ember, 1.2, .04, .5, x, .52, 0);
    }
  },
  // Kestrel Light: the Kestrel's small sister
  light: {
    look: 'black', glow: true, banks: [{ xs: rows(-3.4, 1.7, 8), y: 1.5, z: 1.02, reach: 2.0, slope: .3 }], lift: [[-1.6, .6, 0], [1, .6, 0]], cruise: [],
    draw(P, T, loaded) {
      const H = { x0: -3.6, x1: 2.0, tip: 4.1, g: .65, h: 1.4, w: 2.1, aft: 1.2 }; hull(P, T, H); eyes(P, T, H, .23); skids(P, T, -2.2, 2.0, 1.1, .65, .45); P.box(T.deck, 5.5, .06, 1.8, -.7, 2.04, 0); ram(P, T, 4.25, .8, .85); stem(P, T, 4.0, 2.1, .75, 'gold'); fan(P, T, -4.5, 2.6, .8, .28);
      bow(P, T, 'light', loaded); both(s => { quiver(P, T, -.6, 1.05, s * 1.25, .22, 1.5); P.box(T.gold, .1, .4, .1, -.6, 1.1, s * 1.05); }); shields(P, T, -3.2, .9, 2.28, 1.07, .25); cabin(P, T, 1.55, 2.06, 1.0, .65, 1.3);
      sail(P, T, -.7, 2.06, 4.85, 3.1, 1.95); steering(P, T, -4.3, 2.35, .75, .8); for (const x of [-2, .4]) P.box(T.ember, 1.0, .04, .5, x, .62, 0);
    }
  },
  // K1LL Murda: a fast scout, her masthead a rotor of red sails
  murda: {
    look: 'timber', banks: [{ xs: rows(-3.2, 2.0, 9), y: 1.3, z: .84, reach: 1.6, slope: .24 }], lift: [], cruise: [[-4.6, 1.9, 0]],
    draw(P, T, loaded) {
      const H = { x0: -3.4, x1: 2.4, tip: 4.7, g: .7, h: 1.15, w: 1.7, aft: 1.8 }; hull(P, T, H); eyes(P, T, H, .22); skids(P, T, -2.0, 2.2, 1.05, .7, .4); P.box(T.deck, 5.6, .06, 1.45, -.5, 1.84, 0); ram(P, T, 4.75, .85, .8); stem(P, T, 4.55, 1.9, .75); fan(P, T, -5.0, 2.45, .85, .25, 'hull');
      bow(P, T, 'murda', loaded); both(s => { P.box(T.pale, .7, .08, 1.0, .3, 1.7, s * 1.2); quiver(P, T, .3, 1.42, s * 1.5, .19, 1.2); }); shields(P, T, -3.0, -.6, 2.06, .86, .22); shields(P, T, 1.2, 2.2, 2.06, .86, .22);
      P.cyl(T.pale, .13, 1.95, .3, 1.86, 0, { seg: 9, rTop: .1 }); for (const y of [2.2, 3.2]) P.cyl(T.gold, .17, .1, .3, y, 0, { seg: 10 }); both(s => { P.pipe(T.keel, [[.3, 3.5, 0], [-1.6, 1.95, s * .7]], .018, { radial: 4, seg: 1 }); P.pipe(T.keel, [[.3, 3.5, 0], [2.0, 1.95, s * .7]], .018, { radial: 4, seg: 1 }); });
      cabin(P, T, -1.4, 1.86, 1.2, .6, 1.1); steering(P, T, -4.6, 2.2, .55, .75); rotor(P, T, .3, 3.95, 0, 4.4, 5, 2.4);
    }
  },
  // Opossum: an open troop galley. Eight sit back to back amidships under an awning.
  opossum: {
    look: 'black', banks: [{ xs: rows(-1.8, 2.4, 7), y: 1.05, z: 1.52, reach: 2.2, slope: .18 }], jets: [[-4.6, 2.5, -3.2, 1.7], [-4.6, 2.5, 3.2, 1.7]], lift: [[-4.2, 1.5, 3.2], [-4.2, 1.5, -3.2]],
    draw(P, T, loaded) {
      const H = { x0: -5.0, x1: 3.4, tip: 6.0, g: .6, h: .72, w: 3.3, nose: .8, aft: 1.4, tuck: .6, rise: .5, up: .9 }; hull(P, T, H); skids(P, T, -3.8, 3.2, 1.6, .6, 1.0); P.box(T.deck, 8.2, .05, 3.0, -.8, 1.3, 0);
      // Raised bow and stern, with the eyes and the towers
      const B = { x1: 3.0, tip: 6.0, g: 1.3, h: 1.25, w: 3.1, nose: .7, rise: .45 }; loft(P, T.hull, 2.6, 3.0, 1.3, 1.25, 3.1, 1.25, 3.1, 0, 1); loft(P, T.hull, 3.0, 6.0, 1.3, 1.25, 3.1, 1.2, .7, .45, .96); eyes(P, T, { ...B, w: 3.3 }, .3, .5, .6); both(s => P.pipe(T.gold, [[2.6, 2.56, s * 1.57], [3.0, 2.56, s * 1.57], [6.0, 2.98, s * .37]], .06, { radial: 5, seg: 6 }));
      loft(P, T.hull, -2.9, -5.0, 1.3, 1.35, 3.24, 1.35, 3.24, 0, 1); loft(P, T.hull, -5.0, -6.4, 1.3, 1.35, 3.24, 1.35, 1.66, .9, 1); both(s => { P.pipe(T.gold, [[-2.9, 2.68, s * 1.64], [-5.0, 2.68, s * 1.64]], .06, { radial: 5, seg: 1 }); P.pipe(T.gold, [[-5.0, 2.68, s * 1.64], [-6.4, 3.58, s * .85]], .06, { radial: 5, seg: 1 }); }); cabin(P, T, 3.5, 2.55, 1.2, .8, 1.9); tower(P, T, -3.9, 2.66, 1.6, 1.0, 2.0); stem(P, T, 5.85, 2.8, .9); fan(P, T, -6.0, 3.3, 1.05, .4); bow(P, T, 'opossum', loaded);
      // Benches, awning and shields along the low rail
      P.box(T.pale, 4.4, .4, 1.1, -.2, 1.33, 0); P.box(T.red, 4.3, .05, 1.06, -.2, 1.72, 0); P.box(T.hull, 4.4, .72, .1, -.2, 1.73, 0); P.box(T.gold, 4.44, .07, .14, -.2, 2.43, 0);
      for (const x of [-2.6, -.2, 2.2]) both(s => { P.cyl(T.gold, .06, 2.15, x, 1.33, s * 1.42, { seg: 8 }); P.box(T.gold, .2, .1, .2, x, 3.4, s * 1.42); }); both(s => { P.box(T.pale, 5.1, .08, .1, -.2, 3.44, s * 1.42); P.box(T.red, 5.2, .05, 1.62, -.2, 3.74, s * .75, { rx: s * .38, center: true }); P.box(T.gold, 5.2, .1, .05, -.2, 3.36, s * 1.52); }); P.box(T.gold, 5.3, .1, .12, -.2, 4.02, 0);
      shields(P, T, -2.2, 2.0, 1.42, 1.68, .22); both(s => { P.box(T.keel, .9, .16, 2.2, -3.9, 2.15, s * 2.3); P.box(T.gold, .94, .06, 2.2, -3.9, 2.3, s * 2.3); }); for (const j of SHIPS.opossum.jets) jet(P, T, j); steering(P, T, -5.6, 2.6, 1.3, .9); for (const x of [-2.6, 1.0]) P.box(T.ember, 1.3, .04, .8, x, .57, 0);
    }
  }
};
for (const ship of Object.values(SHIPS)) ship.oars = oarsOf(ship.banks);

// The Mule's ramp hangs from its hinge at the origin and runs back along -x
function ramp(P, T) { const len = 5.82, wide = 5; P.box(T.hull, len, .2, wide, -len / 2, 0, 0); P.box(T.deck, len - .1, .03, wide - .4, -len / 2, .2, 0); both(s => { P.box(T.gold, len, .14, .18, -len / 2, .2, s * (wide / 2 - .09)); }); P.cyl(T.steel, .18, wide, -.05, .2, 0, { ...Z, seg: 10 }); for (let i = 1; i < 11; i++) P.box(i % 2 ? T.red : T.gold, .08, .05, wide - .4, -i * .53, .22, 0); }
// The tiltrotor's nacelle: a black column under a rotor of crimson sails
function nacelle(P, T) { P.cyl(T.gold, .32, .25, 0, 0, 0, { seg: 12 }); P.cyl(T.hull, .42, 1.4, 0, .25, 0, { seg: 14, rTop: .34 }); for (const y of [.3, .85, 1.45]) P.cyl(T.gold, .47 - y * .05, .1, 0, y, 0, { seg: 14 }); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P.box(T.ember, .05, .4, .08, Math.cos(a) * .41, 1.0, Math.sin(a) * .41, { ry: -a }); } P.cyl(T.gold, .16, .3, 0, 1.6, 0, { seg: 10 }); rotor(P, T, 0, 1.95, 0, 2.35, 6, 2.2); }

// Exact sizes, because the game scales a mod's model to fit the size it is registered with: [hull at rest, hull without oars]
const SIZE = { gunship: [11.6278, 5.85, 4.0472], gunshipBody: [11.6278, 5.85, 4], bomber: [20.0144, 8.6, 12.261], bomberBody: [20.0144, 8.6, 10.9811], shuttle: [9.7461, 6.7, 6.1237], shuttleBody: [9.7461, 6.7, 5.6], mule: [23.5657, 12.94, 9.6], muleBody: [23.5657, 12.94, 9.6], tiltrotor: [12.6163, 6.2, 13.04], tiltrotorBody: [12.6163, 6.2, 13.04], light: [10.5225, 5.35, 3.6813], lightBody: [10.5225, 5.35, 3.5], murda: [11.5353, 4.375, 8.8792], murdaBody: [11.5353, 4.375, 8.8792], opossum: [14.6866, 5.678, 7.76], opossumBody: [14.6866, 5.678, 7.76], muleRamp: [5.9412, .38, 5], nacelle: [4.7, 2.35, 4.9759] };

export async function bastionFleet(api) {
  const art = await emblem(api), id = what => api.id + ':fleet-' + what, draw = (look, f) => P => { P.origin = [0, 0]; f(P, paints(P, art, look)); };
  const size = (name, bbox) => ({ bbox: bbox || SIZE[name] || [2, 2, 2] });
  for (const [name, core] of [['Flame', false], ['Core', true]]) api.registerRecipe(id(name), { bbox: core ? [1.1, .3, .3] : [2.2, .54, .54], build: draw('timber', (P, T) => flame(P, T, core)) });
  for (const [name, ship] of Object.entries(SHIPS)) {
    for (const mode of ['in', 'none']) api.registerRecipe(id(name + (mode === 'in' ? '' : 'Body')), { ...size(name + (mode === 'in' ? '' : 'Body')), build: draw(ship.look, (P, T) => { ship.draw(P, T, mode === 'in'); oarsIn(P, T, ship, mode); }) });
    const banks = ship.banks.map((k, n) => {
      const kind = { oar: id(name + 'Oar' + n), slope: k.slope, ship: k.reach * .94 }, long = k.reach + .35 + .78 * (.7 + k.reach * .1);
      api.registerRecipe(kind.oar, { bbox: [.6, .3, long], build: draw(ship.look, (P, T) => oar(P, T, k.reach, ship.look)) });
      if (ship.look === 'black') { kind.glow = id(name + 'Glow' + n); kind.light = 0xff3a24; api.registerRecipe(kind.glow, { bbox: [.6, .3, long], build: draw(ship.look, (P, T) => oar(P, T, k.reach, ship.look, true)) }); }
      return kind;
    });
    crewShip(id(name), { body: id(name + 'Body'), oars: ship.oars, banks, ...(ship.jets ? { jets: ship.jets, flames: [{ id: id('Flame'), light: 0xff5a1c, fade: .62 }, { id: id('Core'), light: 0xfff0c4, fade: .95 }] } : {}) });
  }
  // Where each gun's shots leave it, and the ship that carries the bombs
  for (const [name, [x, y, z, k]] of Object.entries(BOWS)) arm(id(name), [{ at: [x, y, z], k }]);
  bay(id('bomber'));
  api.registerRecipe(id('muleRamp'), { ...size('muleRamp'), build: draw('timber', ramp) });
  api.registerRecipe(id('dropTiltrotorNacelle'), { ...size('nacelle'), build: draw('black', nacelle) });

  const craft = api.getTable('CRAFT'), patch = {};
  for (const [key, row] of Object.entries(craft)) {
    const kind = row.of || key, name = { gunship: 'gunship', bomber: 'bomber', cargoShuttle: 'shuttle', heavyLander: 'mule', tiltrotor: 'tiltrotor', kestrelLight: 'light', k1llMurda: 'murda', bgmOpossum: 'opossum' }[kind];
    if (name) patch[key] = { prop: id(name), ...(row.modelProp ? { modelProp: id(name) } : {}), ...(name === 'mule' ? { ramp: id('muleRamp') } : {}) };
    else if (row.of === 'kestrel') patch[key] = { prop: craft.kestrel.prop, ramp: craft.kestrel.ramp, ...(craft.kestrel.wreck ? { wreck: craft.kestrel.wreck } : {}) };
  }
  api.patchTable({ table: 'CRAFT', patch });
  const css = document.createElement('style');
  css.textContent = Object.entries({ gunship: ['iso', 'top'], bomber: ['iso', 'top'], cargoShuttle: ['iso', 'top'], heavyLander: ['iso', 'top'], tiltrotor: ['iso', 'top'] }).flatMap(([kind, views]) => views.map(view => 'img[src*="vdeck/' + kind + '-' + view + '.png"]{content:url("' + api.url + 'portraits/craft-' + kind + '-' + view + '.png")}')).join('\n');
  document.head.append(css);

  const urls = [...document.querySelectorAll('script[type="module"][src],link[rel="modulepreload"]')].map(e => e.src || e.href).concat(performance.getEntriesByType('resource').map(e => e.name));
  const boot = urls.find(u => /\/assets\/boot-[\w-]+\.js(\?|$)/.test(u)), parts = boot ? Object.values(await import(boot)).filter(p => p && typeof p === 'object') : [];
  // Engine sparks and dust come from these points
  const sparks = parts.find(p => typeof p.setCraftFx === 'function');
  for (const [name, ship] of Object.entries(SHIPS)) sparks?.setCraftFx(id(name), { lift: ship.lift, cruise: ship.cruise || ship.jets.map(([x, y, z, k]) => [x - .3 * k, y, z]) });
  // The tiltrotor's nacelles are fitted by name; the game tilts whatever is fitted there
  const fitted = parts.find(p => p.BUILTIN?.tiltNacelles)?.BUILTIN.tiltNacelles;
  if (fitted && !Object.isFrozen(fitted)) fitted.prop = id('dropTiltrotorNacelle'); else api.warn('fleet: the tiltrotor keeps the game\'s own rotors');

  // The game seats the Opossum's passengers only on its own model, which it knows by name. Leave an empty marker of that name in ours.
  let look = 0; const OURS = id('opossum'), THEIRS = 'craftOpossum';
  api.registerSystem({ name: 'opossum-seats', update(game, dt) {
    if ((look -= dt) > 0) return; look = .5;
    const crafts = (game?.air?.strikes || []).map(s => s.mesh).concat(game?.scene?.children?.filter(o => o.name === 'parked:bgmOpossum') || []);
    for (const mesh of crafts) for (const holder of mesh?.children || []) if (holder.userData?.propId === OURS && !holder.userData.seats) {
      holder.userData.seats = true; const Group = holder.constructor, mark = new Group(), seat = new Group();
      mark.position.copy(holder.position); mark.quaternion.copy(holder.quaternion); mark.scale.copy(holder.scale); mark.userData.propId = THEIRS; seat.name = 'prop:' + THEIRS; mark.add(seat); mesh.add(mark); break;
    }
  } });
}
