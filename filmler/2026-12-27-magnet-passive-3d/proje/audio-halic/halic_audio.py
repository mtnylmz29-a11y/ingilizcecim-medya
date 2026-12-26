# Magnet/passive soundtrack: pizzicato + brushes + vibes, own progressions for the story and the lesson part
import sys, os, wave
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, "../audio-template")]
import numpy as np
import timeline as T
import music as M
import instruments as I
from dsp import SR, place, integrated, dbg
F, Q = I.m2f, M.Q
L = {l["id"]: (l["t0"], l["t1"]) for l in T.Z["satirlar"]}
FL = float(sys.argv[2])  # the magnetizing pulse
b = M.Band(); r = M._r
B4 = 4 * 0.5  # one bar, 120 bpm
def pz(m, t, v, p=0.0, d=0.9): b.add("pizz", I.pluck(F(m), v, r(), d, 0.45), t, p, send=0.2)
def bs(m, t, v): b.add("bass", I.pluck(F(m), v, r(), 1.0, 0.25), t)
def vb(m, t, v, p=0.15): b.add("vib", I.vibes(F(m), v, r(), 1.6, damp=0.9), t, p, send=0.3)
def groove(a, z, prog, dens, brush=0.3, mel=None):
    """pizzicato bass + rolling off-beat arpeggio + brushes; prog = [(root, [chord tones])] one per bar, mel = bars of (beat, midi)"""
    n = 0; t = a
    while t < z - 0.25:
        root, ch = prog[n % len(prog)]
        for k, (bt, m) in enumerate([(0, root), (1.5, root + 7), (2, root + 12), (3.5, root + 7)]):
            if t + bt * .5 < z: bs(m, t + bt * .5, 0.7 if k == 0 else 0.5)
        pat = [0, 2, 1, 3, 2, 1, 3, 2] if n % 2 == 0 else [3, 1, 2, 0, 1, 3, 2, 1]
        for e in range(8):
            if dens < 2 and e % 2 == 0: continue
            if t + e * .25 < z: pz(ch[pat[e] % len(ch)] + (12 if (n % 4 == 3 and e > 5) else 0), t + e * .25, 0.42 + 0.12 * (e % 4 == 2), 0.35 * (-1) ** e)
        for q in range(4):
            if t + q * .5 < z and brush: b.add("brush", I.brush(brush * (1.1 if q % 2 else 0.7), r(), 0.3, swish=q % 2 == 0), t + q * .5, 0.1)
        if mel:
            for bt, m in mel[n % len(mel)]:
                if t + bt * .5 < z: vb(m, t + bt * .5, 0.5)
        t += B4; n += 1
Dm, Bb, Fj, C7 = (38, [62, 65, 69, 72]), (34, [62, 65, 70, 74]), (41, [60, 65, 69, 72]), (36, [60, 64, 67, 70])
Gj, Em, Cj, Dj = (43, [59, 62, 67, 71]), (40, [59, 64, 67, 71]), (36, [60, 64, 67, 72]), (38, [57, 62, 66, 69])
A = lambda k: L[k][0]
mel1 = [[(0, 74), (1.5, 77), (3, 76)], [(0.5, 74), (2, 70)], [(0, 72), (1, 77), (2.5, 81)], [(0, 79), (2, 76)], [], [(1, 82), (2, 81), (3, 77)], [(0, 81), (1.5, 79), (3, 77)], [(0, 76), (2.5, 72)]]
mel2 = [[(0, 79), (1, 83), (2, 86)], [], [(0.5, 84), (2, 83), (3, 79)], [(0, 81)], [(1, 79), (3, 74)], [(0, 76), (1.5, 79)], [], [(0, 78), (2, 81)]]
groove(0.0, A("s02"), [Dm, Dm, Bb, C7], 1, 0.25)
groove(A("s02"), A("s06"), [Dm, Bb, Fj, C7], 2, 0.32, mel1)
groove(A("s06"), A("s10"), [Bb, Fj, C7, Dm], 2, 0.36, mel1[4:] + mel1[:4])
b.add("pad", I.pad([F(m) for m in (50, 57, 62, 65)], max(0.5, FL - A("s10") - 0.4), 0.4, r()), A("s10"))     # tension before the pulse
for k, t in enumerate(np.arange(A("s10"), FL - 0.2, 0.25)): bs(38 + (k // 4) % 4, t, 0.3 + 0.02 * k)
b.add("hit", I.cymbal(0.8, r()), FL); b.add("hit", I.timpani(F(38), 0.9, r()), FL)
for i in range(9): b.add("clink", I.triangle(0.25 + 0.03 * i, r(), 0.35, 1500 + 170 * ((i * 5) % 7)), FL + 1.27 + 0.03 * i, 0.5 * (-1) ** i)
groove(FL + 0.5, A("s12"), [Bb, C7], 2, 0.3)
groove(A("s12"), L["s12"][1], [Gj, Em], 1, 0.22)
groove(A("s13"), A("s15"), [Gj, Em, Cj, Dj], 1, 0.26, mel2)
groove(A("s15"), L["s19"][1], [Em, Cj, Gj, Dj], 1, 0.26, mel2[4:] + mel2[:4])
def count(a, z):
    for i in range(3): b.add("tick", I.triangle(0.3, r()), a + (z - a) * i / 3); bs(43, a + (z - a) * i / 3, 0.5)
count(L["s12"][1] + 0.1, A("s13") - 0.05); count(L["s19"][1] + 0.1, A("s20") - 0.05)
for k, m in enumerate((79, 83, 86)): vb(m, A("s20") + 0.08 * k, 0.6)
groove(A("s20") + 0.4, A("s22"), [Cj, Dj], 1, 0.22)
groove(A("s22"), T.DUR - 1.2, [Gj, Cj, Em, Dj], 2, 0.34, mel2)
for k, m in enumerate((67, 71, 74, 79)): vb(m, T.DUR - 1.2 + 0.03 * k, 0.6); 
bs(43, T.DUR - 1.2, 0.8)
M.TARGET.update(pizz=-5, bass=-3, vib=-6, brush=-16, pad=-9, hit=-6, clink=-12, tick=-9)
mus, levels = M.render(b)
N = int(round(T.DUR * SR)); m2 = np.zeros((2, N)); n = min(N, mus.shape[1]); m2[:, :n] = mus[:, :n]; mus = m2
f = int(1.0 * SR); mus[:, -f:] *= np.linspace(1, 0, f)
def read(p):
    w = wave.open(p); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
    return np.interp(np.arange(0, len(x), sr / SR), np.arange(len(x)), x)
vo = np.zeros((2, N))
for lid, (t0, _) in L.items():
    p = os.path.join(sys.argv[1], lid + ".wav")
    if os.path.exists(p): place(vo, read(p), t0)
vo = vo[0]; vo *= dbg(-16.0 - integrated(np.stack([vo, vo])))
k = int(0.25 * SR); cs = np.cumsum(np.concatenate([np.zeros(k), (np.abs(vo) > 0.02).astype(float), np.zeros(k)])); env = ((cs[k:] - cs[:-k]) / k)[k // 2:k // 2 + N]
duck = dbg(-10.0 * np.clip(env * 4, 0, 1))
mus *= dbg(-25.0 - integrated(mus)) * duck
out = mus + vo[None, :]; pk = np.abs(out).max(); out *= min(1.0, 0.89 / pk)
assert np.isfinite(out).all()
os.makedirs(os.path.join(HERE, "../out/halic"), exist_ok=True)
w = wave.open(os.path.join(HERE, "../out/halic/mix.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out.T * 32767).astype(np.int16).tobytes()); w.close()
print("mix ok", round(N / SR, 2), "peak", round(pk, 3))
