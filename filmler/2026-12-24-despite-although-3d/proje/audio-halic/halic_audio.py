# Despite/Although (Haliç 1453) soundtrack v2: the skill's synthesized band arranged on this film's lines (all times come from
# zaman.json), countdown ticks + answer bell for the silent quiz, voice + music mixed (music ducked) -> out/halic/mix.wav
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
SPLASH = float(sys.argv[2])
b = M.Band()
bar_t = lambda a, z: list(np.arange(a, z - 1.99, 4 * Q))
A4, A8, A10, A11, A12, A13 = (L[k][0] for k in ("s04", "s08", "s10", "s11", "s12", "s13"))
for k, t in enumerate(bar_t(0.0, SPLASH)):            # story: march under the hauling
    M.oompah(b, t, M.CHB[k % 8 + 1], vel=0.5, pah_vel=0.32); M.snare_bar(b, t, "light", 0.45)
M.melody(b, "fife", M.theme(0.0, bars=range(1, 7)), 0.5, fn="fife")
M.roll(b, SPLASH - 1.3, SPLASH, 0.2, 0.55)
b.add("cymbal", I.cymbal(0.8, M._r()), SPLASH); b.add("timpani", I.timpani(F(34), 0.9, M._r()), SPLASH)
for k, t in enumerate(bar_t(A4, A13 - 0.3)):          # lesson: calm bed, never stops dead
    M.oompah(b, t, M.CHB[k % 8 + 1], vel=0.32, every=False, pah=False)
for a in np.arange(A4, A13 - 16, 16.0): M.melody(b, "vibes", M.theme(a, bars=range(1, 9), transpose=-12), 0.26, fn="vibes")
def count(a, z):
    for i in range(3): b.add("triangle", I.triangle(0.3, M._r()), a + (z - a) * i / 3)
count(L["s07"][1] + 0.1, A8 - 0.12); count(L["s11"][1] + 0.1, A12 - 0.05)
b.add("cymbal", I.cymbal(0.35, M._r()), A12); b.add("triangle", I.triangle(0.7, M._r()), A12); b.add("triangle", I.triangle(0.7, M._r()), A12 + 0.16)
for k, t in enumerate(bar_t(A13, T.DUR)):             # ending
    M.oompah(b, t, M.CHB[k + 5], vel=0.55, pah_vel=0.36); M.snare_bar(b, t, "march", 0.42)
M.melody(b, "fife", M.theme(A13, bars=range(5, 8), transpose=0), 0.5, fn="fife")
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
