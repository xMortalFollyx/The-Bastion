// The Kite, the strike fighter, as a trireme: varnished timber over a black keel, a bronze ram, blue eyes at the bow, a scrolled
// stem, shields along the rail, three banks of black-bladed oars that row in flight, and a white brailed sail. Same length and
// width as the game's fighter, so its guns, bombs and landing spot still line up. Performance is unchanged.
import { crewShip, emblem, loft, oarMatrix, shape } from './kestrel.js';

const HALF = Math.PI / 2, G = .42;                 // G: how high the keel rides over its skids
const REACH = [2.35, 2.95, 3.45], SLOPE = [.20, .28, .36], SHIP = [2.15, 2.7, 3.15], OARS = [];
for (const s of [-1, 1]) for (let bank = 0; bank < 3; bank++) for (let i = 0; i < 8; i++)
  OARS.push({ s, bank, i, x: -3.7 + i * .78 + bank * .24, y: G + .62 + bank * .29, z: s * (.88 + bank * .06) });

function paints(P, art) {
  const flat = (name, base, m = .07) => P.tile(name, k => { k.fill(base).mottle(m); });
  const grain = (name, base, line) => P.tile(name, k => { k.fill(base).mottle(.07); for (let y = 0; y < 256; y += 26) k.rect(0, y, 256, 2, line); for (let i = 0; i < 26; i++) k.rect(i * 97 % 230, 6 + i * 53 % 244, 40 + i * 7 % 60, 1, line); });
  return {
    wood: grain('wood', 0x8a5530, 0x6d4122), pale: grain('pale', 0xa9743f, 0x8a5a32), keel: grain('keel', 0x1b1613, 0x0c0a09),
    gold: flat('gold', 0xc8922e), red: flat('red', 0xa31519), black: flat('black', 0x101116, .04), white: flat('white', 0xf1ebdd, .04), blue: flat('blue', 0x2f78c4, 0), steel: flat('steel', 0x747c88), ember: flat('ember', 0xff3a24, 0),
    sail: P.tile('sail', k => {
      k.fill(0xf0ead9).mottle(.05);
      k.pixels((x, y, c) => { // the emblem in the middle of the cloth
        const u = Math.round((x - 74) / 108 * 256), v = Math.round((y - 62) / 122 * 256); if (u < 0 || v < 0 || u > 255 || v > 255) return c;
        const i = (v * 256 + u) * 4, a = art[i + 3] / 255; return [0, 1, 2].map(n => c[n] * (1 - a) + art[i + n] * a);
      });
      for (let i = 1; i < 8; i++) { k.rect(i * 32 - 1, 0, 2, 256, 'rgba(60,42,30,.55)'); k.rect(0, i * 32 - 1, 256, 2, 'rgba(60,42,30,.55)'); }
    })
  };
}

function oar(P, T, bank, place = null) {
  const L = REACH[bank], parts = [P.pipe(T.pale, [[0, 0, -.35], [0, 0, L * .5], [0, 0, L]], .038, { radial: 5, seg: 2 }), P.box(T.black, .22, .05, .74, 0, 0, L + .34, { center: true }), P.box(T.red, .225, .055, .05, 0, 0, L + .02, { center: true })];
  if (place) for (const part of parts) shape(part, place);
}
function shield(P, T, x, y, z, s, n) { // hung on the rail, leaning out a little
  P.cyl(T.gold, .25, .06, x, y, z, { rx: HALF, center: true, seg: 14 }); P.cyl([T.red, T.black, T.white][n % 3], .205, .085, x, y, z, { rx: HALF, center: true, seg: 14 });
  const ink = n % 3 === 2 ? T.red : T.gold; if (n % 2) P.cyl(ink, .06, .12, x, y, z, { rx: HALF, center: true, seg: 8 }); else for (const k of [-1, 1]) P.box(ink, .045, .22, .03, x + k * .05, y - .01, z + s * .045, { center: true, rz: k * .42 });
}

// oars: 'out' run out, 'in' shipped, 'none' left to the moving ones
function hull(P, art, oars = 'out') {
  const T = paints(P, art), g = G; P.origin = [0, 0];
  for (const s of [-1, 1]) { P.box(T.keel, 3.6, .08, .16, -.3, 0, s * .62); for (const x of [-1.6, 1]) P.pipe(T.keel, [[x, g + .2, s * .42], [x, .06, s * .62]], .05, { radial: 5, seg: 1 }); }
  // Black keel, then timber strakes, tapering to a fine bow and stern
  loft(P, T.keel, -4.6, 3.2, g, .62, 1.62, .62, 1.62, 0, .34); loft(P, T.keel, 3.2, 5.7, g, .62, 1.62, .55, .20, .10, .34); loft(P, T.keel, -4.6, -5.9, g, .62, 1.62, .5, .3, .75, .34);
  loft(P, T.wood, -4.6, 3.2, g + .56, .98, 1.94, .98, 1.94, 0, .84); loft(P, T.wood, 3.2, 5.55, g + .56, .98, 1.94, 1.1, .30, .10, .84); loft(P, T.wood, -4.6, -6.2, g + .56, .98, 1.94, .8, .55, .95, .84);
  for (const s of [-1, 1]) {
    for (const [y, tile, h] of [[.60, T.keel, .07], [.98, T.pale, .06], [1.27, T.keel, .05], [1.50, T.gold, .07]]) {
      const z = .84 + (y - .56) * .15; P.box(tile, 7.8, h, .06, -.7, g + y, s * z);
      const dx = 2.35, dz = z - .16; P.box(tile, Math.hypot(dx, dz), h, .06, 3.2 + dx / 2, g + y + .05, s * (z - dz / 2), { ry: s * Math.atan2(dz, dx) });
    }
    // The eye
    const e = { rx: HALF, center: true, seg: 14 }, at = (x, y, out) => [x, y, s * (.97 - (x - 3.2) * .335 + out)];
    for (const [r, tile, out] of [[.27, T.black, .0], [.225, T.white, .025], [.15, T.blue, .05], [.075, T.black, .075]]) { const part = P.cyl(tile, r, .05, 0, 0, 0, e), [x, y, z] = at(4.35, g + 1.12, out), a = s * .33, c = Math.cos(a), q = Math.sin(a); shape(part, (px, py, pz) => [x + px * 1.25 * c + pz * q, y + py, z + pz * c - px * 1.25 * q]); }
    P.box(T.black, .62, .06, .05, 4.32, g + 1.42, s * .61, { ry: s * .33, rz: -.12, center: true });
    // Bow platform rail with its row of dark ports, and two big shields
    P.box(T.pale, 1.5, .30, .05, 3.35, g + 1.56, s * .74, { ry: s * .16 }); for (let i = 0; i < 6; i++) P.box(T.black, .11, .11, .07, 2.78 + i * .23, g + 1.70, s * (.83 - i * .036), { ry: s * .16, center: true });
    P.pipe(T.keel, [[3.7, g + 1.5, s * .6], [3.95, g + 1.1, s * .92], [3.95, g + .55, s * .92]], .025, { radial: 4, seg: 3 }); P.box(T.steel, .34, .06, .06, 3.95, g + .52, s * .92, { center: true }); // anchor
  }
  // Bronze ram: three blades, with a smaller one above
  loft(P, T.gold, 5.0, 7.0, g - .02, .5, .50, .20, .12, .12, 1); for (const y of [0, .16, .32]) P.box(T.gold, .62, .05, .62, 6.38, g + .06 + y, 0); loft(P, T.gold, 5.3, 6.15, g + .82, .24, .26, .14, .10, .06, 1);
  // Scrolled stem
  P.pipe(T.wood, [[5.3, g + 1.2, 0], [5.72, g + 1.9, 0], [5.85, g + 2.65, 0], [5.6, g + 3.2, 0], [5.15, g + 3.32, 0], [4.86, g + 3.02, 0], [5.0, g + 2.72, 0], [5.25, g + 2.8, 0]], .115, { radial: 7, seg: 26 });
  P.box(T.gold, .3, .12, .3, 5.64, g + 1.78, 0, { rz: -.35, center: true });
  // Decks, the pilot's place, and the light that keeps her up
  P.box(T.pale, 7.6, .08, 1.7, -.8, g + 1.50, 0); loft(P, T.pale, 3.0, 4.5, g + 1.56, .12, 1.5, .12, .72, 0, 1); P.box(T.keel, .9, .34, .8, 2.2, g + 1.56, 0); P.box(T.black, .06, .26, .62, 2.66, g + 1.78, 0, { rz: -.3, center: true }); P.box(T.gold, .96, .05, .86, 2.2, g + 1.9, 0);
  for (const x of [-3, -.6, 1.8]) P.box(T.ember, .9, .04, .34, x, g - .03, 0);
  for (const s of [-1, 1]) { P.cyl(T.black, .19, .5, -5.0, g + .95, s * .62, { rz: HALF, center: true, seg: 10 }); P.cyl(T.ember, .14, .04, -5.27, g + .95, s * .62, { rz: HALF, center: true, seg: 10 }); }
  OARS.forEach((o, n) => {
    P.cyl(T.black, .065, .06, o.x, o.y, o.z + o.s * .02, { rx: HALF, center: true, seg: 7 }); if (oars === 'none') return;
    const m = oars === 'in' ? oarMatrix(o, 0, .1, 0, SHIP[o.bank]) : oarMatrix(o, -.15, SLOPE[o.bank], 0, 0);
    oar(P, T, o.bank, (x, y, z) => [0, 1, 2].map(k => m[k] * x + m[4 + k] * y + m[8 + k] * z + m[12 + k]));
  });
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) shield(P, T, -4.05 + i * .55, g + 1.74, s * 1.03, s, i);
  // Stern: timbers sweeping up and over, with a fan of tails; steering oars
  for (const i of [-1, 0, 1]) P.pipe(i ? T.wood : T.gold, [[-5.4, g + 1.9, i * .22], [-6.2, g + 2.6, i * .22], [-6.55, g + 3.4, i * .26], [-6.2, g + 4.05 - Math.abs(i) * .25, i * .36], [-5.6, g + 4.1 - Math.abs(i) * .4, i * .5]], .075, { radial: 6, seg: 12 });
  P.box(T.red, 1.0, .06, 1.1, -5.05, g + 2.25, 0); for (const s of [-1, 1]) { P.cyl(T.keel, .035, .72, -4.65, g + 1.55, s * .5, { seg: 5 }); P.pipe(T.pale, [[-4.6, g + 1.8, s * 1.05], [-5.4, g + 1.0, s * 1.3], [-6.1, g + .35, s * 1.4]], .045, { radial: 5, seg: 2 }); P.box(T.black, .85, .30, .05, -6.05, g + .32, s * 1.4, { rz: .75, center: true }); }
  // Mast, yard, and a white sail gathered in scallops by its brails
  const top = g + 4.75; P.cyl(T.pale, .075, 3.35, -.1, g + 1.55, 0, { seg: 8, rTop: .05 }); P.cyl(T.pale, .05, 4.3, 0, top - .12, 0, { rx: HALF, center: true, seg: 7 }); P.box(T.gold, .16, .16, .16, -.1, top + .12, 0, { center: true });
  const N = 4, W = 3.96 / N;
  // Four bellied cloths side by side, each taking its own part of one picture
  for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) {
    const z0 = -1.98 + i * W, y1 = top - .16 - j * .58, part = P.box(T.sail, .04, .58, W, 0, 0, 0, { uvWhole: true }), uv = part.attributes.uv, p = part.attributes.position;
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (let n = 0; n < p.count; n++) { u0 = Math.min(u0, uv.getX(n)); u1 = Math.max(u1, uv.getX(n)); v0 = Math.min(v0, uv.getY(n)); v1 = Math.max(v1, uv.getY(n)); }
    for (let n = 0; n < p.count; n++) { const a = p.getZ(n) / W + .5, b = p.getY(n) / .58; uv.setXY(n, u0 + (u1 - u0) * (i + a) / N, v0 + (v1 - v0) * (3 - j + b) / 4); }
    shape(part, (x, y, z) => { const a = z / W + .5, v = (j + 1 - y / .58) / 4, belly = Math.sin(Math.PI * Math.min(1, v * 1.02)) * .42; const lift = j === 3 ? (1 - y / .58) * .17 * (1 - Math.sin(Math.PI * a)) : 0; return [.06 + x + belly, y1 - .58 + y + lift, z0 + a * W]; });
  }
  for (let i = 0; i <= N; i++) { const z = -1.98 + i * W; P.pipe(T.keel, [[.1, top - .12, z], [.55, top - 1.25, z], [.14, top - 2.3, z], [-.1, g + 1.6, z * .42]], .014, { radial: 4, seg: 8 }); }
  for (const s of [-1, 1]) { P.pipe(T.keel, [[-.1, top, 0], [-.7, g + 1.6, s * .95]], .016, { radial: 4, seg: 1 }); P.pipe(T.keel, [[0, top - .12, s * 2.1], [-3.4, g + 1.62, s * .85]], .014, { radial: 4, seg: 1 }); }
  P.pipe(T.keel, [[-.1, top + .1, 0], [5.55, g + 3.2, 0]], .016, { radial: 4, seg: 1 }); P.pipe(T.keel, [[-.1, top + .1, 0], [-6.2, g + 3.9, 0]], .016, { radial: 4, seg: 1 });
  P.box(T.red, .8, .24, .03, -.5, top + .06, 0);
}

export async function bastionKite(api) {
  const art = await emblem(api), id = what => api.id + ':kite' + what;
  api.registerRecipe(id('Hull'), { build: P => hull(P, art, 'in') });
  api.registerRecipe(id('Body'), { bbox: [14, 5.4, 9.6], build: P => hull(P, art, 'none') });
  for (const bank of [0, 1, 2]) api.registerRecipe(id('Oar' + bank), { bbox: [.3, .2, 4.4], build: P => { P.origin = [0, 0]; oar(P, paints(P, art), bank); } });
  crewShip(id('Hull'), { body: id('Body'), oars: OARS, banks: [0, 1, 2].map(b => ({ oar: id('Oar' + b), slope: SLOPE[b], ship: SHIP[b] })) });
  api.patchTable({ table: 'CRAFT', patch: { fighter: { prop: id('Hull') } } });
  const css = document.createElement('style');
  css.textContent = ['iso', 'top'].map(view => 'img[src*="vdeck/fighter-' + view + '.png"]{content:url("' + api.url + 'portraits/kite-' + view + '.png")}').join('\n');
  document.head.append(css);
}
