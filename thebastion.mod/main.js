// The Bastion. Looks and sound only: nothing here changes combat, prices or saves' balance.
import { bastionArmour } from './leader.js';
import { leaderNames } from './names.js';
import { spartanPortraits } from './portraits.js';
import { bastionTitle } from './title.js';
import { rightSongs } from './music.js';

export default async function setup(api) {
  if (typeof document === 'undefined' || !document.body) return;
  // Each part stands alone, so a game update that breaks one leaves the others working.
  const parts = { title: bastionTitle, names: leaderNames, armour: bastionArmour, portraits: spartanPortraits, music: rightSongs };
  for (const [name, run] of Object.entries(parts)) {
    try { await run(api); } catch (error) { api.warn(name + ': ' + error); }
  }
}
