// Ground Forces, the soldiers a colony hires at home, start with a spear and a round shield instead of a rifle. They walk
// their patrols with the spear upright, charge enemies who come near, and take half the harm from the front while the shield is
// up. Any gun the player issues them, or that they pick up, replaces the spear, and the shield then hangs on the back.
import { groundForce } from './people.js';

const CHARGE = 26, HELD = 9;      // metres: how near an enemy must be, and how near for a soldier told to hold
const BLOCK = .5;                 // the share of a hit from the front that gets past the shield

async function gameParts() {
  const urls = [...document.querySelectorAll('script[type="module"][src],link[rel="modulepreload"]')].map(e => e.src || e.href)
    .concat(performance.getEntriesByType('resource').map(e => e.name));
  const boot = urls.find(u => /\/assets\/boot-[\w-]+\.js(\?|$)/.test(u));
  return boot ? Object.values(await import(boot)).filter(p => p && (typeof p === 'object' || typeof p === 'function')) : [];
}

// The spear hand (sideways, up, forward, from the hips) and the tilt of the spear (up is negative).
const MARCH = [.31, .27, .20, -1.42], READY = [.29, .60, .02, .05], BACK = [.30, .66, -.10, .02], THRUST = [.17, .52, .50, .14];
const ease = k => (k = Math.min(1, Math.max(0, k))) * k * (3 - 2 * k);
const blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const stab = t => t < .06 ? blend(READY, BACK, ease(t / .06)) : t < .16 ? blend(BACK, THRUST, ease((t - .06) / .10)) : t < .26 ? THRUST : blend(THRUST, READY, ease((t - .26) / .34));

function times(a, b, out, o) { // column-major 4x4: out = a * b
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
    out[o + c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
}
// Where the shield hangs from the chest: turned by yaw, leaning by pitch, its middle at "at".
function hang(at, yaw, pitch, grip) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const X = [cy, 0, -sy], Y = [sy * sp, cp, cy * sp], Z = [sy * cp, -sp, cy * cp];
  const T = at.map((v, i) => v - X[i] * grip[0] - Y[i] * grip[1] - Z[i] * grip[2]);
  return [...X, 0, ...Y, 0, ...Z, 0, ...T, 1];
}
const HAND = [-.23, .20, .37], GUARD = [-.12, .27, .41];

export async function hoplites(api) {
  const parts = await gameParts(), SPEAR = api.id + ':dory', ASPIS = api.id + ':aspis';
  const hands = parts.find(p => typeof p.HandWeapons === 'function' && p.RECIPES);
  const arms = parts.find(p => p.WEAPONS && p.HANDS)?.WEAPONS;
  const swap = parts.find(p => typeof p.swapWeapon === 'function')?.swapWeapon;
  const Unit = parts.find(p => typeof p.Unit === 'function' && typeof p.setBody === 'function')?.Unit;
  const start = parts.find(p => typeof p.MILITIA_KIT_GUN === 'string')?.MILITIA_KIT_GUN || 'rifle';
  const row = arms?.[SPEAR];
  if (!hands || !row || !swap) return api.warn('ground forces: this version of the game is not supported yet; they keep their rifles');
  row.melee = true;            // no muzzle flash, no gunshot
  // The name and notes the game shows wherever it names a weapon
  const info = parts.find(p => typeof p === 'object' && p.rifle?.model && p.rifle?.maker) || parts.flatMap(p => { try { return typeof p === 'object' ? Object.values(p) : []; } catch { return []; } }).find(p => p && typeof p === 'object' && p.rifle?.model && p.rifle?.maker);
  if (info) info[SPEAR] = { ...info.rifle, cls: 'Spear and shield', model: 'Dory and aspis', maker: 'Bastion forges', cal: '—', act: '—', kg: 9, tag: 'Spear and shield', d: ['The first arms of the Bastion: a long spear, and a shield for the soldier beside you.', ''] };

  const turn = globalThis.__bastionHoplites = {}, live = () => globalThis.__bastionHoplites === turn;
  let world = null;
  const spears = u => groundForce(u) && u.weaponKey === SPEAR && !u.sidearm;
  const free = u => u && u.alive !== false && !u.dead && !u.downed && !u.boarded && !u.mounted && !u.carriedBy && !u.isVehicle && !!u.body?.legL;

  // ---- what is seen
  const proto = hands.HandWeapons.prototype, under = proto.poseOne, struck = new WeakMap(), places = {};
  const place = (key, at, yaw, pitch) => places[key] ||= hang(at, yaw, pitch, hands.RECIPES[ASPIS].grip);
  proto.poseOne = function (u, upper, time) {
    if (!live() || !groundForce(u) || !free(u) || !hands.RECIPES[ASPIS]) return under.call(this, u, upper, time);
    const l = u.anim, armed = spears(u) && !u.carrying && !(u.prone > .3), since = time - (struck.get(u) ?? -99);
    const fight = armed && (u.order?.type === 'attack' || u.target?.alive || since < 2);
    if (armed && l) {
      // Borrow the hand position the game uses for firing over cover: it moves the arm along with the weapon.
      const was = [l.blindW, l.blindH, l.blindP, l.pw, l.aim], k = l.tbReady = Math.min(1, Math.max(0, (l.tbReady ?? 0) + (fight ? .09 : -.05)));
      const at = since >= 0 && since < .6 ? stab(since) : blend(MARCH, READY, ease(k));
      l.blindW = 1; l.blindH = [at[0], at[1], at[2]]; l.blindP = at[3]; l.pw = 0; l.aim = 0; l.hlId = null;
      try { under.call(this, u, upper, time); } finally { [l.blindW, l.blindH, l.blindP, l.pw, l.aim] = was; }
      if (l.ik) { l.ik.b = [...(k > .5 ? GUARD : HAND)]; l.ik.b[2] -= .06; l.ik.t = 0; l.ik.rm = l.ik.rc = 0; } // the shield hand
    } else under.call(this, u, upper, time);
    if (u.prone > .3 || this.ready(ASPIS, null) !== ASPIS) return;
    const kind = this.kind(ASPIS); if (!kind || kind.n >= kind.im.instanceMatrix.count) return;
    const m = !armed ? place('back', [0, .27, -.27], Math.PI, .08) : l?.tbReady > .5 ? place('guard', GUARD, -.10, -.06) : place('hand', HAND, -.42, 0);
    times(upper, m, kind.im.instanceMatrix.array, kind.n * 16); kind.n++; kind.nu++;
  };

  // ---- the shield in a fight
  if (Unit?.prototype?.damage) {
    const up = Unit.prototype; up.__bastionDamage ||= up.damage; const damage = up.__bastionDamage;
    up.damage = function (amount, by, ...rest) {
      const from = by?.pos;
      if (live() && from && spears(this) && free(this) && !(this.prone > .3)) {
        const dx = from.x - this.pos.x, dz = from.z - this.pos.z, d = Math.hypot(dx, dz) || 1;
        if ((dx * Math.sin(this.yaw) + dz * Math.cos(this.yaw)) / d > .35) amount *= BLOCK;
      }
      return damage.call(this, amount, by, ...rest);
    };
  }

  // ---- what happens
  const guest = () => { const c = world?.coop || world?.net; return !!c?.active && c.role === 'guest'; };
  // Each soldier gets the spear once, on joining. After that the weapon is the player's choice.
  function arm(game) {
    const roll = game.fob?.colony?.militia; if (!Array.isArray(roll)) return;
    roll.forEach((r, i) => {
      if (!r || typeof r !== 'object' || r.bastionArmed) return;
      r.bastionArmed = 1;
      if (r.tookGun || (r.weapon && r.weapon !== start)) return;
      r.weapon = SPEAR; if (r.def) r.def.weapon = SPEAR;
      const u = (game.units || []).find(q => q.groundForces && q.militiaIndex === i && !q.dead);
      if (u && u.weaponKey === start) swap(u, SPEAR);
    });
  }
  function charge(u) {
    if (u.carrying || u.frozen > world.time || u.indoors) return;
    const o = u.order, reach = u.militiaHold ? HELD : CHARGE;
    if (o && !(o.type === 'attack' || o.type === 'return' || o.auto || o.type === 'cover')) return;
    if (o?.spear && o.target?.alive && Math.hypot(o.target.pos.x - u.pos.x, o.target.pos.z - u.pos.z) < reach * 1.4) return;
    let best = null, far = reach;
    for (const e of world.enemies || []) {
      if (!e?.alive || e.downed || e.neutral || e.calm || e.fled || e.indoors || e.isVehicle || e.isDrone || e.isCraft || e.structure || e.def || !e.pos) continue;
      const d = Math.hypot(e.pos.x - u.pos.x, e.pos.z - u.pos.z); if (d < far) { far = d; best = e; }
    }
    if (best) { u.path = null; u._defPost = u._mc = null; u.order = { type: 'attack', target: best, rush: true, spear: true }; }
    else if (o?.spear) { u.order = null; u.path = null; u.target = null; }
  }
  const tick = game => {
    world = game; if (!live() || !game) return;
    if (!guest()) arm(game);
    for (const u of game.units || []) if (spears(u) && free(u) && !guest()) charge(u);
  };
  // Have the spear and shield ready before the first soldier needs them
  const forge = parts.find(p => typeof p.propMesh === 'function' && typeof p.isForged === 'function');
  api.registerSystem({ name: 'hoplites', every: 0.2, init(game) { if (live()) for (const id of [SPEAR, ASPIS]) if (forge && !forge.isForged(id)) forge.propMesh(id); tick(game); }, update: tick });
  // Fire makes soldiers go to ground. Not in the middle of a charge.
  api.registerSystem({ name: 'hoplites-nerve', update(game) {
    if (live()) for (const u of game?.units || []) if (u.order?.spear && spears(u) && !(u.forceProne > game.time)) { u.suppressed = 0; u.stance = 'stand'; u.ducked = false; if (u._pg) u._pg.on = false; }
  } });
  api.on('shot', (u, foe, hit) => {
    if (!live() || !spears(u)) return;
    struck.set(u, world?.time ?? 0);
    api.playSound('thebastion_spatha_' + (hit ? 'hit' : 'swing') + '_' + (1 + Math.floor(Math.random() * 2)), { x: u.pos.x, z: u.pos.z, vol: .8, rate: .82 + Math.random() * .1 });
  });
}
