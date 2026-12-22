"""Makes the spatha's sounds. Run from the repository root:  python3 tools/voices/spatha.py   (needs numpy, scipy, ffmpeg)"""
import json, pathlib, subprocess
import numpy as np
from scipy import signal
SR = 44100; OUT = pathlib.Path('thebastion.mod/sfx/combat'); OUT.mkdir(parents=True, exist_ok=True); rng = np.random.default_rng(11)
def band(n, a, b): return signal.sosfilt(signal.butter(2, [a, b], 'band', fs=SR, output='sos'), rng.standard_normal(n))
def ring(x, f, d): return sum(a * np.sin(2 * np.pi * f * q * x + q) * np.exp(-x * (d + 3 * q)) for q, a in ((1, .8), (1.52, .6), (2.31, .55), (3.17, .4), (4.43, .3), (5.9, .2)))
def hum(x, f, wob): return np.tanh(2.2 * (np.sin(2 * np.pi * f * x + 1.5 * np.sin(2 * np.pi * wob * x)) + .5 * np.sin(2 * np.pi * f * 2.01 * x)))
def draw():
    x = np.arange(int(SR * .75)) / SR; return band(len(x), 2500, 9000) * np.exp(-((x - .13) / .07) ** 2) * .9 + ring(x, 1150, 6) * np.clip((x - .15) * 40, 0, 1) * .35 + hum(x, 105 + 70 * np.clip(x * 3, 0, 1), 9) * np.exp(-((x - .33) / .17) ** 2) * .28
def swing(k):
    x = np.arange(int(SR * .42)) / SR; e = np.exp(-((x - .13) / .06) ** 2); return band(len(x), 500 + 150 * k, 3600) * e * 1.2 + hum(x, 120 + 90 * e + 10 * k, 14) * np.exp(-((x - .14) / .09) ** 2) * .42
def hit(k):
    x = np.arange(int(SR * .6)) / SR; t = np.clip(x - .06, 0, None); on = (x > .06)
    return np.pad(swing(k), (0, len(x)))[:len(x)] * .5 + on * (band(len(x), 120, 900) * np.exp(-t * 34) * 2.2 + band(len(x), 2500, 9000) * np.exp(-t * 26) * .7 + ring(t, 640 + 90 * k, 9) * .42)
man = {}
for name, w in {'draw': draw(), 'swing_1': swing(0), 'swing_2': swing(1), 'hit_1': hit(0), 'hit_2': hit(1)}.items():
    w = w / np.abs(w).max() * .8; w[-600:] *= np.linspace(1, 0, 600)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '96k', str(OUT / f'spatha-{name}.mp3')], input=w.astype('<f4').tobytes(), check=True)
    man['thebastion_spatha_' + name] = {'file': f'spatha-{name}.mp3', 'vol': 1}
(OUT / 'manifest.json').write_text(json.dumps(man, indent=1) + '\n')
