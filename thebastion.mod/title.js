// The Bastion title screen: the leaders stand guard on an orbital acropolis, under the emblem, as drop pods come down.
// Pictures, colours and lettering only: every button works and sits where it did.
export function bastionTitle(api) {
  const url = file => 'url("' + api.url + 'title/' + file + '")';
  const home = 'body.menu-title #menu.menu-root.title';
  document.getElementById('tb-title-css')?.remove();
  document.getElementById('tb-title')?.remove();

  // A Greek key band, in place of the hazard stripe.
  const key = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="28" height="16" viewBox="0 0 28 16">' +
    '<path d="M0 14.5h23.5v-11H8v7h8.500V7" fill="none" stroke="#e6bd4c" stroke-width="2"/><path d="M23 14.500h5M0 1h28" stroke="#e6bd4c" stroke-width="2"/></svg>');
  const style = document.createElement('style');
  style.id = 'tb-title-css';
  style.textContent = `
#tb-title{position:fixed;inset:0;z-index:calc(var(--z-menu) - 1);display:none;overflow:hidden;pointer-events:none;background:#07080f}
body.menu-title #tb-title{display:block}
/* One 16:9 picture that always covers the window and keeps the leaders' feet in view. */
#tb-title .tb-in{position:absolute;left:50%;bottom:0;width:max(100vw,177.78vh);aspect-ratio:16/9;transform:translateX(-50%)}
#tb-title .tb-in>*{position:absolute}
#tb-title .tb-space,#tb-title .tb-men{inset:0;background:center/100% 100% no-repeat}
#tb-title .tb-space{background-image:${url('space.webp')}}
#tb-title .tb-men{background-image:${url('phalanx.webp')}}
#tb-title .tb-eye{width:13%;height:13%;margin:-3.6% 0 0 -6.5%;border-radius:50%;background:radial-gradient(closest-side,#ff5a3ccc 0,#ff2a1a80 30%,#ff140c2b 60%,#ff140c00);will-change:opacity;animation:tb-eye 5.500s ease-in-out infinite}
@keyframes tb-eye{0%,100%{opacity:.30}46%{opacity:.95}52%{opacity:.80}58%{opacity:1}}
#tb-title .tb-pod{aspect-ratio:120/520;background:${url('pod.svg')} center/contain no-repeat;opacity:0;animation:tb-pod linear infinite;will-change:transform,opacity}
@keyframes tb-pod{0%{transform:translate(0,0) rotate(var(--tb-tilt));opacity:0}7%{opacity:1}78%{opacity:1}100%{transform:translate(var(--tb-dx),var(--tb-dy)) rotate(var(--tb-tilt));opacity:0}}
#tb-title .tb-ash{width:.5%;aspect-ratio:1;background:radial-gradient(closest-side,#ffdf9a,#ff7a22 45%,#ff6a2200);opacity:0;animation:tb-ash linear infinite;will-change:transform,opacity}
@keyframes tb-ash{0%{transform:none;opacity:0}15%{opacity:.9}70%{opacity:.6}100%{transform:translate(var(--tb-dx),-34vh);opacity:0}}
${home}.home{background:linear-gradient(90deg,#06080ff2 0,#070a13d9 20%,#080b1580 34%,#080b1500 50%)}
${home}:not(.home){background:#06080fd1}
${home} .m-word{width:max-content}
/* The emblem's own lettering stands in for the title text, which stays in the page for screen readers. */
${home} .m-word .m-logo{position:relative;height:calc(min(104px,11.5vh) + 54px);width:calc(min(104px,11.5vh)*2.994);overflow:hidden;font-size:0!important;color:transparent;text-shadow:none;background:${url('wordmark.webp')} 0 22px/auto min(104px,11.5vh) no-repeat}
${home} .m-word .m-logo::before{content:"THE";position:absolute;left:4px;top:0;font:700 19px/20px var(--font-head);letter-spacing:.42em;color:#e8edf5}
/* Whose game this is, in the lettering and gold of the game's own logo. */
${home} .m-word .m-logo::after{content:"A DROPNAUTS MOD";position:absolute;left:3px;bottom:0;font:900 28px/28px var(--font-display);letter-spacing:.035em;color:var(--accent);text-shadow:0 2px 0 #05060b;white-space:nowrap}
${home} .m-word .m-haz{height:16px;margin:9px 0 9px;opacity:1;background:url("${key}") 0 0/28px 16px repeat-x}
${home} .m-word .m-tag{color:#e6bd4c}
/* The mod's version, from mod.json. */
${home} .m-word .m-tag::after{content:var(--tb-version,"");color:#e8edf5}
${home} .m-btn:not(:disabled) i{color:#c9973a}
${home} .m-btn:not(:disabled):is(:hover,:focus-visible){color:#fff;background:linear-gradient(90deg,#b0101ad9,#b0101a59 60%,#b0101a00)}
${home} .m-btn:not(:disabled):is(:hover,:focus-visible) i{color:#ffe09a}
/* Nothing moves behind the other screens (New Campaign, Settings, Mods...), so typing and clicking stay quick there. */
body.menu-title:not(.menu-home) #tb-title .tb-pod,body.menu-title:not(.menu-home) #tb-title .tb-ash{animation:none}
body.menu-title:not(.menu-home) #tb-title .tb-eye{animation:none;opacity:.6;will-change:auto}
@media (prefers-reduced-motion:reduce){#tb-title .tb-pod,#tb-title .tb-ash{display:none}#tb-title .tb-eye{animation:none;opacity:.6}}
`;
  document.head.append(style);
  fetch(api.url + 'mod.json').then(r => r.json()).then(({ version }) => {
    if (/^[\d.]+$/.test(version)) document.documentElement.style.setProperty('--tb-version', '" · V' + version + '"');
  }).catch(() => {});

  const scene = document.createElement('div');
  scene.id = 'tb-title';
  scene.setAttribute('aria-hidden', 'true');
  const inner = scene.appendChild(document.createElement('div'));
  inner.className = 'tb-in';
  const put = (cls, css = '') => { const e = document.createElement('div'); e.className = cls; e.style.cssText = css; inner.append(e); };
  put('tb-space');
  for (const [x, y] of [[59.5, 45.3], [67.5, 45.1]]) put('tb-eye', `left:${x}%;top:${y}%`);
  // left %, top %, width %, drift in vw and vh, tilt, seconds, head start. They pass behind the leaders.
  for (const [x, y, w, dx, dy, r, t, s] of [[47, -26, 1.9, -9, 92, 6, 9, 3], [87, -24, 1.3, -6, 84, 4, 12, 8], [38, -20, .9, -4, 74, 3, 15, 5], [76, -18, .7, -3, 70, 2.5, 19, 16], [54, -16, .6, -2, 66, 2, 22, 12]])
    put('tb-pod', `left:${x}%;top:${y}%;width:${w}%;--tb-dx:${dx}vw;--tb-dy:${dy}vh;--tb-tilt:${r}deg;animation-duration:${t}s;animation-delay:-${s}s`);
  put('tb-men');
  for (let i = 0; i < 8; i++) {
    const n = k => ((i * 73 + k * 37) % 101) / 101;
    put('tb-ash', `left:${34 + n(1) * 65}%;top:${72 + n(2) * 24}%;--tb-dx:${(n(3) * 8 - 4).toFixed(1)}vw;animation-duration:${(7 + n(4) * 8).toFixed(1)}s;animation-delay:-${(n(5) * 14).toFixed(1)}s`);
  }
  document.body.append(scene);
  restHiddenBackdrop(scene);
}

// The game goes on drawing its own 3D title scene underneath, where nobody can see it, and that slows the menu down.
// While this picture covers it, skip that drawing. Everything else, and every other screen, draws as before.
function restHiddenBackdrop(scene) {
  const turn = globalThis.__bastionTitle = {};
  const covered = () => globalThis.__bastionTitle === turn && document.body.classList.contains('menu-title') &&
    scene.isConnected && scene.offsetWidth > 0;
  let shown = 0;
  const timer = setInterval(() => {
    if (globalThis.__bastionTitle !== turn) return clearInterval(timer);
    const painter = globalThis.__director?.pr;
    if (!painter?.renderView) return;
    // Give the game a few seconds to finish preparing its graphics first.
    if (!covered() || ++shown < 8) return;
    clearInterval(timer);
    const draw = painter.renderView;
    painter.renderView = function (...args) {
      if (covered()) return;
      return draw.apply(this, args);
    };
  }, 500);
}
