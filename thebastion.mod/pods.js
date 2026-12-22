// The drop pods Dropnauts ride down in, the supply and escape pods, and the garden beds: the game places these itself, by name,
// so each is swapped for the Bastion's own as it appears. So are the lamps, whose light the game only places right for its own models.
import { CARTS, LAMPS, LOOSE } from './structure-list.js';

export async function bastionPods(api) {
  const urls = [...document.querySelectorAll('script[type="module"][src],link[rel="modulepreload"]')].map(e => e.src || e.href).concat(performance.getEntriesByType('resource').map(e => e.name));
  const boot = urls.find(u => /\/assets\/boot-[\w-]+\.js(\?|$)/.test(u));
  const forge = boot && Object.values(await import(boot)).find(p => p && typeof p === 'object' && typeof p.propMesh === 'function' && typeof p.isForged === 'function' && typeof p.registerRecipe === 'function');
  if (!forge) return api.warn('drop pods: this version of the game is not supported yet; they keep their own look');
  const known = [...LOOSE, ...CARTS], turn = globalThis.__bastionPods = {}, live = () => globalThis.__bastionPods === turn, ours = id => api.id + ':' + id;
  const ready = id => { if (forge.isForged(ours(id))) return true; forge.propMesh(ours(id)); return false; };   // asking for it has it built

  function swap(group) {
    const id = group?.userData?.propId || group?.children?.[0]?.name?.replace(/^prop:/, ''); if (!known.includes(id)) return;
    let mine = group.userData.bastion;
    if (!mine) {
      const old = group.children[0]; if (!old || group.userData.glbReady || !ready(id)) return;
      mine = group.userData.bastion = forge.propMesh(ours(id));
      mine.scale.copy(old.scale); mine.castShadow = mine.receiveShadow = true; group.add(mine);
    }
    for (const c of group.children) c.visible = c === mine;
  }
  const seek = (o, deep) => { if (!o) return; if (CARTS.includes(o.userData?.propId)) return swap(o); if (deep) for (const c of o.children) seek(c, deep - 1); };
  // On the way down the game draws a plain barrel.
  function falling(mesh, id) {
    if (!mesh?.isMesh || mesh.userData.bastion || !ready(id)) return;
    const pod = forge.propMesh(ours(id)), from = pod.isMesh ? pod : pod.children?.find(c => c.isMesh); if (!from) return;
    mesh.geometry = from.geometry; mesh.material = from.material; mesh.userData.bastion = true;
  }
  const KIND = { supply: 'dropPod', ammoPod: 'dropPod', reinforce: 'dropEscapePod' };
  function update(game) {
    if (!live() || !game) return;
    for (const p of game.__pods?.falling || []) falling(p.mesh, 'assaultDropPod');
    for (const p of game.__pods?.landed || []) swap(p.holder);
    for (const p of game.__orb?.pods || []) p.holder ? swap(p.holder) : falling(p.mesh, KIND[p.kind] || 'dropPod');
    if (game.__pods?.pick) ready('assaultDropPod');
    // The ambulance's model sits a level or two inside the vehicle
    for (const list of [game.vehicles, game._litV]) for (const v of list || []) if (CARTS.includes(v?.def?.prop)) seek(v.mesh || v.g, 3);
    for (const s of game.fob?.structures || []) if (LAMPS.includes(s.kind)) swap(s.g); else if (s.kind === 'garden') for (const c of (s.g || s.mesh)?.children || []) swap(c);
  }
  api.registerSystem({ name: 'pods', init(game) { if (live()) for (const id of LOOSE.slice(0, 2)) ready(id); update(game); }, update });
}
