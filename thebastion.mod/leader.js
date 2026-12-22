// Armour by person. The game deals squad outfits out at random, so this checks every Dropnaut: Drop Leaders always wear
// their own suit, everyone else the Bastion helmet, and men and women each get their own cut.
import { isWoman, leaderStyle } from './people.js';

// Arms only move once the game's combat module has loaded. A body built before that has its arms fixed in one
// pose, and the game keeps such a body for everyone who looks the same. So never build one early, and if any
// soldier has one, forget the stored bodies and build theirs again.
const movingArms = game => !game.ARMS || game.ARMS.rig === true;
const tries = new WeakMap();

// Swapping a body must also take the old one away. The game can leave it standing where the soldier was, frozen in
// its last pose, while the real soldier walks off.
function rebuild(game, u, world) {
  const old = u.mesh, holder = old.parent;
  game.setBody(u, u.bodyVariant || '', world);
  if (u.mesh === old) return;
  holder?.remove(old);
  old.parent?.remove(old);
}

function thaw(game, world) {
  if (!world || !game.ARMS?.rig) return;
  const stuck = [...new Set([...(world.squad || []), ...(world.units || [])])].filter(u =>
    u?.body?.armsBaked && u.body.legL && u.mesh && u.look && !u.isVehicle && u.alive !== false && (tries.get(u) || 0) < 3);
  if (!stuck.length) return;
  game.bakeCacheResetForTest?.();
  for (const u of stuck) {
    tries.set(u, (tries.get(u) || 0) + 1);
    const size = u.mesh.scale.clone();
    rebuild(game, u, world);
    if (u.kid) u.mesh.scale.copy(size);
  }
}

// The module that builds soldiers. Its file name changes with each game update.
async function soldiers() {
  const urls = [...document.querySelectorAll('script[type="module"][src],link[rel="modulepreload"]')].map(e => e.src || e.href)
    .concat(performance.getEntriesByType('resource').map(e => e.name));
  const boot = urls.find(u => /\/assets\/boot-[\w-]+\.js(\?|$)/.test(u));
  if (!boot) return null;
  const parts = Object.values(await import(boot));
  return parts.find(p => p && typeof p === 'object' && typeof p.setBody === 'function' && typeof p.lookFor === 'function') || null;
}

export async function bastionArmour(api) {
  const game = await soldiers();
  // Without a way to pick who wears what, leave it out: everyone, leaders too, wears the Bastion helmet.
  if (!game) return api.warn('armour: this version of the game is not supported yet');
  // A reload starts this file again: the older copy must stop, or the two would undo each other.
  const turn = globalThis.__bastionArmour = {};
  const { outfits } = await (await fetch(api.url + 'leader.json')).json();
  api.patchTable({ table: 'OUTFITS', add: outfits });

  const suitFor = u => api.id + ':' + (u.role === 'leader'
    ? (isWoman(u) ? 'leaderF' : 'leader_' + leaderStyle(u)) : isWoman(u) ? 'trooperF' : 'trooper');

  // The game picks from the squad's outfits with this sum over a soldier's features.
  const pick = (l, n) => (l.skin + l.hair * 3 + l.cloth * 5 + l.head * 7 + l.tint) % n;
  function dress(u, world) {
    const l = u?.look;
    if (!l || l.kind !== 'dropnaut' || u.side !== 'friendly') return;
    const rows = Object.entries(api.getTable('OUTFITS')).filter(([, row]) => row.squad?.includes('dropnaut')).map(([key]) => key);
    const want = rows.indexOf(suitFor(u));
    if (want < 0 || pick(l, rows.length) === want) return;
    // Hair and eye tint never show under a helmet, so change those until the sum fits.
    for (let i = 0; i < 25; i++) {
      const next = { ...l, tint: i % 5, hair: Math.floor(i / 5) };
      if (pick(next, rows.length) !== want) continue;
      u.look = next;
      if (u.body && u.mesh) rebuild(game, u, world);
      return;
    }
  }

  let current = null;
  const inspect = world => {
    if (globalThis.__bastionArmour !== turn || !movingArms(game)) return;
    for (const u of world?.squad || []) dress(u, world);
    thaw(game, world);
  };
  api.registerSystem({ name: 'armour', every: 0.25,
    init(world) { current = world; inspect(world); },
    update(world) { current = world; inspect(world); }
  });
  const timer = setInterval(() => {
    if (globalThis.__bastionArmour !== turn) return clearInterval(timer);
    try { if (current) inspect(current); } catch { /* between campaigns */ }
  }, 250);
}
