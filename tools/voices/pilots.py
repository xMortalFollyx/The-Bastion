"""Makes the Spartan pilots from the game's own recordings: the Kestrel's pilot and the strike pilots.
Run from the repository root:  python3 tools/voices/pilots.py <folder of the unpacked game>/dist/assets/sfx/voice
The same treatment as the squad (heroic.py), with a second, lower throat under it and the pilot's own radio."""
import json, pathlib, subprocess, sys
import numpy as np
from scipy import signal
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import heroic as h
SR, SRC, OUT = h.SR, h.SRC / 'radio', pathlib.Path('thebastion.mod/sfx/voice/pilots'); OUT.mkdir(parents=True, exist_ok=True)
CAST = dict(kestrel=(.955, -1.5), strike=(.935, -1.9))
sos = lambda kind, f, n=2: signal.butter(n, f, kind, fs=SR, output='sos')
def level(x):                                    # loudness of the spoken parts only
    k = SR // 50; e = (x[:len(x) // k * k].reshape(-1, k) ** 2).mean(1); return np.sqrt(e[e > e.max() * .02].mean())
def read(path, af=f'aresample={SR}'):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-af', af, '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def pilot(path, size, semi, seed):
    voice = lambda s, p: read(path, f'aresample=48000:resampler=soxr,asetrate={48000 * s:.0f},aresample=48000,rubberband=tempo={1 / s:.4f}:pitch={2 ** (p / 12):.5f}:formant=preserved:pitchq=quality,aresample={SR}')
    x = voice(size, semi); low = voice(size * .9, semi - 2.5); n = min(len(x), len(low)); x = x[:n] / np.abs(x).max() * .7; low = low[:n] / np.abs(low).max() * .7
    x = x + .38 * np.r_[np.zeros(int(.007 * SR)), signal.sosfilt(sos('low', 1100), low)][:n]
    x = signal.sosfilt(sos('high', 70), x)
    x = h.peak(x, 135, 4.5, .8); x = h.peak(x, 460, -2.5, 1); x = h.peak(x, 2800, 5, .9)
    x = h.squeeze(x); x = np.tanh(x * 2) / 2
    r = np.random.default_rng(seed); tail = int(SR * .5); y = np.r_[x, np.zeros(tail)]
    y = y + .8 * signal.fftconvolve(y, h.HALL)[:len(y)]
    # a little of the helmet radio on top, and its click when he lets go
    rad = np.tanh(signal.sosfilt(sos('band', [650, 3300]), y) * 7) / 7; y = y + .55 * rad
    hiss = signal.sosfilt(sos('band', [900, 4200]), r.standard_normal(len(y))); y += hiss * .0035 * np.r_[np.ones(n), np.zeros(tail)]
    k = int(.03 * SR); y[n:n + k] += signal.sosfilt(sos('band', [1200, 4000]), r.standard_normal(k)) * np.exp(-np.arange(k) / SR * 130) * .05
    y *= level(read(path)) * 1.12 / level(y[:n]); p = np.abs(y).max(); y = np.tanh(y / .93) * .93 if p > .93 else y
    f = int(SR * .08); y[-f:] *= np.linspace(1, 0, f); return y
if __name__ == '__main__':
    done = {}
    for i, (key, e) in enumerate(json.loads((SRC / 'manifest.json').read_text()).items()):
        who = key.split('_')[1]
        if who not in CAST: continue
        to = pathlib.Path(e['file']).stem + '.mp3'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', str(OUT / to)], input=pilot(SRC / e['file'], *CAST[who], i).astype('<f4').tobytes(), check=True)
        done[key] = {**e, 'file': to}
    (OUT / 'manifest.json').write_text(json.dumps(done, indent=1) + '\n'); print(len(done), 'lines')
