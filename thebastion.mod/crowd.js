// Robes for the crowd. Most of a large colony is not made of real soldiers' bodies: the game draws the rest as simple
// figures, some near the buildings (colony-crowd) and, since the late December 2026 update, many more along the streets
// (street-life). It also trades places between a street figure and a colonist. Dress those figures like the citizens in
// leader.js, so nobody changes clothes on the way. An older game has no street-life file: then only the first crowd is dressed.
import { hash } from './people.js';

const LINEN = [0xece6d8, 0xe4dccb, 0xf1ece0, 0xddd4c2], SASH = [0x9c1c24, 0x9c1c24, 0xb5852c, 0x2f6ea4, 0x6d8a3c, 0x59295f], LEATHER = 0x5a3a22;
const pick = (list, n) => list[n % list.length];

// The game's file names change with each update. Its main file names every other one.
async function chunk(name) {
  const seen = performance.getEntriesByType('resource').map(e => e.name).concat([...document.querySelectorAll('script[type="module"][src],link[rel="modulepreload"]')].map(e => e.src || e.href));
  const is = new RegExp('/assets/' + name + '-[\\w-]+\\.js(\\?|$)');
  const known = seen.find(url => is.test(url));
  if (known) return known;
  const boot = seen.find(url => /\/assets\/boot-[\w-]+\.js(\?|$)/.test(url));
  const file = boot && (await (await fetch(boot)).text()).match(new RegExp('\\./(' + name + '-[\\w-]+\\.js)'));
  return file ? new URL(file[1], boot).href : null;
}

// Figures near the buildings: the game has skirt and mantle shapes for one of its governments; the look says who wears which.
function nearRobe(look, seed) {
  const n = hash(seed), linen = pick(LINEN, n), sash = pick(SASH, n >>> 4), draped = (n >>> 8) % 3 > 0;
  return { ...look, bastion: true, shirt: linen, pants: linen, upper: draped ? linen : look.skin, fore: look.skin, cap: false, capCol: null, hs: null, garb: true, dress: 'theocracy',
    px: { skirt: [linen, .29, .9, .25], ...(draped ? { mantle: [sash, .95, 1, .95] } : { tie: [sash, 1.6, 1.1, 1] }) } };
}
// Figures along the streets.
function streetRobe(look, seed) {
  const n = hash(seed), linen = pick(LINEN, n), sash = pick(SASH, n >>> 4), fem = !!look.fem, draped = (n >>> 8) % 3 > 0;
  return { ...look, bastion: true, shirt: linen, pants: look.skin ?? LEATHER, upper: draped ? linen : look.skin, fore: look.skin, cap: false, capCol: null, hs: null, px: null, sport: false,
    dress: draped ? ['mantle'] : null, dressCol: draped ? sash : null, skirt: look.kid || (!fem && (n >>> 12) % 3 === 0) ? 'knee' : 'robe', skirtCol: linen,
    head: fem ? pick(['bun', 'long', 'side'], n >>> 16) : look.kid ? 'short' : pick(['short', 'beard', 'crop', 'beard'], n >>> 16) };
}

export async function robedCrowds(api) {
  const turn = globalThis.__bastionCrowds = {};
  const near = await chunk('colony-crowd'), street = await chunk('street-life');
  let crowdOf = null, streetOf = null, faults = 0;
  if (near) crowdOf = (await import(near)).crowdOf;
  if (street) streetOf = (await import(street))._street;
  if (typeof crowdOf !== 'function' && typeof streetOf !== 'function') return api.warn('crowd robes: this version of the game is not supported yet');

  function dressNear(crowd) {
    if (!crowd?.list || !crowd.meshes) return;
    if (crowd.dressed !== 'theocracy') { crowd.dress('theocracy'); for (const f of crowd.list) if (f.look) f.look.bastion = false; }
    for (const f of crowd.list) if (f.look && !f.look.bastion && f.state !== 'dead') { f.look = nearRobe(f.look, f.cid ?? f.key); crowd.paint(f); f.posed = false; }
  }
  function dressStreet(town) {
    if (!town?.look || !town.ready) return;
    for (let i = 0; i < town.N; i++) if (town.st[i] && town.look[i] && !town.look[i].bastion) {
      town.look[i] = streetRobe(town.look[i], (town.site || '') + i + ':' + town.stats.spawned);
      town.wearNow(i);
    }
  }
  const dress = () => {
    if (globalThis.__bastionCrowds !== turn || faults > 3) return;
    try { if (typeof crowdOf === 'function') dressNear(crowdOf()); if (typeof streetOf === 'function') dressStreet(streetOf()); }
    catch (error) { if (++faults > 3) api.warn('crowd robes: ' + error); }     // never stop the town for its clothes
  };
  api.registerSystem({ name: 'crowdRobes', every: 0.2, init: dress, update: dress });
}