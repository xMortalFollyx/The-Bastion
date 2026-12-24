// Armour by person. The game deals squad outfits out at random, so this checks every Dropnaut: Drop Leaders always wear
// their own suit, everyone else in the squad the Bastion helmet, and male and female each have their own cut. A
// colony's Ground Forces are hoplites in lighter kit, and citizens wear robes. Patrols and guards keep the game's armour.
import { FOLLY, groundForce, hash, isFemale, leaderStyle, militiaStyle, townStyle } from './people.js';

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
async function bootUrl() {
  const urls = [...document.querySelectorAll('script[type="module"][src],link[rel="modulepreload"]')].map(e => e.src || e.href)
    .concat(performance.getEntriesByType('resource').map(e => e.name));
  return urls.find(u => /\/assets\/boot-[\w-]+\.js(\?|$)/.test(u)) || null;
}
async function soldiers() {
  const boot = await bootUrl();
  if (!boot) return null;
  return Object.values(await import(boot)).find(p => p && typeof p === 'object' && typeof p.setBody === 'function' && typeof p.lookFor === 'function') || null;
}

export async function bastionArmour(api) {
  const game = await soldiers();
  // Without a way to pick who wears what, leave it out: everyone, leaders too, wears the Bastion helmet.
  if (!game) return api.warn('armour: this version of the game is not supported yet');
  // A reload starts this file again: the older copy must stop, or the two would undo each other.
  const turn = globalThis.__bastionArmour = {};
  const { outfits } = await (await fetch(api.url + 'leader.json')).json();
  // One at a time: the game refuses a whole batch if one outfit breaks a rule (such as more than 16 colours).
  for (const [key, row] of Object.entries(outfits)) {
    try { api.patchTable({ table: 'OUTFITS', add: { [key]: row } }); } catch (error) { api.warn('armour: ' + (error?.message || error)); }
  }

  // The game deals one of the squad's outfits to anybody who looks like a Dropnaut, by a sum over their features. Put the
  // Bastion suits where that sum never lands by chance, and leave its normal range empty, which means the game's own
  // armour. Only a head number set below reaches a suit, and a helmet hides that number.
  const rows = Object.entries(api.getTable('OUTFITS')).filter(([, row]) => row.squad?.includes('dropnaut')).map(([key]) => key);
  const dealt = Object.values(await import(await bootUrl())).find(v => v && typeof v === 'object' && Array.isArray(v.dropnaut) &&
    v.dropnaut.length === rows.length && v.dropnaut.every(o => o?.G));
  if (!dealt) return api.warn('armour: this version of the game is not supported yet');
  const FIRST = 20, heads = {}, others = [], deck = new Array(7 * (FIRST + rows.length + 1)).fill(null);
  rows.forEach((key, i) => {
    if (!key.startsWith(api.id + ':')) return others.push(dealt.dropnaut[i]);
    heads[key] = FIRST + i;
    deck[7 * (FIRST + i)] = dealt.dropnaut[i];
  });
  if (others.length) for (let i = 0; i < 7 * FIRST; i++) deck[i] = others[i % others.length];
  dealt.dropnaut = deck;

  const suitFor = u => api.id + ':' + (u === guest ? 'citizen_folly' : groundForce(u) ? militiaStyle(u) : !team.has(u) ? townStyle(u) : u.role === 'leader' ? 'leader_' + leaderStyle(u) : isFemale(u) ? 'trooperF' : 'trooper');
  let team = new Set();                        // the player's own squad, by the last look at it

  // An easter egg: one grown colonist in each of the player's colonies is the author of this mod, in cap and hoodie.
  // The same colonist each visit where the game allows it. When somebody from the squad walks up they say thanks, once per
  // site, and after that one of the author's own recordings (sfx/voice/folly) at a time, all of them before any repeats.
  let guest = null, home = null;
  const thanked = new Set(), GAP = 30, LINES = [
    ['what_am_i_doing_here', 'What am I doing here?'],
    ['wrong_era', 'I\'m in the wrong era!'],
    ['my_timeline', 'Can you get me back to my timeline?'],
    ['ordering_food', 'Man, ordering food around here is a little odd.']];
  let left = [], quiet = 0;
  const here = u => u && !u.dead && !u.removed && u.side === 'friendly' && u.colonist && !u.kid && !u.isVehicle && u.look && u.body?.legL;
  function welcome(world) {
    const site = world.site?.id ?? null;
    if (home !== site) { home = site; guest = null; quiet = 0; }
    const now = world.time || 0;
    if (quiet > now + GAP) quiet = 0;                  // another campaign, with an earlier clock
    if (!guest || !(world.units || []).includes(guest)) {
      const all = (world.units || []).filter(u => here(u) && !u.promoted && !team.has(u));
      guest = all.find(u => u.name === FOLLY) || all.sort((a, b) => hash(a.cid ?? a.name) - hash(b.cid ?? b.name))[0] || null;
      if (guest) { Object.assign(guest, { name: FOLLY, ident: null, _keepName: true, noBaton: true }); if (/^f/.test(guest.voice || '')) guest.voice = 'm2'; }
    }
    if (!guest || guest.dead || guest.downed || guest.indoors || !guest.pos || now < quiet) return;
    for (const u of team) if (u?.pos && !u.dead && !u.away && Math.hypot(u.pos.x - guest.pos.x, u.pos.z - guest.pos.z) < 5) {
      const first = !thanked.has(site);
      quiet = now + (first ? 10 : GAP);
      if (first) {
        thanked.add(site);
        world.alert?.(FOLLY + ': Thank you for installing The Bastion. Hold the line!', 'info', 7);
        return;
      }
      if (!left.length) left = [...LINES];
      const [clip, words] = left.shift();
      api.playSound?.('thebastion_folly_' + clip, { vol: 1, x: guest.pos.x, z: guest.pos.z });
      world.alert?.(FOLLY + ': ' + words, 'info', 5);
      return;
    }
  }
  function dress(u, world) {
    const l = u?.look;
    if (!l || u.side !== 'friendly' || (team.has(u) && l.kind !== 'dropnaut')) return;
    const head = heads[suitFor(u)] || (u === guest && heads[api.id + ':' + townStyle(u)]);
    if (!head || (l.head === head && l.kind === 'dropnaut')) return;
    u.look = { ...l, kind: 'dropnaut', skin: 0, hair: 0, cloth: 0, tint: 0, head };
    if (!u.body || !u.mesh) return;
    rebuild(game, u, world);
    if (u.kid) u.mesh.scale.multiplyScalar(.75);     // the game makes its children this size
    return true;
  }

  let current = null;
  const inspect = world => {
    if (globalThis.__bastionArmour !== turn || !movingArms(game)) return;
    if (!world) return;
    team = new Set(world.squad || []);
    try { welcome(world); } catch { guest = null; }     // never let the easter egg stop the armour
    for (const u of team) dress(u, world);
    // A town can have a hundred people: a few at a time
    let few = 12;
    for (const u of world.units || []) if (!team.has(u) && u.body?.legL && !u.dead && few > 0 && dress(u, world)) few--;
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
