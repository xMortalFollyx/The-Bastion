"""Makes the heroic squad voices from the game's own recordings: all four men and all four women.
Run from the repository root:  python3 tools/voices/heroic.py <folder of the unpacked game>/dist/assets/sfx/voice
Needs numpy, scipy and ffmpeg with rubberband."""
import json, pathlib, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy import signal
SRC, OUT = pathlib.Path(sys.argv[1]), pathlib.Path('thebastion.mod/sfx/voice/spartans'); OUT.mkdir(parents=True, exist_ok=True)
SR = 32000; rng = np.random.default_rng(300)
# How far each voice drops: "size" moves throat and pitch together (a bigger speaker), "pitch" the note alone.
CAST = dict(m1=(.95, -1.2), m2=(.96, -1.0), m3=(.92, -1.8), m4=(.93, -1.6), f1=(.975, -.6), f2=(.97, -.7), f3=(.955, -.9), f4=(.955, -.9))

def hall():                                     # a short bronze hall: a few hard returns, then a dark tail
    n = int(SR * .75); t = np.arange(n) / SR
    tail = signal.sosfilt(signal.butter(2, [220, 3400], 'band', fs=SR, output='sos'), rng.standard_normal(n)) * np.exp(-t * 8.5)
    ir = tail / np.sqrt((tail ** 2).sum()) * .30
    for d, g in ((.013, .22), (.021, .17), (.034, .13), (.052, .09)): ir[int(d * SR)] += g
    return ir
HALL = hall()

def peak(x, f, db, q):
    a, w = 10 ** (db / 40), 2 * np.pi * f / SR; al = np.sin(w) / 2 / q
    b = [1 + al * a, -2 * np.cos(w), 1 - al * a]; d = [1 + al / a, -2 * np.cos(w), 1 - al / a]
    return signal.lfilter(np.array(b) / d[0], np.array(d) / d[0], x)

def squeeze(x, thr=.16, ratio=3.2):
    env = signal.lfilter([1 - np.exp(-1 / (.012 * SR))], [1, -np.exp(-1 / (.012 * SR))], np.abs(x)) * 1.5 + 1e-6
    return x * np.where(env > thr, (env / thr) ** (1 / ratio - 1), 1)

def heroic(path, voice):
    size, semi = CAST[voice]; man = voice[0] == 'm'
    af = f'aresample=48000:resampler=soxr,asetrate={48000 * size:.0f},aresample=48000,rubberband=tempo={1 / size:.4f}:pitch={2 ** (semi / 12):.5f}:formant=preserved:pitchq=quality,aresample={SR}'
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-af', af, '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float); x = x / (np.abs(x).max() + 1e-9) * .7
    x = signal.sosfilt(signal.butter(2, 75 if man else 120, 'high', fs=SR, output='sos'), x)
    x = peak(x, 145 if man else 230, 5.0 if man else 3.5, .8)       # chest
    x = peak(x, 480, -2.0, 1.0); x = peak(x, 2900, 3.5, .9)          # less box, more command
    x = squeeze(x); x = np.tanh(x * 1.6) / 1.6
    y = np.r_[x, np.zeros(int(SR * .45))]
    y = y + signal.fftconvolve(y, HALL)[:len(y)]
    loud = np.sqrt((x ** 2).mean()); y *= .165 / loud
    p = np.abs(y).max(); y = np.tanh(y / .93) * .93 if p > .93 else y
    k = int(SR * .08); y[-k:] *= np.linspace(1, 0, k)
    return y

def one(job):
    name, e = job; voice = e['file'].split('/')[0]
    to = e['file'].replace('/', '_')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '56k', str(OUT / to)],
                   input=heroic(SRC / e['file'], voice).astype('<f4').tobytes(), check=True)
    # Loudness is already even, so the volumes are too; pain and wounds stay a little under the orders.
    return name, {'file': to, 'vol': .9 if 'pain' in to or 'wounded' in to else 1.05, 'rate': [1, 1]}

if __name__ == '__main__':
    jobs = [(k, e) for k, e in json.loads((SRC / 'manifest.json').read_text()).items() if e.get('file', '').split('/')[0] in CAST]
    with ThreadPoolExecutor(4) as ex: done = dict(ex.map(one, jobs))
    # "Going to sidearm!" no longer fits a soldier drawing a sword, so the engaging line stands in for it.
    for k in done:
        if k.endswith('_dry_1'): done[k] = {**done[k.replace('dry_1', 'engage_1')]}
    (OUT / 'manifest.json').write_text(json.dumps(done, indent=1) + '\n'); print(len(done), 'lines')
