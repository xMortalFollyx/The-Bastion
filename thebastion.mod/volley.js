// What the Bastion's ships shoot and drop. Their own guns loose great bronze-headed arrows with burning tips, some of which stand in
// the ground for a while. The Bomber drops orbs of Greek fire; loaded with clusters, it scatters stones roped with fire pots.
// The guns also fire more slowly (PACE). The game still decides every hit, the damage and the blast.
import { shape } from './kestrel.js';

const HALF = Math.PI / 2, both = f => { f(-1); f(1); }, X = { rz: HALF, center: true };
const LONG = 2.6, SPEED = 95, STAND = 3, MOST = 160;      // an arrow's length, how fast it flies, how long it stands, how many at once

// ---- Models
const flat = (base, m = .07) => k => { k.fill(base).mottle(m); };
export const FIRE = k => k.fill(0xff7a1a).pixels((x, y) => {      // rolling flame, the same on every edge so it wraps
  const u = x * Math.PI / 128, v = y * Math.PI / 128, n = Math.sin(3 * u + 2 * Math.sin(2 * v)) + Math.sin(4 * v + 1.7 * Math.sin(3 * u)) + .6 * Math.sin(7 * u + 5 * v), h = Math.min(1, Math.max(0, .5 + n * .22));
  return [255, 40 + 205 * h, 8 + 130 * h * h * h];
});
const DRAW = {
  gold: flat(0xc8922e), steel: flat(0x747c88), plasma: flat(0x6fd4ff, 0), black: flat(0x17181d, .05), red: flat(0xa31519), white: flat(0xf1ebdd, .04), clay: flat(0x8f4a2a, .09), fire: FIRE,
  shaft: k => { k.fill(0xb07c46).mottle(.07); for (let y = 0; y < 256; y += 32) k.rect(0, y, 256, 3, 0x8a5a32); },
  stone: k => { k.fill(0x77736c).mottle(.16); for (let i = 0; i < 60; i++) k.rect(i * 89 % 250, i * 47 % 250, 5 + i % 9, 4 + i % 5, i % 2 ? 0x5d5953 : 0x8d8880); },
  rope: k => { k.fill(0xb89a62).mottle(.08); for (let y = 0; y < 256; y += 16) k.rect(0, y, 256, 5, 0x7d6338); }
};
const paints = P => new Proxy({}, { get: (made, name) => made[name] ||= P.tile(name, DRAW[name]) });

// The arrow: tip at the origin, flying along +x. A dark metal shaft, a barbed bronze head and three swept fins; its edges, bands and
// the slot down its shaft burn. "fat" grows the burning parts a hair, for the lit copy laid over them.
function arrow(P, T) {
  const tail = -LONG;
  P.cyl(T.black, .045, LONG - .5, (tail - .5) / 2, 0, 0, { ...X, seg: 8 });
  shape(P.box(T.gold, .74, .055, .36, 0, 0, 0, { center: true }), (x, y, z) => { const f = .5 - x / .74; return [x - .37 - (f > .97 ? Math.abs(z) * .7 : 0), y * (.2 + f), z * Math.min(1, f * 1.1)]; });
  shape(P.box(T.gold, .60, .22, .06, 0, 0, 0, { center: true }), (x, y, z) => { const f = .5 - x / .60; return [x - .30, y * Math.min(1, f), z * f]; });
  P.cyl(T.gold, .075, .20, -.82, 0, 0, { ...X, seg: 8 }); for (const x of [-1.16, -1.62]) P.cyl(T.gold, .062, .07, x, 0, 0, { ...X, seg: 8 });
  for (let i = 0; i < 3; i++) shape(P.box(T.red, .70, .25, .026, 0, 0, 0), fin(i));
  P.cyl(T.gold, .06, .08, tail + .80, 0, 0, { ...X, seg: 8 }); P.cyl(T.gold, .06, .10, tail + .03, 0, 0, { ...X, seg: 8 });
}
const fin = (i, up = 0, thin = 1) => (x, y, z) => { const a = i * Math.PI * 2 / 3, c = Math.cos(a), s = Math.sin(a), f = x / .70 + .5, h = .03 + up + y * thin * (y > .1 ? 1.12 - f * .75 : 1), u = x - LONG + .42 - (y * thin + up) * .75; return [u, h * c - z * s, h * s + z * c]; };
function arrowGlow(P, T) {
  both(s => shape(P.box(T.plasma, .66, .035, .035, 0, 0, 0, { center: true }), (x, y, z) => { const f = .5 - x / .66; return [x - .38 - f * .10, y, s * (.02 + f * .165) + z]; }));      // the cutting edges
  for (const x of [-1.0, -1.39]) P.cyl(T.plasma, .058, .16, x, 0, 0, { ...X, seg: 8 });
  for (let i = 0; i < 3; i++) shape(P.box(T.plasma, .52, .04, .04, 0, 0, 0), (x, y, z) => { const p = fin(i)(x - .06, .25, 0), a = i * Math.PI * 2 / 3; return [p[0], p[1] + y * Math.cos(a) - z * Math.sin(a), p[2] + y * Math.sin(a) + z * Math.cos(a)]; });
  P.sphere(T.plasma, .062, -LONG - .04, 0, 0, { seg: 8, rings: 6 });
}

// ---- The ballista that looses it, at rest in its cradle at the origin and aimed along +x: black recurved arms edged in bronze, two
// rails with the arrow between them, three rings that throw it, and a power cell with spare arrows behind.
const BOW = { span: 1.12, mouth: 1.72 }, PULL = .95, TIP = .50 - PULL + LONG; // the string's draw, and where a loaded arrow's tip lies
const LIMB = [[.98, .16], [1.20, .44], [1.08, .78], [.80, 1.0], [.55, 1.12]], RINGS = [[.62, .20], [1.18, .23], [1.68, .27]];
export function ballista(P, T, x, y, z, k = 1, { flip = 1, tilt = 0, loaded = false } = {}) {
  const from = P.parts.length, at = (a, b) => [a * k, b * k];
  const box = (tile, l, h, w, a, b, c, o) => P.box(tile, l * k, h * k, w * k, a * k, b * k, c * k, { center: true, ...o }), rod = (tile, r, l, a, b, c, o) => P.cyl(tile, r * k, l * k, a * k, b * k, c * k, { ...X, seg: 10, ...o });
  both(s => { box(T.black, 1.95, .15, .07, .55, 0, s * .15); box(T.gold, 1.95, .035, .09, .55, .085, s * .15); box(T.gold, 1.95, .035, .09, .55, -.085, s * .15); });                    // rails
  box(T.black, .42, .30, .44, .92, 0, 0); box(T.gold, .10, .35, .49, .74, 0, 0); box(T.gold, .10, .35, .49, 1.10, 0, 0);                                                                  // riser
  both(s => {
    P.pipe(T.black, LIMB.map(([a, c]) => [a * k, 0, s * c * k]), .075 * k, { radial: 7, seg: 14 }); P.pipe(T.gold, LIMB.map(([a, c]) => [(a + .085) * k, 0, s * (c + .01) * k]), .04 * k, { radial: 6, seg: 14 });
    P.sphere(T.gold, .10 * k, .55 * k, 0, s * 1.12 * k, { seg: 9, rings: 6 }); rod(T.steel, .035, .62, .60, 0, s * .33, { rz: HALF, ry: s * .55 });
  });
  for (const [a, r] of RINGS) { P.torus(T.gold, r * k, .045 * k, a * k, 0, 0, { ry: HALF, seg: 18 }); P.torus(T.black, (r + .045) * k, .03 * k, (a - .05) * k, 0, 0, { ry: HALF, seg: 18 }); }
  rod(T.black, .20, .56, -.62, 0, 0, { seg: 12 }); rod(T.gold, .22, .07, -.36, 0, 0, { seg: 12 }); rod(T.gold, .22, .07, -.88, 0, 0, { seg: 12 });                                         // power cell
  both(s => { rod(T.red, .085, .72, -.42, -.02, s * .32); rod(T.gold, .095, .06, -.10, -.02, s * .32); rod(T.gold, .095, .06, -.74, -.02, s * .32); });                                    // spare arrows
  bowGlow(P, T, k, 0); if (loaded) load(P, T, k);
  for (const part of P.parts.slice(from)) shape(part, (a, b, c) => { const p = a * Math.cos(tilt) + b * Math.sin(tilt), q = b * Math.cos(tilt) - a * Math.sin(tilt); return [x + flip * p, y + q, z + flip * c]; });
}
// What it turns on, fixed to the hull
export function swivel(P, T, x, y, z, k, post) { P.sphere(T.black, .23 * k, x, y + .10 * k, z, { seg: 10, rings: 7 }); P.cyl(T.gold, .16 * k, .10 * k, x, y + .30 * k, z, { center: true, seg: 12 }); P.cyl(T.steel, .11 * k, post, x, y + .2 * k, z, { seg: 10 }); }
function bowGlow(P, T, k = 1, fat = .012) { // what burns on it: the ring mouths, a line along each arm, the arm tips and the cell
  for (const [a, r] of RINGS) P.torus(T.plasma, (r - .045) * k, (.02 + fat) * k, a * k, 0, 0, { ry: HALF, seg: 18 });
  both(s => { P.pipe(T.plasma, LIMB.map(([a, c]) => [(a + .02) * k, .062 * k, s * c * k]), (.026 + fat) * k, { radial: 5, seg: 14 }); P.pipe(T.plasma, LIMB.map(([a, c]) => [(a + .02) * k, -.062 * k, s * c * k]), (.026 + fat) * k, { radial: 5, seg: 14 }); P.sphere(T.plasma, (.055 + fat) * k, .47 * k, 0, s * 1.12 * k, { seg: 8, rings: 6 }); });
  for (const a of [-.50, -.62, -.74]) P.cyl(T.plasma, (.205 + fat) * k, .05 * k, a * k, 0, 0, { ...X, seg: 12 });
}
// The string of light, drawn back: one unit deep, from the arm tips to the nock
const streak = (P, T) => { P.cone(T.plasma, .075, 5, -2.5, 0, 0, { rz: HALF, center: true, seg: 6 }); };                                  // the light an arrow leaves behind it
function string(P, T) { both(s => P.pipe(T.plasma, [[0, 0, s * BOW.span], [-1, 0, 0]], .022, { radial: 5, seg: 1 })); }
// An arrow on the drawn string, for a ballista that does not move
function load(P, T, k) { const from = P.parts.length; arrow(P, T); arrowGlow(P, T); for (const part of P.parts.slice(from)) shape(part, (a, b, c) => [(a + TIP) * k, b * k, c * k]); const n = P.parts.length; string(P, T); for (const part of P.parts.slice(n)) shape(part, (a, b, c) => [(.50 + a * PULL) * k, b * k, c * k]); }
const DOOR_SIZE = [1.4099, .8773, 1.121];
// The same weapon small, on a post in the Kestrel's doorway
function doorBow(P, T) { P.box(T.black, .3, .05, .3, 0, 0, 0); P.cyl(T.steel, .045, .62, 0, .04, 0, { seg: 8 }); P.cyl(T.gold, .075, .08, 0, .54, 0, { seg: 10 }); ballista(P, T, -.12, .72, 0, .46, { loaded: true }); }
// The orb of Greek fire: burning naphtha in a cage of bronze, black iron at the seams, a stopper on top
export function orbCage(P, T, x, y, z, r) {
  const ring = (tile, R, t, o) => P.torus(tile, R, t, x, y, z, { seg: 26, ...o });
  for (let i = 0; i < 4; i++) ring(T.black, r * .985, r * .075, { ry: i * Math.PI / 4 });
  ring(T.gold, r * 1.0, r * .10, { rx: HALF });
  for (const s of [-1, 1]) { P.torus(T.gold, r * .72, r * .065, x, y + s * r * .70, z, { rx: HALF, seg: 20 }); P.cyl(T.gold, r * .34, r * .14, x, y + s * r * .95, z, { center: true, seg: 12 }); }
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P.sphere(T.gold, r * .12, x + Math.cos(a) * r * 1.03, y, z + Math.sin(a) * r * 1.03, { seg: 7, rings: 5 }); }
  P.cyl(T.black, r * .19, r * .22, x, y + r * 1.11, z, { center: true, seg: 10 }); P.torus(T.gold, r * .2, r * .045, x, y + r * 1.22, z, { rx: HALF, seg: 12 });
}
export const orbCore = (P, T, x, y, z, r) => P.sphere(T.fire, r * .95, x, y, z, { seg: 20, rings: 14 });
// The stone: a rough boulder bound with rope, with clay fire pots tied on
const POTS = [[1, .15, .1], [-.75, .25, .7], [-.2, -.35, -.95], [.1, .95, -.2]].map(v => { const l = Math.hypot(...v); return v.map(n => n / l); });
export function stone(P, T, x, y, z, r) {
  shape(P.sphere(T.stone, r, 0, 0, 0, { seg: 13, rings: 9 }), (a, b, c) => { const n = 1 + .09 * Math.sin(a * 5 / r + 1) + .08 * Math.sin(b * 6 / r + 2 * c / r) + .06 * Math.sin(c * 7 / r - a * 3 / r); return [x + a * n * 1.06, y + b * n * .94, z + c * n]; });
  for (const o of [{ rx: HALF }, { ry: 0 }, { ry: HALF }, { rx: .8, ry: .6 }]) for (const k of [-1, 1]) P.torus(T.rope, r * (1.05 + k * .012), r * .055, x + k * r * .03, y + k * r * .05, z + k * r * .03, { ...o, seg: 24 });
  for (const [a, b, c] of POTS) { P.sphere(T.clay, r * .30, x + a * r * 1.12, y + b * r * 1.12, z + c * r * 1.12, { seg: 10, rings: 7 }); P.sphere(T.black, r * .15, x + a * r * 1.36, y + b * r * 1.36, z + c * r * 1.36, { seg: 8, rings: 5 }); }
}
const stoneCore = (P, T, x, y, z, r) => { for (const [a, b, c] of POTS) P.sphere(T.fire, r * .15, x + a * r * 1.50, y + b * r * 1.50, z + c * r * 1.50, { seg: 8, rings: 6 }); };
const ORB = 1.0, STONE = .52, LOW = { Orb: -1.0523, OrbFire: -.95, Stone: -.6152, StoneFire: -.3425, Arrow: -.1663, ArrowGlow: -.1883, BowGlow: -.2531, String: -.0178, Bow: -.3398, Streak: -.065 }; // sizes, and how far each model reaches below its middle

// ---- Guns. Each ship says where its ballistas sit on its hull: { at: [forward, up, across], k: size, tilt: how far down it aims }.
const guns = new Map();
export const arm = (hull, bows) => guns.set(hull, bows.map(b => { const t = b.tilt || 0, n = BOW.mouth * b.k; return { ...b, tilt: t, mouth: [b.at[0] + n * Math.cos(t), b.at[1] - n * Math.sin(t), b.at[2]] }; })); // mouth: where a shot leaves it at rest
const bays = new Set();
export const bay = hull => bays.add(hull);                 // a ship that carries bombs under its deck
// The game fires every aircraft's gun from the middle of its hull, .7 m down, in one of these three colours.
// How fast our ships' guns fire, against the game's own rate. What each shot does is untouched.
const PACE = .5;
const GUNFIRE = new Set([16765040, 16760928, 16756816]), DOOR = 16760944;

export async function volleys(api) {
  const id = what => api.id + ':volley-' + what, draw = (f, r) => P => { P.origin = [0, 0]; f(P, paints(P), 0, 0, 0, r); };
  const MODELS = { Arrow: [[2.7175, .4763, .5499], arrow], ArrowGlow: [[2.652, .5303, .6123], arrowGlow], Bow: [[2.634, .6795, 2.437], (P, T) => ballista(P, T, 0, 0, 0)], Streak: [[5, .1299, .15], streak], BowGlow: [[2.4727, .5062, 2.374], (P, T) => bowGlow(P, T)], String: [[1.0312, .0398, 2.2679], string], DoorBow: [DOOR_SIZE, doorBow], Orb: [[2.277, 2.3112, 2.2825], orbCage, ORB], OrbFire: [[1.9, 1.9, 1.9], orbCore, ORB], Stone: [[1.391, 1.3815, 1.3424], stone, STONE], StoneFire: [[1.4776, 1.1798, 1.3911], stoneCore, STONE] };
  // Exact sizes: the game scales a mod's model to fit the size it is registered with
  for (const [name, [bbox, f, r]] of Object.entries(MODELS)) api.registerRecipe(id(name), { bbox, build: draw(f, r) });
  const urls = [...document.querySelectorAll('script[type="module"][src],link[rel="modulepreload"]')].map(e => e.src || e.href).concat(performance.getEntriesByType('resource').map(e => e.name));
  const boot = urls.find(u => /\/assets\/boot-[\w-]+\.js(\?|$)/.test(u));
  const forge = boot && Object.values(await import(boot)).find(p => p && typeof p === 'object' && typeof p.propMesh === 'function' && typeof p.recipeReady === 'function');
  if (!forge) return api.warn('volley: this version of the game is not supported yet; ships keep the game\'s own shots and bombs');

  // The Kestrel's door guns, wherever the game fits one
  const fit = Object.values(await import(boot)).find(p => p && typeof p === 'object' && p.BUILTIN && p.CRAFT_PARTS), door = { prop: id('DoorBow'), bbox: DOOR_SIZE };
  for (const row of [fit?.BUILTIN?.pintleMg, ...Object.values(fit?.CRAFT_PARTS?.weapons || {})]) { if (!row || Object.isFrozen(row)) continue; if (row.prop === 'dropPodDoorGun') Object.assign(row, door); for (const part of row.parts || []) if (part[0] === 'dropPodDoorGun') { part[0] = door.prop; part[1] = door.bbox; } }

  const doors = Object.values(await import(boot)).find(p => p && typeof p === 'object' && typeof p.fireDoor === 'function'); // the game's keeper of the door guns
  if (!doors) api.warn('volley: the Kestrel\'s door guns keep the game\'s own rate of fire');
  const turn = globalThis.__bastionGuns = {}, live = () => globalThis.__bastionGuns === turn;
  let world = null, shots = 0, Many = null, flock = null, embers = null, streaks = null, scene = null, look = 0, flying = [], falling = new Map(), burning = [], waiting = [];

  // Whose shot is this? Returns where it leaves the gun and how big its arrow is, or null when it is not one of our ships'.
  const heavy = c => c === 16756816 ? 1.25 : c === 16760928 ? 1.1 : 1;
  const place = (x, y, z, to) => {
    for (const e of world?.air?.strikes || []) {
      const p = e.pos, drop = p ? p.y - y : 0; if (!p || drop < .5 || drop > 1) continue;
      const dx = x - p.x, dz = z - p.z; if (dx * dx + dz * dz > 64) continue;
      const hull = e.mesh?.children?.find(c => guns.has(c.userData?.propId)); if (!hull) continue;
      hull.updateWorldMatrix(true, false); const m = hull.matrixWorld.elements, all = guns.get(hull.userData.propId), n = shots % all.length, bow = all[n], r = hull.userData.bastionBows?.[n]; let [a, b, c] = bow.mouth;
      if (to && r) { // turn it to face the target, and shoot from where its mouth then is
        const w = [0, 1, 2].map(i => to[i] - (m[i] * bow.at[0] + m[4 + i] * bow.at[1] + m[8 + i] * bow.at[2] + m[12 + i])), v = [0, 1, 2].map(i => m[4 * i] * w[0] + m[4 * i + 1] * w[1] + m[4 * i + 2] * w[2]);
        r.since = 0; r.yaw = Math.max(-1.7, Math.min(1.7, Math.atan2(-v[2], v[0]))); r.pitch = Math.max(-.15, Math.min(1.25, Math.atan2(-v[1], Math.hypot(v[0], v[2])))); aim(r);
      }
      if (r) { const l = BOW.mouth * bow.k; a = bow.at[0] + l * Math.cos(r.pitch) * Math.cos(r.yaw); b = bow.at[1] - l * Math.sin(r.pitch); c = bow.at[2] - l * Math.cos(r.pitch) * Math.sin(r.yaw); }
      return { r, k: Math.max(.85, bow.k), from: [m[0] * a + m[4] * b + m[8] * c + m[12] + dx, m[1] * a + m[5] * b + m[9] * c + m[13], m[2] * a + m[6] * b + m[10] * c + m[14] + dz] };
    }
    return null;
  };
  const atDoor = (x, y, z, up) => { // the Kestrel's door guns fire from their mounts
    const ship = world?.ship; if (!ship?.pos || typeof ship.mountWorld !== 'function' || Math.abs(ship.pos.x - x) > 9 || Math.abs(ship.pos.z - z) > 9) return false;
    return ['doorL', 'doorR'].find(name => { const m = ship.mountWorld(name); return m && Math.abs(m.x - x) + Math.abs(m.z - z) + Math.abs(m.y + up - y) < .02; });
  };
  // A ship on a sortie carries its own copy of its gun's figures: slow that copy, so the game's tables stay as they are
  const slowed = new WeakSet();
  function pace() {
    for (const e of world.air?.strikes || []) {
      const gun = e.AC?.gun; if (!gun || slowed.has(gun) || !e.mesh?.children?.some(c => guns.has(c.userData?.propId))) continue;
      const own = { ...gun, rps: (gun.rps || 40) * PACE }; slowed.add(own); e.AC = { ...e.AC, gun: own };
    }
  }
  function hook(fx) {
    if (fx.__bastionGuns === turn) return;
    fx.__bastionGuns = turn; const was = fx.__bastionWas ||= { tracer: fx.tracer, muzzle: fx.muzzle, boost: fx.boost }; let quiet = false;
    const unseen = (self, from, a, b, c) => { const slot = was.tracer.call(self, ...from, a, b, c, 0x6fd4ff, .01, 0, SPEED, false); if (self.tr?.on) self.tr.on[slot] = 0; return slot; }; // the game still counts the shot, without its streak of light
    if (typeof was.tracer === 'function') fx.tracer = function (x, y, z, a, b, c, colour, ...rest) {
      const side = live() && colour === DOOR && !rest.length && atDoor(x, y, z, .4), wait = side && doors?.dg?.[side]; if (wait?.t > 0) wait.t /= PACE;   // the game has just set the wait for that door's next shot
      if (!live() || !flock) return was.tracer.call(this, x, y, z, a, b, c, colour, ...rest);
      let from = null, size = 1;
      if (GUNFIRE.has(colour)) { const shot = place(x, y, z, [a, b, c]); if (shot) { from = shot.from; size = heavy(colour) * shot.k; if (shot.r) { shots++; waiting.push({ r: shot.r, to: [a, b, c], size }); return unseen(this, from, a, b, c); } } } else if (side) { from = [x, y, z]; size = .72; }
      if (!from) return was.tracer.call(this, x, y, z, a, b, c, colour, ...rest);
      shots++; loose(from, [a, b, c], size);
      return unseen(this, from, a, b, c);
    };
    if (typeof was.boost === 'function') fx.boost = function (...a) { if (live() && quiet) { quiet = false; return; } return was.boost.apply(this, a); }; // the game's extra flash for its big guns, which follows the muzzle's
    if (typeof was.muzzle === 'function') fx.muzzle = function (x, y, z, dx, dz, k = 1) {
      const shot = live() && flock && place(x, y, z); quiet = !!shot?.r; if (quiet) return;   // a ballista has its own burst of light
      const at = live() && flock && (shot?.from || (atDoor(x, y, z, .2) && [x, y, z])); if (!at) return was.muzzle.call(this, x, y, z, dx, dz, k);
      const gore = this.gore, own = gore && Object.hasOwn(gore, 'casing'); if (gore && !own) gore.casing = () => -1; // no powder flash to speak of, and no spent cases
      try { return was.muzzle.call(this, ...at, dx, dz, k * .05); } finally { if (gore && !own) delete gore.casing; }
    };
  }

  // The rings let go: a hoop of sparks opens round the mouth, with a glow inside it
  function burst(fx, [x, y, z], to, size, [mx, my, mz]) {
    const d = [to[0] - x, to[1] - y, to[2] - z], far = Math.hypot(...d) || 1, [a, b, c] = d.map(v => v / far), l = Math.hypot(a, c) || 1e-6, side = [-c / l, 0, a / l], up = [side[1] * c - side[2] * b, side[2] * a - side[0] * c, side[0] * b - side[1] * a];
    for (let i = 0; i < 12; i++) {
      const t = i * Math.PI / 6, p = [0, 1, 2].map(n => side[n] * Math.cos(t) + up[n] * Math.sin(t)), s = 5.5 * size;
      fx.glow?.spawn?.({ x: x + p[0] * .25 * size, y: y + p[1] * .25 * size, z: z + p[2] * .25 * size, vx: p[0] * s + a * 3 + mx, vy: p[1] * s + b * 3 + my, vz: p[2] * s + c * 3 + mz, life: .16, s0: .36 * size, s1: .08, a: .9, c0: [.45, .85, 1], c1: [.08, .35, 1], drag: 0 });
    }
    fx.glow?.spawn?.({ x, y, z, vx: a * 4 + mx, vy: b * 4 + my, vz: c * 4 + mz, life: .09, s0: 1.1 * size, s1: .3, a: .9, c0: [.75, .95, 1], c1: [.1, .4, 1], drag: 0 }); fx.flash?.(x, y, z, .45, 0x6fc8ff);
  }
  // ---- The working parts of each ballista: its glow, the string and the arrow on it
  const LIT = { Bow: 0x2fa8ff, String: 0xa8e6ff, ArrowGlow: 0x4fc0ff, Streak: 0x3a9cff };
  const aim = r => r.g.rotation.set(0, r.yaw, -r.pitch);
  const bright = (name, colour) => { const m = model(name), p = m.material = m.material.clone(); p.map = null; p.color.setHex(0); p.emissive?.setHex(colour); m.castShadow = false; return m; };
  let rigs = [];
  function rig(hull) {
    const Group = hull.constructor;
    hull.userData.bastionBows = guns.get(hull.userData.propId).map(b => {
      const g = new Group(), glow = bright('BowGlow', LIT.Bow), string = bright('String', LIT.String), arrow = model('Arrow'); arrow.add(bright('ArrowGlow', LIT.ArrowGlow));
      g.position.set(...b.at); g.rotation.order = 'YZX'; g.scale.setScalar(b.k); g.add(model('Bow'), glow, string, arrow); g.name = 'bastion-bow'; string.position.x = .50; hull.add(g);
      const r = { hull, g, glow, string, arrow, since: 9, yaw: 0, pitch: b.tilt, rest: b.tilt }; aim(r); pull(r); rigs.push(r); return r;
    });
  }
  function pull(r) { // the string snaps flat, then draws the next arrow back
    const t = r.since, back = t < .035 ? .02 : t < .15 ? .02 + .98 * (1 - (1 - (t - .035) / .115) ** 2) : 1, flare = Math.max(0, 1 - t / .22);
    r.string.scale.x = back * PULL; r.arrow.position.x = .50 - back * PULL + LONG; r.arrow.visible = t > .06; r.glow.material.emissiveIntensity = 1 + 1.6 * flare; r.string.material.emissiveIntensity = 1 + flare;
  }
  const armed = (o, depth) => { if (guns.has(o.userData?.propId)) { if (o.userData.bastionOars && !o.userData.bastionBows) rig(o); return; } if (depth) for (const c of o.children) armed(c, depth - 1); };
  let scan = 0;
  function bows(dt) {
    for (const e of world.air?.strikes || []) if (e.mesh) armed(e.mesh, 2);                 // at once for ships in the air
    if ((scan -= dt) <= 0) { scan = .3; armed(scene, 5); const top = o => { while (o.parent) o = o.parent; return o; }; rigs = rigs.filter(r => top(r.hull) === scene); }
    // Loose what was fired this frame, now that the ships have moved: each arrow leaves its own mouth and keeps the ship's way on the sparks
    for (const r of rigs) { r.hull.updateWorldMatrix(true, false); const m = r.hull.matrixWorld.elements, was = r.was || [m[12], m[13], m[14]]; r.was = [m[12], m[13], m[14]]; r.way = dt > 0 ? r.was.map((v, i) => Math.max(-90, Math.min(90, (v - was[i]) / dt))) : [0, 0, 0]; }
    for (const { r, to, size } of waiting) { r.g.updateWorldMatrix(false, false); const m = r.g.matrixWorld.elements, from = [0, 1, 2].map(i => m[i] * BOW.mouth + m[12 + i]); loose(from, to, size); burst(world.fx, from, to, size, r.way); }
    waiting.length = 0;
    for (const r of rigs) if (r.since < 5) { r.since += dt; pull(r); if (r.since > 1.5) { const f = Math.min(1, dt * 3); r.yaw -= r.yaw * f; r.pitch += (r.rest - r.pitch) * f; aim(r); } } // back to rest when the shooting stops
    // The game's own heavy cannon is hidden on our ships: their ballista fires its shots
    for (const e of world.air?.strikes || []) if (e.AC?.heavy) for (const c of e.mesh?.children || []) if (c.userData?.propId === 'craftHeavyCannon') c.visible = false;
  }

  // ---- Arrows in the air, and those standing in the ground
  function loose(from, to, size) {
    const d = [0, 1, 2].map(n => to[n] - from[n]), far = Math.hypot(...d) || 1; if (flying.length >= MOST) flying.shift();
    flying.push({ from, d: d.map(n => n / far), far, t: 0, size: size * (.94 + Math.random() * .12), roll: Math.random() * 6.28, sink: .35 + Math.random() * .3, lift: world?.fx?.gAt?.(to[0], to[2]) || 0 });
  }
  function fly(dt) {
    let n = 0, trailing = 0; const out = flock.instanceMatrix.array, lines = streaks.instanceMatrix.array;
    flying = flying.filter(a => {
      a.t += dt; const s = a.t * SPEED, over = a.t - a.far / SPEED, low = a.from[1] + a.d[1] * a.far; if (over > STAND || (over > 0 && low - a.lift > .6)) return false; // it hit a wall or a vehicle
      const at = over > 0 ? a.far + a.sink : s, k = a.size * (over > STAND - .4 ? Math.max(.01, (STAND - over) / .4) : 1), [fx, fy, fz] = a.d;
      // Axes: along the flight, and two across it, turned about the shaft; it quivers when it strikes
      const l = Math.hypot(fx, fz) || 1e-6, c = Math.cos(a.roll), q = Math.sin(a.roll), shake = over > 0 && over < .5 ? Math.sin(over * 70) * .06 * (1 - over * 2) : 0;
      const side = [-fz / l, 0, fx / l], up = [side[1] * fz - side[2] * fy, side[2] * fx - side[0] * fz, side[0] * fy - side[1] * fx], f = [0, 1, 2].map(i => fx * (i === 0) + fy * (i === 1) + fz * (i === 2) + side[i] * shake);
      const u = up.map((v, i) => v * c + side[i] * q), w = side.map((v, i) => v * c - up[i] * q), o = 16 * n++;
      for (let i = 0; i < 3; i++) { out[o + i] = f[i] * k; out[o + 4 + i] = u[i] * k; out[o + 8 + i] = w[i] * k; out[o + 12 + i] = a.from[i] + a.d[i] * at + (i === 1 && over > 0 ? Math.max(0, a.lift - Math.max(0, low - .3)) : 0); }
      out[o + 3] = out[o + 7] = out[o + 11] = 0; out[o + 15] = 1;
      const tail = s - LONG * a.size; if (over <= 0 && tail > .3) { // its streak, no longer than the way it has come
        const c = 16 * trailing++, long = Math.min(1, tail / 5 / k) * k; for (let i = 0; i < 16; i++) lines[c + i] = out[o + i]; for (let i = 0; i < 3; i++) { lines[c + i] = f[i] * long; lines[c + 12 + i] = a.from[i] + a.d[i] * tail; }
      }
      return true;
    });
    flock.count = embers.count = n; flock.visible = embers.visible = n > 0; flock.instanceMatrix.needsUpdate = true; streaks.count = trailing; streaks.visible = trailing > 0; streaks.instanceMatrix.needsUpdate = true;
  }

  // ---- Bombs. The game reuses one plain shape for each; hide it and hang ours inside.
  // A model by name, moved so it turns about its own middle (the game stands every model on the ground); "lit" ones glow
  const model = (name, glow) => {
    const mesh = forge.propMesh(id(name)), g = mesh.geometry = mesh.geometry.clone(); g.computeBoundingBox(); g.translate(0, LOW[name] - g.boundingBox.min.y, 0);
    if (glow) { const p = mesh.material = mesh.material.clone(); if (p.emissive) { p.emissive.setHex(0xffffff); p.emissiveMap = p.map; p.color.setHex(0); } } else mesh.castShadow = true;
    return mesh;
  };
  function dress(mesh) {
    const mine = mesh.userData.bastion = { orb: model('Orb'), stone: model('Stone') }; mine.orb.add(model('OrbFire', true)); mine.stone.add(model('StoneFire', true));
    mesh.material = mesh.material.clone(); mesh.material.visible = false; mesh.add(mine.orb, mine.stone);
  }
  const CRADLES = [-3.6, -1.6, .4].flatMap(x => [[x, 1.0, -1.0], [x, 1.0, 1.0]]);
  function bombs(fx, dt) {
    for (const b of world.air?.bombs || []) {
      if (b.mesh?.userData?.airRound !== 'bomb') continue;
      let me = falling.get(b);
      if (!me) {
        if (!b.mesh.userData.bastion) dress(b.mesh);
        const small = b.power < 1, look = b.mesh.userData.bastion; look.orb.visible = !small; look.stone.visible = small;
        falling.set(b, me = { small, holder: small ? look.stone : look.orb, spin: [1.2 + Math.random(), Math.random() * 2, .8 + Math.random()], k: small ? .85 + Math.random() * .4 : 1 });
        me.holder.scale.setScalar(me.k); me.holder.rotation.set(-b.mesh.rotation.x, 0, 0);
        // It leaves from under the deck, one cradle after another, and lands where the game says
        const ship = world.air.strikes.find(e => e.craft && e.pos && Math.hypot(e.pos.x - b.x0, e.pos.z - b.z0) < 6 && e.mesh?.children?.some(c => bays.has(c.userData?.propId)));
        const hull = ship?.mesh.children.find(c => bays.has(c.userData?.propId));
        if (hull) { hull.updateWorldMatrix(true, false); const m = hull.matrixWorld.elements, [x, y, z] = CRADLES[shots++ % CRADLES.length]; b.x0 = m[0] * x + m[4] * y + m[8] * z + m[12]; b.y0 = m[1] * x + m[5] * y + m[9] * z + m[13]; b.z0 = m[2] * x + m[6] * y + m[10] * z + m[14]; }
      }
      const r = me.holder.rotation, p = b.mesh.position; r.x += me.spin[0] * dt; r.y += me.spin[1] * dt; r.z += me.spin[2] * dt;
      if (b.t > .03) trail(fx, p, me.small ? .5 : 1, dt, me);
    }
    for (const [b, me] of falling) if (b.done || !world.air?.bombs?.includes(b)) { falling.delete(b); if (b.done) splash(fx, b.x1, b.z1, me.small ? .55 : 1); }
    burning = burning.filter(f => { f.t += dt; f.owed += dt * 34 * f.k * (1 - f.t / f.life); while (f.owed > 1) { f.owed--; const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * f.r; lick(fx, f.x + Math.cos(a) * d, f.y + .15, f.z + Math.sin(a) * d, 1.1 * f.k, 0, 2.4, 0); } return f.t < f.life; });
  }
  const any = n => (Math.random() - .5) * 2 * n;
  const lick = (fx, x, y, z, size, vx, vy, vz, life = .35 + Math.random() * .35) => fx.glow?.spawn?.({ x, y, z, vx, vy, vz, life, s0: size * (.8 + Math.random() * .5), s1: size * .25, a: .95, c0: [1, .62 + any(.1), .16], c1: [.9, .14, .02], drag: 1.2 });
  function trail(fx, p, k, dt, me) {
    me.owed = Math.min(4, (me.owed || 0) + dt * 80);
    while (me.owed > 1) { me.owed--; lick(fx, p.x + any(.55 * k), p.y + any(.5 * k), p.z + any(.55 * k), 1.25 * k, any(.6), 1 + Math.random() * 2, any(.6)); if (Math.random() < .3) fx.soft?.spawn?.({ x: p.x + any(.3), y: p.y + .5 * k, z: p.z + any(.3), vx: 0, vy: .8, vz: 0, life: 1.1, s0: .8 * k, s1: 2.4 * k, a: .30, c0: [.10, .09, .08], c1: [.22, .21, .2], drag: 1, windK: .4 }); }
  }
  function splash(fx, x, z, k) { // burning naphtha thrown outward, then a short fire where it fell
    const y = fx.gAt?.(x, z) || 0;
    for (let i = 0; i < 46 * k; i++) { const a = Math.random() * 6.28, s = (3 + Math.random() * 9) * k; lick(fx, x, y + .4, z, 1.7 * k, Math.cos(a) * s, 1 + Math.random() * 4, Math.sin(a) * s, .5 + Math.random() * .6); }
    burning.push({ x, y, z, k, r: 2.6 * k, t: 0, life: 1.8, owed: 0 }); if (burning.length > 24) burning.shift();
  }

  const find = (o, depth) => { if (o.isInstancedMesh && !o.userData.bastion) return Many ||= o.constructor; if (depth) for (const c of o.children) if (find(c, depth - 1)) return Many; };
  let broken = false;
  api.registerSystem({ name: 'volley', update(game, dt) {
    if (!live() || broken || !game?.scene || !game.fx) return;
    try {
      world = game;
      if (scene !== game.scene) { scene = game.scene; flock = null; flying = []; falling.clear(); burning = []; rigs = []; waiting = []; look = scan = 0; }
      if (!flock && (look -= dt) <= 0) {
        look = 1; if (!Many) find(scene, 5);
        if (Many) {
          const one = model('Arrow'), lit = bright('ArrowGlow', LIT.ArrowGlow); flock = new Many(one.geometry, one.material, MOST); embers = new Many(lit.geometry, lit.material, MOST); embers.instanceMatrix = flock.instanceMatrix; // both move as one
          const ray = bright('Streak', LIT.Streak); ray.material.transparent = true; ray.material.opacity = .55; ray.material.depthWrite = false; streaks = new Many(ray.geometry, ray.material, MOST); streaks.name = 'bastion-arrow-streaks';
          for (const f of [flock, embers, streaks]) { f.userData.bastion = true; f.count = 0; f.frustumCulled = false; scene.add(f); } flock.name = 'bastion-arrows'; embers.name = 'bastion-arrow-glow';
        }
      }
      hook(game.fx); pace(); bows(dt); if (flock) fly(dt); bombs(game.fx, dt);
    } catch (error) { broken = true; if (flock) flock.visible = embers.visible = streaks.visible = false; flock = null; api.warn('volley: ' + error); }
  } });
}
