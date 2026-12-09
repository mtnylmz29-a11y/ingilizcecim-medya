"""Satır sonu TTS parazitini bulur (ses.py ve ses_kontrol.py ortak kullanır).
18 Kasım 2026: Gemini satır sonuna ~160 ms tam seviyede patlama ekliyor.
9 Aralık 2026 (Metin: "yine bazı cümlelerin sonunda hışırtı"): eski kural yalnızca konuşmadan >=60 ms sessizlikle
ayrılmış patlamayı yakalıyordu. Yeni kurallar:
  A) konuşma bittikten sonra >=60 ms (Türkçe ç/t kapanması ~40 ms, kelimeyi kesmemek için) sessizlik (< -45 dB), ardından > -30 dB patlama (daha kısığı t/ç bırakma sesidir, kesilmez);
  B) son 400 ms içinde dijital sıfır boşluğu (< -150 dB) ve ondan sonra yüksek ses (> -20 dB) — Gemini patlama imzası;
  C) dosyanın sonuna dayanan, 60–300 ms süren, konuşmanın tepe seviyesine yakın (>= tepe-6 dB) blok ve öncesinde >= 10 dB düşüş.
bul(y, sr) -> kesme örneği (int) ya da None."""
import numpy as np


def _db(x): return 20 * np.log10(np.sqrt(np.mean(np.asarray(x, dtype=np.float64) ** 2)) + 1e-12) if len(x) else -200.0


def bul(y, sr=24000):
    y = np.asarray(y, dtype=np.float32); L = len(y)
    n = int(.01 * sr)
    if L < 10 * n: return None
    bas = max(0, L - int(.6 * sr))
    env = np.array([_db(y[i:i + n]) for i in range(bas, L - n + 1, n)])
    m = len(env); idx = lambda k: bas + k * n
    # B
    son40 = max(0, m - 40)
    for k in range(son40, m):
        if env[k] < -150 and k + 1 < m and env[k + 1:].max() > -20:
            j = k
            while j > 0 and env[j - 1] > -20: j -= 1
            return idx(max(0, j - 1))
    # C
    tum = np.array([_db(y[i:i + n]) for i in range(0, L - n + 1, n)])
    tepe = np.percentile(tum[tum > -60], 95) if (tum > -60).any() else -20
    j = m
    while j > 0 and env[j - 1] >= tepe - 6: j -= 1
    blok = m - j
    if 6 <= blok <= 30 and j >= 4 and env[j - 4:j].min() <= env[j:].mean() - 10:
        return idx(j)
    # A
    sess = env < -45; k = 0
    while k < m:
        if sess[k]:
            j = k
            while j < m and sess[j]: j += 1
            if j - k >= 6 and j < m and m - j <= 30 and env[j:].max() > -30:
                return idx(k + 1)
            k = j
        else: k += 1
    return None


def sustur(y, sr=24000):
    """Kesme noktasından sonrasını 15 ms yumuşak geçişle sessize çevirir; uzunluk aynı kalır."""
    y = np.array(y, dtype=np.float32, copy=True); c = bul(y, sr)
    if c is None: return y, 0.0
    f = min(int(.015 * sr), c); y[c - f:c] *= np.linspace(1, 0, f); y[c:] = 0.0
    return y, (len(y) - c) / sr
