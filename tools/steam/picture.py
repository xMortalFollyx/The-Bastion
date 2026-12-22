"""Makes thebastion.mod/preview.png, the picture on the Steam Workshop page and in the game's Mods list. Needs Pillow.
Run from the repository root:  python3 tools/steam/picture.py      Steam refuses pictures over 1 MB."""
import pathlib
from PIL import Image, ImageDraw, ImageFilter, ImageFont
W, H = 1280, 720; T = pathlib.Path('thebastion.mod/title'); OUT = pathlib.Path('thebastion.mod/preview.png')
def art(p, w): im = Image.open(p).convert('RGBA'); return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
pic = art(T / 'space.webp', W).crop((0, 0, W, H))
shade = Image.new('L', (W, 1)); shade.putdata([round(190 * max(0, 1 - x / 620)) for x in range(W)])
pic.paste((5, 7, 16), (0, 0), shade.resize((W, H)))
def drop(im, at, glow, r):
    a = Image.new('L', (W, H)); a.paste(im.getchannel('A'), at); g = Image.new('RGBA', (W, H), glow); g.putalpha(a.filter(ImageFilter.GaussianBlur(r)))
    pic.alpha_composite(g); layer = Image.new('RGBA', (W, H)); layer.paste(im, at); pic.alpha_composite(layer)
pic.alpha_composite(art(T / 'phalanx.webp', W).crop((0, 0, W, H)))
ship = Image.open('tools/steam/kestrel.png').convert('RGBA'); ship = ship.crop(ship.getbbox()); w = 420
drop(ship.resize((w, round(ship.height * w / ship.width)), Image.LANCZOS), (22, 330), (90, 150, 255, 255), 16)
logo = art(T / 'wordmark.webp', 470); drop(logo, (36, 66), (0, 0, 0, 255), 10)
font = '/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'
d = ImageDraw.Draw(pic); y = 66 + logo.height + 10
d.text((44, 22), 'T H E', font=ImageFont.truetype(font, 34), fill='#e8edf5', stroke_width=2, stroke_fill='#07080f')
d.text((42, y), 'A DROPNAUTS MOD', font=ImageFont.truetype(font, 56), fill='#e6b24c', stroke_width=3, stroke_fill='#07080f')
pic = pic.convert('RGB'); pic.save(OUT, optimize=True)
if OUT.stat().st_size > 1_000_000: pic.quantize(256, dither=Image.Dither.FLOYDSTEINBERG).save(OUT, optimize=True)
print(OUT, pic.size, OUT.stat().st_size, 'bytes'); assert OUT.stat().st_size < 1_048_576
