"""Makes thebastion.mod/portraits from the supplied artwork (kept in tools/art).
Run from the repository root:  python3 tools/portraits.py   (needs pillow, numpy, scipy)"""
import colorsys, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
sys.path.insert(0, 'tools/armour')
from armour import LEADERS
ART, OUT = pathlib.Path('tools/art'), pathlib.Path('thebastion.mod/portraits'); OUT.mkdir(exist_ok=True)
S = 256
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

def backdrop(col, size=S):
    y, x = np.mgrid[0:size, 0:size] / size; r = np.hypot(x - .5, y - .42)
    base = np.array(col, float); a = base * (1.25 - 1.15 * r)[..., None]
    rng = np.random.default_rng(7)
    for _ in range(46):
        i, j = rng.integers(0, size, 2); a[i:i + 2, j:j + 2] += rng.uniform(.15, .55)       # a few stars
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).convert('RGBA')

def place(im, box, col, h, cy=.5, cx=.5, nearest=False):
    if isinstance(im, np.ndarray): im = Image.fromarray((np.clip(im, 0, 1) * 255).astype('uint8'), 'RGBA')
    im = im.crop(box); k = S * h / im.height
    im = im.resize((round(im.width * k), round(im.height * k)), Image.NEAREST if nearest else Image.LANCZOS)
    bg = backdrop(col); at = (round(S * cx - im.width / 2), round(S * cy - im.height / 2))
    glow = Image.new('RGBA', bg.size); glow.paste((255, 255, 255, 70), at, im.getchannel('A')); bg.alpha_composite(glow.filter(ImageFilter.GaussianBlur(7)))
    lay = Image.new('RGBA', bg.size); lay.paste(im, at, im); bg.alpha_composite(lay); return bg.convert('RGB')

if __name__ == '__main__':
    sp = cut_spartan()
    Image.fromarray((sp * 255).astype('uint8'), 'RGBA').save('tools/art/spartan-cut.png')
    for key, (name, c) in LEADERS.items():
        im = sp if key == 'mortalfolly' else recolour(sp, c)
        back = rgb(c['deep']) * .55 + .04 if key != 'mortalfolly' else np.array([.16, .06, .07])
        place(im, (395, 35, 815, 455), back, .96, .52).save(OUT / f'leader-{key}.png')
    # the pink heroine: drop the grey editor background and the palette swatches, keep hard pixels
    a = np.asarray(Image.open(ART / 'heroine.png').convert('RGB')).astype(int); a = a[9:312, 4:305]
    grey = (a.max(2) - a.min(2) < 10) & (a.max(2) > 55) & (a.max(2) < 115); lab, _ = nd.label(grey)
    edge = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]); m = ~np.isin(lab, edge[edge > 0])
    lab, n = nd.label(nd.binary_opening(m, iterations=1)); m = lab == 1 + np.argmax(nd.sum(m, lab, range(1, n + 1)))
    m = nd.binary_propagation(m, mask=~np.isin(nd.label(grey)[0], edge[edge > 0])); m[:100, :56] = False
    her = Image.fromarray(np.dstack([a, m * 255]).astype('uint8'), 'RGBA'); her.save('tools/art/heroine-cut.png')
    place(her, (56, 2, 240, 186), [.30, .11, .22], .98, .53, nearest=True).save(OUT / 'leader-heroine.png')
    # the Bastion helmet, one backdrop colour per class
    helm = Image.open(ART / 'bastion.png').convert('RGBA')
    for role, col in dict(rifleman=(.16, .22, .34), gunner=(.36, .20, .09), medic=(.42, .10, .12), engineer=(.36, .31, .08), recon=(.10, .30, .22)).items():
        place(helm, (330, 55, 695, 630), col, .97, .515).save(OUT / f'{role}.png')
