// Everyone who leads a drop takes a leader's name. Everyone else keeps the game's names.
import { GAP, dub, hash, isFemale, namedLeader } from './people.js';

// Names given on the New Campaign and recruit screens, before the soldier exists: original name -> leader name.
export const promised = new Map();

// What else to put right whenever a window with soldiers in it changes (the portraits).
let after = null;
export const onCards = run => { after = run; };

function fitGap(api) {
  // The browser only mixes fonts whose weight and style match, so shadow each of the game's faces.
  const done = new Set();
  for (const f of [...document.fonts]) {
    const family = f.family.replace(/["']/g, ''), key = [family, f.weight, f.style, f.stretch].join();
    if (done.has(key)) continue;
    done.add(key);
    const face = new FontFace(family, 'url("' + api.url + 'font.ttf")',
      { unicodeRange: 'U+' + GAP.codePointAt(0).toString(16), weight: f.weight, style: f.style, stretch: f.stretch });
    document.fonts.add(face);
    face.load().catch(() => {});
  }
}

export function leaderNames(api) {
  fitGap(api);
  // Only campaigns started with this mod are renamed. Each leader is named once, so a player's own rename stays.
  const key = api.registerCampaignField('leaders', c => ({ on: !(c?.time > 60), named: {} }));
  const mine = c => !!c?.[key]?.on;

  let current = null;
  const enlist = game => {
    const c = game?.campaign, squad = game?.squad || [];
    for (const u of squad) {
      if (!u || u.role !== 'leader' || u.militia || u.groundForces || u.civilian) continue;
      const female = isFemale(u), named = mine(c) ? c[key].named ||= {} : null, was = named?.[u.id];
      // Version 1.0 left female leaders with the game's names (true); name those too, unless the player already has.
      if (named && u.id != null && (!was || (was === true && female && !u.face))) {
        if (!namedLeader(u.name)) {
          u.face ??= u.name;
          u.name = dub(u.name, female, new Set(squad.map(s => s?.name)));
        }
      }
      if (named && u.id != null) named[u.id] = female ? 'f' : 'm';
      // Leader names tell the game nothing about the voice (it takes "Yuki" for female), so settle it here.
      if (namedLeader(u.name) && !(female ? /^f[1-4]$/ : /^m[1-4]$/).test(u.voice || ''))
        u.voice = (female ? 'f' : 'm') + (1 + hash(u.face || u.name) % 4);
    }
  };
  api.registerSystem({ name: 'names', every: 0.25,
    init(game) { current = game; enlist(game); },
    update(game) { current = game; enlist(game); }
  });
  // Game time stands still during the opening briefing, so check by the clock as well.
  const turn = globalThis.__bastionNames = {};
  const timer = setInterval(() => {
    if (globalThis.__bastionNames !== turn) return clearInterval(timer);
    try { if (current) enlist(current); } catch { /* between campaigns */ }
  }, 250);

  // The crew list and the recruit window print names before the soldier exists. Each portrait beside them carries
  // the full name and class, as "c:Tomas Reyes:leader".
  const rename = (cards, taken) => {
    for (const card of cards) {
      const [, name, role] = (card.querySelector('[data-portrait^="c:"]')?.dataset.portrait || '').split(':');
      if (!name || role !== 'leader') continue;
      const leader = dub(name, isFemale({ name }), taken);
      taken.add(leader);
      promised.set(name, leader);
      const brief = name.replace(/^(\S)\S*\s+/, '$1. ');
      const walk = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode());) {
        const text = n.nodeValue.replaceAll(name, leader).replaceAll(brief, leader);
        if (text !== n.nodeValue) n.nodeValue = text;
      }
    }
  };
  // This runs as soon as the page changes and before the browser draws it. Any later and the game's own name and
  // picture would show for a moment each time it refreshes a window, which it does several times a second.
  const CARD = '.rc-desk,.rc-cand,.rc-card,.dz,.m-crew,.lo', FACE = '[data-portrait],[data-portrait-art],[data-lo-doll]';
  const touches = r => {
    const el = r.target.nodeType === 1 ? r.target : r.target.parentElement;
    if (r.type === 'attributes' || el?.closest(CARD)) return true;
    for (const n of r.addedNodes) if (n.nodeType === 1 && (n.matches(FACE) || n.querySelector(FACE))) return true;
    return false;
  };
  const settle = () => {
    rename(document.querySelectorAll('.m-crew .dz-row'), new Set());
    if (mine(current?.campaign)) {
      const cards = new Set([...document.querySelectorAll('[data-portrait^="c:"]')]
        .map(p => p.closest('.rc-desk, .rc-cand, .rc-card, .dz')).filter(card => card && !card.closest('.m-crew')));
      // Every window showing this recruit must agree, so each starts from the same squad list.
      for (const card of cards) rename([card], new Set((current.squad || []).map(u => u?.name)));
    }
    after?.();
  };
  const watcher = new MutationObserver(records => {
    if (globalThis.__bastionNames !== turn) return watcher.disconnect();
    if (!records.some(touches)) return;
    settle();
    watcher.takeRecords(); // our own changes need no second look
  });
  watcher.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true,
    attributeFilter: ['data-portrait', 'data-portrait-art', 'data-lo-doll', 'data-bastion', 'data-tb-figure'] });
  settle();
}
