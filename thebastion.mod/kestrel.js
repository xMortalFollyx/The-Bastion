// The Kestrel as a bireme: a black hull with a bronze ram, two banks of glowing oars a side that
// row in flight and are pulled in on landing, shields along the rail and a
// sail with the Bastion emblem. Same size and layout as the game's Kestrel where it counts, so the ramp, side doors,
// weapon mounts and landing pads all still line up. Performance is unchanged.
const HALF = Math.PI / 2;

export function shape(part, f) {
  const p = part.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f(p.getX(i), p.getY(i), p.getZ(i)));
  part.computeVertexNormals();
}
// A box whose cross-section changes along x: h0/d0 at x0 to h1/d1 at x1, its floor rising by "rise".
export function loft(P, tile, x0, x1, y, h0, d0, h1, d1, rise = 0, tuck = .62) {
  const part = P.box(tile, Math.abs(x1 - x0), 1, 1, (x0 + x1) / 2, 0, 0);
  shape(part, (px, py, pz) => {
    const t = (px - x0) / (x1 - x0), k = py > .5 ? 1 : 0, h = h0 + (h1 - h0) * t, d = d0 + (d1 - d0) * t;
    return [px, y + rise * t + k * h, pz * d * (k ? 1 : tuck)];
  });
  return part;
}

export async function emblem(api) {
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.src = api.url + 'title/emblem.png';
  await image.decode();
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(image, 0, 0, 256, 256);
  return g.getImageData(0, 0, 256, 256).data;
}

function paints(P, art, burnt) {
  const black = burnt ? 0x1d1a18 : 0x17191f, plank = burnt ? 0x26211d : 0x22252d;
  const flat = (name, base, m = .08) => P.tile(name, k => { k.fill(base).mottle(m); });
  // The emblem on black sailcloth or plate. "turn" matches how each face of the hull reads the picture.
  const mark = (name, cloth) => P.tile(name, k => {
    k.fill(black);
    k.pixels((x, y, c) => {
      const i = (Math.min(255, Math.max(0, y | 0)) * 256 + Math.min(255, Math.max(0, x | 0))) * 4, a = art[i + 3] / 255;
      const weave = cloth ? 1 + .06 * Math.sin(y / 5) : 1, dim = burnt ? .35 : 1;
      return [0, 1, 2].map(n => Math.min(255, (c[n] * (1 - a) + art[i + n] * a * dim) * weave));
    });
    if (burnt) k.grime(.6, .5).scratches(14);
  });
  return {
    hull: P.tile('hull', k => { k.fill(black).mottle(.05); for (let y = 24; y < 256; y += 32) k.rect(0, y, 256, 3, 0x0c0d11).rect(0, y + 3, 256, 1, 0x343943); k.scratches(burnt ? 16 : 5).edges(); }),
    deck: P.tile('deck', k => { k.fill(plank).mottle(.06); for (let x = 16; x < 256; x += 32) k.rect(x, 0, 2, 256, 0x101217); k.edges(); }),
    gold: flat('gold', burnt ? 0x4d3a20 : 0xc8922e), red: flat('red', burnt ? 0x4a1013 : 0xb3131a), steel: flat('steel', burnt ? 0x34353a : 0x79828f),
    dark: flat('dark', 0x0d0f13), glass: P.tile('canopy', k => { k.fill(0x141c25).mottle(.05).rect(0, 0, 256, 14, 0xc8922e).rect(0, 242, 256, 14, 0xc8922e).rect(122, 0, 12, 256, 0xc8922e); }),
    ember: flat('ember', burnt ? 0x3a1512 : 0xff3a24, 0), blue: flat('blue', burnt ? 0x1c2836 : 0x67b4ff, 0),
    sail: mark('sail', true), crest: mark('crest', false),
    port: flat('navR', 0xe05a4c, 0), starboard: flat('navG', 0x9ae0b4, 0)
  };
}

function shield(P, T, x, y, z, s, n) {
  P.cyl(T.gold, .33, .07, x, y, z, { rx: HALF, center: true, seg: 14 });
  P.cyl(n % 2 ? T.red : T.dark, .27, .1, x, y, z, { rx: HALF, center: true, seg: 14 });
  for (const k of [-1, 1]) P.box(T.gold, .06, .3, .03, x + k * .07, y - .01, z + s * .055, { center: true, rz: k * .42 });
}

// One oar, drawn from its oarlock at the origin straight out along +z, blade flat. "place" moves every point of it.
const OARS = [];
for (const s of [-1, 1]) for (let bank = 0; bank < 2; bank++) for (let i = 0; i < 7; i++)
  OARS.push({ s, bank, i, x: -4.55 + i * .76 + bank * .36, y: .72 + .78 + bank * .6, z: s * 1.6 });
const REACH = [2.1, 2.85], SLOPE = [.3, .41], SHIP = [1.98, 2.62];
function oar(P, T, bank, place = null, lit = null) {
  if (lit) { const L = REACH[bank], c = bank ? T.blue : T.ember; P.box(c, .09, .036, .76, 0, .046, L + .38, { center: true }); P.box(c, .21, .036, .72, 0, -.046, L + .38, { center: true }); return; }
  const L = REACH[bank], glow = bank ? T.blue : T.ember;
  const parts = [P.pipe(T.steel, [[0, 0, -.1], [0, 0, L * .5], [0, 0, L]], .045, { radial: 5, seg: 2 }),
    P.box(T.dark, .3, .07, .84, 0, 0, L + .38, { center: true }),
    P.box(glow, .07, .03, .74, 0, .045, L + .38, { center: true }), P.box(glow, .2, .03, .7, 0, -.045, L + .38, { center: true })];
  if (place) for (const part of parts) shape(part, place);
}
// Where an oar is: "turn" swings the blade toward the bow, "dip" lowers it, "twist" feathers it, "ship" slides it inboard.
export function oarMatrix(o, turn, dip, twist, ship, out = [], at = 0) {
  const a = (o.s > 0 ? 0 : Math.PI) + turn * o.s, ca = Math.cos(a), sa = Math.sin(a), cd = Math.cos(dip), sd = Math.sin(dip);
  const ct = Math.cos(twist * o.s), st = Math.sin(twist * o.s);
  const Z = [sa * cd, -sd, ca * cd], X0 = [ca, 0, -sa], Y0 = [sa * sd, cd, ca * sd];
  for (let n = 0; n < 3; n++) {
    out[at + n] = X0[n] * ct + Y0[n] * st;
    out[at + 4 + n] = Y0[n] * ct - X0[n] * st;
    out[at + 8 + n] = Z[n];
    out[at + 12 + n] = (n ? n === 1 ? o.y : o.z : o.x) - Z[n] * ship;
  }
  out[at + 3] = out[at + 7] = out[at + 11] = 0; out[at + 15] = 1;
  return out;
}

// oars: 'out' run out, 'in' shipped, 'none' left to the moving ones
function hull(P, art, burnt, oars = 'out') {
  const T = paints(P, art, burnt), g = .72;
  P.origin = [0, 0];
  // Landing legs, as on the game's Kestrel
  for (const x of [2.6, -3.4]) for (const s of [-1, 1]) {
    P.pipe(T.steel, [[x, g + .05, s * 1.1], [x + .05, .4, s * 1.28], [x + .1, .08, s * 1.45]], .07, { radial: 6, seg: 3 });
    P.box(T.steel, .5, .08, .35, x + .1, 0, s * 1.45);
  }
  // Hull: straight amidships round the bay, sweeping to a narrow bow
  loft(P, T.hull, -5.2, 3.6, g, 2, 3.2, 2, 3.2, 0, .8);
  loft(P, T.hull, 3.6, 5.5, g, 2, 3.2, 2.05, 1.7, .12, .8);
  loft(P, T.hull, 5.5, 6.5, g + .12, 2.05, 1.7, 1.75, .34, .5, .8);
  P.box(T.gold, 8.8, .12, .1, -.8, g + 1.9, 1.6); P.box(T.gold, 8.8, .12, .1, -.8, g + 1.9, -1.6);
  for (const s of [-1, 1]) {
    P.box(T.red, 8.8, .16, .06, -.8, g + 1.62, s * 1.59);
    P.box(T.gold, 2.06, .12, .1, 4.55, g + 1.96, s * 1.24, { ry: s * .38 });
    P.box(T.gold, 1.24, .12, .1, 6.0, g + 2.02, s * .52, { ry: s * .60 });
    // The ship's eyes, burning like the emblem's
    P.box(T.dark, .92, .46, .06, 4.75, g + 1.12, s * 1.17, { ry: s * .38, center: true });
    P.box(T.ember, .62, .2, .08, 4.78, g + 1.13, s * 1.18, { ry: s * .38, rz: -.22, center: true });
  }
  // Bronze ram, three blades deep, and the curling stem above it
  loft(P, T.gold, 5.5, 7.1, g - .08, .62, .72, .16, .12, .2, 1);
  for (const y of [0, .2, .4]) P.box(T.gold, .72, .06, .74, 6.35, g + .04 + y, 0);
  P.pipe(T.gold, [[6.3, g + .8, 0], [6.62, g + 1.9, 0], [6.55, g + 2.9, 0], [6.1, g + 3.35, 0], [5.75, g + 3.1, 0]], .11, { radial: 6, seg: 14 });
  // Pilot's cabin behind the bow
  P.box(T.hull, 1.5, .8, 1.9, 3.3, g + 2, 0); P.box(T.glass, .06, .52, 1.6, 4.08, g + 2.36, 0, { center: true, rz: -.25 });
  for (const s of [-1, 1]) P.box(T.glass, 1.0, .4, .05, 3.35, g + 2.2, s * .96);
  P.box(T.gold, 1.68, .06, 2.08, 3.3, g + 2.8, 0); P.box(T.deck, 1.5, .08, 1.9, 3.3, g + 2.82, 0);
  // Deck, with the emblem laid into it
  P.box(T.deck, 7.5, .1, 2.9, -1.45, g + 2, 0);
  P.box(T.gold, 2.72, .06, 2.72, -3.35, g + 2.1, 0); P.box(T.crest, 2.5, .05, 2.5, -3.35, g + 2.15, 0, { ry: -HALF });
  // Side doors, clear of oars, each with the emblem
  for (const s of [-1, 1]) { P.box(T.gold, 1.78, 1.52, .05, 1.6, g + .1, s * 1.6); P.box(T.crest, 1.6, 1.36, .06, 1.6, g + .18, s * 1.63); }
  // Open rear bay
  P.box(T.dark, .04, 1.7, 2.7, -5.21, g + .05, 0); P.box(T.gold, .1, .1, 2.8, -5.22, g, 0);
  // Two banks of oars a side: the blades are the lift engines
  OARS.forEach((o, n) => {
    P.cyl(T.gold, .1, .1, o.x, o.y, o.z, { rx: HALF, center: true, seg: 8 });
    if (oars === 'none' || burnt && n % 4 === 0) return;
    const m = oars === 'in' ? oarMatrix(o, 0, .1, 0, SHIP[o.bank]) : oarMatrix(o, -.2, SLOPE[o.bank], 0, 0);
    oar(P, T, o.bank, (x, y, z) => [0, 1, 2].map(k => m[k] * x + m[4 + k] * y + m[8 + k] * z + m[12 + k]));
  });
  for (const x of [-3.2, -.6, 2.6]) P.box(T.blue, 1.1, .05, .8, x, g - .05, 0);
  // Shields along the rail
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) if (!burnt || i % 3) shield(P, T, -4.7 + i * .82, g + 2.2, s * 1.62, s, i);
  // Stern: the fan-tail curling forward over the deck, and the steering oars
  for (let i = -1; i <= 1; i++) P.pipe(T.gold, [[-5.0, g + 1.9, i * .5], [-6.0, g + 2.5, i * .5], [-6.6, g + 3.4, i * .42], [-6.35, g + 4.2 - Math.abs(i) * .3, i * .5], [-5.7, g + 4.35 - Math.abs(i) * .5, i * .7]], .09, { radial: 6, seg: 12 });
  loft(P, T.hull, -5.1, -6.3, g + 1.75, .3, 2.9, .5, 1.1, .55, 1);
  for (const s of [-1, 1]) {
    P.pipe(T.steel, [[-4.9, g + 1.9, s * 1.7], [-5.9, g + .9, s * 1.95], [-6.6, g + .15, s * 2.1]], .06, { radial: 5, seg: 3 });
    P.box(T.dark, 1.0, .5, .08, -6.45, g + .1, s * 2.08, { rz: .75, center: true });
    P.cyl(s < 0 ? T.port : T.starboard, .07, .08, 1.0, g + 1.98, s * 1.72, { rx: HALF, center: true, seg: 8 });
  }
  // Mast and sail
  if (burnt) { P.cyl(T.steel, .1, 1.3, .1, g + 2.1, 0, { seg: 8, rz: .2 }); P.box(T.dark, 2.6, .1, .1, -.8, g + 2.3, .7, { ry: .5 }); return; }
  P.cyl(T.steel, .09, 3.45, .1, g + 2.1, 0, { seg: 8 });
  P.box(T.gold, .12, .12, 4.3, .16, g + 5.3, 0); P.box(T.gold, .1, .1, 4.1, .24, g + 2.62, 0);
  const cloth = P.box(T.sail, .06, 2.6, 4.0, .24, g + 2.7, 0);
  shape(cloth, (x, y, z) => { const v = (y - g - 2.7) / 2.6; return [x + .34 * Math.sin(Math.PI * v) * (1 - (z / 2.4) ** 2), y, z]; });
  for (const s of [-1, 1]) { P.box(s < 0 ? T.blue : T.ember, .07, 2.6, .05, .25, g + 2.7, s * 2.03); P.pipe(T.steel, [[.15, g + 5.3, s * 2.0], [-2.2, g + 3.6, s * 1.7], [-4.2, g + 2.1, s * 1.45]], .02, { radial: 4, seg: 2 }); }
  P.box(T.red, .9, .3, .03, -.35, g + 5.45, 0);
}

// The ramp hangs from its hinge at the origin and runs back along -x.
function ramp(P, art) {
  const T = paints(P, art, false), len = 3, wide = 2.7;
  P.origin = [0, 0];
  P.box(T.hull, len, .12, wide, -len / 2, 0, 0);
  P.box(T.deck, len - .1, .02, wide - .3, -len / 2, .12, 0);
  for (const s of [-1, 1]) {
    P.box(T.gold, len, .08, .12, -len / 2, .12, s * (wide / 2 - .06));
    P.cyl(T.steel, .08, .2, -.05, .08, s * 1.3, { rx: HALF, center: true, seg: 8 });
  }
  for (let i = 1; i < 6; i++) P.box(i % 2 ? T.red : T.steel, .06, .03, wide - .3, -i * .5, .13, 0);
}

// ---- The crew at the oars: rowing in the air, oars pulled in on the ground.
const smooth = k => k * k * (3 - 2 * k);
// Each ship: { body, banks: [{ oar, glow, light, slope, ship }], oars: [{ s, bank, i, x, y, z }] }, by the id of its hull.
// A ship with engines adds flames: [{ id, light, fade }] and jets: [[x, y, z, size]], where each flame burns out along -x.
const fleet = new Map();
export const crewShip = (hull, plan) => fleet.set(hull, plan);
export async function rowers(api) {
  const urls = [...document.querySelectorAll('script[type="module"][src],link[rel="modulepreload"]')].map(e => e.src || e.href)
    .concat(performance.getEntriesByType('resource').map(e => e.name));
  const boot = urls.find(u => /\/assets\/boot-[\w-]+\.js(\?|$)/.test(u));
  const forge = boot && Object.values(await import(boot)).find(p => p && typeof p === 'object' && typeof p.propMesh === 'function' && typeof p.recipeReady === 'function');
  if (!forge) return api.warn('ships: this version of the game is not supported yet; the oars stay still');
  const turn = globalThis.__bastionRowers = {};
  const live = () => globalThis.__bastionRowers === turn;
  let crews = [], Many = null, look = 0;

  const find = (o, depth, found) => {
    if (o.isInstancedMesh) Many ||= o.constructor;
    if (fleet.has(o.userData?.propId)) { found.push(o); return; }
    if (depth) for (const c of o.children) find(c, depth - 1, found);
  };
  // Swap the hull with its fixed oars for one without, and put moving oars in its place.
  function man(group) {
    if (group.userData.bastionOars || group.userData.glbReady || !group.children.length) return;
    group.userData.bastionOars = true;
    const plan = fleet.get(group.userData.propId), old = [...group.children], body = forge.propMesh(plan.body);
    const banks = plan.banks.map((kind, bank) => {
      const one = forge.propMesh(kind.oar), many = new Many(one.geometry, one.material, plan.oars.filter(o => o.bank === bank).length);
      many.castShadow = many.receiveShadow = true; many.frustumCulled = false; many.name = 'bastion-oars';
      if (!kind.glow) return many;
      // The glowing strips again, lit from within so they show at night. They share the oars' positions.
      const strip = forge.propMesh(kind.glow), paint = strip.material.clone();
      paint.map = null; paint.color.setHex(0); paint.emissive?.setHex(kind.light);
      const glow = new Many(strip.geometry, paint, many.count);
      glow.instanceMatrix = many.instanceMatrix; glow.frustumCulled = false; glow.name = 'bastion-oar-glow';
      group.add(glow);
      return many;
    });
    const flames = (plan.flames || []).map(kind => {
      const one = forge.propMesh(kind.id), paint = one.material.clone();
      paint.map = null; paint.color.setHex(0); paint.emissive?.setHex(kind.light); paint.transparent = true; paint.opacity = kind.fade; paint.depthWrite = false;
      const many = new Many(one.geometry, paint, plan.jets.length); many.frustumCulled = false; many.name = 'bastion-jets';
      // The game stands every model on the ground: remember where the middle of the flame ended up
      one.geometry.computeBoundingBox(); many.userData.middle = (one.geometry.boundingBox.min.y + one.geometry.boundingBox.max.y) / 2;
      return many;
    });
    for (const o of old) o.visible = false;
    group.add(body, ...banks, ...flames);
    const crew = { group, plan, banks, flames, phase: Math.random() * 6, ship: 1, still: 9, last: null };
    pose(crew); crews.push(crew);
  }
  function pose(crew) {
    const out = 1 - smooth(crew.ship), at = crew.banks.map(() => 0);
    for (const o of crew.plan.oars) {
      const k = crew.plan.banks[o.bank], f = crew.phase - o.bank * .45 - o.i * .07, pull = Math.max(0, Math.sin(f));
      oarMatrix(o, out * (.46 * Math.cos(f) - .08), .1 + out * (k.slope - .1 + .17 * Math.sin(f)), out * 1.1 * smooth(pull),
        (1 - out) * k.ship, crew.banks[o.bank].instanceMatrix.array, 16 * at[o.bank]++);
    }
    for (const b of crew.banks) b.instanceMatrix.needsUpdate = true;
    // Engines: they light as the oars go out, and flicker
    crew.flames.forEach((many, n) => {
      crew.plan.jets.forEach(([x, y, z, size], i) => {
        const beat = .86 + .10 * Math.sin(crew.phase * 9 + i * 2.1 + n) + .08 * Math.random(), wide = Math.max(.001, out * size), a = many.instanceMatrix.array, at = i * 16;
        a.fill(0, at, at + 16); a[at] = wide * beat; a[at + 5] = a[at + 10] = wide; a[at + 12] = x; a[at + 13] = y - many.userData.middle * wide; a[at + 14] = z; a[at + 15] = 1;
      });
      many.instanceMatrix.needsUpdate = true;
    });
  }
  const root = o => { while (o.parent) o = o.parent; return o; };
  function update(game, dt) {
    if (!live() || !game?.scene) return;
    if ((look -= dt) <= 0) {
      look = 1;
      const found = []; find(game.scene, 5, found);
      crews = crews.filter(c => root(c.group) === game.scene);
      if (Many) for (const g of found) man(g);
    }
    const kestrel = Object.values(game).find(v => v && typeof v === 'object' && v.rampAngles && v.hullProp && typeof v.dispatch === 'function');
    for (const crew of crews) {
      const e = crew.group.matrixWorld.elements, was = crew.last, now = crew.last = [e[12], e[13], e[14]];
      const speed = was && dt > 0 ? Math.hypot(now[0] - was[0], now[1] - was[1], now[2] - was[2]) / dt : 0;
      crew.still = speed > .4 ? 0 : crew.still + dt;
      let away = crew.still < 1.2;
      if (kestrel?.hullProp === crew.group) {
        const s = kestrel.state, h = kestrel.pos?.y ?? 0;
        if (s === 'crashing') continue;
        away = !(s === 'landed' || s === 'impact' || s === 'descend' && h < 3.5 || s === 'ascend' && h < 1);
      }
      const ship = Math.min(1, Math.max(0, crew.ship + (away ? -dt : dt) * .8));
      if (ship === 1 && crew.ship === 1) continue;
      crew.ship = ship;
      crew.phase = (crew.phase + dt * (3.2 + Math.min(1.6, speed * .06))) % (Math.PI * 2);
      pose(crew);
    }
  }
  api.registerSystem({ name: 'rowers', init(game) { crews = []; look = 0; }, update });
}

export async function bastionKestrel(api) {
  const art = await emblem(api);
  api.registerRecipe(api.id + ':kestrelHull', { build: P => hull(P, art, false, 'in') });
  api.registerRecipe(api.id + ':kestrelBody', { bbox: [14.4, 6.4, 9], build: P => hull(P, art, false, 'none') });
  for (const bank of [0, 1]) api.registerRecipe(api.id + ':kestrelOar' + bank, { bbox: [.4, .2, 3.8], build: P => { P.origin = [0, 0]; oar(P, paints(P, art, false), bank); } });
  for (const bank of [0, 1]) api.registerRecipe(api.id + ':kestrelGlow' + bank, { bbox: [.4, .2, 3.8], build: P => { P.origin = [0, 0]; oar(P, paints(P, art, false), bank, null, true); } });
  api.registerRecipe(api.id + ':kestrelRamp', { build: P => ramp(P, art) });
  api.registerRecipe(api.id + ':kestrelWreck', { build: P => hull(P, art, true) });
  crewShip(api.id + ':kestrelHull', { body: api.id + ':kestrelBody', oars: OARS, banks: [0, 1].map(b => ({ oar: api.id + ':kestrelOar' + b, glow: api.id + ':kestrelGlow' + b, light: b ? 0x5fb2ff : 0xff3a24, slope: SLOPE[b], ship: SHIP[b] })) });
  api.patchTable({ table: 'CRAFT', patch: { kestrel: {
    prop: api.id + ':kestrelHull', ramp: api.id + ':kestrelRamp', wreck: api.id + ':kestrelWreck'
  } } });
  const css = document.createElement('style');
  css.textContent = ['iso', 'top'].map(view => 'img[src*="vdeck/kestrel-' + view + '.png"]{content:url("' + api.url + 'portraits/kestrel-' + view + '.png")}').join('\n');
  document.head.append(css);
}
