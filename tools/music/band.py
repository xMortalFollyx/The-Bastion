"""The Bastion's band: lyre, aulos, war horns, men's choir, low strings, war drums and shields. All synthesised, no samples."""
import subprocess
from functools import lru_cache
import numpy as np
from scipy import signal
SR = 44100
MODES = dict(dorios=(0, 1, 3, 5, 7, 8, 10),      # the Greeks' Dorian, the "manly" mode (today's Phrygian)
             hijaz=(0, 1, 4, 5, 7, 8, 10), aeolian=(0, 2, 3, 5, 7, 8, 10), harmonic=(0, 2, 3, 5, 7, 8, 11),
             phrygios=(0, 2, 3, 5, 7, 9, 10),    # the Greeks' Phrygian (today's Dorian)
             mixo=(0, 2, 4, 5, 7, 9, 10))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
sos = lambda kind, f, n=2: signal.butter(n, f, kind, fs=SR, output='sos')
filt = lambda x, kind, f, n=2: signal.sosfilt(sos(kind, f, n), x)

class Band:
    def __init__(self, root, mode, bpm, beats, seed=1):
        self.root, self.mode, self.e, self.beats = root, MODES[mode], 30 / bpm, beats     # e = one eighth note
        self.bus, self.rng, self.end = {}, np.random.default_rng(seed), 0
    def midi(self, d): return self.root + self.mode[d % 7] + 12 * (d // 7)
    def put(self, bus, t, w, vol=1.0, pan=0.0):
        i = int(max(0, t) * SR); b = self.bus.get(bus)
        need = i + len(w)
        if b is None or b.shape[1] < need:
            n = np.zeros((2, max(need + SR * 8, 0 if b is None else b.shape[1])))
            if b is not None: n[:, :b.shape[1]] = b
            self.bus[bus] = b = n
        a = (pan + 1) * np.pi / 4
        b[0, i:need] += w * vol * np.cos(a) * 1.414; b[1, i:need] += w * vol * np.sin(a) * 1.414
        self.end = max(self.end, t + len(w) / SR)
    def bar(self, n): return n * self.beats * self.e
    def human(self, s=.007): return self.rng.normal(0, s)

    # ---- instruments
    def lyre(self, t, m, vol=.5, pan=0, dark=0): self.put('lyre', t + abs(self.human(.004)), _pluck(int(m), dark), vol * self.rng.uniform(.85, 1.05), pan)
    def aulos(self, t, m, d, vol=.3, pan=.15, drone=False):
        n = int(SR * (d * .96 + .05)); x = np.arange(n) / SR
        vib = .16 * np.sin(2 * np.pi * 5.3 * x + self.rng.random() * 6) * np.clip(x * 3 - .6, 0, 1); scoop = -.55 * np.exp(-x * 32)
        ph = 2 * np.pi * np.cumsum(hz(m + (0 if drone else 1) * (vib + scoop))) / SR; w = np.zeros(n)
        for k, a in enumerate((.55, .75, 1, .8, .62, .4, .3, .2, .13, .08), 1):
            if hz(m) * k < 9000: w += a * np.sin(k * ph + k * .7)
        w += filt(self.rng.standard_normal(n), 'band', [1500, 5000]) * .22
        self.put('aulos', t + self.human(), w * _env(n, .035, .07) * (1 + .06 * np.sin(2 * np.pi * 5.3 * x)), vol * .32, pan)
    def horn(self, t, m, d, vol=.4, pan=-.2):
        n = int(SR * (d * .97 + .12)); x = np.arange(n) / SR; out = np.zeros(n)
        bright = np.clip(x / .09, 0, 1) * (.55 + .45 * np.exp(-x * 1.6)) * (.55 + .6 * vol)
        for det in (-.05, .045):
            ph = 2 * np.pi * np.cumsum(hz(m + det + .07 * np.sin(2 * np.pi * 4.6 * x) * np.clip(x - .35, 0, 1) - .35 * np.exp(-x * 40))) / SR
            for k in range(1, 15):
                if hz(m) * k > 9000: break
                out += np.sin(k * ph) * np.exp(-(k - 1) * (.62 - .42 * bright)) * (1.0 if k > 1 else .8)
        self.put('horn', t + self.human(), out * _env(n, .05, .14), vol * .20, pan)
    def choir(self, t, m, d, vol=.4, vowel='ah'):
        n = int(SR * (d + .30)); x = np.arange(n) / SR
        for v in range(5):
            det = self.rng.normal(0, .09); r = self.rng.uniform(4.6, 5.8)
            ph = np.cumsum(hz(m + det + .12 * np.sin(2 * np.pi * r * x + v))) / SR + self.rng.random()
            self.put('choir_' + vowel, t + self.rng.uniform(0, .03), (2 * (ph % 1) - 1) * _env(n, .16, .30), vol * .11, (v - 2) * .38)
    def shout(self, t, vol=.8, m=45):                       # a rank of men: HA!
        n = int(SR * .34); x = np.arange(n) / SR
        for v in range(9):
            f = hz(m + self.rng.normal(0, 1.3) + 5 * np.exp(-x * 22) - 5 * x / .34); ph = np.cumsum(f) / SR + self.rng.random()
            w = (2 * (ph % 1) - 1) + self.rng.standard_normal(n) * (.25 + .9 * np.exp(-x * 45))
            self.put('choir_ah', t + self.rng.uniform(0, .028), w * _env(n, .012, .2) * np.exp(-x * 5), vol * .16, self.rng.uniform(-.8, .8))
    def strings(self, t, m, d, vol=.3, trem=0, pan=0):
        n = int(SR * (d + .25)); x = np.arange(n) / SR
        for v, det in enumerate((-.08, .02, .09)):
            ph = np.cumsum(hz(m + det + .06 * np.sin(2 * np.pi * 5.1 * x + v * 2))) / SR + v * .37
            w = (2 * (ph % 1) - 1) * _env(n, .12 if not trem else .03, .22)
            if trem: w *= .35 + .65 * np.abs(np.sin(np.pi * trem * x))
            self.put('strings', t, w, vol * .17, pan + (v - 1) * .5)
    def stab(self, t, m, d, vol=.5):                        # bowed basses digging in
        n = int(SR * (d * .85 + .03)); x = np.arange(n) / SR
        for v, det in enumerate((-.07, .06)):
            ph = np.cumsum(np.full(n, hz(m + det))) / SR
            self.put('strings', t, (2 * (ph % 1) - 1) * _env(n, .008, .05) * (.45 + .55 * np.exp(-x * 9)), vol * .24, v - .5)
    def drum(self, t, vol=1.0, pitch=1.0, pan=0): self.put('drum', t + self.human(.003), _drum(round(pitch, 2), int(self.rng.integers(3))), vol * .85, pan)
    def tek(self, t, vol=.5, pan=.3): self.put('perc', t + self.human(.003), _tek(int(self.rng.integers(4))), vol * .5, pan)
    def jingle(self, t, vol=.4, pan=-.35): self.put('perc', t + self.human(.003), _jingle(int(self.rng.integers(4))), vol * .28, pan)
    def shield(self, t, vol=.7, pan=None): self.put('perc', t, _shield(int(self.rng.integers(5))), vol * .42, self.rng.uniform(-.6, .6) if pan is None else pan)
    def stomp(self, t, vol=.8):
        for _ in range(5): self.put('drum', t + self.rng.uniform(0, .022), _stomp(int(self.rng.integers(5))), vol * .3, self.rng.uniform(-.7, .7))
    def wind(self, t, d, vol=.2, lo=250, hi=900):
        n = int(SR * d); x = np.arange(n) / SR
        for p in (-.7, .7): self.put('air', t, filt(self.rng.standard_normal(n), 'band', [lo, hi]) * (.5 + .5 * np.sin(2 * np.pi * x / 9.7 + p * 3)) * _env(n, 2.5, 3), vol * .5, p)
    def gong(self, t, vol=.5, f=92):
        n = SR * 6; x = np.arange(n) / SR; w = np.zeros(n)
        for r, a in ((1, 1), (1.51, .7), (2.07, .8), (2.74, .55), (3.42, .5), (4.13, .35), (5.4, .3), (6.8, .2)):
            w += a * np.sin(2 * np.pi * f * r * x + r) * np.exp(-x * (.45 + r * .28)) * np.clip(x * 25 / r, 0, 1)
        self.put('perc', t, w, vol * .2)

    # ---- phrases: "degree:eighths", r = rest, | is only for reading
    def line(self, play, bar, text, up=0, **kw):
        t = self.bar(bar)
        for tok in text.replace('|', ' ').split():
            d, n = tok.split(':'); n = float(n) * self.e
            if d != 'r': play(t, self.midi(int(d)) + 12 * up, n, **kw)
            t += n
    def pluck_line(self, bar, text, up=0, vol=.55, pan=.1, orn=False):
        t = self.bar(bar)
        for tok in text.replace('|', ' ').split():
            d, n = tok.split(':'); n = float(n)
            if d != 'r':
                m = self.midi(int(d)) + 12 * up; self.lyre(t, m, vol, pan)
                if n >= 4 and orn:                         # tremolo on long notes, as on a bouzouki or lyre
                    k = int(n * 2)
                    for i in range(1, k): self.lyre(t + i * self.e / 2, m, vol * (.35 + .25 * i / k), pan)
            t += n * self.e
    def arp(self, bar, roots, pattern, up=0, vol=.3, pan=-.3, dark=1):
        """pattern: chord steps, one per eighth; '.' is silence"""
        for b, r in enumerate(roots):
            for i, p in enumerate(pattern.split()):
                if p != '.': self.lyre(self.bar(bar + b) + i * self.e, self.midi(r + int(p)) + 12 * up, vol * (1.15 if i == 0 else 1), pan, dark)

    # ---- mixing
    def mix(self, path, lufs=-16, room=.24, size=2.2, tail=3.5):
        n = int((self.end + .2) * SR); wet = np.zeros((2, n)); dry = np.zeros((2, n))
        send = dict(lyre=.8, aulos=1.0, horn=1.3, choir_ah=1.5, choir_oh=1.6, strings=1.0, drum=.55, perc=.8, air=.3)
        gain = dict(lyre=1, aulos=.95, horn=1.05, choir_ah=3.1, choir_oh=2.7, strings=1.6, drum=.66, perc=1.3, air=.8)
        for name, b in self.bus.items():
            b = b[:, :n] if b.shape[1] >= n else np.pad(b, ((0, 0), (0, n - b.shape[1])))
            if name.startswith('choir'):
                f = ((650, 1.0, 110), (1080, .55, 130), (2500, .22, 220), (3300, .12, 260)) if name.endswith('ah') else ((400, 1.0, 90), (750, .5, 110), (2400, .10, 220))
                src = b; b = np.zeros_like(src) + filt(src, 'low', 300) * .30
                for fc, g, bw in f: b += signal.sosfilt(sos('band', [fc - bw, fc + bw], 1), src) * g * 1.5
            if name == 'strings': b = filt(b, 'low', 1700) + filt(b, 'band', [180, 420], 1) * .3
            if name == 'aulos': b = filt(b, 'high', 220) * .7 + filt(b, 'band', [900, 1900], 1) * .6
            b = b * gain[name]; dry += b; wet += b * send[name]
        L = int(SR * size); x = np.arange(L) / SR; r = np.random.default_rng(9)
        for ch in (0, 1):
            ir = filt(r.standard_normal(L), 'band', [180, 5200]) * np.exp(-x * 6.2 / size) * np.clip(x / .012, 0, 1); ir /= np.sqrt((ir ** 2).sum())
            dry[ch] += signal.fftconvolve(wet[ch], ir)[:n] * room * 1.7
        out = filt(dry, 'high', 30); out = out / np.percentile(np.abs(out), 99.7) * .62; out = np.tanh(out * 1.15) / 1.02
        k = int(tail * SR); out[:, -k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 1.3
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', f'loudnorm=I={lufs}:TP=-1.5:LRA=14', '-ar', '44100',
                        '-c:a', 'libmp3lame', '-b:a', '128k', str(path)], input=out.T.astype('<f4').tobytes(), check=True)
        return round(n / SR, 1)

def _env(n, a, r):
    e = np.ones(n); i, j = min(n // 2, max(1, int(a * SR))), min(n // 2, max(1, int(r * SR)))
    e[:i] = np.sin(np.linspace(0, np.pi / 2, i)) ** 2; e[-j:] *= np.cos(np.linspace(0, np.pi / 2, j)) ** 2; return e
@lru_cache(None)
def _pluck(m, dark):
    f = hz(m); n = int(SR * 2.6); x = np.arange(n) / SR; w = np.zeros(n)
    for k in range(1, 26):
        fk = f * k * np.sqrt(1 + .00012 * k * k)
        if fk > 11000: break
        a = abs(np.sin(np.pi * k * .19)) / k ** (1.25 if dark else .95)
        w += a * np.sin(2 * np.pi * fk * x + k) * np.exp(-x * (1.3 + .42 * k) * (f / 200) ** .45)
    w[:90] *= np.linspace(0, 1, 90); w += filt(np.random.default_rng(m).standard_normal(n) * np.exp(-x * 260), 'band', [900, 4500]) * .35
    return w * _env(n, .001, .3) * .75
@lru_cache(None)
def _drum(p, s):
    r = np.random.default_rng(s); n = int(SR * 1.1); x = np.arange(n) / SR
    f = (52 + 62 * np.exp(-x * 26)) * p; w = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 4.6) + .4 * np.sin(2 * np.pi * np.cumsum(f * 1.59) / SR) * np.exp(-x * 11)
    return np.tanh((w + filt(r.standard_normal(n), 'low', 900) * np.exp(-x * 60) * 2.2) * 1.5) * .8 * _env(n, .001, .2)
@lru_cache(None)
def _tek(s):
    r = np.random.default_rng(40 + s); n = int(SR * .2); x = np.arange(n) / SR
    return (np.sin(2 * np.pi * (410 + s * 9) * x) * np.exp(-x * 45) + filt(r.standard_normal(n), 'band', [1400, 6500]) * np.exp(-x * 70) * 1.6) * _env(n, .0005, .05)
@lru_cache(None)
def _jingle(s):
    r = np.random.default_rng(60 + s); n = int(SR * .3); x = np.arange(n) / SR; w = filt(r.standard_normal(n), 'high', 6000) * .6
    for f in r.uniform(4200, 9800, 7): w += .3 * np.sin(2 * np.pi * f * x + f)
    return w * np.exp(-x * 26) * _env(n, .002, .05)
@lru_cache(None)
def _shield(s):
    r = np.random.default_rng(80 + s); n = int(SR * 1.2); x = np.arange(n) / SR; b = r.uniform(330, 410); w = filt(r.standard_normal(n), 'band', [600, 6000]) * np.exp(-x * 55) * 2.4
    for q, a in ((1, .9), (1.63, .8), (2.41, .7), (3.27, .55), (4.52, .45), (6.1, .3), (7.9, .2)): w += a * np.sin(2 * np.pi * b * q * x + q) * np.exp(-x * (5 + q * 2.2))
    return w * _env(n, .0008, .2) * .5
@lru_cache(None)
def _stomp(s):
    r = np.random.default_rng(90 + s); n = int(SR * .3); x = np.arange(n) / SR
    return (np.sin(2 * np.pi * np.cumsum(48 + 60 * np.exp(-x * 40)) / SR) * np.exp(-x * 16) * 1.3 + filt(r.standard_normal(n), 'band', [90, 1400]) * np.exp(-x * 32) * 2.5) * _env(n, .001, .08)
