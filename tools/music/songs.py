"""Writes thebastion.mod/music. Run from the repository root:  python3 tools/music/songs.py [song ...]
Needs numpy, scipy and ffmpeg. Melodies are scale steps: 0 = home note, 7 = the octave."""
import json, pathlib, sys
from concurrent.futures import ProcessPoolExecutor
from band import Band
OUT = pathlib.Path('thebastion.mod/music')

def pad(b, bar, roots, vowel='oh', vol=.34, up=0, third=True):
    for i, r in enumerate(roots):
        for s in ((0, 4, 7, 9) if third else (0, 4, 7)): b.choir(b.bar(bar + i), b.midi(r + s) + 12 * up, b.bar(1), vol, vowel)
def low(b, bar, roots, vol=.4, trem=0):
    for i, r in enumerate(roots):
        b.strings(b.bar(bar + i), b.midi(r) - 12, b.bar(1), vol, trem); b.strings(b.bar(bar + i), b.midi(r + 4) - 12, b.bar(1), vol * .6, trem, .3)
def drive(b, bar, roots, pat, vol=.5):
    for i, r in enumerate(roots):
        for k, c in enumerate(pat):
            if c != '.': b.stab(b.bar(bar + i) + k * b.e, b.midi(r + (4 if c == '5' else 7 if c == '8' else 0)) - 12, b.e, vol * (1.2 if k == 0 else 1))
def beat(b, bar, bars, **rows):
    """One character per eighth: X loud, x soft, o a pair of sixteenths."""
    for i in range(bars):
        for name, pat in rows.items():
            f = getattr(b, name)
            for k, c in enumerate(pat):
                if c == '.': continue
                t = b.bar(bar + i) + k * b.e; v = dict(X=1, x=.6, o=.62)[c]
                f(t, vol=v)
                if c == 'o': f(t + b.e / 2, vol=v * .8)
def roll(b, bar, beats=None):                               # the drums climb into the next part
    n = (beats or b.beats) * 2; t0 = b.bar(bar + 1) - n * b.e / 2
    for i in range(n): b.drum(t0 + i * b.e / 2, .25 + .65 * i / n, 1.25 + .2 * (i % 2), .4 if i % 2 else -.4)
def horns(b, bar, tune, vol=.5, fifth=True, up=0):
    b.line(b.horn, bar, tune, up, vol=vol)
    if fifth: b.line(b.horn, bar, ' '.join((f"{int(k.split(':')[0]) - 3}:{k.split(':')[1]}" if k[0] not in 'r|' else k) for k in tune.split()), up, vol=vol * .6, pan=.35)
def men(b, bar, tune, vol=.55, up=0, vowel='ah'):
    b.line(b.choir, bar, tune, up, vol=vol, vowel=vowel); b.line(b.choir, bar, tune, up - 1, vol=vol * .8, vowel=vowel)
def finish(b, bar, hit=True):
    for s in (0, 4, 7): b.horn(b.bar(bar), b.midi(s) - 0, b.e * 6, .5); b.strings(b.bar(bar), b.midi(s) - 12, b.e * 7, .5)
    if hit: b.drum(b.bar(bar), 1.1); b.shield(b.bar(bar), 1); b.gong(b.bar(bar), .7)

# ------------------------------------------------------------------ title
def the_bastion_stands():
    b = Band(50, 'aeolian', 88, 8, 1)
    A = '0:3 0:1 4:4 | 5:2 4:1 3:1 4:4 | 3:3 2:1 3:2 4:2 | 2:2 1:2 0:4'; B = '7:3 6:1 7:2 8:2 | 9:2 8:1 7:1 6:4 | 5:2 6:2 7:2 5:2 | 4:6 r:2'
    ra, rb = (0, 5, 3, 0), (0, 2, 5, 4)
    b.gong(0, .8); b.wind(0, 14, .25); beat(b, 0, 2, drum='X.......'); beat(b, 2, 2, drum='X...x.xx', stomp='X...X...')
    b.pluck_line(1, '0:2 4:2 7:2 4:2 | 3:2 5:2 4:4 | 0:2 4:2 2:2 1:2')
    horns(b, 4, A, .45); low(b, 4, ra); beat(b, 4, 4, drum='X...X.xx', stomp='X...X...')
    b.pluck_line(8, A, 1, orn=True); b.arp(8, ra, '0 4 7 4 9 7 4 7'); low(b, 8, ra, .3); beat(b, 8, 4, drum='X..x..x.', tek='..x...xo'); roll(b, 11, 4)
    men(b, 12, B, .6); horns(b, 12, B, .4); low(b, 12, rb, .5); beat(b, 12, 4, drum='X..xX.xx', stomp='X...X...', shield='....X...')
    men(b, 16, A, .6); horns(b, 16, A, .6, up=1); low(b, 16, ra, .5); b.arp(16, ra, '0 4 7 4 9 7 4 7', 1); beat(b, 16, 4, drum='X..xX.xo', stomp='X...X...', shield='....X...', tek='x.xxx.xx')
    b.line(b.aulos, 20, B, 1, vol=.32); b.arp(20, rb, '0 . 4 . 7 . 4 .'); pad(b, 20, rb, vol=.25); beat(b, 20, 4, drum='X.......', jingle='..x...x.'); roll(b, 23)
    men(b, 24, B, .7); horns(b, 24, B, .6, up=1); low(b, 24, rb, .6); beat(b, 24, 4, drum='X.xxX.xo', stomp='X...X...', shield='..X...X.')
    men(b, 28, A, .7); horns(b, 28, A, .65, up=1); low(b, 28, ra, .6); beat(b, 28, 4, drum='X.xxX.xo', stomp='X.X.X.X.', shield='..X...X.')
    finish(b, 32); return b, -15
def oars_of_the_argo():
    b = Band(52, 'dorios', 100, 12, 2)                      # a rowing song in a rolling six
    A = '0:3 1:1 2:2 4:3 3:3 | 2:3 3:1 2:2 1:3 0:3 | 4:3 5:1 4:2 3:3 2:3 | 1:2 2:2 1:2 0:6'; B = '7:4 8:2 7:3 5:3 | 6:4 5:2 4:6 | 5:4 4:2 3:3 2:3 | 1:3 2:3 0:6'
    ra, rb = (0, 0, 5, 0), (0, 6, 5, 0); row = dict(drum='X.....x.....', stomp='X.....X.....')
    b.wind(0, 12, .3, 180, 600); beat(b, 0, 2, **row); men(b, 1, '0:6 0:6', .4, vowel='oh')
    for i, (tune, r) in enumerate(((A, ra), (A, ra), (B, rb), (A, ra), (B, rb), (A, ra))):
        n = 2 + i * 4; b.arp(n, r, '0 4 7 4 7 9 7 4 7 4 2 4', 0, .28); low(b, n, r, .34)
        beat(b, n, 4, drum='X..x..X..x.x', stomp='X.....X.....', tek='..xx.x..xx.o' if i else '............')
        if i in (1, 3, 5): men(b, n, tune, .55)
        if i in (0, 2, 5): b.pluck_line(n, tune, 1, .6, orn=True)
        if i in (2, 4): b.line(b.aulos, n, tune, 1, vol=.36)
        if i in (3, 4, 5): beat(b, n, 4, jingle='x..x..x..x..', shield='......X.....')
        if i == 5: horns(b, n, tune, .4)
    finish(b, 26); return b, -15
# ------------------------------------------------------------------ calm
def syssitia():
    b = Band(55, 'mixo', 116, 7, 3)                         # the mess hall: a kalamatianos in seven
    A = '4:3 5:2 4:2 | 2:3 3:2 4:2 | 3:3 2:2 1:2 | 2:3 0:4 | 4:3 5:2 4:2 | 7:3 6:2 5:2 | 4:3 3:2 1:2 | 0:7'
    B = '7:3 8:2 9:2 | 8:3 7:2 6:2 | 5:3 6:2 7:2 | 4:7 | 5:3 4:2 3:2 | 4:3 2:2 3:2 | 1:3 2:2 1:2 | 0:7'
    ra, rb = (0, 0, 3, 0, 0, 3, 4, 0), (0, 4, 3, 0, 3, 0, 4, 0)
    beat(b, 0, 4, drum='X..x.x.', tek='.xx.x.o'); b.arp(0, (0,) * 4, '0 4 7 0 4 0 4')
    for i, (tune, r) in enumerate(((A, ra), (A, ra), (B, rb), (A, ra), (B, rb), (A, ra))):
        n = 4 + i * 8; b.arp(n, r, '0 4 7 0 4 0 4', 0, .32); beat(b, n, 8, drum='x..x.x.', tek='.xx.x.o', jingle='x..x.x.' if i % 2 else 'x......')
        b.pluck_line(n, tune, 0 if i == 0 else 1, .5, orn=i > 1); low(b, n, r, .16)
        if i in (1, 3, 5): b.line(b.aulos, n, tune, 1, vol=.22)
        if i in (4,): men(b, n, tune, .3, vowel='oh')
    b.lyre(b.bar(52), b.midi(0)); b.lyre(b.bar(52), b.midi(4)); b.lyre(b.bar(52), b.midi(7)); return b, -18
def stars_over_taygetus():
    b = Band(45, 'aeolian', 56, 8, 4); r = (0, 5, 2, 6, 0, 3, 5, 4)
    T = '7:4 8:2 9:2 | 11:6 9:2 | 8:4 9:2 7:2 | 8:8 | 9:4 8:2 7:2 | 5:6 7:2 | 6:4 5:2 4:2 | 4:8'
    b.wind(0, 100, .16, 300, 1400)
    for i in range(3):
        n = i * 8; pad(b, n, r, vol=.30 + .04 * i); low(b, n, r, .26); b.arp(n, r, '0 4 7 9 11 9 7 4', 1, .20, -.4)
        if i: b.pluck_line(n, T, 1, .42)
        if i == 2: b.line(b.aulos, n, T, 1, vol=.16)
        beat(b, n, 8, drum='x.......')
    return b, -19
def eurotas_at_dawn():
    b = Band(50, 'phrygios', 66, 6, 5)
    A = '4:3 3:1 2:2 | 4:6 | 5:3 4:1 2:2 | 1:6 | 2:3 3:1 4:2 | 7:4 6:2 | 4:3 2:1 1:2 | 0:6'; B = '7:3 8:1 9:2 | 8:6 | 7:3 6:1 4:2 | 5:6 | 4:3 5:1 6:2 | 4:4 2:2 | 3:3 2:1 1:2 | 0:6'
    ra, rb = (0, 0, 3, 4, 0, 6, 4, 0), (0, 4, 6, 3, 0, 0, 4, 0)
    b.wind(0, 110, .2, 200, 700)
    for i, (t, r) in enumerate(((A, ra), (B, rb), (A, ra), (B, rb), (A, ra))):
        n = 1 + i * 8; b.arp(n, r, '0 4 7 9 7 4', 0, .30)
        if i % 2 == 0: b.pluck_line(n, t, 1, .5)
        if i in (1, 2, 4): b.line(b.aulos, n, t, 1, vol=.24)
        if i in (2, 3, 4): pad(b, n, r, vol=.2, third=False)
        if i == 3: b.pluck_line(n, t, 1, .45, orn=True)
    return b, -18
def olive_harvest():
    b = Band(57, 'phrygios', 104, 9, 6)                     # nine: 2+2+2+3
    A = '0:2 2:2 4:2 4:3 | 5:2 4:2 3:2 2:3 | 3:2 2:2 1:2 2:3 | 0:9'; B = '7:2 6:2 7:2 8:3 | 7:2 5:2 4:2 4:3 | 5:2 4:2 3:2 2:3 | 1:2 2:2 1:2 0:3'
    ra, rb = (0, 3, 6, 0), (0, 0, 3, 0)
    beat(b, 0, 2, drum='X.x.x.x..', tek='.x.x.x.xo')
    for i, k in enumerate('ABABAABA'):
        t, r = (A, ra) if k == 'A' else (B, rb); n = 2 + i * 4; b.arp(n, r, '0 4 7 4 7 4 0 4 7', -1, .36); beat(b, n, 4, drum='x.x.x.x..', tek='.x.x.x.xo', jingle='x.x.x.x..' if i > 3 else 'x........')
        if i % 3 != 1: b.pluck_line(n, t, 0, .52, orn=True)
        if i % 3 or i > 5: b.line(b.aulos, n, t, 1 if i > 4 else 0, vol=.26)
        if i > 4: low(b, n, r, .15)
    return b, -18
def road_to_the_hot_gates():
    b = Band(50, 'hijaz', 78, 8, 7)
    A = '4:3 5:1 4:2 3:2 | 2:3 1:1 0:4 | 1:2 2:2 3:2 4:2 | 2:6 r:2'; B = '7:3 8:1 7:2 6:2 | 5:2 4:2 5:4 | 4:2 3:2 2:2 1:2 | 0:6 r:2'
    ra, rb = (0, 0, 1, 0), (0, 5, 1, 0)
    b.wind(0, 100, .26, 400, 1800); b.line(b.aulos, 0, '0:16', -0, vol=.14, drone=True)
    for i, k in enumerate('ABAABBA'):
        t, r = (A, ra) if k == 'A' else (B, rb); n = 2 + i * 4
        b.line(b.aulos, n, '0:16 0:16', 0, vol=.11, drone=True, pan=-.3)
        if i in (0, 2, 5): b.pluck_line(n, t, 1, .55, orn=True)
        if i in (1, 3, 4, 6): b.line(b.aulos, n, t, 1, vol=.32)
        if i: beat(b, n, 4, drum='X..x..X.', tek='..xx.xxo'); b.arp(n, r, '0 . 7 4 . 7 4 .', 0, .28)
        if i > 3: low(b, n, r, .26); beat(b, n, 4, jingle='x.x.x.x.')
        if i == 6: men(b, n, t, .35, vowel='oh')
    return b, -17
def snow_on_olympus():
    b = Band(52, 'aeolian', 60, 6, 8); r = (0, 5, 3, 4, 0, 2, 5, 0); T = '4:4 3:2 | 2:6 | 3:4 2:2 | 1:6 | 2:4 4:2 | 9:4 8:2 | 7:4 6:2 | 7:6'
    b.wind(0, 110, .34, 600, 3200)
    for i in range(4):
        n = 1 + i * 8; b.arp(n, r, '0 7 9 11 9 7', 1, .26, .3, 0); 
        if i: pad(b, n, r, vol=.24)
        if i in (1, 3): b.pluck_line(n, T, 1, .42)
        if i == 2: b.line(b.aulos, n, T, 1, vol=.18)
        if i > 1: low(b, n, r, .24)
        b.gong(b.bar(n), .18, 140)
    return b, -19
def oracle_of_delphi():
    b = Band(47, 'hijaz', 84, 10, 9); r = (0, 1, 0, 6); A = '4:3 5:1 4:2 2:4 | 3:3 2:1 1:6 | 2:3 3:1 4:2 7:4 | 6:2 5:2 4:6'; B = '7:3 8:1 9:6 | 8:3 7:1 5:6 | 4:2 5:2 7:2 5:4 | 4:10'
    b.wind(0, 100, .22, 300, 1100)
    for i, t in enumerate((None, A, B, A, B, A)):
        n = i * 4; b.arp(n, r, '0 4 7 4 9 7 4 7 4 9', 0, .24); beat(b, n, 4, drum='x.....x...', jingle='....x....x', tek='..x..x..x.' if i > 2 else '..........')
        pad(b, n, r, vol=.24, third=False)
        if t and i % 2: b.line(b.aulos, n, t, 1, vol=.27)
        if t and i > 1 and i % 2 == 0: b.pluck_line(n, t, 1, .5, orn=True)
        if i > 3: men(b, n, t, .28, vowel='oh')
        b.gong(b.bar(n), .35, 70)
    return b, -18
def march_of_the_perioikoi():
    b = Band(55, 'phrygios', 98, 8, 10); A = '0:1 2:1 4:2 4:1 3:1 2:2 | 3:1 4:1 5:2 4:4 | 7:2 6:1 5:1 4:2 2:2 | 3:1 2:1 1:2 0:4'; B = '4:2 7:2 7:1 8:1 7:2 | 6:2 5:1 4:1 5:4 | 4:1 5:1 4:1 3:1 2:2 4:2 | 1:2 2:1 1:1 0:4'
    ra, rb = (0, 3, 0, 0), (0, 3, 0, 0); beat(b, 0, 2, drum='X.x.X.xx', stomp='X...X...')
    for i, k in enumerate('ABAABABA'):
        t, r = (A, ra) if k == 'A' else (B, rb); n = 2 + i * 4; b.arp(n, r, '0 4 7 4 0 4 7 4', -1, .38); beat(b, n, 4, drum='X.x.X.xx', tek='.x.x.x.o', stomp='x...x...' if i % 2 else '........')
        if i in (0, 2, 4, 6): b.pluck_line(n, t, 0, .55, orn=True)
        if i in (1, 3, 5, 7): b.line(b.aulos, n, t, 0, vol=.30)
        if i in (3, 7): men(b, n, t, .38, vowel='oh')
        if i > 3: low(b, n, r, .2); beat(b, n, 4, jingle='x.x.x.x.')
    return b, -17
def krypteia():
    b = Band(45, 'dorios', 72, 8, 11); r = (0, 0, 1, 0); b.wind(0, 90, .3, 120, 500)
    for i in range(6):
        n = i * 4; low(b, n, r, .30, trem=9); beat(b, n, 4, drum='X.....xx' if i % 2 else 'X.......', tek='...x....' if i else '........')
        if i in (1, 3, 5): b.pluck_line(n, 'r:4 4:1 5:1 4:2 | r:6 1:1 0:1 | r:4 8:1 7:1 5:2 | r:4 4:4', 1, .4)
        if i in (2, 4): b.line(b.aulos, n, '0:8 | 1:8 | 1:4 2:4 | 0:8', 1, vol=.2)
        if i > 2: pad(b, n, r, vol=.24, third=False)
        if i > 3: beat(b, n, 4, stomp='X...x...'); b.shield(b.bar(n + 3) + 6 * b.e, .4)
    return b, -18
# ------------------------------------------------------------------ battle
def battle(b, A, B, ra, rb, form, pat, kit, bass, lufs=-14, shouts='X.......'):
    beat(b, 0, 2, **{k: v for k, v in kit.items() if k in ('drum', 'stomp')}); drive(b, 1, (0,), bass, .4); roll(b, 1, b.beats // 2); b.shout(b.bar(0)); b.shout(b.bar(1))
    for i, (k, who) in enumerate(form):
        t, r = (A, ra) if k == 'A' else (B, rb); m = len(r); n = 2 + i * m
        drive(b, n, r, bass, .55); beat(b, n, m, **(kit if 'd' in who else {k2: v for k2, v in kit.items() if k2 in ('drum', 'stomp')}))
        if 'h' in who: horns(b, n, t, .6, up=0 if 'l' in who else 1)
        if 'm' in who: men(b, n, t, .62)
        if 'y' in who: b.pluck_line(n, t, 1, .7, orn=True)
        if 'a' in who: b.line(b.aulos, n, t, 1, vol=.42)
        if 'p' in who: b.arp(n, r, pat, 1, .36)
        if 's' in who:
            for q in range(m): beat(b, n + q, 1, shout=shouts)
        roll(b, n + m - 1, b.beats // 2)
    finish(b, 2 + len(form) * len(ra)); b.shout(b.bar(2 + len(form) * len(ra))); return b, lufs
def molon_labe():
    A = '0:2 0:1 1:1 2:2 1:1 0:1 | 4:3 3:1 2:2 1:2 | 0:2 0:1 1:1 2:2 4:2 | 5:2 4:2 1:4'; B = '7:3 6:1 7:2 8:2 | 7:2 5:2 4:4 | 5:3 4:1 5:2 7:2 | 6:2 5:2 4:4'
    return battle(Band(50, 'dorios', 138, 8, 12), A, B, (0, 0, 0, 1), (0, 5, 5, 4), [('A', 'hld'), ('A', 'yad'), ('B', 'mhd'), ('A', 'mds'), ('B', 'yap'), ('A', 'hds'), ('B', 'mhds'), ('A', 'mhads'), ('B', 'mhds')],
                  '0 4 7 4 9 7 4 7', dict(drum='X.xxX.xo', tek='.xx.xxxo', stomp='X...X...', shield='..X...X.'), '0.000.05', shouts='....X...')
def shield_wall():
    A = '0:4 0:2 1:2 | 0:8 | 4:4 3:2 1:2 | 0:8'; B = '7:4 5:4 | 4:8 | 3:4 4:4 | 1:4 0:4'
    return battle(Band(43, 'dorios', 124, 8, 13), A, B, (0, 0, 5, 0), (0, 0, 3, 0), [('A', 'ds'), ('A', 'hds'), ('B', 'mds'), ('A', 'ds'), ('A', 'mhds'), ('B', 'hds'), ('A', 'mds'), ('B', 'mhds'), ('A', 'mhds')],
                  '0 4 7 4 7 4 0 4', dict(drum='XxoxXxxo', tek='x.xox.xo', stomp='X.X.X.X.', shield='X...X.X.'), '0...0.0.', shouts='X.....X.')
def the_three_hundred():
    A = '0:3 2:2 4:2 | 5:3 4:4 | 3:3 4:2 3:2 | 2:3 1:4'; B = '7:3 8:2 7:2 | 9:3 8:4 | 7:3 6:2 5:2 | 4:7'
    return battle(Band(52, 'harmonic', 150, 7, 14), A, B, (0, 5, 3, 4), (0, 5, 3, 4), [('A', 'yd'), ('A', 'hd'), ('B', 'mhd'), ('A', 'apd'), ('B', 'yapd'), ('A', 'mhds'), ('B', 'mhds'), ('A', 'yap'), ('B', 'mhds'), ('A', 'mhds'), ('B', 'mhads')],
                  '0 4 7 0 4 0 4', dict(drum='X.xX.Xo', tek='xxoxxxo', stomp='X..X.X.', shield='...X.X.'), '0.00505', shouts='X......')
def phalanx_among_the_stars():
    A = '0:4 4:4 | 5:3 4:1 2:4 | 3:4 5:4 | 4:8'; B = '7:4 9:4 | 8:3 7:1 5:4 | 7:4 6:4 | 7:8'
    return battle(Band(48, 'aeolian', 132, 8, 15), A, B, (0, 5, 3, 4), (0, 6, 5, 0), [('A', 'hld'), ('A', 'mhd'), ('B', 'mhpd'), ('A', 'ypd'), ('B', 'hpd'), ('A', 'mhds'), ('B', 'mhpds'), ('A', 'apd'), ('B', 'mhpds')],
                  '0 7 4 7 9 7 4 7', dict(drum='X..xX.xo', tek='x.xxx.xo', stomp='X...X...', shield='....X...'), '00505005')
def at_the_enemy_gates():
    A = '0:1 1:1 2:2 1:2 0:2 | 3:2 2:1 1:1 2:4 | 4:2 5:1 4:1 3:2 2:2 | 1:2 2:1 1:1 0:4'; B = '4:2 7:4 6:2 | 5:2 4:2 5:4 | 4:2 3:2 2:2 1:2 | 0:8'
    return battle(Band(50, 'hijaz', 120, 8, 16), A, B, (0, 0, 1, 0), (0, 5, 1, 0), [('A', 'ad'), ('A', 'yapd'), ('B', 'mhd'), ('A', 'hds'), ('B', 'yapd'), ('A', 'mhds'), ('B', 'mhds'), ('A', 'mhads')],
                  '0 4 7 4 7 4 0 4', dict(drum='X..xX.x.', tek='..xx.xxo', stomp='X...X...', shield='......X.', jingle='x.x.x.x.'), '0..00.0.', lufs=-15)
# ------------------------------------------------------------------ short cues
def cue(kind):
    b = Band(50, 'aeolian', 112, 8, 20)
    if kind == 'victory':
        horns(b, 0, '0:1 0:1 0:1 4:3 5:2 | 7:8', .7, up=1); men(b, 0, 'r:3 4:3 5:2 | 7:8', .7); beat(b, 0, 1, drum='XxxX.xXo', shield='X..X....'); b.drum(b.bar(1), 1.2); b.gong(b.bar(1), .8); b.shout(b.bar(1)); low(b, 0, (0, 0), .5)
    if kind == 'cleared': horns(b, 0, '0:2 4:2 7:6', .6); b.drum(0); b.drum(b.e * 4, 1.1); b.shield(b.e * 4); b.pluck_line(0, '0:1 2:1 4:1 7:1 9:4', 1); low(b, 0, (0,), .4)
    if kind == 'fallen': b.line(b.aulos, 0, '4:4 3:2 2:2 | 1:4 0:8', 1, vol=.4); pad(b, 0, (0, 5, 0), vol=.4); b.drum(0, .8); b.drum(b.bar(1), .7); b.drum(b.bar(2), .6); low(b, 0, (0, 5, 0), .35)
    if kind == 'arrival': horns(b, 0, '4:2 4:1 5:1 7:4 | 9:2 8:2 7:6', .6); pad(b, 0, (0, 5, 0), 'ah', .4); beat(b, 0, 2, drum='X...X.xo', stomp='X...X...'); b.gong(0, .6); low(b, 0, (0, 5, 0), .4)
    if kind == 'truce': b.pluck_line(0, '7:2 6:2 4:2 2:2 | 3:2 4:2 5:4 | 4:8', 1, .6, orn=True); b.arp(0, (0, 3, 0), '0 4 7 4 9 7 4 0', 0, .4); pad(b, 0, (0, 3, 0), vol=.32); b.line(b.aulos, 1, '5:4 4:4 | 4:6', 1, vol=.22)
    if kind == 'defeat': horns(b, 0, '4:3 3:1 2:4 | 1:2 0:8', .5, up=0); low(b, 0, (0, 1, 0), .5, trem=8); b.drum(0, 1.1, .8); b.drum(b.bar(1), 1, .8); b.gong(b.bar(1), .9, 60); men(b, 1, '1:2 0:7', .5, vowel='oh')
    return b, -15

calm = lambda f, pool: dict(file=f, vol=.6, pool=pool.split(), tags=['calm'])
war = lambda f, pool: dict(file=f, vol=.75, pool=pool.split(), tags=['combat', 'percussion'])
TRACKS = dict(
 title_theme={**calm('the-bastion-stands', 'title'), 'vol': .75}, transit_sails={**calm('oars-of-the-argo', 'title'), 'vol': .75},
 hub=calm('syssitia', 'hub city'), orbit=calm('stars-over-taygetus', 'hub orbit transit industrial oceanic alien'),
 wilderness_drift=calm('eurotas-at-dawn', 'orbit village temperate city industrial wilderness barren desert frozen jungle'),
 village_hearth=calm('olive-harvest', 'hub village temperate'), desert_dusk=calm('road-to-the-hot-gates', 'wilderness desert volcanic convoy'),
 frozen_glass=calm('snow-on-olympus', 'barren frozen oceanic'), alien_glow=calm('oracle-of-delphi', 'volcanic alien jungle'),
 convoy_road=calm('march-of-the-perioikoi', 'transit temperate convoy'), tension=calm('krypteia', 'tension hostile_city'),
 hostile_city=war('at-the-enemy-gates', 'hostile_city'), combat=war('molon-labe', 'combat'), combat_drums=war('shield-wall', 'combat ward_strike'),
 combat_foundry=war('the-three-hundred', 'combat space_battle'), ward_strike=war('phalanx-among-the-stars', 'space_battle ward_strike'))
CUES = dict(victory='victory defended', cleared='cleared registered objective den', fallen='kia', arrival='arrival colony', truce='surrender treaty faction', defeat='failed')
# The game's remaining pieces step aside: they point at one of ours and belong to no situation.
RETIRED = '''space_battle hub_rest city_watch tension_pulse tension_stalk space_battle_broadside village_square colony_dawn hostile_city_siege desert_mirage
frozen_aurora alien_canopy wilderness_ridge city_curfew hub_watch orbit_vigil tension_shadows combat_breach space_battle_lance jungle_vines jungle_night oceanic_tides
oceanic_storm volcanic_ember volcanic_ash temperate_meadow temperate_pines convoy_haul hostile_city_lockdown'''.split()

def make(name):
    b, lufs = cue(name[4:]) if name.startswith('cue-') else globals()[name.replace('-', '_')]()
    return name, b.mix(OUT / f'{name}.mp3', lufs, tail=1.2 if name.startswith('cue-') else 4)
if __name__ == '__main__':
    todo = sys.argv[1:] or [t['file'] for t in TRACKS.values()] + ['cue-' + c for c in CUES]
    old = pathlib.Path(__file__).with_name('lengths.json'); lens = json.loads(old.read_text()) if old.exists() else {}
    with ProcessPoolExecutor(2) as ex:
        for name, n in ex.map(make, todo): lens[name] = n; print(name, n, flush=True)
    old.write_text(json.dumps(lens, indent=1) + '\n')
    m = {k: {**t, 'file': t['file'] + '.mp3', 'len': lens[t['file']]} for k, t in TRACKS.items()}
    for c, names in CUES.items():
        for s in names.split(): m['sting_' + s] = dict(file=f'cue-{c}.mp3', vol=.7, rate=[1, 1], len=lens['cue-' + c])
    for r in RETIRED: m[r] = dict(file='eurotas-at-dawn.mp3', vol=.6, pool=['thebastion_unused'], len=lens['eurotas-at-dawn'])
    for r in ('combat_drive_layer', 'space_drive_layer'): m[r] = dict(file='cue-cleared.mp3', vol=.6, pool=['thebastion_unused'], len=lens['cue-cleared'])
    (OUT / 'manifest.json').write_text(json.dumps(m, indent=1) + '\n')
