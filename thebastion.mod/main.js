// The Bastion. Looks, sound and one change to combat: out of ammunition, Dropnauts draw a sword (spatha.js).
import { bastionArmour } from './leader.js';
import { leaderNames } from './names.js';
import { spartanPortraits } from './portraits.js';
import { spathas } from './spatha.js';
import { bastionKestrel } from './kestrel.js';
import { bastionBulwark } from './bulwark.js';
import { bastionStructures } from './structures.js';
import { bastionTitle } from './title.js';
import { bastionUI } from './ui.js';
import { rightSongs } from './music.js';

export default async function setup(api) {
  if (typeof document === 'undefined' || !document.body) return;
  // Each part stands alone, so a game update that breaks one leaves the others working.
  const parts = { title: bastionTitle, ui: bastionUI, names: leaderNames, armour: bastionArmour, portraits: spartanPortraits, spatha: spathas, kestrel: bastionKestrel, bulwark: bastionBulwark, structures: bastionStructures, music: rightSongs };
  for (const [name, run] of Object.entries(parts)) {
    try { await run(api); } catch (error) { api.warn(name + ': ' + error); }
  }
}
