# The Bastion

Your Dropnauts become spacefaring Spartans. Looks and sound only: weapons, equipment, classes, health and balance are the
base game's own.

![Squad in game](docs/squad.jpg)
![Drop Leaders](docs/leaders-1.jpg)
![Drop Leaders and troopers](docs/leaders-2.jpg)

- **Bastion troopers:** every Dropnaut wears the black Bastion helmet with its red plume and burning eyes, over full
  gunmetal space armour with blue and red trim and a twin-thruster pack. Men and women each have their own cut.
- **Drop Leaders:** a gold-bronze Spartan suit that nobody else ever wears.
- **Named leaders:** men who lead a drop take one of eight names, and each name has its own armour and portrait.
- **Women leaders:** gold armour with a pink crest and skirt and a white cape. They keep the game's names.
- **Voices:** heroic voices for all four men and all four women: deeper, stronger, with a short bronze-hall echo.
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

Ground Forces, colonists, enemies and vehicles keep their normal look.

## Install

1. Put the `thebastion.mod` folder in the mods folder (Main menu > Mods > Open mods folder). Keep that exact folder
   name: the game does not load the mod from a folder called anything else.
2. Turn off DropKnights and Imperial Dominion. They change the same things.
3. Turn on The Bastion and allow Run code. Leader armour, women's armour, portraits, names and music timing need it.
4. Press Reload mods.

Leader names appear in campaigns started with this mod. In an older save, leaders keep their names and wear the
gold-bronze suit. Rename a leader to one of the eight names to give him that armour.

Want a particular leader from the start? On the New Campaign screen, type one of these galaxy seeds: MortalFolly 302,
Altius 309, Hesiod 300, Bexerk 301, Lord_Zhou 317, Lazy 307, Xeno 308, Yuki 311, a woman leader 303.
(Checked with game version 0.1.0+20261220.)

## Source and licence

Source: https://github.com/xMortalFollyx/The-Bastion

The mod's code, models and music are free software under the GNU General Public License, version 3 (see `LICENSE`). You
may use, change and share them, as long as you share your version under the same licence.

**Not covered by the GPL:**

- The files in `sfx/voice/spartans`. They are the game's own squad recordings, reprocessed, and belong to KAL Foundry.
- The Bastion and MortalFolly names, logos and character art (`tools/art` and the portraits made from them), which belong
  to xMortalFollyx.

DROPNAUTS and its name belong to KAL Foundry. This is an unofficial fan mod, not made or endorsed by KAL Foundry.

## In this repository

- `thebastion.mod/`: the mod itself. Copy this folder into the game's mods folder.
- `tools/armour/armour.py`: builds every suit of armour.
- `tools/portraits.py`: makes the portraits from the artwork in `tools/art`.
- `tools/music/`: the band and the songs, written as Python.
- `tools/voices/heroic.py`: the voice treatment. It needs the game's own recordings, which are not included.
- `STEAM_DESCRIPTION.txt`: the Steam Workshop page text.
