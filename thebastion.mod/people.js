// Who is who: the named Drop Leaders, and whether a Dropnaut is a man or a woman.
export const LEADERS = ['MortalFolly', 'Altius', 'Hesiod', 'Bexerk', 'Lord_Zhou', 'Lazy', 'Xeno', 'Yuki'];
export const ROLES = ['leader', 'rifleman', 'gunner', 'medic', 'engineer', 'recon'];

// The game keeps no sex on a soldier. It picks the voice from the first name, so go by the same names.
const WOMEN = new Set(`Mara Lena Yuki Asha Dara Faye Hana Mina Oya Rhea Tamsin Vera Yara Anouk Darya Freya Ada Dasha Ilse
Nadia Sasha Tess Zara Kira Lina Maya Nia Sofia Ines Elif`.split(/\s+/));
const MEN = new Set(`Idris Tomas Dmitri Bram Cole Ezra Ilya Kofi Nils Udo Zeno Bastien Chidi Emeka Gael Jun Lior Sami Pax
Quill Xan Wren`.split(/\s+/));

export function hash(text) {
  let h = 2166136261;
  for (const c of String(text)) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}

// "Hesiod" and "Hesiod_II" are both Hesiod. "Yuki" alone is the leader; "Yuki Sato" is one of the game's women.
export const namedLeader = name => LEADERS.find(l => name === l || String(name || '').startsWith(l + '_')) || null;

export function isWoman(u) {
  if (namedLeader(u?.name)) return false;
  const first = String(u?.name || '').trim().split(/\s+/)[0];
  if (WOMEN.has(first)) return true;
  if (MEN.has(first)) return false;
  if (typeof u?.voice === 'string') return u.voice[0] === 'f';
  return u?.ident?.sex === 'f';
}

// Which leader's armour and portrait this leader has. Each scheme belongs to its own name alone; a man with any other
// name (an older save, or a rename) wears the standard gold-bronze suit.
export function leaderStyle(u) {
  if (isWoman(u)) return 'heroine';
  return (namedLeader(u?.name) || LEADERS[0]).toLowerCase();
}

const NUMERALS = ['', '_II', '_III', '_IV', '_V', '_VI', '_VII', '_VIII'];
// The leader name for this recruit that nobody in "taken" has yet. The same recruit always draws the same name,
// so the New Campaign screen and the campaign itself agree.
export function dub(original, taken) {
  const start = hash(original);
  for (const numeral of NUMERALS) for (let i = 0; i < LEADERS.length; i++) {
    const name = LEADERS[(start + i) % LEADERS.length] + numeral;
    if (!taken.has(name)) return name;
  }
  return original;
}
