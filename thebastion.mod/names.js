// Men who lead a drop take one of the eight leader names. Women leaders and everyone else keep the game's names.
import { dub, hash, isWoman, namedLeader } from './people.js';

// Names given on the New Campaign and recruit screens, before the soldier exists: original name -> leader name.
export const promised = new Map();

export function leaderNames(api) {
  // Only campaigns started with this mod are renamed. Each leader is named once, so a player's own rename stays.
  const key = api.registerCampaignField('leaders', c => ({ on: !(c?.time > 60), named: {} }));
  const mine = c => !!c?.[key]?.on;

  let current = null;
  const enlist = game => {
    const c = game?.campaign, squad = game?.squad || [];
    for (const u of squad) {
      if (!u || u.role !== 'leader' || u.militia || u.groundForces || u.civilian) continue;
      if (mine(c) && u.id != null && !(c[key].named ||= {})[u.id]) {
        if (!isWoman(u) && !namedLeader(u.name)) {
          u.face ??= u.name;
          u.name = dub(u.name, new Set(squad.map(s => s?.name)));
        }
        c[key].named[u.id] = true;
      }
      // The game would give "Yuki" a woman's voice, and might guess for the other names.
      if (namedLeader(u.name) && !/^m[1-4]$/.test(u.voice || '')) u.voice = 'm' + (1 + hash(u.name) % 4);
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
      if (!name || role !== 'leader' || isWoman({ name })) continue;
      const leader = dub(name, taken);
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
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (globalThis.__bastionNames !== turn) return;
      rename(document.querySelectorAll('.m-crew .dz-row'), new Set());
      if (!mine(current?.campaign)) return;
      const cards = new Set([...document.querySelectorAll('[data-portrait^="c:"]')]
        .map(p => p.closest('.rc-desk, .rc-cand, .rc-card, .dz')).filter(card => card && !card.closest('.m-crew')));
      // Every window showing this recruit must agree, so each starts from the same squad list.
      for (const card of cards) rename([card], new Set((current.squad || []).map(u => u?.name)));
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
