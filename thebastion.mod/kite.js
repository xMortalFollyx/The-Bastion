// The Kite, the strike fighter, as a trireme: varnished timber over a black keel, a bronze ram, blue eyes at the bow, a scrolled
// stem, shields along the rail, three banks of black-bladed oars that row in flight, and a white brailed sail. Same length and
// width as the game's fighter, so its guns, bombs and landing spot still line up. Two 30 mm cannons hang under the bow and three
// jets drive her from the stern; both are looks, and performance is unchanged.
import { crewShip, emblem, loft, oarMatrix, shape } from './kestrel.js';

const HALF = Math.PI / 2, G = .80;                 // G: how high the keel rides over its skids
const REACH = [2.35, 2.95, 3.45], SLOPE = [.20, .28, .36], SHIP = [2.15, 2.7, 3.15], OARS = [];
for (const s of [-1, 1]) for (let bank = 0; bank < 3; bank++) for (let i = 0; i < 8; i++)
  OARS.push({ s, bank, i, x: -3.7 + i * .78 + bank * .24, y: G + .62 + bank * .29, z: s * (.88 + bank * .06) });

// The cannons' muzzles and the jets' mouths (x forward, y up, z across), and how big each jet is
const TILT = .14, PIVOT = [3.40, G - .17], AIM = (x, y) => { const a = x - PIVOT[0], b = y - PIVOT[1], c = Math.cos(TILT), q = Math.sin(TILT); return [PIVOT[0] + a * c + b * q, PIVOT[1] + b * c - a * q]; };
const MUZZLES = [-1, 1].map(s => [...AIM(6.40, PIVOT[1]), s * .43]);
const JETS = [[-6.02, G + 1.16, -1.44, 1], [-6.02, G + 1.16, 1.44, 1], [-6.42, G + .98, 0, .8]];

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

// A 30 mm autocannon slung under the keel and aimed down at the ground: breech, drum, feed, a sleeved barrel with cooling holes and a slotted muzzle brake
function cannon(P, T, s) {
  const z = s * .43, y = PIVOT[1], first = P.parts.length, along = { rz: HALF, center: true };
  for (const k of [-1, 1]) P.box(T.black, .30, .26, .04, 3.4, y - .02, z + k * .16, { center: true });
  P.box(T.black, 1.10, .26, .24, 3.23, y, z, { center: true }); P.box(T.steel, .70, .06, .16, 3.28, y + .15, z, { center: true }); P.box(T.gold, .05, .29, .27, 3.78, y, z, { center: true }); P.box(T.gold, .05, .29, .27, 2.7, y, z, { center: true });
  P.cyl(T.red, .17, .20, 2.98, y - .02, z + s * .24, { rx: HALF, center: true, seg: 12 }); P.cyl(T.gold, .10, .22, 2.98, y - .02, z + s * .24, { rx: HALF, center: true, seg: 10 });
  P.pipe(T.gold, [[3.02, y + .14, z + s * .24], [3.16, y + .22, z + s * .14], [3.3, y + .13, z + s * .04]], .045, { radial: 5, seg: 5 });
  P.cyl(T.steel, .105, 1.05, 4.3, y, z, { ...along, seg: 10 }); for (let i = 0; i < 5; i++) for (const k of [-1, 1]) P.box(T.black, .10, .05, .03, 3.94 + i * .18, y, z + k * .10, { center: true });
  P.cyl(T.gold, .125, .07, 4.82, y, z, { ...along, seg: 10 }); P.cyl(T.black, .062, 1.35, 5.43, y, z, { ...along, seg: 9 });
  P.cyl(T.steel, .105, .30, 6.2, y, z, { ...along, seg: 10 }); for (const x of [6.13, 6.25]) P.box(T.black, .05, .05, .23, x, y, z, { center: true }); P.cyl(T.black, .05, .02, 6.355, y, z, { ...along, seg: 8 });
  for (const part of P.parts.slice(first)) shape(part, (px, py, pz) => [...AIM(px, py), pz]);
  // What holds it: a bronze ring under the hull and a trunnion
  P.cyl(T.gold, .20, .08, PIVOT[0], G - .02, z * .8, { seg: 12 }); P.cyl(T.steel, .11, .20, PIVOT[0], G - .16, z, { seg: 10 }); P.cyl(T.gold, .07, .46, PIVOT[0], y, z, { rx: HALF, center: true, seg: 9 });
}
// A jet engine: bronze-lipped intake, banded casing on a pylon, black petals and a burning throat
function jet(P, T, [x, y, z, k]) {
  const along = { rz: HALF, center: true }, c = (tile, r, len, dx, o) => P.cyl(tile, r * k, len * k, x + dx * k, y, z, { ...along, seg: 14, ...o });
  c(T.steel, .37, 1.25, .92); c(T.gold, .40, .11, 1.58); c(T.black, .31, .03, 1.645); c(T.gold, .11, .10, 1.67, { seg: 8 }); for (let i = 0; i < 4; i++) P.box(T.steel, .02 * k, .60 * k, .05 * k, x + 1.665 * k, y, z, { rx: i * Math.PI / 4, center: true });
  for (const dx of [.42, .95, 1.36]) c(T.gold, .39, .055, dx); c(T.black, .31, .34, .14, { rTop: .38 * k }); c(T.gold, .335, .05, -.03); c(T.ember, .27, .03, -.05); c(T.white, .14, .03, -.06);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P.box(T.black, .22 * k, .05 * k, .17 * k, x + .06 * k, y + Math.cos(a) * .335 * k, z + Math.sin(a) * .335 * k, { rx: a, center: true }); }
}
// Its flame, from the mouth out along -x: a long outer tongue, or the white-hot core
function flame(P, T, core) { P.origin = [0, 0]; const L = core ? .95 : 2.1, r = core ? .15 : .27; P.cone(T.ember, r, L, -L / 2 - .02, 0, 0, { rz: HALF, center: true, seg: 9 }); P.cone(T.ember, r * .98, .16, .05, 0, 0, { rz: -HALF, center: true, seg: 9 }); }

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
  for (const s of [-1, 1]) { cannon(P, T, s); P.box(T.keel, .95, .12, .72, -5.0, g + 1.10, s * 1.06, { center: true, rx: s * .10 }); P.box(T.gold, .97, .04, .72, -5.0, g + 1.18, s * 1.06, { center: true, rx: s * .10 }); }
  for (const j of JETS) jet(P, T, j);
  OARS.forEach((o, n) => {
    P.cyl(T.black, .065, .06, o.x, o.y, o.z + o.s * .02, { rx: HALF, center: true, seg: 7 }); if (oars === 'none') return;
    const m = oars === 'in' ? oarMatrix(o, 0, .1, 0, SHIP[o.bank]) : oarMatrix(o, -.15, SLOPE[o.bank], 0, 0);
    oar(P, T, o.bank, (x, y, z) => [0, 1, 2].map(k => m[k] * x + m[4 + k] * y + m[8 + k] * z + m[12 + k]));
  });
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) shield(P, T, -4.05 + i * .55, g + 1.74, s * 1.03, s, i);
  // Stern: timbers sweeping up and over, with a fan of tails; steering oars
  for (const i of [-1, 0, 1]) P.pipe(i ? T.wood : T.gold, [[-5.4, g + 1.9, i * .22], [-6.2, g + 2.6, i * .22], [-6.55, g + 3.4, i * .26], [-6.2, g + 4.05 - Math.abs(i) * .25, i * .36], [-5.6, g + 4.1 - Math.abs(i) * .4, i * .5]], .075, { radial: 6, seg: 12 });
  P.box(T.red, 1.0, .06, 1.1, -5.05, g + 2.25, 0); for (const s of [-1, 1]) { P.cyl(T.keel, .035, .72, -4.65, g + 1.55, s * .5, { seg: 5 }); P.pipe(T.pale, [[-4.0, g + 1.95, s * 1.05], [-4.9, g + 1.75, s * 1.98], [-5.9, g + .55, s * 2.06]], .045, { radial: 5, seg: 6 }); P.box(T.black, .85, .30, .05, -5.95, g + .45, s * 2.06, { rz: .8, center: true }); }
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
  for (const [name, core] of [['Flame', false], ['Core', true]]) api.registerRecipe(id(name), { bbox: core ? [1.1, .3, .3] : [2.2, .54, .54], build: P => flame(P, paints(P, art), core) });
  crewShip(id('Hull'), { jets: JETS, flames: [{ id: id('Flame'), light: 0xff5a1c, fade: .62 }, { id: id('Core'), light: 0xfff0c4, fade: .95 }], body: id('Body'), oars: OARS, banks: [0, 1, 2].map(b => ({ oar: id('Oar' + b), slope: SLOPE[b], ship: SHIP[b] })) });
  api.patchTable({ table: 'CRAFT', patch: { fighter: { prop: id('Hull') } } });
  await gunsAndSparks(api, id('Hull'));
  const css = document.createElement('style');
  css.textContent = ['iso', 'top'].map(view => 'img[src*="vdeck/fighter-' + view + '.png"]{content:url("' + api.url + 'portraits/kite-' + view + '.png")}').join('\n');
  document.head.append(css);
}

// The game throws an aircraft's engine sparks from points it keeps for each model, and fires every fighter's guns from the middle
// of the hull. Give it the jets' mouths, and start each shot of a Kite's at the muzzle of one cannon, then the other.
async function gunsAndSparks(api, HULL) {
  const urls = [...document.querySelectorAll('script[type="module"][src],link[rel="modulepreload"]')].map(e => e.src || e.href).concat(performance.getEntriesByType('resource').map(e => e.name));
  const boot = urls.find(u => /\/assets\/boot-[\w-]+\.js(\?|$)/.test(u)); if (!boot) return;
  Object.values(await import(boot)).find(p => p && typeof p === 'object' && typeof p.setCraftFx === 'function')?.setCraftFx(HULL, { cruise: JETS.map(([x, y, z]) => [x - .3, y, z]) });
  const turn = globalThis.__bastionGuns = {}; let shots = 0, world = null;
  const muzzle = (x, y, z) => {
    for (const e of world?.air?.strikes || []) {
      const p = e.pos, hull = e.mesh?.children?.[0]; if (e.craft !== 'fighter' || !p || hull?.userData?.propId !== HULL) continue;
      const dx = x - p.x, dz = z - p.z, drop = p.y - y; if (drop < .5 || drop > 1 || dx * dx + dz * dz > 64) continue;
      hull.updateWorldMatrix(true, false); const m = hull.matrixWorld.elements, [a, b, c] = MUZZLES[(shots >> 1) & 1];
      return [m[0] * a + m[4] * b + m[8] * c + m[12] + dx, m[1] * a + m[5] * b + m[9] * c + m[13], m[2] * a + m[6] * b + m[10] * c + m[14] + dz];
    }
    return null;
  };
  api.registerSystem({ name: 'kite-guns', update(game) {
    world = game; const fx = game?.fx; if (globalThis.__bastionGuns !== turn || !fx || fx.__bastionGuns === turn) return;
    fx.__bastionGuns = turn; const was = fx.__bastionWas ||= { tracer: fx.tracer, muzzle: fx.muzzle };
    for (const kind of ['tracer', 'muzzle']) if (typeof was[kind] === 'function') fx[kind] = function (x, y, z, ...rest) {
      const at = globalThis.__bastionGuns === turn ? muzzle(x, y, z) : null; if (at) { shots++; [x, y, z] = at; } return was[kind].call(this, x, y, z, ...rest);
    };
  } });
}
