// Dropnauts who are called away from a salvage or ore claim in the middle of a swing can be left running about with the digging
// pick in their hands instead of their gun. The game moves the swing on with every step of the work, so a swing that has stood
// still for a moment means the work is over: take the pick away.
const LEFT = .6; // seconds
export function freeHands(api) {
  const turn = globalThis.__bastionHands = {}, seen = new WeakMap();
  api.registerSystem({ name: 'hands', every: .2, update(game) {
    if (globalThis.__bastionHands !== turn || !game) return;
    for (const list of [game.squad, game.units]) for (const u of list || []) {
      if (u?.toolSwing == null) continue;
      const last = seen.get(u);
      if (!last || last.swing !== u.toolSwing || last.t > game.time) seen.set(u, { swing: u.toolSwing, t: game.time });
      else if (game.time - last.t > LEFT) { u.toolSwing = null; seen.delete(u); if (u._toolG) u._toolG.visible = false; }
    }
  } });
}
