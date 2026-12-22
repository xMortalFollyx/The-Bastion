// Portraits: the Bastion helmet for the squad, the Spartan of the same name for each Drop Leader.
import { FEMALE_LEADERS, MALE_LEADERS, ROLES, leaderStyle } from './people.js';
import { promised } from './names.js';

export function spartanPortraits(api) {
  const url = file => 'url("' + api.url + 'portraits/' + file + '.png")';
  const troops = ROLES.filter(r => r !== 'leader'), leaders = [...[...MALE_LEADERS, ...FEMALE_LEADERS].map(l => l.toLowerCase()), 'spartan_m', 'spartan_f'];
  const styles = [...troops.map(r => [r, r]), ...leaders.map(l => ['leader-' + l, 'leader-' + l])];
  document.getElementById('bastion-portraits')?.remove();
  const css = document.createElement('style');
  css.id = 'bastion-portraits';
  css.textContent = styles.map(([key, file]) =>
    `canvas[data-bastion="${key}"]{object-position:-9999px 0!important;background:${url(file)} center/cover no-repeat!important}` +
    `\n[data-bastion="${key}"]>img.dz-art__i{content:${url(file)};object-position:50% 30%}`).join('\n') +
    // Some leader names are longer than the soldier panel's title leaves room for.
    '\n.dz-chead:has([data-bastion^="leader-"]) .dz-name{font:600 18px "Barlow Condensed",sans-serif;letter-spacing:0}' +
    '\n.dz-chead:has([data-bastion^="leader-spartan"]) .dz-name{font:600 15px "Barlow Condensed",sans-serif!important;letter-spacing:0!important}';
  document.head.append(css);

  let game = null;
  const styleFor = id => {
    let u;
    if (id[0] === 'c') {
      const [, name, role] = id.split(':');
      u = { name: promised.get(name) || name, face: name, role };
    } else u = game?.squad?.find(s => s && 'u' + s.id === id);
    // Ground Forces and militia share these small pictures and keep the game's own.
    if (!u || u.militia || u.groundForces || u.civilian || !ROLES.includes(u.role)) return '';
    return u.role === 'leader' ? 'leader-' + leaderStyle(u) : u.role;
  };
  const mark = (el, style) => { if ((el.dataset.bastion || '') !== style) { if (style) el.dataset.bastion = style; else delete el.dataset.bastion; } };
  const paint = () => {
    for (const el of document.querySelectorAll('canvas[data-portrait]')) mark(el, styleFor(el.dataset.portrait));
    for (const el of document.querySelectorAll('[data-portrait-art]')) mark(el, styleFor(el.dataset.portraitArt));
  };
  const turn = globalThis.__bastionPortraits = {};
  let queued = false;
  new MutationObserver(() => {
    if (queued || globalThis.__bastionPortraits !== turn) return;
    queued = true;
    // Two frames: names.js settles a recruit's leader name in the first.
    requestAnimationFrame(() => requestAnimationFrame(() => { queued = false; paint(); }));
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-portrait', 'data-portrait-art'] });
  api.registerSystem({ name: 'portraits', every: 0.5, init(g) { game = g; paint(); }, update(g) { game = g; paint(); } });
}
