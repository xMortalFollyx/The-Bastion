// Portraits: the Bastion helmet for the squad, the Spartan of the same name for each Drop Leader. The recruit and
// equipment windows also show a full figure, which here is the soldier's own suit holding the chosen gun.
import { FEMALE_LEADERS, MALE_LEADERS, ROLES, isFemale, leaderStyle } from './people.js';
import { onCards, promised } from './names.js';

export function spartanPortraits(api) {
  const url = file => 'url("' + api.url + 'portraits/' + file + '.png")';
  const troops = ROLES.filter(r => r !== 'leader'), leaders = [...[...MALE_LEADERS, ...FEMALE_LEADERS].map(l => l.toLowerCase()), 'spartan_m', 'spartan_f'];
  const styles = [...troops.map(r => [r, r]), ...leaders.map(l => ['leader-' + l, 'leader-' + l])];
  document.getElementById('bastion-portraits')?.remove();
  const css = document.createElement('style');
  css.id = 'bastion-portraits';
  css.textContent = styles.map(([key, file]) =>
    `canvas[data-bastion="${key}"]{object-position:-9999px 0!important;background:${url(file)} center/cover no-repeat!important}` +
    // The frame behind a large portrait holds the same picture, so nothing else shows while the game swaps its own.
    `\n.dz-art[data-bastion="${key}"]{background:${url(file)} 50% 30%/cover no-repeat}` +
    `\n[data-bastion="${key}"]>img.dz-art__i{content:${url(file)};object-position:50% 30%}`).join('\n') +
    // Some leader names are longer than the soldier panel's title leaves room for.
    '\n.dz-chead:has([data-bastion^="leader-"]) .dz-name{font:600 18px "Barlow Condensed",sans-serif;letter-spacing:0}' +
    '\n.dz-chead:has([data-bastion^="leader-spartan"]) .dz-name{font:600 15px "Barlow Condensed",sans-serif!important;letter-spacing:0!important}';
  // Full figures. A gun is a layer of its own, drawn to sit in every suit's hands.
  const figure = file => 'url("' + api.url + 'figures/' + file + '.webp")';
  css.textContent += '\ncanvas[data-tb-figure]{object-position:-9999px 0!important;background:var(--tb-gun,none) center/contain no-repeat,var(--tb-suit) center/contain no-repeat!important;image-rendering:auto!important}';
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
  const table = api.getTable('WDEF');
  const BY_CLASS = { rifle: 'Rifle', smg: 'Smg', mg: 'Mg', marksman: 'Marksman', shotgun: 'Shotgun', launcher: 'Launcher', pistol: 'Revolver', energy: 'PulseRifle', flamer: 'FlakGun' };
  const GUNS = /^wpn(Rifle|Smg|Mg|Marksman|Shotgun|Launcher|Carbine|Bullpup|BattleRifle|Dmr|MachinePistol|Pdw|AutoShotgun|DoubleBarrel|Lmg|Hmg|AntiMateriel|Revolver|FlakGun|PulseRifle)$/;
  const gunFor = key => { const w = table[key]; return GUNS.exec(w?.prop || '')?.[1] || BY_CLASS[w?.cls] || ''; };
  // "rifle:0:1:none:…:leader:Tomas Reyes": the gun first, the class and the person last.
  const dress = el => {
    const key = el.dataset.loDoll || '', [, role, face] = /:([a-z]+):([^:]*)$/i.exec(key) || [];
    const u = (game?.squad || []).find(s => s && s.role === role && (s.face || s.name) === face);
    let suit = '';
    if (ROLES.includes(role) && !u?.militia && !u?.groundForces) {
      const who = u || { name: promised.get(face) || face, face, role };
      suit = role === 'leader' ? 'leader_' + leaderStyle(who) : isFemale(who) ? 'trooperF' : 'trooper';
    }
    if ((el.dataset.tbFigure || '') === suit + '|' + key) return;
    if (!suit) { delete el.dataset.tbFigure; return; }
    const gun = gunFor(key.split(':')[0]);
    el.style.setProperty('--tb-suit', figure(suit));
    el.style.setProperty('--tb-gun', gun ? figure('gun-' + gun) : 'none');
    el.dataset.tbFigure = suit + '|' + key;
  };
  const paint = () => {
    for (const el of document.querySelectorAll('canvas[data-portrait]')) mark(el, styleFor(el.dataset.portrait));
    for (const el of document.querySelectorAll('[data-portrait-art]')) mark(el, styleFor(el.dataset.portraitArt));
    for (const el of document.querySelectorAll('canvas[data-lo-doll]')) dress(el);
  };
  // names.js calls this right after it settles the names, before the browser draws, so the game's own pictures never show.
  onCards(paint);
  // Have the pictures ready before a window needs them.
  const ready = globalThis.__bastionPictures = [];
  for (const file of [...styles.map(([, f]) => 'portraits/' + f + '.png'), ...leaders.map(l => 'figures/leader_' + l + '.webp'), 'figures/trooper.webp', 'figures/trooperF.webp']) {
    const img = new Image(); img.src = api.url + file; img.decode?.().catch(() => {}); ready.push(img);
  }
  api.registerSystem({ name: 'portraits', every: 0.5, init(g) { game = g; paint(); }, update(g) { game = g; paint(); } });
}
