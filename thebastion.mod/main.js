// The Bastion. Looks, sound and two changes to combat: out of ammunition, Dropnauts draw a sword (spatha.js), and a colony's
// Ground Forces start with a spear and shield (militia.js).
import { bastionArmour } from './leader.js';
import { robedCrowds } from './crowd.js';
import { leaderNames } from './names.js';
import { spartanPortraits } from './portraits.js';
import { spathas } from './spatha.js';
import { freeHands } from './hands.js';
import { hoplites } from './militia.js';
import { bastionKestrel, rowers } from './kestrel.js';
import { bastionKite } from './kite.js';
import { bastionFleet } from './fleet.js';
import { volleys } from './volley.js';
import { bastionPods } from './pods.js';
import { bastionBulwark } from './bulwark.js';
import { bastionStructures } from './structures.js';
import { bastionVehicles } from './vehicles.js';
import { bastionTitle } from './title.js';
import { bastionUI } from './ui.js';
import { rightSongs } from './music.js';

export default async function setup(api) {
  if (typeof document === 'undefined' || !document.body) return;
  // Each part stands alone, so a game update that breaks one leaves the others working.
  const parts = { title: bastionTitle, ui: bastionUI, names: leaderNames, armour: bastionArmour, crowd: robedCrowds, portraits: spartanPortraits, spatha: spathas, militia: hoplites, hands: freeHands, kestrel: bastionKestrel, kite: bastionKite, fleet: bastionFleet, volley: volleys, rowers, bulwark: bastionBulwark, structures: bastionStructures, vehicles: bastionVehicles, pods: bastionPods, music: rightSongs };
  for (const [name, run] of Object.entries(parts)) {
    try { await run(api); } catch (error) { api.warn(name + ': ' + error); }
  }
}
