// The songs themselves are plain data (music/manifest.json). This only deals with timing: when mods are turned on the
// game reloads and carries its title song straight over, before it has read any mod's music list, and then keeps
// playing that already open file. So close any song that is still open on the wrong file; the game reopens it at once.
export async function rightSongs(api) {
  const boot = performance.getEntriesByType('resource').map(e => e.name)
    .concat([...document.querySelectorAll('script[type="module"][src],link[rel="modulepreload"]')].map(e => e.src || e.href))
    .find(u => /\/assets\/boot-[\w-]+\.js(\?|$)/.test(u));
  const parts = boot ? Object.values(await import(boot)).filter(p => p && typeof p === 'object') : [];
  const player = parts.find(p => p.music?.tracks && typeof p.music.track === 'function')?.music || globalThis.__audio?._music;
  const sound = parts.find(p => p.bank && p.bus && p.buffers instanceof Map);
  if (!player || !sound) return api.warn('music: this version of the game is not supported yet; restart the game to hear the new songs');

  const turn = globalThis.__bastionMusic = {};
  function check() {
    for (const [name, track] of Object.entries(player.tracks)) {
      const song = sound.bank[name];
      if (!track?.el || !song?.dir?.startsWith(api.url)) continue;
      if (track.el.src.startsWith(song.dir) && track.el.src.endsWith('/' + song.file)) continue;
      track.el.pause();
      track.gain?.disconnect();
      track.el = track.gain = null;
      track.cur = 0;
      track.failed = false;
    }
  }
  check();
  const timer = setInterval(() => {
    if (globalThis.__bastionMusic !== turn) return clearInterval(timer);
    try { check(); } catch { /* try again next time */ }
  }, 500);
}
