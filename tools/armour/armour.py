"""Builds every suit of armour in The Bastion and writes them into thebastion.mod.
Run from the repository root:  python3 tools/armour/armour.py
Metres. Origin = hips, face looks along +z, sole at y -0.82. The game allows 90 parts and 16 colours per soldier."""
import json, math, pathlib
MOD = pathlib.Path('thebastion.mod'); ID = 'thebastion.mod'
PI = math.pi

def part(op, color, size, at, rot=None, glow=False):
    p = {'op': op, 'color': color, 'size': [round(v, 4) for v in size], 'at': [round(v, 4) for v in at]}
    if rot: p['rot'] = [round(v, 4) for v in rot]
    if glow: p['glow'] = True
    return p

def arc(color, r, a0, a1, n, thick, tall, cy=0.70, cz=-0.015, x=0.0, grow=None, two=None):
    """Blocks along a front-to-back arc over the helmet. 0 = straight up, positive = towards the face."""
    out = []
    for i in range(n):
        t = i / (n - 1); a = math.radians(a0 + (a1 - a0) * t); h = tall * (grow[i] if grow else 1)
        d = r + h / 2; step = math.radians(abs(a1 - a0)) / (n - 1) * (r + h * .55) * 1.04
        out.append(part('box', two if two and i % 2 else color, [thick, h, step], [x, cy + math.cos(a) * d, cz + math.sin(a) * d], [a, 0, 0]))
    return out

# ---------------------------------------------------------------- leaders
def leader_head(c):
    m, hi, lo, void = c['metal'], c['light'], c['deep'], '#0a0b0e'
    h = [part('ball', m, [.158, .172, .178], [0, .715, -.012]),
         part('cyl', m, [.155, .13, .165], [0, .655, -.014]),
         part('box', void, [.225, .235, .05], [0, .635, .142]),
         part('box', hi, [.262, .034, .06], [0, .757, .150], [-.12, 0, 0]),          # brow
         part('box', hi, [.030, .125, .040], [0, .690, .183], [-.06, 0, 0]),          # nose guard
         part('frus', lo, [.185, .055, .195], [0, .575, -.020]),                      # neck flare
         part('cyl', '#171a21', [.120, .06, .120], [0, .545, 0])]                     # neck seal
    for s in (-1, 1):
        h += [part('box', m, [.070, .215, .105], [s * .112, .628, .132], [0, s * .42, 0]),
              part('box', hi, [.052, .125, .032], [s * .070, .573, .184], [.10, s * .22, s * -.16]),   # cheek point
              part('box', c['eyes'], [.058, c.get('lid', .030), .016], [s * .056, .694 - c.get('drop', 0), .172], [0, s * .12, s * .16], True)]
    k, two = c['plume'], c['plume2']
    style = c.get('crest', 'sweep')
    if style != 'horns': h += arc(hi, .160, 52, -112, 5, .036, .030)
    if style == 'sweep':      # the swept brush of the emblem, longest over the brow
        h += arc(k, .184, 62, -122, 9, .052, .125, grow=[1.0, 1.22, 1.25, 1.18, 1.08, 1.0, .92, .82, .66], two=two)
        h += [part('cone', k, [.028, .150, .060], [0, .872, .285], [1.15, 0, 0])]
    elif style == 'across':   # an officer's crest, ear to ear
        for i in range(9):
            a = math.radians(-78 + 156 * i / 8); d = .185 + .065
            h.append(part('box', two if i % 2 else k, [.092, .130, .050], [math.sin(a) * d, .70 + math.cos(a) * d, -.03], [0, 0, -a]))
    elif style == 'horns':    # twin blades and a short mane
        h += arc(k, .172, 40, -120, 6, .070, .085, grow=[.7, 1, 1.1, 1.05, .95, .8], two=two)
        for s in (-1, 1):
            h += [part('cone', hi, [.034, .17, .034], [s * .190, .815, .02], [0, 0, s * -.95]),
                  part('cone', lo, [.024, .15, .024], [s * .268, .900, .02], [0, 0, s * -.25])]
    elif style == 'tail':     # a tall socket with a long, loose tail
        h += [part('cyl', hi, [.030, .10, .030], [0, .915, -.04])]
        for i, (y, z, r) in enumerate([(.985, -.06, .3), (.975, -.135, 1.15), (.90, -.215, 2.1), (.79, -.265, 2.75), (.665, -.285, 3.05), (.55, -.285, 3.14)]):
            h.append(part('box', two if i % 2 else k, [.075 - i * .004, .125, .068], [0, y, z], [-r, 0, 0]))
    elif style == 'spines':   # lit spines
        h += arc(k, .180, 48, -118, 7, .026, .150, grow=[.7, 1, 1.25, 1.2, 1.05, .85, .65])
        for p in h[-7:]: p['size'][2] = .034
        h += arc(c['glow'], .176, 36, -106, 6, .034, .040)
        for p in h[-6:]: p['size'][2] = .030; p['glow'] = True
    if c.get('ears'):
        for s in (-1, 1):
            h += [part('cone', m, [.060, .135, .034], [s * .098, .905, .010], [0, 0, s * -.26]), part('cone', k, [.036, .085, .020], [s * .097, .892, .030], [0, 0, s * -.26])]
    if c.get('laurel'):
        for s in (-1, 1):
            for i in range(4):
                a = .55 + i * .42
                h.append(part('gem', c['trim'], [.024, .042, .016], [s * math.sin(a) * .156, .800, -.012 + math.cos(a) * .176], [0, s * a, s * -.7]))
    return h

def leader_torso(c, female=False):
    m, hi, lo, suit = c['metal'], c['light'], c['deep'], '#171a21'
    k, k2 = c['cloak'], c['cloak2']; w = .92 if female else 1
    t = [part('cyl', m, [.205 * w, .235, .142], [0, .378, 0]),
         part('frus', m, [.168 * w, .185, .126], [0, .205, 0], [PI, 0, 0]) if female else part('cyl', m, [.180, .17, .130], [0, .205, 0]),
         part('cyl', suit, [.165 * w, .09, .125], [0, .095, 0]),
         part('cyl', c['glow'], [.128, .016, .128], [0, .553, 0], glow=True)]           # helmet seal light
    for s in (-1, 1):
        t.append(part('box', hi, [.188 * w, .118, .050], [s * .098 * w, .405, .163], [-.14, s * .16, s * .10]))
        t.append(part('box', m, [.150 * w, .030, .046], [s * .088 * w, .338, .164], [.20, s * .14, s * .16]))
        for y, z in (((.292, .172), (.226, .168)) if female else ((.296, .174), (.232, .172), (.168, .150))):
            t.append(part('box', hi if y > .2 else m, [.082, .054, .034], [s * .049, y, z], [0, s * .12, 0]))
    # belt, buckle, armoured skirt
    t += [part('cyl', c['belt'], [.192 * w, .046, .150], [0, .070, 0]), part('box', hi, [.066, .060, .022], [0, .070, .150]),
          part('gem', c['glow'], [.018, .018, .012], [0, .070, .164], glow=True)]
    n = 9
    for i in range(n):
        a = -2.35 + 4.7 * i / (n - 1); long = .195 if i % 2 else .170
        if female and i == n // 2: long = .125
        t.append(part('box', c['skirt2'] if i % 2 else c['skirt'], [.094, long, .022], [math.sin(a) * .178 * w, .045 - long / 2, math.cos(a) * .148], [-.16 * math.cos(a), a, 0]))
    # shoulder: layered plate on the sword side
    sides = (1,) if c.get('pauldrons', 1) == 1 else (-1, 1)
    for s in sides:
        t += [part('ball', m, [.112, .092, .112], [s * .262, .482, 0]), part('cyl', hi, [.114, .020, .114], [s * .268, .440, 0], [0, 0, s * .30]),
              part('cyl', lo, [.098, .055, .098], [s * .285, .395, 0], [0, 0, s * .22])]
        if c.get('spikes'): t += [part('cone', hi, [.026, .11, .026], [s * (.27 + j * .05), .60 - j * .05, 0], [0, 0, s * -(.25 + j * .55)]) for j in (0, 1)]
    # life-support pack with two thrusters
    t += [part('box', lo, [.235, .275, .085], [0, .345, -.180]), part('box', m, [.120, .200, .040], [0, .365, -.236])]
    for s in (-1, 1):
        t += [part('cyl', '#7c8490', [.040, .245, .040], [s * .098, .335, -.232]), part('cyl', c['glow'], [.030, .020, .030], [s * .098, .205, -.232], glow=True)]
    # cloak
    style = c.get('drape', 'half')
    if style != 'none':
        t += [part('frus', k, [.232, .085, .188], [0, .518, 0]), part('ball', k2, [.185, .062, .085], [.035, .490, .135], [0, 0, .20]),
              part('ball', k, [.165, .088, .172], [-.215, .480, .005], [0, 0, .22]),
              part('ball', '#e4e6ea', [.040, .040, .024], [-.150, .455, .205]), part('ball', '#7c8490', [.050, .050, .016], [-.150, .455, .196])]
        if style == 'half':
            t += [part('box', k, [.200, .50, .024], [-.205, .270, -.262], [.10, .12, .04]), part('box', k2, [.150, .46, .024], [-.225, -.170, -.296], [.05, .16, .10]),
                  part('box', k, [.115, .34, .022], [-.120, -.080, -.302], [.04, 0, -.05])]
        else:
            for i, x in enumerate((-.175, 0, .175)):
                t += [part('box', k2 if i == 1 else k, [.182, .52, .024], [x, .250, -.278], [.07, -x * .8, 0]), part('box', k if i == 1 else k2, [.186, .50, .024], [x * 1.1, -.245, -.316], [.08, -x * .8, 0])]
    if c.get('roll'): t += [part('cyl', c['plume'], [.050, .34, .050], [0, .535, -.235], [0, 0, PI / 2]), part('cyl', hi, [.053, .03, .053], [-.10, .535, -.235], [0, 0, PI / 2]), part('cyl', hi, [.053, .03, .053], [.10, .535, -.235], [0, 0, PI / 2])]
    return t

def leader_leg(c, female=False):
    m, hi, lo = c['metal'], c['light'], c['deep']
    return [part('cyl', '#171a21', [.082, .36, .088], [0, -.20, 0]),
            part('box', m, [.128, .165, .042], [0, -.235, .092], [-.05, 0, 0]),
            part('ball', hi, [.070, .066, .058], [0, -.402, .080]),
            part('cyl', m, [.108, .250, .114], [0, -.585, .002]),
            part('box', hi, [.034, .240, .030], [0, -.580, .114]),
            part('cyl', hi, [.114, .026, .120], [0, -.462, .002]),
            part('box', c['glow'], [.012, .110, .014], [.103, -.570, .040], glow=True),
            part('box', lo, [.140, .085, .255], [0, -.748, .036]),
            part('box', '#171a21', [.150, .032, .272], [0, -.804, .036])]

def suit(label, c, head, torso, leg, scale=1.0):
    return {'label': label, 'scale': scale, 'squad': ['dropnaut'], 'whole': True, 'paint': c['paint'], 'heads': [head], 'torso': torso, 'leg': leg}

def leader(label, c, female=False):
    c.setdefault('trim', c['light']); c.setdefault('belt', '#2a2f3a'); c.setdefault('skirt', c['cloak']); c.setdefault('skirt2', c['cloak2'])
    c['paint'] = {'cloth': c.get('sleeve', '#171a21'), 'legs': '#171a21', 'vest': c['metal'], 'belt': c['belt'], 'boots': c['deep'], 'eyes': '#0a0b0e', 'marks': c['metal'], 'skin': '#171a21'}
    return suit(label, c, leader_head(c), leader_torso(c, female), leader_leg(c, female), 1.0 if female else 1.04)

LEADERS = {
 # The emblem's own colours: red plume, gold-bronze plate.
 'mortalfolly': ('MortalFolly', dict(metal='#d68a1c', light='#f4b936', deep='#8f4a12', plume='#d3141c', plume2='#a30d16', cloak='#c4141b', cloak2='#8f0c14', eyes='#ffffff', glow='#ffd98a')),
 'altius': ('Altius', dict(metal='#294a9b', light='#e0b04a', deep='#17295c', plume='#f8f8fa', plume2='#d6dae2', cloak='#f8f8fa', cloak2='#d6dae2', eyes='#bfe6ff', glow='#7cc8ff', laurel=True)),
 'bexerk': ('Bexerk', dict(metal='#4a3b3b', light='#a8a39c', deep='#2a2020', plume='#e2570f', plume2='#a83408', cloak='#5e1010', cloak2='#3d0a0a', eyes='#ff7a1a', glow='#ff5a12', crest='horns', pauldrons=2, spikes=True, drape='none')),
 'hesiod': ('Hesiod', dict(metal='#1f7a55', light='#e6bd4c', deep='#0f4533', plume='#e6bd4c', plume2='#b98a24', cloak='#0f5f46', cloak2='#0a4231', eyes='#fff0b0', glow='#ffd45c', crest='across', drape='full')),
 'lord_zhou': ('Lord_Zhou', dict(metal='#25252b', light='#e8b83e', deep='#121216', plume='#f0b62c', plume2='#b87f14', cloak='#d79a1e', cloak2='#a06c0e', skirt='#1b1b20', skirt2='#a06c0e', eyes='#ffd24a', glow='#ffc93c', pauldrons=2, drape='full')),
 'lazy': ('Lazy', dict(metal='#8a93a3', light='#c9d0da', deep='#4d5463', plume='#7b3fc4', plume2='#5a2a96', cloak='#5f3597', cloak2='#45246f', eyes='#e6d2ff', glow='#b98cff', crest='tail', lid=.013, drop=.008, roll=True)),
 'xeno': ('Xeno', dict(metal='#3a2a55', light='#6d5a94', deep='#1e1530', plume='#1f1a2c', plume2='#1f1a2c', cloak='#22301f', cloak2='#182216', eyes='#9dff3a', glow='#8cff2e', crest='spines', pauldrons=2, drape='none', skirt='#2b2140', skirt2='#3a2a55')),
 'yuki': ('Yuki', dict(metal='#dfe8f0', light='#ffffff', deep='#8ba3b8', plume='#7fd0f2', plume2='#52a9d6', cloak='#bfe3f5', cloak2='#8cc4e2', eyes='#5fd8ff', glow='#8fe6ff', drape='full')),
}
# Female Drop Leaders. Saturocat has the pink and gold of the supplied artwork, and the ears to go with her name.
HEROINE = dict(ears=True, metal='#d9a019', light='#f6c744', deep='#94680f', plume='#ff8fc4', plume2='#f56bae', cloak='#fbeaf2', cloak2='#ff9fcb', skirt='#ffb3d6', skirt2='#ff8fc4', belt='#7d4a34', eyes='#ffffff', glow='#ffd0e6')

# The Spartan Leader, man or woman: polished steel and crimson, for any leader without a name on the list.
SPARTAN = dict(metal='#8f98a4', light='#dfe5ec', deep='#4a525e', plume='#b3122a', plume2='#7d0b1d', cloak='#9e1026', cloak2='#6d0a1a', eyes='#ffffff', glow='#ff8a8a', laurel=True, trim='#e0b04a')
SPARTAN_F = {**SPARTAN, 'plume': '#e0405e', 'plume2': '#b82744', 'cloak': '#c22a47', 'cloak2': '#8f1a32', 'glow': '#ffb0bd'}

# ---------------------------------------------------------------- troopers: the Bastion emblem's helmet
STEEL = dict(metal='#323944', light='#a3adbb', mid='#535d6b', deep='#15181d', red='#c8141a', red2='#8a0c12', blue='#2f5fae')

def trooper_head():
    c = STEEL; void = '#050608'
    h = [part('ball', c['metal'], [.160, .180, .180], [0, .715, -.012]), part('cyl', c['metal'], [.157, .15, .167], [0, .648, -.014]),
         part('box', void, [.215, .25, .05], [0, .620, .140]),
         part('box', c['light'], [.016, .200, .030], [0, .835, .118], [-.72, 0, 0]),                 # ridge over the skull
         part('box', c['mid'], [.022, .035, .190], [0, .895, -.030]),
         part('cone', c['light'], [.030, .150, .022], [0, .652, .180], [PI, 0, 0]),                  # nose spike
         part('frus', c['deep'], [.186, .055, .196], [0, .570, -.022]), part('cyl', '#111318', [.120, .06, .120], [0, .545, 0]),
         part('cyl', c['light'], [.040, .055, .040], [0, .925, -.030]),                              # plume socket
         part('frus', c['red2'], [.066, .150, .058], [0, 1.020, -.030], [PI, 0, 0]),
         part('box', c['red'], [.036, .215, .070], [0, 1.050, -.030])]
    for s in (-1, 1):
        h += [part('box', c['red'], [.030, .200, .060], [s * .036, 1.038, -.030], [0, 0, s * -.17]),
              part('box', c['mid'], [.128, .032, .055], [s * .064, .752, .160], [-.1, s * .16, s * .26]),       # frowning brow
              part('box', '#ff1a12', [.070, .032, .016], [s * .060, .706, .170], [0, s * .14, s * .30], True),
              part('box', c['metal'], [.070, .250, .105], [s * .114, .605, .128], [0, s * .42, 0]),
              part('box', c['light'], [.020, .215, .030], [s * .060, .585, .186], [.06, s * .2, s * .14]),      # cheek blade
              part('box', c['mid'], [.046, .185, .030], [s * .092, .560, .178], [.06, s * .3, s * .14])]
    return h

def trooper_torso(female):
    c = STEEL; w = .90 if female else 1
    t = [part('cyl', c['metal'], [.208 * w, .230, .145], [0, .385, 0]),
         part('frus', c['mid'], [.170 * w, .19, .126], [0, .205, 0], [PI, 0, 0]) if female else part('cyl', c['mid'], [.176, .17, .128], [0, .210, 0]),
         part('cyl', '#0f1115', [.162 * w, .09, .122], [0, .095, 0]), part('cyl', '#ff2a1c', [.128, .014, .128], [0, .553, 0], glow=True),
         part('frus', c['deep'], [.205, .060, .170], [0, .515, 0])]
    for s in (-1, 1):
        side = c['blue'] if s < 0 else c['red']                                                      # blue to red, like the wordmark
        t += [part('box', c['mid'], [.190 * w, .150, .046], [s * .100 * w, .405, .166], [-.10, s * .16, s * .08]),
              part('box', c['light'], [.140, .026, .022], [s * .058, .392, .198], [0, s * .10, s * .60]),       # chevron
              part('box', c['mid'], [.088, .062, .034], [s * .052, .285, .172], [0, s * .12, 0]), part('box', c['mid'], [.080, .056, .034], [s * .047, .216, .164], [0, s * .12, 0]),
              part('ball', c['metal'], [.112, .092, .112], [s * .262 * (.97 if female else 1), .480, 0]),
              part('cyl', side, [.116, .024, .116], [s * .268, .438, 0], [0, 0, s * .30]), part('cyl', c['mid'], [.098, .060, .098], [s * .286, .388, 0], [0, 0, s * .22]),
              part('box', c['light'], [.030, .020, .150], [s * .262, .572, 0], [0, 0, 0]),
              part('cyl', '#59606c', [.044, .250, .044], [s * .092, .335, -.236]), part('cyl', '#5fb4ff' if s < 0 else '#ff2a1c', [.032, .020, .032], [s * .092, .200, -.236], glow=True)]
    t += [part('box', c['deep'], [.250, .285, .090], [0, .345, -.182]), part('box', c['mid'], [.085, .225, .050], [0, .360, -.240]),
          part('gem', '#5fb4ff', [.026, .026, .014], [0, .452, .204], glow=True),
          part('cyl', '#0f1115', [.194 * w, .044, .152], [0, .070, 0]), part('box', c['light'], [.066, .056, .022], [0, .070, .152])]
    n = 9
    for i in range(n):
        a = -2.35 + 4.7 * i / (n - 1); long = .175 if i % 2 else .150
        t.append(part('box', (c['red2'] if female else c['deep']) if i % 2 else c['mid'], [.092, long, .024], [math.sin(a) * .180 * w, .045 - long / 2, math.cos(a) * .150], [-.16 * math.cos(a), a, 0]))
    if female: t += [part('box', c['red'], [.060, .42, .016], [-.150, -.150, .110], [-.10, -.5, .04]), part('box', c['red2'], [.050, .34, .016], [-.182, -.120, .070], [-.08, -.9, .06])]
    return t

def trooper_leg():
    c = STEEL
    return [part('cyl', '#0f1115', [.082, .36, .088], [0, -.20, 0]), part('box', c['mid'], [.128, .165, .042], [0, -.235, .092], [-.05, 0, 0]),
            part('box', c['light'], [.094, .094, .045], [0, -.402, .100], [0, 0, .785]), part('cyl', c['metal'], [.108, .250, .114], [0, -.585, .002]),
            part('box', c['light'], [.030, .240, .030], [0, -.580, .114]), part('cyl', c['mid'], [.114, .026, .120], [0, -.462, .002]),
            part('box', '#ff2a1c', [.012, .100, .014], [.104, -.570, .040], glow=True),
            part('box', c['deep'], [.140, .085, .255], [0, -.748, .036]), part('box', '#0b0d10', [.150, .032, .272], [0, -.804, .036])]

def trooper(female):
    c = dict(STEEL); c['paint'] = {'cloth': '#1b1e24', 'legs': '#0f1115', 'vest': c['metal'], 'belt': '#0f1115', 'boots': c['deep'], 'eyes': '#050608', 'marks': c['metal'], 'skin': '#1b1e24'}
    return suit('Bastion spartan' + (' (female)' if female else ''), c, trooper_head(), trooper_torso(female), trooper_leg())

# ---------------------------------------------------------------- Ground Forces: a colony's own hoplites, in lighter kit
MILITIA = dict(bronze='#c8922e', shine='#eebb55', deep='#7d5518', linen='#e9e1cd', red='#a3161b', red2='#741014', iron='#23262f', sole='#4b3020', void='#0a0b0e', glow='#ff3a24')

def bare_leg(skin, greaves):
    c = MILITIA
    leg = [part('cyl', skin, [.080, .34, .084], [0, -.20, 0]), part('ball', skin, [.066, .060, .066], [0, -.385, .008])]
    if greaves: leg += [part('cyl', c['bronze'], [.088, .300, .094], [0, -.565, .006]), part('ball', c['shine'], [.070, .072, .054], [0, -.405, .058]), part('box', c['shine'], [.028, .280, .026], [0, -.565, .098]), part('cyl', c['deep'], [.092, .020, .098], [0, -.700, .006])]
    else: leg += [part('ball', skin, [.074, .150, .080], [0, -.530, -.008]), part('cyl', skin, [.052, .180, .058], [0, -.650, 0])] + [part('cyl', c['sole'], [.062 + i * .006, .016, .068 + i * .006], [0, -.700 + i * .055, 0]) for i in range(3)]
    return leg + [part('box', skin, [.098, .050, .205], [0, -.768, .040]), part('box', c['sole'], [.112, .034, .235], [0, -.803, .040]), part('box', c['sole'], [.114, .058, .028], [0, -.764, .080])]

def hoplite(skin, tunic):
    """After the mercenary hoplite: crested bronze helmet, white linothorax edged in red, bronze greaves."""
    c = MILITIA
    h = [part('ball', c['bronze'], [.150, .170, .172], [0, .718, -.012]), part('cyl', c['bronze'], [.147, .140, .160], [0, .645, -.014]), part('box', c['void'], [.205, .200, .050], [0, .650, .132]),
         part('box', c['shine'], [.230, .026, .050], [0, .757, .142], [-.12, 0, 0]), part('box', c['shine'], [.026, .120, .036], [0, .692, .172], [-.06, 0, 0]), part('frus', c['deep'], [.172, .040, .182], [0, .572, -.022]), part('cyl', skin, [.066, .07, .066], [0, .545, 0])]
    for s in (-1, 1): h += [part('box', c['bronze'], [.074, .200, .100], [s * .100, .628, .122], [0, s * .42, 0]), part('box', c['glow'], [.052, .020, .014], [s * .054, .694, .160], [0, s * .12, s * .16], True)]
    h += arc(c['linen'], .158, 50, -112, 7, .046, .040, two=c['iron']) + arc(c['red'], .194, 58, -120, 8, .050, .115, grow=[.9, 1.15, 1.25, 1.2, 1.1, 1, .9, .75], two=c['red2'])
    t = [part('cyl', c['linen'], [.196, .250, .138], [0, .370, 0]), part('cyl', c['linen'], [.178, .19, .128], [0, .190, 0]), part('cyl', c['red'], [.182, .030, .132], [0, .285, 0]), part('cyl', c['red'], [.186, .044, .136], [0, .105, 0]), part('cyl', c['bronze'], [.182, .026, .132], [0, .142, 0]),
         part('cyl', c['deep'], [.112, .040, .106], [0, .505, 0]), part('ball', c['shine'], [.036, .036, .018], [0, .390, .146]), part('gem', c['glow'], [.014, .014, .010], [0, .390, .166], glow=True)]
    for s in (-1, 1):
        t += [part('box', c['linen'], [.098, .034, .270], [s * .150, .502, -.004], [0, 0, s * -.16]), part('box', c['linen'], [.092, .150, .030], [s * .118, .425, .140], [-.10, s * .10, 0]), part('box', c['red'], [.096, .022, .034], [s * .118, .358, .147], [-.10, s * .10, 0]),
              part('box', c['red'], [.018, .150, .034], [s * .162, .425, .134], [-.10, s * .10, 0]), part('ball', tunic, [.094, .080, .098], [s * .245, .462, 0]), part('cyl', tunic, [.080, .100, .086], [s * .272, .395, 0], [0, 0, s * .24])]
    n = 9
    for i in range(n):
        a = -2.6 + 5.2 * i / (n - 1); t.append(part('box', c['linen'], [.092, .130, .020], [math.sin(a) * .178, .030, math.cos(a) * .142], [-.14 * math.cos(a), a, 0])); t.append(part('box', c['red'], [.094, .022, .024], [math.sin(a) * .184, -.034, math.cos(a) * .150], [-.14 * math.cos(a), a, 0]))
    t += [part('frus', tunic, [.222, .200, .182], [0, -.085, 0]), part('cyl', c['red'], [.216, .016, .177], [0, -.180, 0])]
    paint = {'cloth': tunic, 'legs': skin, 'vest': c['linen'], 'belt': c['red'], 'boots': c['sole'], 'eyes': c['void'], 'marks': c['bronze'], 'skin': skin}
    return {'label': 'Bastion hoplite', 'scale': 1.0, 'squad': ['dropnaut'], 'whole': True, 'paint': paint, 'heads': [h], 'torso': t, 'leg': bare_leg(skin, True)}

def lakedaimonian(skin, hair):
    """After the Lacedaemonian hoplite: a plain bronze cap and a crimson robe, here with one black Bastion shoulder plate."""
    c = MILITIA
    h = [part('ball', skin, [.112, .136, .124], [0, .660, .004]), part('cyl', skin, [.062, .09, .062], [0, .545, 0]), part('box', skin, [.026, .046, .030], [0, .655, .126]), part('ball', hair, [.126, .120, .110], [0, .668, -.038]),
         part('cyl', c['shine'], [.150, .026, .160], [0, .724, -.006]), part('cyl', c['bronze'], [.142, .060, .152], [0, .760, -.008]), part('ball', c['bronze'], [.141, .165, .151], [0, .785, -.008]), part('cone', c['bronze'], [.098, .120, .104], [0, .950, -.010])]
    h.append(part('box', skin, [.150, .056, .040], [0, .686, .138]))                             # over the visor every body has
    for s in (-1, 1): h += [part('box', '#f2ede2', [.034, .015, .008], [s * .040, .688, .158]), part('box', c['void'], [.014, .015, .010], [s * .038, .688, .160]), part('box', hair, [.042, .011, .014], [s * .041, .707, .156], [0, 0, s * -.12])]
    h += [part('ball', hair, [.082, .066, .062], [0, .580, .070]), part('box', hair, [.066, .018, .022], [0, .618, .122])] + [part('box', hair, [.024, .170, .030], [s * .114, .590, .010 - .03 * s]) for s in (-1, 1)] + [part('box', hair, [.150, .160, .030], [0, .575, -.120])]
    t = [part('cyl', skin, [.192, .240, .134], [0, .375, 0]), part('cyl', c['red'], [.180, .200, .134], [0, .185, 0]), part('cyl', c['iron'], [.186, .040, .140], [0, .088, 0]), part('box', c['shine'], [.056, .052, .020], [0, .088, .142]), part('gem', c['glow'], [.014, .014, .010], [0, .088, .156], glow=True)]
    t += [part('ball', skin, [.098, .070, .046], [s * .090, .405, .104]) for s in (-1, 1)] + [part('ball', skin, [.090, .084, .096], [-.246, .462, 0])]
    # the robe: over the left shoulder, across the chest and back, gathered at the belt
    t += [part('box', c['red'], [.205, .300, .034], [.072, .345, .130], [-.05, .06, -.42]), part('box', c['red2'], [.060, .300, .038], [.020, .330, .140], [-.05, 0, -.42]), part('box', c['red'], [.215, .310, .034], [.066, .345, -.128], [.05, -.06, -.42]),
          part('box', c['red'], [.150, .038, .275], [.150, .505, 0], [0, 0, -.22]), part('box', c['shine'], [.016, .330, .040], [-.040, .310, .134], [-.05, 0, -.42]),
          # one black plate with the ship's red light, so nobody forgets whose colony this is
          part('ball', c['iron'], [.106, .090, .108], [.256, .478, 0]), part('cyl', c['bronze'], [.110, .018, .110], [.262, .436, 0], [0, 0, .30]), part('cyl', c['iron'], [.092, .052, .094], [.278, .392, 0], [0, 0, .22]), part('box', c['glow'], [.012, .060, .012], [.352, .470, .030], glow=True),
          part('box', c['sole'], [.026, .470, .016], [-.010, .310, .160], [-.02, 0, .62]), part('box', c['iron'], [.044, .300, .060], [-.215, -.030, .020], [.35, 0, -.12]), part('box', c['bronze'], [.050, .024, .100], [-.205, .120, -.032], [.35, 0, -.12])]
    n = 10
    for i in range(n):
        a = -PI + 2 * PI * i / n; long = (.300 if i % 2 else .285); t.append(part('box', c['red2'] if i % 2 else c['red'], [.124, long, .026], [math.sin(a) * .190, .070 - long / 2, math.cos(a) * .156], [-.16 * math.cos(a), a, 0]))
    paint = {'cloth': skin, 'legs': skin, 'vest': skin, 'belt': c['iron'], 'boots': c['sole'], 'eyes': skin, 'marks': c['bronze'], 'skin': skin}
    return {'label': 'Bastion militia', 'scale': 1.0, 'squad': ['dropnaut'], 'whole': True, 'paint': paint, 'heads': [h], 'torso': t, 'leg': bare_leg(skin, False)}

SKINS = ('#d9a47c', '#a86f48', '#6e452c')
GROUND = {'militia_1': hoplite(SKINS[0], '#2d5a86'), 'militia_2': lakedaimonian(SKINS[1], '#2a1c14'), 'militia_3': hoplite(SKINS[2], '#741014'), 'militia_4': lakedaimonian(SKINS[0], '#4a2f1c')}

# ---------------------------------------------------------------- citizens: no armour, only robes
WHITE, GOLD, SANDAL = '#ece6d8', '#c8983a', '#5a3a22'

def robe_leg(skin, cloth, trim, long):
    """The skirt is split between the legs, so it moves with every step."""
    end = -.70 if long else -.50
    return [part('frus', cloth, [.128, -end - .02, .135], [0, end / 2 - .02, 0]), part('cyl', trim, [.131, .022, .138], [0, end - .005, 0]), part('cyl', skin, [.056, .34, .062], [0, -.60, 0]),
            part('box', skin, [.092, .046, .200], [0, -.770, .040]), part('box', SANDAL, [.108, .032, .232], [0, -.804, .040]), part('box', SANDAL, [.108, .056, .026], [0, -.766, .078])] + ([] if long else [part('cyl', SANDAL, [.062, .016, .068], [0, y, 0]) for y in (-.62, -.70)])

def face(skin, hair, female):
    h = [part('ball', skin, [.112, .136, .124], [0, .660, .004]), part('cyl', skin, [.056, .10, .056], [0, .545, 0]), part('box', skin, [.150, .080, .040], [0, .684, .138]), part('box', skin, [.024, .042, .024], [0, .655, .160]), part('ball', hair, [.128, .112, .122], [0, .732, -.030])]
    for s in (-1, 1): h += [part('box', '#2a1c16', [.026, .015, .010], [s * .040, .690, .156]), part('box', hair, [.040, .010, .012], [s * .040, .710, .156], [0, 0, s * -.10])]
    if female: h += [part('ball', hair, [.074, .068, .076], [0, .804, -.112]), part('cyl', GOLD, [.131, .020, .130], [0, .756, -.022], [-.18, 0, 0]), part('ball', hair, [.118, .110, .076], [0, .660, -.066])] + [part('ball', hair, [.030, .066, .046], [s * .110, .672, .040]) for s in (-1, 1)] + [part('ball', GOLD, [.014, .020, .014], [s * .116, .612, .020]) for s in (-1, 1)]
    else: h += [part('box', hair, [.180, .032, .050], [0, .756, .108]), part('ball', hair, [.112, .100, .066], [0, .665, -.072])]
    return h

def citizen(skin, hair, wrap, female=False, beard=False):
    """The body underneath is a block 44 cm wide and 30 deep from the waist to the armpits, so the cloth goes round that."""
    h = face(skin, hair, female)
    if beard: h += [part('ball', hair, [.080, .062, .060], [0, .588, .074]), part('box', hair, [.062, .014, .020], [0, .632, .140])]
    if female:   # a long gown, wide gold belt, embroidered collar and shoulders, and a light mantle
        t = [part('frus', WHITE, [.262, .30, .215], [0, -.030, 0]), part('frus', WHITE, [.280, .34, .240], [0, -.330, 0]), part('box', GOLD, [.400, .085, .300], [0, .130, 0]), part('box', '#8a6118', [.406, .018, .306], [0, .130, 0]), part('ball', '#8a6118', [.030, .034, .014], [0, .130, .156]),
             part('box', GOLD, [.250, .030, .310], [0, .478, 0]), part('box', GOLD, [.085, .110, .020], [0, .418, .152]), part('box', '#8a6118', [.030, .080, .024], [0, .422, .154]),
             part('box', wrap, [.105, .46, .030], [-.155, .290, .160], [0, 0, .05]), part('box', wrap, [.440, .540, .028], [0, .215, -.168], [.04, 0, 0]), part('box', GOLD, [.444, .022, .032], [0, -.050, -.180], [.04, 0, 0]), part('box', wrap, [.115, .045, .330], [-.160, .500, 0], [0, 0, .10]), part('box', GOLD, [.012, .46, .034], [-.098, .290, .161], [0, 0, .05])]
        for s in (-1, 1): t += [part('ball', WHITE, [.106, .094, .112], [s * .240, .470, .010]), part('cyl', GOLD, [.092, .024, .096], [s * .262, .392, 0], [0, 0, s * .25]), part('box', '#d5cdbb', [.016, .270, .012], [s * .075, -.045, .212], [-.16, 0, 0]), part('box', '#d5cdbb', [.012, .200, .010], [s * .060, .290, .152], [0, 0, s * -.10])]
    else:        # a tunic with gold hems, and a cloak over the left shoulder, across the chest and down to the hip
        t = [part('box', WHITE, [.452, .335, .312], [0, .322, .010]), part('frus', WHITE, [.250, .24, .205], [0, -.020, 0]), part('cyl', GOLD, [.206, .060, .160], [0, .110, 0]), part('box', GOLD, [.220, .020, .306], [0, .484, 0]),
             part('box', wrap, [.250, .470, .034], [.075, .325, .163], [0, 0, -.56]), part('box', wrap, [.250, .470, .034], [.075, .325, -.163], [0, 0, -.56]), part('box', wrap, [.200, .040, .350], [.165, .505, 0], [0, 0, -.16]), part('box', GOLD, [.018, .470, .040], [-.027, .389, .164], [0, 0, -.56]),
             part('box', wrap, [.380, .310, .034], [-.060, .030, .196], [-.14, 0, -.34]), part('box', GOLD, [.380, .022, .040], [-.112, -.112, .216], [-.14, 0, -.34]), part('box', wrap, [.430, .460, .034], [.010, .020, -.200], [.12, 0, .06]), part('box', GOLD, [.430, .022, .040], [-.004, -.206, -.228], [.12, 0, .06]), part('box', wrap, [.034, .400, .330], [-.236, .010, 0], [0, 0, -.10]), part('ball', GOLD, [.032, .032, .022], [.180, .470, .176])]
        for s in (-1, 1): t += [part('ball', WHITE, [.112, .100, .118], [s * .242, .470, .012]), part('cyl', WHITE, [.092, .080, .096], [s * .268, .394, 0], [0, 0, s * .24]), part('cyl', GOLD, [.096, .018, .100], [s * .278, .352, 0], [0, 0, s * .24])]
    paint = {'cloth': WHITE if female else skin, 'legs': WHITE if female else skin, 'vest': WHITE, 'belt': GOLD, 'boots': SANDAL, 'eyes': skin, 'marks': WHITE, 'skin': skin}
    return {'label': 'Bastion citizen', 'scale': .97 if female else 1.0, 'squad': ['dropnaut'], 'whole': True, 'paint': paint, 'heads': [h], 'torso': t, 'leg': robe_leg(skin, WHITE, GOLD, female)}

CITIZENS = {'citizen_m1': citizen(SKINS[0], '#4a2f1c', '#8f1a22'), 'citizen_m2': citizen(SKINS[1], '#1d1410', '#27507c', beard=True), 'citizen_m3': citizen(SKINS[2], '#120d0b', '#8a6a1e'), 'citizen_m4': citizen(SKINS[0], '#a9a39a', '#5b2a52', beard=True),
            'citizen_f1': citizen(SKINS[0], '#5a3218', '#d9c48e', True), 'citizen_f2': citizen(SKINS[1], '#1d1410', '#8f1a22', True), 'citizen_f3': citizen(SKINS[2], '#120d0b', '#3f7fa6', True), 'citizen_f4': citizen(SKINS[0], '#b98a3e', '#7d8f4e', True)}

def check(name, o):
    parts = o['heads'][0] + o['torso'] + o['leg']; colours = {p['color'] + ('*' if p.get('glow') else '') for p in parts}
    assert len(parts) <= 90 and len(colours) <= 16, (name, len(parts), len(colours))
    print(f'{name:14} {len(parts)} parts, {len(colours)} colours')

if __name__ == '__main__':
    extra = {'trooperF': trooper(True), 'leader_saturocat': leader('Drop Leader: Saturocat', dict(HEROINE), True),
             'leader_spartan_m': leader('Spartan Leader', dict(SPARTAN)), 'leader_spartan_f': leader('Spartan Leader (female)', dict(SPARTAN_F), True)}
    for key, (name, c) in LEADERS.items(): extra['leader_' + key] = leader('Drop Leader: ' + name, dict(c))
    extra.update(GROUND); extra.update(CITIZENS)
    base = trooper(False); check('trooper', base)
    for k, o in extra.items(): check(k, o)
    j = lambda o: json.dumps(o, indent=1) + '\n'
    (MOD / 'data' / '01-spartans.json').write_text(j({'//': 'Dresses every Dropnaut in the Bastion helmet. Looks only.', 'table': 'OUTFITS', 'add': {ID + ':trooper': base}}))
    (MOD / 'leader.json').write_text(j({'//': 'Dealt out by leader.js: Drop Leader armour by name, and the female trooper cut. Not in data/ because the game would hand them to anyone.',
                                        'outfits': {f'{ID}:{k}': o for k, o in extra.items()}}))
