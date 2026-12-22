"""Makes thebastion.mod/portraits from the supplied artwork (kept in tools/art).
Run from the repository root:  python3 tools/portraits.py [size] [folder]   (needs pillow, numpy, scipy)"""
import colorsys, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
sys.path.insert(0, 'tools/armour')
from armour import HEROINE, LEADERS, SPARTAN, SPARTAN_F
ART, OUT = pathlib.Path('tools/art'), pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else 'thebastion.mod/portraits'); OUT.mkdir(exist_ok=True, parents=True)
S = int(sys.argv[1]) if len(sys.argv) > 1 else 256
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float) / 255

def cut_spartan():
    a = np.asarray(Image.open(ART / 'spartan.png').convert('RGB'))[834:1400].astype(float)
    sat = a.max(2) - a.min(2)
    lab, _ = nd.label((a.min(2) > 200) & (sat < 22))                    # the chequered backdrop, not the eyes
    edge = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]); bg = np.isin(lab, edge[edge > 0])
    alpha = nd.gaussian_filter((~nd.binary_dilation(bg, iterations=2)).astype(float), .8)
    return np.dstack([a / 255, alpha])

def recolour(im, c):
    """Red cloth takes the plume and cloak colours, bronze takes the armour colour; shading is kept."""
    a = im[..., :3]; mx, mn = a.max(2), a.min(2); d = mx - mn + 1e-6
    hue = np.where(mx == a[..., 0], ((a[..., 1] - a[..., 2]) / d) % 6, 2) * 60
    hue = np.where(hue > 180, hue - 360, hue); sat = d / (mx + 1e-6)
    gold = np.clip((hue - 6) / 4, 0, 1) * (sat > .35); red = (1 - np.clip((hue - 6) / 4, 0, 1)) * (sat > .35)
    yy = np.arange(a.shape[0])[:, None]
    def tint(target, ref):
        t = rgb(target); v = (mx / ref)[..., None]
        return np.where(v <= 1, t * v ** 1.05, t + (1 - t) * np.clip((v - 1) * 1.3, 0, 1))
    plume = np.clip((330 - yy) / 40, 0, 1)[..., None]
    cloth = tint(c['plume'], .86) * plume + tint(c['cloak'], .86) * (1 - plume)
    metal = tint(c['metal'], .90); hi = np.clip((a[..., 1] - .52) / .30, 0, 1)[..., None] * .55; metal = metal * (1 - hi) + (rgb(c['metal']) * .35 + .65) * hi
    out = a * (1 - gold - red)[..., None] + metal * gold[..., None] + cloth * red[..., None]
    eyes = (mn > .55) & (yy > 230) & (yy < 300); out[eyes] = rgb(c['eyes'])
    return np.dstack([np.clip(out, 0, 1), im[..., 3]])

def feminine(im, c):
    """Lashes, blush and, for Saturocat, armoured ears, inked like the artwork (drawn at 4x, then reduced)."""
    k = 4; base = Image.fromarray((np.clip(im, 0, 1) * 255).astype('uint8'), 'RGBA'); w, h = base.size
    hexa = lambda v, f=1.0: tuple(int(min(1, q * f) * 255) for q in rgb(v)) + (255,)
    def layer(draw):
        l = Image.new('RGBA', (w * k, h * k), (0, 0, 0, 0)); draw(ImageDraw.Draw(l)); return l.resize((w, h), Image.LANCZOS)
    P = lambda pts: [(x * k, y * k) for x, y in pts]; ink = (8, 6, 10, 255)
    if c.get('ears'):
        def ear(d, tip, l, r, inner):
            d.polygon(P([l, tip, r]), fill=hexa(c['metal'])); d.polygon(P([((tip[0] + r[0]) / 2, (tip[1] + r[1]) / 2), tip, r, ((l[0] + 3 * r[0]) / 4, (l[1] + 3 * r[1]) / 4)]), fill=hexa(c['deep']))
            d.polygon(P(inner), fill=hexa(c['plume'])); d.line(P([inner[0], inner[1], inner[2], inner[0]]), fill=ink, width=3 * k, joint='curve')
            d.line(P([l, tip, r]), fill=ink, width=8 * k, joint='curve'); d.ellipse([(tip[0] - 4) * k, (tip[1] - 4) * k, (tip[0] + 4) * k, (tip[1] + 4) * k], fill=ink)
            d.line(P([(l[0] + 8, l[1] - 6), (tip[0] - 2, tip[1] + 18)]), fill=(255, 250, 225, 255), width=4 * k)
        far = layer(lambda d: ear(d, (704, 92), (640, 168), (692, 214), [(700, 116), (662, 172), (688, 194)]))
        out = far.copy(); out.alpha_composite(base); base = out                       # behind the helmet
        base.alpha_composite(layer(lambda d: ear(d, (566, 66), (516, 178), (612, 164), [(566, 98), (540, 164), (590, 156)])))
    def face(d):
        for a, b, tip in (((541, 252), (549, 244), (526, 236)), ((549, 247), (561, 243), (540, 224)), ((562, 245), (575, 243), (558, 219)),
                          ((688, 243), (694, 249), (706, 229)), ((681, 243), (689, 243), (694, 222))): d.polygon(P([a, tip, b]), fill=ink)
        for x, y, r in ((604, 283, 10), (676, 280, 6)):
            for i in (-1, 0, 1): d.line(P([(x + i * r * .7 + 2, y - 4), (x + i * r * .7 - 2, y + 4)]), fill=(255, 128, 160, 255), width=3 * k)
    base.alpha_composite(layer(face))
    return np.asarray(base).astype(float) / 255

def backdrop(col, size=None):
    size = size or S
    y, x = np.mgrid[0:size, 0:size] / size; r = np.hypot(x - .5, y - .42)
    base = np.array(col, float); a = base * (1.25 - 1.15 * r)[..., None]
    rng = np.random.default_rng(7)
    for _ in range(46):
        i, j = rng.integers(0, size, 2); q = max(2, size // 170); a[i:i + q, j:j + q] += rng.uniform(.15, .55)       # a few stars
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).convert('RGBA')

def place(im, box, col, h, cy=.5, cx=.5, nearest=False):
    if isinstance(im, np.ndarray): im = Image.fromarray((np.clip(im, 0, 1) * 255).astype('uint8'), 'RGBA')
    im = im.crop(box); k = S * h / im.height
    im = im.resize((round(im.width * k), round(im.height * k)), Image.NEAREST if nearest else Image.LANCZOS)
    bg = backdrop(col); at = (round(S * cx - im.width / 2), round(S * cy - im.height / 2))
    glow = Image.new('RGBA', bg.size); glow.paste((255, 255, 255, 70), at, im.getchannel('A')); bg.alpha_composite(glow.filter(ImageFilter.GaussianBlur(S * .027)))
    lay = Image.new('RGBA', bg.size); lay.paste(im, at, im); bg.alpha_composite(lay); return bg.convert('RGB')

if __name__ == '__main__':
    sp = cut_spartan()
    Image.fromarray((sp * 255).astype('uint8'), 'RGBA').save('tools/art/spartan-cut.png')
    cast = {k: c for k, (_, c) in LEADERS.items()} | {'saturocat': HEROINE, 'spartan_m': SPARTAN, 'spartan_f': SPARTAN_F}
    for key, c in cast.items():
        im = sp if key == 'mortalfolly' else recolour(sp, c)
        if key in ('saturocat', 'spartan_f'): im = feminine(im, c)
        back = {'mortalfolly': np.array([.16, .06, .07]), 'saturocat': np.array([.30, .11, .22])}.get(key, rgb(c['deep']) * .55 + .04)
        place(im, (395, 35, 815, 455), back, 1.0, .5).save(OUT / f'leader-{key}.png')
    # the Bastion helmet, one backdrop colour per class
    helm = Image.open(ART / 'bastion.png').convert('RGBA')
    for role, col in dict(rifleman=(.16, .22, .34), gunner=(.36, .20, .09), medic=(.42, .10, .12), engineer=(.36, .31, .08), recon=(.10, .30, .22)).items():
        place(helm, (330, 55, 695, 630), col, .97, .515).save(OUT / f'{role}.png')
