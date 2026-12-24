// The Bastion's vehicles. The game keeps each one's model by name in saves, and seats its crew by that name, so a vehicle keeps
// the game's own name and only what is drawn changes: friendly vehicles of the kinds in VEHICLES get a body from here, enemies
// and wrecks are left alone. Vehicles face +x. Sizes, turret pivots, gun heights and seats follow the game's own.
import { Builder, PAINT, sheet } from './structures.js';
import { loft, shape } from './kestrel.js';
const HALF = Math.PI / 2, S = 256;
// Large dark armour: quiet panels, so the bronze stays in the trim
const steel = (base, line, hi) => () => sheet((g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { g.fillStyle = `rgba(255,255,255,${.02 + r() * .05})`; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); g.fillStyle = hi; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 3); }
  g.strokeStyle = line; g.lineWidth = 3; for (const k of [0, 128, 256]) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, S); g.moveTo(0, k); g.lineTo(S, k); g.stroke(); }
}, 9);
PAINT.hull = steel('#30323d', '#15161c', 'rgba(190,200,230,.16)');
PAINT.tread = () => sheet(g => { g.fillStyle = '#24252b'; g.fillRect(0, 0, S, S); for (let x = 0; x < S; x += 32) { g.fillStyle = '#3d3f49'; g.fillRect(x + 3, 0, 20, S); g.fillStyle = '#121318'; g.fillRect(x + 25, 0, 5, S); } }, 10);
PAINT.belt = PAINT.tread;
// The same surfaces again for wheels alone: whatever wears these near an axle turns with it
const WHEELS = { bronze: 'rim', shield: 'hub', iron: 'tyre', hull: 'web' }; for (const [from, to] of Object.entries(WHEELS)) if (PAINT[from]) PAINT[to] = PAINT[from];

const kit = b => {
  const P = b.P, t = k => b.tile(k); P.origin = [0, 0];
  // Tell the game which parts roll, so wheels turn with the ground: these tiles, within r of these axles, z out from the middle
  const rolls = (tiles, x, y, z, w, r) => { const all = P.wheel ||= []; let e = all.find(q => !q.belt && q.r === r && q.z === Math.abs(z) && q.w === w && q.pts.length < 8 && q.tiles.join() === tiles.map(t).join()); if (!e) all.push(e = { tiles: tiles.map(t), pts: [], z: Math.abs(z), w, r }); if (!e.pts.some(p => p[0] === x && p[1] === y)) e.pts.push([x, y]); };
  const turning = draw => (...a) => { b.tile = kind => Builder.prototype.tile.call(b, WHEELS[kind] || kind); draw(...a); delete b.tile; };
  const k = {
    P, t,
    bar(kind, x0, x1, y, z, r, r1 = r, seg = 10) { P.cyl(t(kind), r, x1 - x0, (x0 + x1) / 2, y, z, { rTop: r1, rz: -HALF, center: true, seg }); },
    // A solid wheel wearing a shield for a hub
    wheel: turning((x, z, r, w = .34) => { const s = Math.sign(z); P.cyl(t('tread'), r, w, x, r, z, { rx: HALF, center: true, seg: 18 }); P.cyl(t('bronze'), r * .74, w + .03, x, r, z, { rx: HALF, center: true, seg: 18 }); b.disc(x, r, z + s * (w / 2), r * .66, s > 0 ? 0 : Math.PI); rolls(['tread', 'bronze', 'shield'], x, r, z, w + .12, r); }),
    // A chariot's wheel
    spoked: turning((x, z, r, w = .13, n = 4) => { P.torus(t('iron'), r - w * .5, w * .55, x, r, z, { seg: 20 }); P.torus(t('bronze'), r - w * 1.15, w * .3, x, r, z, { seg: 20 }); for (let i = 0; i < n; i++) P.box(t('bronze'), (r - w) * 2, .06, .05, x, r, z, { rz: i * Math.PI / n, center: true }); P.cyl(t('bronze'), r * .27, w * 1.7, x, r, z, { rx: HALF, center: true, seg: 10 }); P.cyl(t('ember'), r * .13, w * 2, x, r, z, { rx: HALF, center: true, seg: 8 }); rolls(['iron', 'bronze'], x, r, z, w * 2, r); }),
    // Tracks: a belt of slabs, dark inside, with shield-faced road wheels
    track(x0, x1, h, z, w, n) {
      const s = Math.sign(z), e = h * .55, pts = [[x0 + e, .05], [x1 - e * 1.25, .05], [x1 - .03, h * .56], [x1 - e * .5, h - .05], [x0 + e * .4, h - .05], [x0 + .03, h * .56]];
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); const m = Math.max(1, Math.round(L / .55)); for (let j = 0; j < m; j++) { const u = (j + .5) / m; P.box(t('belt'), L / m + (j && j < m - 1 ? 0 : .03), .1, w, p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, z, { rz: Math.atan2(q[1] - p[1], q[0] - p[0]), center: true }); } });
      const belts = P.wheel ||= []; if (!belts.some(e => e.belt)) belts.push({ tiles: [t('belt')], belt: true, z: Math.abs(z), w: w + .02, len: .55, per: 32 });
      b.box('black', x0 + e, x1 - e * 1.2, .1, h - .1, z - w * .36, z + w * .36);
      const r = h * .37, a = x0 + e + r * .5, c = x1 - e * 1.25 - r * .5;
      for (let i = 0; i < n; i++) turning(() => { const x = a + (c - a) * i / (n - 1); P.cyl(t('bronze'), r, .1, x, r + .1, z + s * w * .4, { rx: HALF, center: true, seg: 14 }); P.cyl(t('hull'), r * .74, .13, x, r + .1, z + s * w * .4, { rx: HALF, center: true, seg: 14 }); P.cyl(t('bronze'), r * .3, .2, x, r + .1, z + s * w * .4, { rx: HALF, center: true, seg: 10 }); rolls(['hull', 'bronze'], x, r + .1, z + s * w * .4, .21, r); })();
    },
    // Overlapping shields along a side: the shield wall
    wall(x0, x1, y, z, r, n) { const s = Math.sign(z); for (let i = 0; i < n; i++) b.disc(x0 + (x1 - x0) * i / (n - 1), y, z + s * (i % 2 ? .035 : .075), r, s > 0 ? 0 : Math.PI); },
    spear(x0, x1, y, z, r = .035) { k.bar('timber', x0, x1, y, z, r, r, 6); P.cone(t('bronze'), r * 2.1, r * 8, x1 + r * 4, y, z, { rz: -HALF, center: true, seg: 4 }); k.bar('bronze', x0 - .08, x0 + .1, y, z, r * 1.4, r * 1.4, 6); },
    // Burning eyes under a bronze brow, looking along +x
    eyes(x, y, half, w, h = .09, tilt = .2, lean = 0) { for (const s of [-1, 1]) { P.box(t('ember'), .06, h, w, x, y, s * half, { rx: -s * tilt, rz: lean, center: true }); P.box(t('bronze'), .13, h * .9, w * 1.35, x - .01, y + h * 1.25, s * half, { rx: -s * tilt, rz: lean, center: true }); } },
    // A Corinthian helmet w wide, facing +x: skull, brow, cheek guards, nose piece and eyes
    helmet(x, y, w, h, L, metal = 'hull') {
      P.sphere(t(metal), 1, x, y + h * .42, 0, { seg: 18, rings: 10 }); shape(P.parts[P.parts.length - 1], (a, c, d) => { const v = c - (y + h * .42); return [x + (a - x) * L * .5, y + h * .42 + v * h * (v > 0 ? .58 : .42), d * w * .5]; });
      loft(P, t(metal), x - L * .42, x + L * .36, y, h * .5, w * .86, h * .5, w * .94, 0, 1);
      P.box(t('black'), L * .1, h * .5, w * .62, x + L * .42, y + h * .28, 0, { center: true });
      for (const s of [-1, 1]) { P.box(t(metal), L * .44, h * .66, w * .08, x + L * .32, y + h * .28, s * w * .42, { ry: s * .30, center: true }); P.box(t('bronze'), L * .035, h * .66, w * .1, x + L * .535, y + h * .28, s * w * .352, { ry: s * .30, center: true }); P.box(t(metal), L * .09, h * .34, w * .2, x + L * .5, y + h * .12, s * w * .27, { ry: s * .30, center: true });
        P.box(t('ember'), L * .05, h * .12, w * .2, x + L * .49, y + h * .41, s * w * .19, { ry: s * .22, rx: -s * .16, center: true }); }
      P.cyl(t('bronze'), 1, h * .11, x, y + h * .53, 0, { seg: 24 }); shape(P.parts[P.parts.length - 1], (a, c, d) => [x + (a - x) * L * .515, c, d * w * .505]);
      P.box(t('bronze'), L * .06, h * .3, w * .07, x + L * .51, y + h * .47, 0, { center: true });
    },
    // The plume, following the skull of a helmet drawn with the same numbers
    plume(x, y, h, L, tall, thick, from = -1.35, to = 1.05, n = 14) {
      const at = a => [x + Math.sin(a) * L * .5, y + h * (.42 + .58 * Math.cos(a))];
      for (let i = 0; i < n; i++) { const a = from + (to - from) * i / (n - 1), d = (to - from) / (n - 1), [px, py] = at(a), [q, r] = at(a - d / 2), [u, v] = at(a + d / 2), W = Math.hypot(u - q, v - r), tilt = Math.atan2(v - r, u - q), nx = -Math.sin(tilt), ny = Math.cos(tilt);
        P.box(t('bronze'), W * 1.08, tall * .24, thick * 1.7, px + nx * tall * .06, py + ny * tall * .06, 0, { rz: tilt, center: true }); P.box(t('cloth'), W * 1.35, tall, thick, px + nx * tall * .62, py + ny * tall * .62, 0, { rz: tilt, center: true }); }
    },
    // A shield laid on a sloping deck, its helmet upright to someone standing in front
    face(x, y, z, r, lean, side = 0) { P.cyl(t('shield'), r, .08, 0, 0, 0, { center: true, seg: 18, uvWhole: true }); const c = Math.cos(lean), s = Math.sin(lean), e = Math.cos(side), f = Math.sin(side); shape(P.parts[P.parts.length - 1], (a, h, d) => { const u = d, w = -a, p = u * c - h * s, q = u * s + h * c; return [x + p, y + q * e - w * f, z + w * e + q * f]; }); },
    roof(x0, x1, y, z) { b.box('hull', x0, x1, y, y + .07, -z, z); b.hoop('bronze', x0 - .03, x1 + .03, y - .01, y + .09, -z - .03, z + .03, .11); },
    horn(x, y, z, s) { const pts = []; for (let i = 0; i <= 22; i++) { const u = i / 22, a = -.3 + u * 6.6, r = .52 * (1 - u * .62); pts.push([x - .42 + Math.cos(a) * r, y + Math.sin(a) * r, z + s * (u * .62)]); } P.pipe(t('bronze'), pts.slice(0, 13), .17, { radial: 9, seg: 26 }); P.pipe(t('bronze'), pts.slice(12), .12, { radial: 8, seg: 22 }); },
    // A machine gun on its pintle, a times life size
    gun(x, y, z, a = .75) { b.box('hull', x - .28 * a, x + .26 * a, y, y + .17 * a, z - .08 * a, z + .08 * a); k.bar('bronze', x + .24 * a, x + .5 * a, y + .09 * a, z, .055 * a, .05 * a, 8); k.bar('iron', x + .5 * a, x + 1.02 * a, y + .09 * a, z, .026 * a, .024 * a, 8); k.bar('bronze', x + 1.0 * a, x + 1.14 * a, y + .09 * a, z, .045 * a, .03 * a, 8); b.box('key', x - .14 * a, x + .16 * a, y - .08 * a, y + .12 * a, z - .24 * a, z - .09 * a); for (const s of [-1, 1]) P.box(t('iron'), .16 * a, .035 * a, .03 * a, x - .34 * a, y + .07 * a, z + s * .06 * a, { rz: .4, center: true }); },
    lamps(x, y, z, r = .1) { for (const s of [-1, 1]) { k.bar('bronze', x - .1, x + .04, y, s * z, r * 1.25, r * 1.35); k.bar('ember', x + .02, x + .07, y, s * z, r, r); } },
    // Cloth over bronze hoops
    hood(kind, x0, x1, y0, R, rise, hoops) { const n = 9, w = 2 * R * Math.tan(Math.PI / n / 2) * 1.03; for (let i = 0; i < n; i++) { const a = Math.PI * (i + .5) / n - HALF, c = Math.cos(a), s = Math.sin(a), f = Math.atan2(rise * s, c * 1) ; P.box(t(kind), x1 - x0, .05, w * Math.hypot(c, rise * s) * 1.1, (x0 + x1) / 2, y0 + c * R * rise, s * R, { rx: f, center: true }); for (let j = 0; j < hoops; j++) P.box(t('bronze'), .08, .07, w * Math.hypot(c, rise * s) * 1.17, x0 + .04 + (x1 - x0 - .08) * j / (hoops - 1), y0 + c * R * rise * 1.025, s * R * 1.025, { rx: f, center: true }); } },
  };
  return k;
};
const both = f => { f(-1); f(1); };

const DRAW = {
  // ---- HOPLITE: the main battle tank. A shield wall on tracks, its turret a Spartan helmet, its gun a spear.
  vehTankHull(b) {
    const k = kit(b), { P, t } = k;
    both(s => { k.track(-3.9, 3.75, 1.12, s * 1.42, .62, 6); b.box('hull', -3.95, 3.1, 1.12, 1.24, s > 0 ? 1.02 : -1.79, s > 0 ? 1.79 : -1.02); b.box('bronze', -3.98, 3.14, 1.2, 1.27, s > 0 ? 1.72 : -1.82, s > 0 ? 1.82 : -1.72); k.wall(-3.35, 2.45, 1.02, s * 1.8, .47, 8); });
    loft(P, t('hull'), -3.9, 2.1, .42, 1.28, 2.2, 1.28, 2.2, 0, .95); loft(P, t('hull'), 2.1, 3.98, .42, 1.28, 2.2, .42, 1.9, .16, .95);
    P.box(t('key'), .10, .16, 2.1, 2.16, 1.62, 0, { center: true });
    // Ram on the prow, with an aspis on the glacis
    loft(P, t('bronze'), 3.5, 4.2, .52, .5, 1.3, .16, .3, .16, 1); for (const y of [.6, .8]) P.box(t('bronze'), .5, .05, 1.0, 3.95, y, 0, { center: true });
    k.face(2.98, 1.40, 0, .52, -.43);
    k.lamps(3.42, 1.22, .86, .1); b.box('black', 1.3, 1.9, 1.7, 1.73, -.55, .55);
    // Engine deck
    for (let i = 0; i < 5; i++) b.box('black', -3.75 + i * .26, -3.6 + i * .26, 1.7, 1.74, -.8, .8); both(s => { k.bar('bronze', -4.02, -3.3, 1.5, s * .75, .13, .13); k.bar('ember', -4.04, -3.98, 1.5, s * .75, .09, .09); });
  },
  vehTankTurret(b) {
    const k = kit(b), { P, t } = k;
    P.cyl(t('bronze'), 1.18, .12, 0, 0, 0, { seg: 20 }); k.helmet(-.2, .08, 2.7, 1.45, 3.0);
    k.bar('hull', .95, 1.75, .5, 0, .3, .24, 12); k.bar('iron', 1.6, 4.3, .5, 0, .115, .1, 12); for (const x of [1.72, 2.6, 3.5]) k.bar('bronze', x, x + .13, .5, 0, .155, .155, 12);
    k.bar('bronze', 4.2, 4.77, .5, 0, .19, .12, 12); k.bar('black', 4.76, 4.79, .5, 0, .08, .08); k.bar('iron', 1.1, 2.0, .42, .38, .05);
    k.plume(-.2, .08, 1.45, 3.0, .5, .13); both(s => b.disc(-.42, .55, s * 1.33, .4, s > 0 ? 0 : Math.PI));
    b.standard(-1.45, -.85, .7, 1.5, 'z');
  },
  // ---- TESTUDO: the troop carrier. A tortoise of overlapping shields with the phalanx's spears along its flanks.
  vehApcHull(b) {
    const k = kit(b), { P, t } = k;
    for (const x of [-2.75, -1.45, 1.05, 2.4]) both(s => k.wheel(x, s * 1.22, .52, .36));
    loft(P, t('hull'), -3.7, 2.0, .62, 1.42, 2.5, 1.42, 2.5, 0, .8); loft(P, t('hull'), 2.0, 3.72, .62, 1.42, 2.5, .62, 1.7, .22, .8);
    both(s => { b.box('bronze', -3.7, 2.0, 1.16, 1.23, s > 0 ? 1.2 : -1.36, s > 0 ? 1.36 : -1.2); k.wall(-3.25, 1.75, 1.6, s * 1.3, .46, 8); k.spear(-3.6, 2.7, 2.12, s * 1.22, .04); k.spear(-3.4, 2.4, 2.0, s * 1.34, .035); });
    // The shell: shields laid over the roof, bow to stern
    for (let i = 0; i < 4; i++) both(s => k.face(-3.15 + i * .82, 2.09 + (i % 2) * .05, s * .52, .53, 0, s * .12));
    both(s => k.face(1.62, 2.09, s * .72, .4, 0, s * .1));
    // A helmet's face for a bow
    b.box('hull', 1.95, 2.72, 1.6, 2.2, -.95, .95); k.roof(1.98, 2.76, 2.2, .97); b.box('black', 2.7, 2.75, 1.86, 2.18, -.88, .88); k.eyes(2.77, 1.98, .46, .56, .11, .14); b.box('bronze', 2.7, 2.84, 1.72, 2.2, -.06, .06); k.face(3.2, 1.70, 0, .34, -.33); P.box(t('bronze'), .14, .14, 2.3, 3.72, .9, 0, { center: true }); loft(P, t('bronze'), 3.55, 4.0, .72, .36, .8, .14, .2, .1, 1); k.lamps(3.64, 1.22, .68, .09);
    b.box('door', -3.76, -3.69, .75, 1.95, -.62, .62); both(s => b.box('bronze', -3.79, -3.69, .72, 2.0, s > 0 ? .62 : -.7, s > 0 ? .7 : -.62));
  },
  vehApcTurret(b) {
    const k = kit(b), { P, t } = k; P.cyl(t('bronze'), .62, .08, 0, 0, 0, { seg: 16 }); k.helmet(-.05, .05, 1.2, .8, 1.3); k.bar('iron', .5, 1.9, .42, 0, .06, .05); k.bar('bronze', .5, .82, .42, 0, .11, .09); k.bar('bronze', 1.8, 2.05, .42, 0, .085, .06); k.plume(-.05, .05, .8, 1.3, .27, .08, -1.35, 1.05, 11);
  },
  // ---- CARAVAN: the cargo truck, a covered supply wagon
  vehTruckCargo(b) {
    const k = kit(b), { P, t } = k;
    for (const x of [-2.75, -1.55, 2.5]) both(s => k.wheel(x, s * 1.03, .52, .36)); b.box('iron', -3.7, 3.3, .62, .82, -.5, .5);
    b.box('timber', -3.72, 1.85, .98, 1.1, -1.18, 1.18); both(s => { b.box('hull', -3.72, 1.85, 1.1, 1.62, s > 0 ? 1.12 : -1.2, s > 0 ? 1.2 : -1.12); b.box('bronze', -3.75, 1.88, 1.6, 1.68, s > 0 ? 1.1 : -1.23, s > 0 ? 1.23 : -1.1); b.box('key', -3.72, 1.85, 1.0, 1.1, s > 0 ? 1.18 : -1.22, s > 0 ? 1.22 : -1.18); k.wall(-3.25, 1.4, 1.36, s * 1.2, .31, 7); });
    k.hood('cloth', -3.7, 1.83, 1.66, 1.16, 1.12, 6); b.box('cloth', 1.77, 1.82, 1.66, 2.5, -.95, .95);
    // Cab over the front wheels, with a visor for a face
    loft(P, t('hull'), 2.0, 3.25, .72, 1.6, 2.2, 1.6, 2.2, 0, .96); loft(P, t('hull'), 3.25, 3.68, .72, .92, 2.2, .72, 1.9, .06, .96); b.box('black', 3.23, 3.28, 1.72, 2.12, -.95, .95); k.eyes(3.3, 1.87, .5, .62, .12, .14); b.box('bronze', 3.22, 3.36, 1.62, 2.34, -.07, .07);
    k.roof(1.98, 3.3, 2.3, 1.11); both(s => { b.box('black', 2.25, 2.95, 1.75, 2.15, s > 0 ? 1.06 : -1.11, s > 0 ? 1.11 : -1.06); b.disc(2.6, 1.36, s * 1.12, .28, s > 0 ? 0 : Math.PI); }); b.crest(2.5, 1.95, 0, .5, .3, true, -1.1, 1.1, 9);
    for (let i = -3; i <= 3; i++) b.box('bronze', 3.66, 3.73, .85, 1.38, i * .16 - .035, i * .16 + .035); b.box('bronze', 3.58, 3.8, .58, .76, -1.15, 1.15); k.lamps(3.68, 1.15, .78, .1);
  },
  // ---- CHARIOT: the buggy
  vehBuggy(b) { BUGGY(b, true); },
  // ---- RUNNER: the scout bike
  vehBike(b) {
    const k = kit(b), { P, t } = k;
    k.spoked(.7, 0, .33, .11, 3); k.spoked(-.68, 0, .33, .13, 3); loft(P, t('hull'), -.55, .35, .42, .44, .2, .42, .24, .02, .8); b.box('cloth', -.70, .10, .87, .94, -.12, .12); b.box('hull', -.66, .06, .8, .87, -.09, .09); b.box('bronze', -.3, .2, .3, .44, -.13, .13);
    both(s => { P.pipe(t('bronze'), [[.7, .33, s * .1], [.52, .75, s * .1], [.42, 1.03, s * .13], [.3, 1.1, s * .32]], .028, { radial: 6, seg: 8 }); P.pipe(t('iron'), [[-.68, .33, s * .11], [-.2, .42, s * .1]], .03, { radial: 6, seg: 3 }); P.pipe(t('bronze'), [[.05, .36, s * .14], [-.5, .34, s * .17], [-.98, .46, s * .17]], .035, { radial: 6, seg: 6 }); });
    k.helmet(.46, .8, .34, .36, .4); k.plume(.46, .8, .36, .4, .14, .045, -1.4, .9, 9); b.disc(-.76, .66, .17, .16, 0); b.disc(-.76, .66, -.17, .16, Math.PI);
  },
  // ---- BALLISTA: the howitzer, its long gun slung between bronze bow arms
  vehSpg(b) {
    const k = kit(b), { P, t } = k;
    both(s => { k.track(-3.75, 3.6, 1.0, s * 1.34, .58, 6); b.box('hull', -3.8, 3.0, 1.0, 1.08, s > 0 ? 1.0 : -1.62, s > 0 ? 1.62 : -1.0); b.box('bronze', -3.83, 3.03, 1.03, 1.11, s > 0 ? 1.56 : -1.66, s > 0 ? 1.66 : -1.56); k.wall(-3.1, 2.3, .98, s * 1.64, .36, 6); });
    loft(P, t('hull'), -3.75, 1.7, .4, .95, 2.05, .95, 2.05, 0, .95); loft(P, t('hull'), 1.7, 3.86, .4, .95, 2.05, .4, 1.8, .12, .95); k.face(2.75, 1.13, 0, .42, -.27); k.lamps(3.4, 1.0, .82, .09); b.box('bronze', 3.7, 3.95, .5, .66, -.9, .9);
    both(s => { P.pipe(t('iron'), [[-3.6, .9, s * .7], [-3.95, .5, s * .7], [-4.0, .1, s * .7]], .08, { radial: 6, seg: 4 }); });
  },
  vehSpgTurret(b) {
    const k = kit(b), { P, t } = k; P.cyl(t('bronze'), 1.2, .1, 0, 0, 0, { seg: 18 });
    loft(P, t('hull'), -2.5, .5, .1, 1.5, 2.8, 1.5, 2.8, 0, 1.02); loft(P, t('hull'), .5, 1.45, .1, 1.5, 2.8, .8, 2.1, .1, 1); k.roof(-2.53, .52, 1.56, 1.42); b.box('key', -2.53, .5, 1.36, 1.56, -1.42, 1.42);
    both(s => { b.disc(-1.75, .78, s * 1.44, .5, s > 0 ? 0 : Math.PI); b.disc(-.45, .78, s * 1.44, .5, s > 0 ? 0 : Math.PI); // bow arms
      P.pipe(t('bronze'), [[1.0, 1.05, s * .75], [1.15, 1.2, s * 1.35], [.8, 1.38, s * 1.95], [.15, 1.5, s * 2.3], [-.25, 1.52, s * 2.25]], .1, { radial: 7, seg: 14 }); P.pipe(t('ember'), [[-.25, 1.52, s * 2.25], [-.9, 1.72, s * 1.1], [-1.2, 1.76, s * .2]], .022, { radial: 5, seg: 6 }); });
    k.eyes(1.22, .9, .72, .4, .1, .2); b.crest(-1.0, 1.42, 0, .5, .34, true, -1.2, 1.2, 9); b.box('door', -2.56, -2.49, .2, 1.3, -.5, .5);
  },
  vehSpgGun(b) { const k = kit(b); k.bar('hull', -1.0, .9, .3, 0, .3, .24, 12); k.bar('iron', .8, 5.0, .3, 0, .14, .115, 12); for (const x of [.95, 1.9, 2.9, 3.9]) k.bar('bronze', x, x + .14, .3, 0, .19, .19, 12); k.bar('bronze', 4.85, 5.54, .3, 0, .22, .14, 12); k.bar('black', 5.53, 5.56, .3, 0, .09, .09); k.spear(-.4, 2.6, .52, 0, .04); },
  // ---- ARCHERS: the anti-air half-track, four bolt throwers behind a shield
  vehAaHalftrack(b) {
    const k = kit(b), { P, t } = k;
    both(s => { k.track(-3.4, .45, .92, s * .92, .46, 4); k.wheel(2.35, s * .98, .46, .32); P.box(t('hull'), 1.3, .07, .42, 2.35, 1.0, s * .98, { center: true }); P.box(t('bronze'), 1.34, .04, .46, 2.35, 1.05, s * .98, { center: true }); });
    b.box('hull', -3.45, .5, .92, 1.06, -1.15, 1.15); both(s => { b.box('hull', -3.45, .5, 1.06, 1.55, s > 0 ? 1.07 : -1.15, s > 0 ? 1.15 : -1.07); b.box('bronze', -3.48, .53, 1.53, 1.6, s > 0 ? 1.05 : -1.18, s > 0 ? 1.18 : -1.05); k.wall(-3.0, .05, 1.3, s * 1.15, .3, 6); });
    loft(P, t('hull'), .5, 1.45, .7, .98, 1.9, .98, 1.9, 0, .95); loft(P, t('hull'), 1.45, 3.2, .7, .75, 1.35, .6, 1.0, .06, .95); b.box('black', 1.44, 1.48, 1.42, 1.67, -.82, .82); k.eyes(1.5, 1.5, .42, .5, .08, .12); b.box('bronze', 1.42, 1.56, 1.4, 1.7, -.05, .05); k.roof(.48, 1.5, 1.66, .96);
    for (let i = -2; i <= 2; i++) b.box('bronze', 3.18, 3.25, .8, 1.3, i * .16 - .03, i * .16 + .03); b.box('bronze', 3.2, 3.4, .55, .7, -.95, .95); k.lamps(3.2, 1.2, .56, .08);
  },
  vehAaHalftrackMount(b) { const k = kit(b), { P, t } = k; P.cyl(t('bronze'), .8, .1, 0, 0, 0, { seg: 18 }); P.cyl(t('hull'), .5, .5, -.1, .1, 0, { rTop: .36, seg: 12 }); both(s => { P.box(t('hull'), .7, 1.0, .1, -.05, .95, s * .62, { center: true }); b.disc(-.05, 1.0, s * .68, .36, s > 0 ? 0 : Math.PI); }); b.box('cloth', -.7, -.35, .5, .62, -.25, .25); b.box('cloth', -.78, -.7, .5, 1.2, -.25, .25); b.crest(-.05, 1.4, 0, .3, .28, true, -1.2, 1.2, 8); },
  vehAaHalftrackGuns(b) { const k = kit(b), { P, t } = k; b.box('hull', -.45, .35, 0, .45, -.42, .42); for (const y of [.12, .38]) both(s => { k.bar('iron', .2, 2.0, y, s * .3, .045, .04, 8); k.bar('bronze', .3, .62, y, s * .3, .075, .06, 8); k.bar('bronze', 1.85, 2.15, y, s * .3, .07, .045, 8); }); both(s => P.pipe(t('bronze'), [[.55, .25, s * .3], [.65, .3, s * .75], [.35, .35, s * 1.1]], .04, { radial: 6, seg: 8 })); },
  // ---- ARIES: the engineer dozer, a battering ram with the ram's horns
  vehDozer(b) {
    const k = kit(b), { P, t } = k;
    both(s => { k.track(-3.2, 2.2, 1.15, s * 1.25, .6, 5); b.box('hull', -3.25, 1.7, 1.15, 1.23, s > 0 ? .9 : -1.55, s > 0 ? 1.55 : -.9); b.box('bronze', -3.28, 1.73, 1.18, 1.26, s > 0 ? 1.49 : -1.59, s > 0 ? 1.59 : -1.49); }); loft(P, t('hull'), -3.2, 2.0, .45, 1.15, 1.9, 1.15, 1.9, 0, .95); b.box('hull', .1, 2.05, 1.6, 2.0, -.7, .7); k.roof(.08, 2.07, 1.98, .72); both(s => { b.box('black', .4, 1.8, 1.68, 1.92, s > 0 ? .69 : -.73, s > 0 ? .73 : -.69); P.cyl(t('iron'), .09, 1.0, .5, 2.0, s * .5, { seg: 8 }); P.cyl(t('bronze'), .13, .1, .5, 2.95, s * .5, { seg: 8 }); });
    b.box('hull', -2.0, -.15, 1.6, 2.75, -1.0, 1.0); b.box('key', -2.04, -.11, 2.62, 2.78, -1.04, 1.04); k.roof(-2.07, -.08, 2.78, 1.07); b.box('black', -.16, -.1, 2.15, 2.5, -.85, .85); k.eyes(-.09, 2.28, .45, .5, .11, .15); both(s => { b.box('black', -1.7, -.5, 2.15, 2.5, s > 0 ? .98 : -1.03, s > 0 ? 1.03 : -.98); b.disc(-1.1, 1.85, s * 1.03, .28, s > 0 ? 0 : Math.PI); }); b.crest(-1.82, 2.5, 0, .4, .26, true, -1.15, 1.15, 8); P.cyl(t('black'), .36, .03, -.9, 2.86, 0, { seg: 16 }); P.torus(t('bronze'), .38, .04, -.9, 2.89, 0, { rx: HALF, seg: 18 }); P.cyl(t('iron'), .05, .4, -.5, 2.85, .35, { seg: 8 }); k.gun(-.5, 3.25, .35);
    // The blade, faced in bronze, and the ram's horns curling back from its corners
    for (let i = 0; i < 5; i++) { const a = -.55 + i * .3; P.box(t(i % 2 ? 'bronze' : 'hull'), .1, .32, 3.4, 3.12 - Math.cos(a) * .32 + .2, .22 + i * .27, 0, { rz: a * .8, center: true }); } b.box('bronze', 3.05, 3.34, 0, .1, -1.75, 1.75);
    b.disc(3.17, .78, 0, .52, HALF);
    both(s => { P.pipe(t('iron'), [[-.3, .7, s * 1.62], [1.6, .62, s * 1.62], [2.95, .55, s * 1.5]], .1, { radial: 6, seg: 4 }); k.horn(2.95, 1.62, s * 1.12, s); });
  },
  // ---- HEALER: the field ambulance
  vehAmbulance(b) {
    const k = kit(b), { P, t } = k;
    for (const x of [-2.05, 2.05]) both(s => k.wheel(x, s * 1.02, .52, .36)); loft(P, t('hull'), -3.25, 3.1, .6, .55, 2.2, .55, 2.2, 0, .85); both(s => { b.box('bronze', -3.25, 1.2, 1.13, 1.21, s > 0 ? 1.05 : -1.2, s > 0 ? 1.2 : -1.05); b.box('canvas', -3.2, 1.0, 1.2, 1.9, s > 0 ? 1.06 : -1.14, s > 0 ? 1.14 : -1.06); P.box(t('medical'), .95, .95, .04, -1.1, 1.75, s * 1.17, { center: true, uvWhole: true }); b.disc(-2.75, 1.55, s * 1.15, .24, s > 0 ? 0 : Math.PI); b.disc(.55, 1.55, s * 1.15, .24, s > 0 ? 0 : Math.PI); });
    k.hood('canvas', -3.22, 1.02, 1.88, 1.12, 1.05, 4); P.box(t('medical'), .46, .03, .46, -1.1, 3.085, 0, { center: true, uvWhole: true }); b.box('canvas', -3.22, -3.17, 1.15, 2.75, -.85, .85); b.box('canvas', .95, 1.0, 1.9, 2.8, -.8, .8); P.box(t('medical'), .03, .8, .8, -3.25, 1.95, 0, { center: true, uvWhole: true });
    loft(P, t('hull'), 1.05, 2.1, 1.1, 1.05, 2.15, 1.05, 2.15, 0, 1); loft(P, t('hull'), 2.1, 3.25, 1.1, .5, 2.15, .32, 1.8, 0, 1); b.box('black', 2.08, 2.13, 1.68, 2.02, -.92, .92); k.eyes(2.15, 1.8, .48, .6, .11, .14); b.box('bronze', 2.06, 2.2, 1.55, 2.2, -.06, .06); k.roof(1.03, 2.17, 2.13, 1.09); b.box('bronze', 3.15, 3.35, .62, .78, -1.1, 1.1); k.lamps(3.2, 1.22, .72, .1);
    for (const z of [-.45, 0, .45]) b.box('ember', 1.4, 1.62, 2.21, 2.33, z - .15, z + .15);
  },
  // ---- SKIFF: the hover-sled, a small galley riding on its oars
  vehHoverSled(b) {
    const k = kit(b), { P, t } = k;
    loft(P, t('hull'), -2.0, .95, .08, .36, 1.7, .36, 1.7, 0, .7); loft(P, t('hull'), .95, 1.95, .08, .56, 1.7, .74, 1.12, .12, .8); b.box('timber', -1.95, .95, .43, .47, -.8, .8); loft(P, t('bronze'), 1.5, 2.2, .16, .3, .42, .08, .08, .06, 1);
    P.pipe(t('bronze'), [[1.7, .85, 0], [1.93, 1.15, 0], [1.85, 1.46, 0], [1.58, 1.54, 0]], .055, { radial: 6, seg: 10 }); for (const i of [-1, 0, 1]) P.pipe(t('bronze'), [[-1.95, .5, i * .3], [-2.25, .85, i * .28], [-2.3, 1.25, i * .3], [-2.0, 1.45 - Math.abs(i) * .1, i * .4]], .045, { radial: 6, seg: 9 });
    both(s => { b.box('hull', -2.0, .97, .4, .64, s > 0 ? .78 : -.86, s > 0 ? .86 : -.78); b.box('bronze', -2.02, .98, .62, .68, s > 0 ? .76 : -.89, s > 0 ? .89 : -.76); P.box(t('bronze'), 1.04, .07, .08, 1.45, .7, s * .71, { ry: s * .28, center: true }); for (let i = 0; i < 6; i++) b.disc(-1.78 + i * .5, .55, s * .9, .21, s > 0 ? 0 : Math.PI);
      for (let i = 0; i < 6; i++) { const x = -1.6 + i * .5; P.pipe(t('timber'), [[x, .3, s * .75], [x - .12, .2, s * 1.05], [x - .2, .1, s * 1.25]], .03, { radial: 5, seg: 3 }); P.box(t('ember'), .16, .035, .3, x - .21, .08, s * 1.28, { rx: s * .3, center: true }); }
      P.box(t('ember'), .36, .1, .05, 1.4, .46, s * .73, { ry: s * .28, center: true }); b.box('cloth', .55, .95, .47, .57, s > 0 ? .28 : -.70, s > 0 ? .70 : -.28); b.box('cloth', .45, .54, .47, 1.05, s > 0 ? .28 : -.70, s > 0 ? .70 : -.28); b.box('cloth', -1.75, -.2, .47, .66, s > 0 ? .52 : -.76, s > 0 ? .76 : -.52); });
    P.cyl(t('iron'), .06, .8, -.1, .47, 0, { seg: 8 }); P.cyl(t('bronze'), .1, .06, -.1, 1.24, 0, { seg: 10 }); k.gun(-.08, 1.32, 0); b.box('ember', -1.6, .6, 0, .08, -.4, .4); P.box(t('hull'), .06, .34, 1.1, 1.02, .82, 0, { rz: .35, center: true }); P.box(t('bronze'), .08, .05, 1.14, .96, 1.0, 0, { center: true });
  },
};

function BUGGY(b, armed) {
  const k = kit(b), { P, t } = k;
  both(s => { k.spoked(1.2, s * .84, .42, .14); k.spoked(-1.25, s * .84, .47, .15); }); for (const x of [1.2, -1.25]) b.box('iron', x - .06, x + .06, .38, .5, -.8, .8);
  b.box('hull', -1.75, .9, .46, .66, -.62, .62); b.box('timber', -1.7, .9, .66, .74, -.62, .62); loft(P, t('hull'), .85, 1.88, .46, .62, 1.24, .24, .5, .12, .9);
  // The chariot's curved breastwork, open behind
  for (let i = -2; i <= 2; i++) { const a = i * .38; P.box(t('hull'), .06, .62, .34, .47 + Math.cos(a) * .42, 1.0, Math.sin(a) * .86, { ry: -a, center: true }); P.box(t('bronze'), .09, .07, .36, .47 + Math.cos(a) * .42, 1.33, Math.sin(a) * .86, { ry: -a, center: true }); }
  b.disc(.95, 1.03, 0, .32, HALF);
  both(s => {
    b.box('hull', -1.7, .68, .74, 1.04, s > 0 ? .62 : -.68, s > 0 ? .68 : -.62); P.pipe(t('bronze'), [[.66, 1.33, s * .68], [.1, 1.24, s * .7], [-.6, 1.08, s * .7], [-1.3, 1.1, s * .7], [-1.7, 1.28, s * .67], [-1.88, 1.48, s * .62]], .045, { radial: 6, seg: 14 }); b.disc(-.5, .87, s * .7, .22, s > 0 ? 0 : Math.PI);
    b.box('cloth', -.30, .13, .74, .9, s > 0 ? .1 : -.52, s > 0 ? .52 : -.1); P.box(t('cloth'), .09, .52, .42, -.36, 1.12, s * .31, { rz: .15, center: true }); k.bar('ember', -1.8, -1.73, .9, s * .36, .07, .07);
  });
  // The gunner's seat behind, and the gun on its ring over the others' heads
  b.box('hull', -1.74, -.9, .74, 1.05, -.45, .45); b.box('cloth', -1.24, -.82, 1.05, 1.16, -.21, .21); P.cyl(t('iron'), .05, .86, -.54, .74, 0, { seg: 8 }); P.torus(t('bronze'), .2, .03, -.54, 1.58, 0, { rx: HALF, seg: 16 }); P.cyl(t('bronze'), .09, .06, -.54, 1.58, 0, { seg: 10 });
  if (armed) k.gun(-.52, 1.66, 0); k.bar('bronze', 1.72, 2.02, .72, 0, .12, .03, 6); k.lamps(1.42, 1.0, .36, .075);
}

// Which of the game's models each kind wears, and what a refitted buggy's other guns are called
const VEHICLES = { tank: ['vehTankHull', 'vehTankTurret'], apc: ['vehApcHull', 'vehApcTurret'], truck: ['vehTruckCargo'], buggy: ['vehBuggy'], bike: ['vehBike'], spg: ['vehSpg', 'vehSpgTurret', 'vehSpgGun'], aaHalftrack: ['vehAaHalftrack', 'vehAaHalftrackMount', 'vehAaHalftrackGuns'], dozer: ['vehDozer'], ambulance: ['vehAmbulance'], hoverSled: ['vehHoverSled'] };
const GUNS = { vMg: 'archGunMg', vAutocannon: 'archGunAutocannon', vRotary: 'archGunRotary', vRockets: 'archGunRockets', vCannon: 'archGunCannon', vPintleAt: 'archGunAt' };
// Exact sizes: the game scales a mod's model to fit the size it is registered with
const SIZE = { vehTankHull: [8.24, 1.74, 3.82], vehTankTurret: [7.0144, 2.32, 2.8644], vehApcHull: [7.79, 2.29, 2.87], vehApcTurret: [3.0457, 1.1567, 1.2687], vehTruckCargo: [7.55, 3.0382, 2.62], vehBuggy: [3.9325, 1.795, 1.98], vehBuggyBare: [3.9325, 1.6475, 1.98], vehBike: [2.052, 1.3245, .6705], vehSpg: [8.0187, 1.35, 3.5], vehSpgTurret: [4.01, 2.2872, 4.7962], vehSpgGun: [6.56, .604, .6], vehAaHalftrack: [6.88, 1.75, 2.52], vehAaHalftrackMount: [1.5757, 2.0084, 1.6], vehAaHalftrackGuns: [2.6, .455, 2.2503], vehDozer: [6.62, 3.3775, 3.697], vehAmbulance: [6.615, 3.1309, 2.47], vehHoverSled: [4.5379, 1.5857, 2.8569] };

export async function bastionVehicles(api) {
  const urls = [...document.querySelectorAll('script[type="module"][src],link[rel="modulepreload"]')].map(e => e.src || e.href).concat(performance.getEntriesByType('resource').map(e => e.name));
  const boot = urls.find(u => /\/assets\/boot-[\w-]+\.js(\?|$)/.test(u));
  const game = boot && Object.values(await import(boot)).find(p => p && typeof p === 'object' && typeof p.Vehicle === 'function' && typeof p.spawnVehicle === 'function');
  const body = game?.Vehicle.prototype;
  if (typeof body?.buildBody !== 'function' || typeof body.putProp !== 'function') return api.warn('vehicles: this version of the game is not supported yet; they keep their own look');
  const id = name => api.id + ':' + name, made = new Set();
  const add = (name, draw) => { api.registerRecipe(id(name), { bbox: SIZE[name], build: P => draw(new Builder(P, [], new Map(), true)) }); made.add(name); };
  for (const [name, draw] of Object.entries(DRAW)) add(name, draw);
  add('vehBuggyBare', b => BUGGY(b, false));
  for (const [kind, names] of Object.entries(VEHICLES)) if (!names.every(n => made.has(n))) delete VEHICLES[kind];

  const css = document.createElement('style');
  css.textContent = Object.keys(VEHICLES).flatMap(kind => ['iso', 'side'].map(view => 'img[src*="vdeck/' + kind + '-' + view + '.png"]{content:url("' + api.url + 'portraits/vehicle-' + kind + '-' + view + '.png")}')).join('\n');
  document.head.append(css);
  const was = body.__bastionWas ||= body.buildBody;
  body.buildBody = function () {
    const names = VEHICLES[this.kind], { prop, turretDef, livery, def } = this;
    if (this.side !== 'friendly' || this.dead || !names || prop !== names[0] || def?.archParts || turretDef && turretDef.prop !== names[1]) return was.call(this);
    // A buggy refitted with another gun leaves its own behind
    const other = this.kind === 'buggy' && def.fitW && def.fitW !== def.stockW ? GUNS[def.fitW] : null, gunPart = def.gunPart;
    try {
      this.prop = id(other ? 'vehBuggyBare' : prop); this.livery = null;
      if (turretDef) this.turretDef = { ...turretDef, prop: id(turretDef.prop) };
      if (gunPart && names[2] === gunPart.prop) def.gunPart = { ...gunPart, prop: id(gunPart.prop) };
      const done = was.call(this);
      if (other) { const at = this.putProp(other, this.body, -.52, 0, 0); at.position.y = 1.64; at.scale.setScalar(.6); }
      return done;
    } finally { this.prop = prop; this.turretDef = turretDef; this.livery = livery; if (gunPart) def.gunPart = gunPart; }
  };
}