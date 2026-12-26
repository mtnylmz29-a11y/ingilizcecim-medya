"""2026-12-26 much shorter (comic-history): the standard mix (voice + piano bed + small effects, sistem/lemo/mix.py)
plus the style's paper foley, synthesised from the page's events (events.json): slaps, scissors snips, tearing, countdown ticks.
Usage (teslim.sh): python mix.py <film> <out.wav>"""
import json, os, subprocess, sys, wave
import numpy as np

FILM, OUTW = os.path.abspath(sys.argv[1].rstrip('/')), sys.argv[2]
REPO = os.path.dirname(os.path.dirname(FILM))
tmp = OUTW + '.base.wav'
subprocess.run([sys.executable, os.path.join(REPO, 'sistem/lemo/mix.py'), FILM, tmp], check=True)
with wave.open(tmp) as w:
    SR = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64).reshape(-1, 2) / 32768
N = len(x); f = np.zeros(N); rng = np.random.default_rng(1226)


def band(n, lo, hi):
    s = np.fft.rfft(rng.standard_normal(n)); fr = np.fft.rfftfreq(n, 1 / SR)
    s[(fr < lo) | (fr > hi)] = 0
    y = np.fft.irfft(s, n); return y / (np.abs(y).max() + 1e-9)


def env(n, att, dec):
    tt = np.arange(n) / SR
    return np.minimum(1, tt / att) * np.exp(-tt / dec)


def slap(big=False):
    n = int(0.35 * SR); tt = np.arange(n) / SR
    crack = band(n, 2500, 7000) * env(n, 0.001, 0.012) * 0.8
    body = band(n, 300, 2500) * env(n, 0.002, 0.05) * 0.9
    thump = np.sin(2 * np.pi * (90 if big else 120) * tt) * env(n, 0.003, 0.09 if big else 0.06) * (1.0 if big else 0.6)
    return (crack + body + thump) * (1.0 if big else 0.7)


def snip():
    n = int(0.25 * SR); y = np.zeros(n)
    for d in (0.0, 0.045):
        a = int(d * SR); m = int(0.05 * SR)
        y[a:a + m] += band(m, 3000, 9000) * env(m, 0.0005, 0.006) * 0.9
    tt = np.arange(n) / SR
    y += np.sin(2 * np.pi * 3100 * tt) * env(n, 0.001, 0.05) * 0.12
    return y


def tear():
    n = int(0.55 * SR); tt = np.arange(n) / SR
    y = band(n, 600, 5000) * (0.5 + 0.5 * (rng.random(n) > 0.6)) * np.minimum(1, tt / 0.05) * np.exp(-tt / 0.25)
    return y * 0.6


def tick():
    n = int(0.12 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1800 * tt) * 0.5 + band(n, 2000, 6000) * 0.3) * env(n, 0.0005, 0.015)


G = {'slap': slap(), 'slapBig': slap(True), 'snip': snip(), 'tear': tear(), 'tick': tick()}
E = json.load(open(os.path.join(FILM, 'events.json'))) if os.path.exists(os.path.join(FILM, 'events.json')) else {'ev': []}
for e in E.get('ev', []):
    y = G.get(e.get('type'))
    if y is None: continue
    a = int(float(e['t']) * SR)
    if a >= N: continue
    m = min(len(y), N - a); f[a:a + m] += y[:m]
f *= 10 ** (-15 / 20)
x[:, 0] += f; x[:, 1] += f
pk = np.abs(x).max()
if pk > 0.98: x *= 0.98 / pk
with wave.open(OUTW, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
os.remove(tmp)
print('mix:', OUTW)
