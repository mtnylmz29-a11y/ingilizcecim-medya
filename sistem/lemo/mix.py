"""Standart miks: zaman.json'daki yerlerine sesler + isteğe bağlı yumuşak fon + sayfanın EV olaylarından küçük efektler.
Kullanım: python sistem/lemo/mix.py <film> <cikti.wav>
<film>/miks.json (isteğe bağlı): {"fon": "marimba"|"lofi"|"pizzicato"|"piyano"|"ukulele"|"yumusak"|"yok"|"auto", "fon_db": -26, "akorlar": [[57,60,64],[53,57,60],...], "efekt_db": -14}
<film>/events.json (events.mjs yazar, isteğe bağlı): {"dur", "ev": [{"t", "type": "pop|whoosh|ding|thump|click"}]}
Filmin kendi <film>/mix.py dosyası varsa teslim.sh onu kullanır; bu dosya varsayılandır."""
import json, os, sys, wave
import numpy as np

FILM, OUTW = sys.argv[1].rstrip("/"), sys.argv[2]
Z = json.load(open(f"{FILM}/ses/zaman.json", encoding="utf-8"))
M = json.load(open(f"{FILM}/miks.json")) if os.path.exists(f"{FILM}/miks.json") else {}
SR = 48000
if os.path.exists(f"{FILM}/events.json"):
    E = json.load(open(f"{FILM}/events.json"))
    dur = max(float(E.get("dur", 0)), Z["dur"])
else:
    E, dur = {"ev": []}, Z["dur"]
N = int(dur * SR) + SR
ses = np.zeros(N); fon = np.zeros(N); efk = np.zeros(N)


def oku(y):
    with wave.open(y) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
        sr = w.getframerate()
    return np.interp(np.arange(int(len(x) * SR / sr)) / SR, np.arange(len(x)) / sr, x)


sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import parazit  # 9 Aralık: satır sonu patlaması mikste de susturulur (asama=video'da ses.py çalışmaz)
for l in Z["satirlar"]:
    x = oku(f"{FILM}/ses/{l['id']}.wav"); a = int(l["t0"] * SR)
    x, _sus = parazit.sustur(x, SR)
    if _sus: print(f"  {l['id']}: satır sonu paraziti mikste susturuldu ({_sus*1000:.0f} ms)")
    ses[a:a + len(x)] += x[:N - a]

# fon müziği (Metin, 8 Aralık: "aptal müziği değiştir, ara sıra değişsin")
# türler: yumusak | marimba | lofi | pizzicato | piyano | ukulele | yok   (fon yoksa ya da "auto" ise: film adına göre dönüşümlü)
FONLAR = ["marimba", "lofi", "pizzicato", "piyano", "ukulele"]
tur = M.get("fon", "auto")
if tur == "yumusak" and not M.get("yumusak_kesin"):  # 9 Aralık: şablondan kopyalanan eski "yumusak" artık kabul edilmez
    tur = "auto"; M.pop("akorlar", None)
if tur in ("auto", None):
    tur = FONLAR[sum(map(ord, os.path.basename(FILM))) % len(FONLAR)]
t = np.arange(N) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
rng = np.random.default_rng(7)


def koy(dst, x, a):
    if 0 <= a < len(dst):
        dst[a:a + len(x)] += x[:len(dst) - a]


def ks(f, sure, parlak=0.5, cozunum=0.996):
    """Karplus-Strong tel sesi (gitar/pizzicato/piyano benzeri)."""
    n = int(sure * SR); p = max(2, int(SR / f))
    buf = rng.uniform(-1, 1, p); out = np.empty(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = cozunum * (parlak * buf[i % p] + (1 - parlak) * buf[(i + 1) % p])
    return out


def ksv(f, sure, parlak=0.5, cozunum=0.996):
    """Hızlı (vektörel) Karplus-Strong: periyot periyot işler."""
    n = int(sure * SR); p = max(2, int(round(SR / f)))
    buf = rng.uniform(-1, 1, p); out = []
    for _ in range(n // p + 1):
        out.append(buf.copy())
        buf = cozunum * (parlak * buf + (1 - parlak) * np.roll(buf, -1))
    return np.concatenate(out)[:n]


def zil(f, sure, k=6.0):
    tt = np.arange(int(sure * SR)) / SR
    return (np.sin(2*np.pi*f*tt) + 0.35*np.sin(2*np.pi*4*f*tt)*np.exp(-tt*20) + 0.15*np.sin(2*np.pi*10*f*tt)*np.exp(-tt*40)) * np.exp(-tt*k)


def piyano_ses(f, sure, hiz=0.8):
    """Piyano tınısı: hafif uyumsuz kısmi sesler (inharmonisite), çekiç vuruşu, iki aşamalı sönüm, çift tel detune."""
    tt = np.arange(int(sure * SR)) / SR
    B = 0.0004 * (f / 261.6) ** 0.5
    x = np.zeros_like(tt)
    for n in range(1, 11):
        fn_ = f * n * np.sqrt(1 + B * n * n)
        if fn_ > SR / 2.2: break
        a = (1 / n ** 1.3) * (0.6 + 0.4 * hiz) ** (n / 3)
        k1 = 1.2 + 0.9 * n + f / 400
        k2 = 0.25 + 0.08 * n
        env = 0.65 * np.exp(-tt * k1) + 0.35 * np.exp(-tt * k2)
        for d in (-0.0009, 0.0009):
            x += a * env * np.sin(2 * np.pi * fn_ * (1 + d) * tt + n)
    n_ = int(0.012 * SR)
    x[:n_] += rng.standard_normal(n_) * np.exp(-np.arange(n_) / n_ * 5) * 0.08 * hiz
    x *= np.minimum(1, tt / 0.002)
    son = int(0.08 * SR)
    x[-son:] *= np.linspace(1, 0, son)
    return x * hiz


if tur != "yok":
    AK = M.get("akorlar") or {
        "marimba": [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]],
        "lofi": [[57, 60, 64, 67], [53, 57, 60, 64], [60, 64, 67, 71], [55, 59, 62, 65]],
        "pizzicato": [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]],
        "piyano": [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]],
        "ukulele": [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]],
    }.get(tur, [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 60]])
    if tur == "yumusak":
        blok = 4.0
        for i in range(int(dur / blok) + 2):
            a, b = int(i * blok * SR), int(min(N, (i + 1) * blok * SR + SR))
            if a >= N: break
            tt = t[a:b] - i * blok
            env = np.minimum(1, tt / 1.2) * np.minimum(1, np.maximum(0, (blok + 1 - tt) / 1.2))
            for m in AK[i % len(AK)]:
                fon[a:b] += env * (np.sin(2*np.pi*hz(m)*tt) + 0.25*np.sin(4*np.pi*hz(m)*tt)) / 3
    else:
        bpm = {"marimba": 104, "lofi": 78, "pizzicato": 116, "piyano": 72, "ukulele": 96}[tur]
        vur = 60 / bpm; olcu = 4 * vur; nolcu = int(dur / olcu) + 2
        for o in range(nolcu):
            ak = AK[o % len(AK)]; t0 = o * olcu
            if tur == "marimba":
                desen = [0, 1, 2, 1, 0, 2, 1, 2]
                for k, d in enumerate(desen):
                    m = ak[d] + (12 if k in (2, 6) else 0)
                    koy(fon, zil(hz(m), 0.9, 7) * (0.9 if k % 2 == 0 else 0.6), int((t0 + k * vur / 2) * SR))
                koy(fon, zil(hz(ak[0] - 12), 1.6, 3) * 0.7, int(t0 * SR))
            elif tur == "pizzicato":
                desen = [0, 2, 1, 2, 0, 1, 2, 1]
                for k, d in enumerate(desen):
                    if k in (3, 7) and o % 2: continue
                    koy(fon, ksv(hz(ak[d] + 12), 0.35, 0.5, 0.985) * 0.8, int((t0 + k * vur / 2) * SR))
                koy(fon, ksv(hz(ak[0] - 12), 0.8, 0.5, 0.99) * 0.9, int(t0 * SR))
                koy(fon, ksv(hz(ak[0] - 5), 0.6, 0.5, 0.99) * 0.6, int((t0 + 2 * vur) * SR))
            elif tur == "piyano":
                for k, d in enumerate([0, 1, 2, 1, 2, 1]):
                    koy(fon, piyano_ses(hz(ak[d] + 12), 2.6, 0.55 + 0.1 * (k == 0)), int((t0 + k * olcu / 6) * SR))
                koy(fon, piyano_ses(hz(ak[0] - 12), 3.4, 0.75), int(t0 * SR))
                koy(fon, piyano_ses(hz(ak[0]), 3.0, 0.45), int(t0 * SR))
            elif tur == "ukulele":
                for k, (vur_t, guc) in enumerate([(0, 1), (1.5, .6), (2, .8), (3, .6), (3.5, .7)]):
                    for j, m in enumerate(ak):
                        koy(fon, ksv(hz(m), 0.9, 0.45, 0.993) * guc * 0.5, int((t0 + vur_t * vur + j * 0.012) * SR))
            elif tur == "lofi":
                for m in ak:  # yumuşak elektrik piyano akoru
                    koy(fon, zil(hz(m), olcu, 1.4) * 0.45, int(t0 * SR))
                    koy(fon, zil(hz(m), olcu / 2, 2.0) * 0.25, int((t0 + 2.5 * vur) * SR))
                for v in range(4):  # kick + hihat, hafif swing
                    if v in (0, 2):
                        kk = np.arange(int(0.25 * SR)) / SR
                        koy(fon, np.sin(2*np.pi*(55 + 60*np.exp(-kk*30))*kk) * np.exp(-kk*12) * 0.9, int((t0 + v * vur) * SR))
                    for h in (0, 0.58):
                        hh = rng.standard_normal(int(0.05 * SR)) * np.exp(-np.arange(int(0.05*SR))/SR*90)
                        koy(fon, np.diff(hh, prepend=0) * 0.12, int((t0 + (v + h) * vur) * SR))
        if tur == "lofi":
            fon += np.convolve(rng.standard_normal(N), np.ones(30)/30, "same") * 0.01  # plak cızırtısı
        # yumuşak yankı
        for gec, k in ((0.21, 0.28), (0.43, 0.14)):
            d = int(gec * SR); fon[d:] += fon[:-d] * k
    fon *= 10 ** (M.get("fon_db", -26) / 20) / (np.abs(fon).max() + 1e-9)
    # konuşurken fonu kıs (ducking)
    zarf = np.convolve(np.abs(ses), np.ones(SR // 10) / (SR // 10), mode="same")
    duk = np.clip(zarf / (zarf.max() + 1e-9) * 6, 0, 1)
    fon *= 1 - 0.55 * np.convolve(duk, np.ones(SR // 5) / (SR // 5), mode="same")
    son = int((dur - 2.0) * SR); fon[son:] *= np.linspace(1, 0, N - son)
    print(f"fon: {tur}")


def efekt(tip):
    n = int(0.35 * SR); t = np.arange(n) / SR
    if tip == "whoosh":
        g = np.random.default_rng(1).standard_normal(n); g = np.convolve(g, np.ones(40) / 40, "same")
        return g * np.sin(np.pi * t / t[-1]) * 0.6
    if tip == "ding": return np.sin(2 * np.pi * 1320 * t) * np.exp(-t * 9)
    if tip == "thump": return np.sin(2 * np.pi * (90 - 40 * t) * t) * np.exp(-t * 14)
    if tip == "click": return np.sin(2 * np.pi * 2000 * t) * np.exp(-t * 120)
    return np.sin(2 * np.pi * (520 + 900 * t) * t) * np.exp(-t * 18)  # pop


g = 10 ** (M.get("efekt_db", -14) / 20)
for e in E.get("ev", []):
    if e.get("type") in ("pop", "whoosh", "ding", "thump", "click"):
        x = efekt(e["type"]) * g; a = int(float(e["t"]) * SR)
        if a < N: efk[a:a + len(x)] += x[:N - a]

mix = ses * 0.9 + fon + efk
mix = mix[:int(dur * SR)]
mix /= max(1.0, np.abs(mix).max() / 0.95)
st = (np.repeat(mix[:, None], 2, 1) * 32767).astype(np.int16)
with wave.open(OUTW, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
print(f"miks: {OUTW} {dur:.2f} sn")
