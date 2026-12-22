// The spatha. Every Dropnaut carries one at the hip beside the main weapon. When the magazines run out they draw it, where
// the game would have them draw a pistol, and charge the nearest enemy. With ammunition again they go back to their gun.
// Ground Forces, militia and everyone else keep their pistols.
const CHARGE = 24;             // metres: how near an enemy must be to be charged
const HIP = { at: [-.262, .045, -.055], down: 2.02, out: -.10 };   // where the scabbard hangs, from the hips: away from the sword arm

async function gameParts() {
  const urls = [...document.querySelectorAll('script[type="module"][src],link[rel="modulepreload"]')].map(e => e.src || e.href)
    .concat(performance.getEntriesByType('resource').map(e => e.name));
  const boot = urls.find(u => /\/assets\/boot-[\w-]+\.js(\?|$)/.test(u));
  return boot ? Object.values(await import(boot)).filter(p => p && typeof p === 'object') : [];
}

// Where the sword hand goes (sideways, up, forward, from the hips) and how the blade tilts (up is negative).
const GUARD = [.21, .40, .30, -1.05], RAISED = [.17, .74, .08, -2.15], STRUCK = [-.03, .20, .50, .50], REST = [.27, .10, .30, -.45];
const ease = k => (k = Math.min(1, Math.max(0, k))) * k * (3 - 2 * k);
const blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// "t" is the time since the blade landed. It is struck fast from overhead, then comes back up to guard.
const slash = (t, from) => t < .05 ? blend(from, RAISED, ease(t / .05)) : t < .19 ? blend(RAISED, STRUCK, ease((t - .05) / .14)) :
  t < .30 ? STRUCK : blend(STRUCK, from, ease((t - .30) / .35));

const onDuty = u => u && u.alive !== false && !u.dead && !u.downed && !u.boarded && !u.extracted && !u.mounted && !u.carriedBy &&
  !u.isVehicle && !!u.body?.legL;
const isDropnaut = u => u && !u.militia && !u.groundForces && !u.civilian && !u.colonist;

// column-major 4x4: out = a * b
function times(a, b, out, o) {
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
    out[o + c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
}
// The blade (+x) points down and a little back; the edge faces forward.
function hang(grip) {
  const a = HIP.down, cx = Math.cos(a), sx = Math.sin(a), k = HIP.out;
  const X = [k, -sx, cx], len = Math.hypot(...X); X.forEach((v, i) => { X[i] = v / len; });
  const Z = [1, X[1] * k, 0]; const d = Z[0] * X[0] + Z[1] * X[1]; Z[0] -= d * X[0]; Z[1] -= d * X[1]; Z[2] -= d * X[2];
  const lz = Math.hypot(...Z); Z.forEach((v, i) => { Z[i] = v / lz; });
  const Y = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]];
  const T = HIP.at.map((v, i) => v - X[i] * grip[0] - Y[i] * grip[1] - Z[i] * grip[2]);
  return [...X, 0, ...Y, 0, ...Z, 0, ...T, 1];
}

export async function spathas(api) {
  const parts = await gameParts();
  const hands = parts.find(p => typeof p.HandWeapons === 'function' && p.RECIPES);
  const arms = parts.find(p => p.WEAPONS && p.HANDS)?.WEAPONS;
  const swing = parts.find(p => typeof p.startMelee === 'function')?.startMelee;
  const row = arms?.[api.id + ':spathaBlade'];
  if (!hands || !arms || !row) return api.warn('spatha: this version of the game is not supported yet; Dropnauts keep their pistols');
  row.melee = true;            // no muzzle flash, no gunshot
  const turn = globalThis.__bastionSpatha = {};
  const live = () => globalThis.__bastionSpatha === turn;
  let world = null;
  const mine = u => isDropnaut(u) && !!world?.squad?.includes(u);
  const kit = (u, what) => api.id + ':' + what + (u.role === 'leader' ? 'Gold' : '');

  // ---- what is seen. The game has an unused "knife drawn" hand; for a Dropnaut that knife is the spatha.
  const proto = hands.HandWeapons.prototype;
  proto.__bastion ||= { ready: proto.ready, poseOne: proto.poseOne };
  const { ready, poseOne } = proto.__bastion, sheaths = new Map();
  proto.ready = function (id, stand) {
    if (id === 'wpnKnife' && live() && this.__who && hands.RECIPES[kit(this.__who, 'spatha')]) id = kit(this.__who, 'spatha');
    return ready.call(this, id, stand);
  };
  const struck = new WeakMap(), hips = new Array(16);
  proto.poseOne = function (u, upper, time) {
    this.__who = u;
    try {
      const armed = live() && u.drawn === 'knife' && onDuty(u) && mine(u) && !u.carrying && !(u.prone > .3), l = u.anim;
      if (armed && l) {
        // Borrow the hand position the game uses for firing over cover: it moves the arm along with the weapon.
        const was = [l.blindW, l.blindH, l.blindP, l.pw, l.aim], since = time - (struck.get(u) ?? -99);
        const base = u.order?.spatha || since < 2.5 ? GUARD : REST, at = since >= 0 && since < .65 ? slash(since, base) : base;
        l.blindW = 1; l.blindH = [at[0], at[1], at[2]]; l.blindP = at[3]; l.pw = 0; l.aim = 0; l.hlId = null;
        try { poseOne.call(this, u, upper, time); } finally { [l.blindW, l.blindH, l.blindP, l.pw, l.aim] = was; }
      } else poseOne.call(this, u, upper, time);
      if (!live() || !onDuty(u) || !mine(u)) return;
      // The sheath follows the hips, so it stays put while the chest turns.
      const root = u.prone > .3 ? null : u.body.legL.parent?.matrixWorld?.elements;
      for (let i = 0; i < 16; i++) hips[i] = root && i < 12 ? root[i] : upper[i];
      for (const id of u.drawn === 'knife' ? [kit(u, 'scabbard')] : [kit(u, 'scabbard'), kit(u, 'spatha')]) {
        const recipe = hands.RECIPES[id];
        if (!recipe || ready.call(this, id, null) !== id) continue;
        const kind = this.kind(id);
        if (kind.n >= kind.im.instanceMatrix.count) continue;
        if (!sheaths.has(id)) sheaths.set(id, hang(recipe.grip));
        times(hips, sheaths.get(id), kind.im.instanceMatrix.array, kind.n * 16);
        kind.n++; kind.nu++;
      }
    } finally { this.__who = null; }
  };

  // ---- what happens
  const show = (u, on) => {
    // Kept out of saves, so a campaign carries on normally if the mod is ever removed.
    if (on) Object.defineProperty(u, 'drawn', { value: 'knife', writable: true, configurable: true, enumerable: false });
    else if (u.drawn === 'knife') delete u.drawn;
  };
  const guest = () => { const c = world?.coop || world?.net; return !!c?.active && c.role === 'guest'; };
  function prey(u) {
    let best = null, far = CHARGE;
    for (const e of world.enemies || []) {
      if (!e?.alive || e.downed || e.neutral || e.calm || e.fled || e.indoors || e.isVehicle || e.isDrone || e.isCraft || e.structure || e.def || !e.pos) continue;
      const d = Math.hypot(e.pos.x - u.pos.x, e.pos.z - u.pos.z);
      if (d < far && (d < 4 || world.playerSees?.(e) !== false)) { far = d; best = e; }
    }
    return best;
  }
  function charge(u) {
    if (u.roe === 'hold' || u.carrying || u.frozen > world.time || world.extracting) return;
    const o = u.order;
    // The player's own orders always come first. Automatic errands wait until the enemy is dealt with.
    if (o && !(o.auto || o.spatha || o.type === 'cover' || o.type === 'return')) return;
    if (o?.spatha && o.target?.alive && Math.hypot(o.target.pos.x - u.pos.x, o.target.pos.z - u.pos.z) < CHARGE * 1.4) return;
    const foe = prey(u);
    if (!foe) { if (o?.spatha) { u.order = null; u.path = null; } return; }
    u.path = null;
    u.order = { type: 'attack', target: foe, rush: true, spatha: true };
  }
  const tick = game => {
    world = game;
    if (!live()) return;
    for (const u of game?.squad || []) {
      if (!isDropnaut(u)) continue;
      if (u.sidearm && onDuty(u)) {
        if (u.w !== row) {
          u.w = row; u.burstLeft = 1; u.target = null;
          show(u, true);
          api.playSound('thebastion_spatha_draw', { x: u.pos.x, z: u.pos.z, vol: .8 });
        } else if (u.drawn !== 'knife') show(u, true);
        if (!guest()) charge(u);
      } else if (u.w === row || u.drawn === 'knife') {
        show(u, false);
        if (u.w === row) { u.w = u.sidearm ? arms.sidearm : u.primary || arms[u.weaponKey] || arms.sidearm; u.burstLeft = u.w.burst || 1; }
        if (u.order?.spatha) { u.order = null; u.path = null; }
      }
    }
  };
  api.registerSystem({ name: 'spatha', every: 0.15, init: tick, update: tick });
  // Fire makes soldiers go to ground. Not in the middle of a charge.
  api.registerSystem({ name: 'spatha-nerve', update(game) {
    if (!live()) return;
    for (const u of game?.squad || []) {
      if (!u.order?.spatha || u.w !== row || u.forceProne > game.time) continue;
      u.suppressed = 0; u.stance = 'stand'; u.ducked = false;
      if (u._pg) u._pg.on = false;
    }
  } });
  api.on('shot', (u, foe, hit) => {
    if (!live() || u?.w !== row) return;
    struck.set(u, world?.time ?? 0);
    swing?.(u, 'butt', .09);
    api.playSound('thebastion_spatha_' + (hit ? 'hit' : 'swing') + '_' + (1 + Math.floor(Math.random() * 2)), { x: u.pos.x, z: u.pos.z, vol: .9, rate: .94 + Math.random() * .12 });
  });
}
