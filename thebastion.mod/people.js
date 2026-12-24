// Who is who: the named Drop Leaders, and whether a Dropnaut is male or female.
export const MALE_LEADERS = ['MortalFolly', 'Altius', 'Hesiod', 'Bexerk', 'Lord_Zhou', 'Lazy', 'Xeno', 'Yuki'];
export const FEMALE_LEADERS = ['Saturocat'];
export const FOLLY = 'MortalFollyGaming';          // easter egg: the author as a colonist (leader.js), not the Drop Leader MortalFolly
export const ROLES = ['leader', 'rifleman', 'gunner', 'medic', 'engineer', 'recon'];

// The game cuts "Spartan Leader" down to "S. Leader" at the space. This blank character is not a space to the game,
// so the name stays whole. font.ttf gives it the width of a normal space.
export const GAP = '\u2800';
export const SPARTAN = 'Spartan' + GAP + 'Leader';
const isSpartan = name => /^Spartan[\s\u2800]Leader/.test(String(name || ''));

// The game keeps no sex on a soldier. It picks the voice from the first name, so go by the same names.
const FEMALE = new Set(`Mara Lena Yuki Asha Dara Faye Hana Mina Oya Rhea Tamsin Vera Yara Anouk Darya Freya Ada Dasha Ilse
Nadia Sasha Tess Zara Kira Lina Maya Nia Sofia Ines Elif`.split(/\s+/));
const MALE = new Set(`Idris Tomas Dmitri Bram Cole Ezra Ilya Kofi Nils Udo Zeno Bastien Chidi Emeka Gael Jun Lior Sami Pax
Quill Xan Wren`.split(/\s+/));

export function hash(text) {
  let h = 2166136261;
  for (const c of String(text)) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}

// "Hesiod" and "Hesiod_II" are both Hesiod. "Yuki" alone is the leader; "Yuki Sato" is one of the game's soldiers.
const listed = (name, list) => list.find(l => name === l || String(name || '').startsWith(l + '_')) || null;
export const namedLeader = name => listed(name, MALE_LEADERS) || listed(name, FEMALE_LEADERS) || (isSpartan(name) ? SPARTAN : null);

export function isFemale(u) {
  if (listed(u?.name, MALE_LEADERS)) return false;
  if (listed(u?.name, FEMALE_LEADERS)) return true;
  // A Spartan Leader's name says nothing: go by the voice, then by the name they came aboard with (the game's "face").
  if (isSpartan(u?.name) && typeof u?.voice === 'string') return u.voice[0] === 'f';
  const first = String((isSpartan(u?.name) ? u?.face : u?.name) || '').trim().split(/\s+/)[0];
  if (FEMALE.has(first)) return true;
  if (MALE.has(first)) return false;
  if (typeof u?.voice === 'string') return u.voice[0] === 'f';
  return u?.ident?.sex === 'f';
}

// Which leader's armour and portrait this leader has. Each scheme belongs to its own name alone; anyone else is a
// Spartan Leader (an older save, or a name the player chose).
export function leaderStyle(u) {
  const name = namedLeader(u?.name);
  return name && name !== SPARTAN ? name.toLowerCase() : isFemale(u) ? 'spartan_f' : 'spartan_m';
}

// The leader name for this recruit. The same recruit always draws the same one, so the New Campaign screen and the
// campaign itself agree. Named leaders are one of a kind; Spartan Leaders are not.
export function dub(original, female, taken) {
  const h = hash(original), list = female ? FEMALE_LEADERS : MALE_LEADERS;
  if ((h >>> 12) % (list.length + 1)) for (let i = 0; i < list.length; i++) {
    const name = list[(h + i) % list.length];
    if (!taken.has(name)) return name;
  }
  // The game tells soldiers apart by name in places, so a second Spartan Leader carries an invisible mark.
  let name = SPARTAN;
  while (taken.has(name)) name += '\u200b';
  return name;
}

// The soldiers a colony hires at home: the game marks them as Ground Forces.
export const groundForce = u => !!u && !!u.groundForces && !u.civilian && !u.isVehicle;
export const militiaStyle = u => 'militia_' + (1 + (Number.isInteger(u.militiaIndex) && u.militiaIndex >= 0 ? u.militiaIndex : hash(u.name) >>> 5) % 4);

// Everyone else on the player's side who has a human body: citizens, colonists and rescued people in robes. Patrols,
// guards and aircrew wear the base game's armour (null: leave them alone). Hostile people keep the game's own look, so friend and foe stay easy to tell apart.
// Citizens' names are mostly nicknames, so half of those that say nothing are women.
const HERS = new Set('Etta Mags Lark Wren Ines Junia Nell Tilda Bess Hettie Opal Pearl Ruth Rosa June May Ivy Hazel Edie Dot Cass Cora Della Effie Flo Gwen Ida Josie Kit Lottie Maeve Nettie Olive Posy Roz Sal Tansy Una Vi Willa Marta Greta'.split(' '));
const woman = (u, n) => { const first = String(u.name || '').trim().split(/\s+/)[0]; return isFemale(u) || HERS.has(first) || !MALE.has(first) && !!(n & 64); };
export function townStyle(u) {
  if (!u?.look || u.side !== 'friendly' || u.isVehicle || u.isDrone || groundForce(u) || !['civ', 'dropnaut', 'militia'].includes(u.look.kind)) return null;
  // A colonist who trades places with a figure in the street gets a new look from the game, but keeps this number
  const n = (u.colonist && u.cid != null ? hash(u.cid) : u.look.seed ?? hash(u.name)) >>> 5;
  if (!u.civilian && !u.colonist) return null;
  const k = 1 + n % 4; return 'citizen_' + (woman(u, n) ? 'f' + k : 'm' + (u.kid && k % 2 === 0 ? k - 1 : k));   // no beards on children
}
