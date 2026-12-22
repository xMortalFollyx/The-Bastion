# The Bastion - A DROPNAUTS mod

Your Dropnauts become spacefaring Spartans, and fight like them: out of ammunition, they draw a sword and charge. Guns,
equipment, classes, health and prices are the base game's own.

![Title screen](docs/title.jpg)
![Squad in game](docs/squad.jpg)
![The Bulwark as a war galley](docs/bulwark.jpg)
![The Kestrel as a bireme](docs/kestrel.jpg)
![The spatha](docs/spatha.jpg)
![Hoplites, citizens, drop pods and the trireme](docs/update-9.jpg)
![Drop Leaders](docs/leaders-1.jpg)
![Drop Leaders](docs/leaders-2.jpg)

- **Bastion troopers:** every Dropnaut wears the black Bastion helmet with its red plume and burning eyes, over full
  gunmetal space armour with blue and red trim and a twin-thruster pack. Male and female troopers each have their own cut.
- **Drop Leaders:** Spartan suits that nobody else ever wears.
- **Named leaders:** everyone who leads a drop takes a leader's name, and each name has its own armour and portrait.
- **Female leaders:** Saturocat, in pink and gold with armoured cat ears.
- **Spartan Leaders:** male or female, in polished steel and crimson. Any leader without a name on the list is one.
- **Spatha:** every Dropnaut carries a powered spatha at the hip. When the magazines run dry they draw it, where the game
  would have them draw a pistol, and charge any enemy within 24 metres. Leaders carry a gold one. With ammunition again,
  they go back to their gun. Your own orders come first, and nobody charges on hold fire.
- **The Kestrel is a bireme:** black hull, bronze ram, shields along the rail and the Bastion helmet on sail, deck and
  doors. Two banks of glowing oars row through the sky, and are pulled in when it lands. Its performance is unchanged.
- **The Bulwark is a war galley:** rows of oars, red-roofed towers with furled sails, a lighthouse, a scrolled prow with the bow
  cannon as its ram, and a curling stern with the Bastion crest. It is built around the real ship, so rooms, building and
  docking work as before. It grows with every section, and towers and roofs fold away when you look inside.
- **Title screen:** the leaders on guard under the Bastion emblem, with drop pods coming down. It is marked "A DROPNAUTS
  MOD" in honour of KAL Foundry's game. Every button works and sits in the same place in the list.
- **Ground Forces are hoplites:** four suits, bronze and linen or bronze and a crimson robe. They start with a spear and a
  round shield, charge enemies within 26 metres (9 when told to hold), and take half damage from the front while the
  shield is up. Any gun you issue replaces the spear, and the shield goes on the back.
- **Citizens wear robes:** white tunics and gowns with gold hems and coloured cloaks. Friendly patrols, guards and rescued
  aircrew wear the hoplites' armour with their own guns.
- **The Kite is a trireme:** timber hull, bronze ram, painted eyes, white sail and three banks of oars that row in flight. Two
  30 mm cannons hang under the bow and three jets burn at the stern.
- **Drop pods** are giant Spartan helmets; supply and escape pods match. The colony ambulance is a hooded wagon.
- **Voices:** heroic voices for all four male and all four female voices: deeper, stronger, with a short bronze-hall echo. The Kestrel's pilot and the strike pilots are Spartans too, over a helmet radio.
- **Music:** 16 original pieces and 6 short cues for lyre, aulos, war horns, men's choir, war drums and shields, in Greek
  modes and metres. They replace all of the game's own music.

| Leader | Armour | Plume | Cape |
| --- | --- | --- | --- |
| MortalFolly | gold-bronze | red | red |
| Altius | blue and gold, laurel | white | white |
| Hesiod | green and gold | gold, ear to ear | green |
| Bexerk | dark iron, horns and spikes | orange | none |
| Lord_Zhou | black and gold | gold | gold |
| Lazy | silver, half-closed eyes, bedroll | purple tail | purple |
| Xeno | dark violet, lit green | glowing spines | none |
| Yuki | white | ice blue | ice blue |
| Saturocat | gold, cat ears | pink | white and pink |
| Spartan Leader | steel, gold laurel | crimson | crimson |

Enemies, the walk-on crowds of the big towns, the crew aboard the ship and other vehicles keep the base game's look.

In co-op, everyone should have the same version of the mod, because the spatha and the spear change combat.

What changed in each version is in [CHANGELOG.md](thebastion.mod/CHANGELOG.md).

## Structures and interface

Every structure you can build has a Bastion model: marble, columns, red tiles and bronze pediments for the colony, black
basalt with shields for the defences. They keep the size, footprint, doors and price of the originals. The game's menus
and panels wear black, bronze and crimson. Friend, foe and warning colours, and the colour-blind setting, are unchanged.

## Install

1. Put the `thebastion.mod` folder in the mods folder (Main menu > Mods > Open mods folder). Keep that exact folder
   name: the game does not load the mod from a folder called anything else.
2. Turn off DropKnights and Imperial Dominion. They change the same things.
3. Turn on The Bastion and allow Run code. Nearly everything in the mod needs it.
4. Press Reload mods.

Leader names appear in campaigns started with this mod. In an older save, leaders keep their names and wear the
Spartan Leader suit. Rename a leader to a name on the list to give them that armour.

Want a particular leader from the start? On the New Campaign screen, type one of these galaxy seeds: MortalFolly 302,
Altius 309, Hesiod 300, Bexerk 301, Lord_Zhou 317, Lazy 307, Xeno 308, Yuki 311, Saturocat 303, a female Spartan Leader 305, a male Spartan Leader 327.
(Checked with game version 0.1.0+20261220.)

## Source and licence

Source: https://github.com/xMortalFollyx/The-Bastion

The mod's code, models and music are free software under the GNU General Public License, version 3 (see `LICENSE`). You
may use, change and share them, as long as you share your version under the same licence.

**Not covered by the GPL:**

- The files in `sfx/voice/spartans` and `sfx/voice/pilots`. They are the game's own recordings, reprocessed, and belong to KAL Foundry.
- The Bastion and MortalFolly names, logos and character art (`tools/art` and the portraits made from them), which belong
  to xMortalFollyx.

DROPNAUTS and its name belong to KAL Foundry. This is an unofficial fan mod, not made or endorsed by KAL Foundry.

## In this repository

- `thebastion.mod/`: the mod itself. Copy this folder into the game's mods folder.
- `tools/armour/armour.py`: builds every suit of armour.
- `tools/portraits.py`: makes the portraits from the artwork in `tools/art`.
- `tools/music/`: the band and the songs, written as Python.
- `tools/title/`: working scripts for the title screen pictures.
- `tools/voices/heroic.py`: the voice treatment. It needs the game's own recordings, which are not included.
- `tools/voices/pilots.py`: the same treatment for the pilots.
- `tools/voices/spatha.py`: makes the sword sounds.
- `tools/figures/figures.js`: draws the full figures and guns in the recruit window.
- `tools/film/`: working scripts for the trailer, "The Bastion Holds".
- `tools/release.py`: numbers a new update.
- `tools/pack.py`: zips the mod with the version in the file name.
- `tools/steam/picture.py`: makes the Steam picture, `thebastion.mod/preview.png`.
- `thebastion.mod/STEAM_DESCRIPTION.txt`: the Steam Workshop page text.
