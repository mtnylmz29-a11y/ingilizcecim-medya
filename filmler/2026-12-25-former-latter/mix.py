"""2026-12-25 former/latter (ipad-sketch): the standard mix (voice + ukulele bed + small effects, sistem/lemo/mix.py)
plus the style's foley: pencil on paper, lettering, colouring, lead taps, driven by the page's marks (events.json).
Usage (teslim.sh): python mix.py <film> <out.wav>"""
import json, os, subprocess, sys, wave
import numpy as np

FILM, OUTW = os.path.abspath(sys.argv[1].rstrip('/')), sys.argv[2]
REPO = os.path.dirname(os.path.dirname(FILM))
tmp = OUTW + '.base.wav'
subprocess.run([sys.executable, os.path.join(REPO, 'sistem/lemo/mix.py'), FILM, tmp], check=True)
with wave.open(tmp) as w:
    SR = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64).reshape(-1, 2) / 32768
N = len(x); f = np.zeros(N); rng = np.random.default_rng(1225)


def band(n, lo, hi):
    """band-limited noise via FFT mask"""
    s = np.fft.rfft(rng.standard_normal(n)); fr = np.fft.rfftfreq(n, 1 / SR)
    s[(fr < lo) | (fr > hi)] = 0
    y = np.fft.irfft(s, n); return y / (np.abs(y).max() + 1e-9)


E = json.load(open(os.path.join(FILM, 'events.json'))) if os.path.exists(os.path.join(FILM, 'events.json')) else {'ev': []}
for e in E.get('ev', []):
    ty, t0, d = e.get('type', ''), float(e.get('t', 0)), max(0.03, float(e.get('d', 0)))
    a = int(t0 * SR)
    if a >= N: continue
    if ty.startswith('mark_'):
        n = int(min(d, 2.5) * SR) + 1
        tt = np.arange(n) / SR
        if ty == 'mark_color':      # broad, low, back-and-forth
            y = band(n, 300, 2600) * (0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 6.5 * tt))) * 0.5
        elif ty == 'mark_write':    # choppy lettering
            y = band(n, 900, 4200) * (0.35 + 0.65 * (np.sin(2 * np.pi * 9 * tt + rng.uniform(0, 6)) > -0.2)) * 0.42
        elif ty == 'mark_light':
            y = band(n, 1400, 5000) * 0.18
        else:                       # graphite line
            y = band(n, 700, 4200) * (0.75 + 0.25 * rng.standard_normal(n).clip(-1, 1)) * 0.45
        env = np.minimum(1, tt / 0.02) * np.minimum(1, (tt[-1] - tt + 1e-4) / 0.03)
        y = y * env; f[a:a + n] += y[:N - a]
    elif ty == 'click':             # the lead touching down
        n = int(0.02 * SR); y = band(n, 2500, 7000) * np.exp(-np.arange(n) / SR * 260) * 0.5
        f[a:a + n] += y[:N - a]
f *= 10 ** (-31 / 20) / max(1e-9, np.percentile(np.abs(f[f != 0]), 99) if np.any(f) else 1)
# duck the foley while someone speaks
Z = json.load(open(os.path.join(FILM, 'ses/zaman.json'), encoding='utf-8'))
duck = np.ones(N)
for l in Z['satirlar']:
    a, b = int(l['t0'] * SR), int(l['t1'] * SR); duck[a:b] = 0.55
duck = np.convolve(duck, np.ones(SR // 20) / (SR // 20), 'same')
m = x + (f * duck)[:, None]
m /= max(1.0, np.abs(m).max() / 0.95)
with wave.open(OUTW, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m * 32767).astype(np.int16).tobytes())
os.remove(tmp)
print(f'miks + kalem efektleri: {OUTW} {N / SR:.2f} sn')
