# cartoon-3d — Segment Zero tarzı yerel üretim (Claude Code, Metin'in bilgisayarı)

**Tek cümleyle kullanım:** Metin "cartoon-3d ile şu konuda video yap" der. Claude Code bu dosyayı okur ve aşağıdaki adımları sırayla yapar. Yalnızca senaryo onayı için bir kez sorar, gerisini sormadan yapar.

- Referans görünüm: Segment Zero (instagram.com/p/DgVVKIItCu4).
  - Mürekkep çizgili, fasulye kafalı 2B karakter kartları, ışıklı ve boyalı bir 3B dünyada durur.
  - Alan derinliği (DOF), süzülen kamera, ortada kalın kelime kelime altyazı.
- Beceri: [mromidev/claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts) → `cartoon-3d-short` (Remotion + three.js).
- İlk film: 2026-12-23 "Despite mı, Although mu?" (Haliç 1453, gemilerin karadan yürütülmesi).
  - Kod: `E:\ingilizcecim-3d\src\videos\halic\`

## 1. Kurulum (bir kez yapıldı, 10 Aralık 2026)

| Ne | Yer |
|---|---|
| Beceri reposu | `E:\projeler\claude-animated-shorts`, junction → `C:\Users\Metin\.claude\skills\cartoon-3d-short` |
| Remotion projesi | `E:\ingilizcecim-3d` (Remotion 4.0.290, three 0.175, R3F 9, postprocessing) |
| Geçici klasör (bundle'lar ~1,3 GB) | `E:\remotion-tmp` → `REMOTION_TMP`, `TEMP`, `TMP` buraya |
| npm önbelleği | `E:\projeler\npm-cache` |
| Python (whisper, scipy, fonttools) | `E:\ingilizcecim\venv` |
| Kenney CC0 modelleri | `E:\ingilizcecim-3d\public\bridge\kenney\` (kenney.nl curl'e 403 verdiği için GitHub aynası `series-ai/jam-ready-assets`'ten indirildi) |
| Altyazı yazı tipi | `public\fonts\Rubik.ttf` (OFL; ğĞşŞİıçÇöÖüÜ hepsi var) |
| Chrome | `C:\Program Files\Google\Chrome\Application\chrome.exe`, `--gl angle` (GPU) |

## 2. Her yeni video: adım adım

1. **Konu ve gün:** `git pull`. Gün, slot ve id kuralları için `sistem/YEREL_URETIM.md` §2–3'e bak.
   - Son 14 günde aynı konu olmaz.
   - Bilgiler en az 2 kaynaktan doğrulanır: Cambridge / Oxford / Merriam-Webster / British Council; etimoloji için Etymonline.
2. **Senaryo:** Türkçe, ~3 kelime/sn, 35–60 sn, 12 civarı satır.
   - Tek konu, tek mantıklı ve gerçekçi olay. Tarihî olay iyi çalışır.
   - Türk genç/yetişkin ya da tarihî karakterler; çocuksu maskot yok.
   - Metin'e senaryoyu ve kaynakları göster, onaylayınca devam et.
3. **Ses:** `filmler\<tarih>-<ad>\ses.json`, ardından `sistem/lemo/ses.py` (Gemini TTS, ses **Kore**).
   - Kota biterse ses.py başka Gemini modeline geçer. O da biterse ElevenLabs.
   - İngilizce satırlarda `dil: en` kullanılır. Türkçe satırdaki İngilizce kelimeyi `okunus` alanında bile **İngilizce yazımla** bırak ("Although'dan sonra…").
     - "Olzou" gibi Türkçe okunuş yazımı Gemini'de bozuk çıktı.
   - Süre 60 sn'yi geçerse ses.json'daki `bas` / `ara` / `son` / `araliklar` boşluklarını kıs.
   - Kontrol: `sistem/lemo/ses_kontrol.py filmler\<film>` → "temiz" olmalı.
4. **Sahne:** son filmin klasörünü kopyala: `src\videos\halic` → `src\videos\<ad>`. Kenney modeli yüklemeden çalışır.
   - `ses\zaman.json` → `src\videos\<ad>\zaman.json`
     - Not: ses.py'nin whisper kelime zamanları 1,5 kat kayık. `story.ts` bunu `fix()` ile düzeltiyor; kopyada kalsın.
   - `story.ts`: çekim listesi (`S(id, a, b, ışık, kalabalık, filo, cue)`), kameralar, `W(satır, "kelime")` ile kelimeye bağlı kesmeler, DOF.
   - Dünya (`world.ts` / `<yer>.ts` / `build.ts`): mekânın geometrisi, bitki örtüsü.
   - `cast.ts`: kalabalık rolleri.
   - `toon.ts`: kıyafetler; yeniçeri / levent / Sultan / paşa / Bizans askeri hazır.
   - `Captions.tsx`:
     - `KEY` / `KEY_SPANS`: sarı kelimeler.
     - `WRONG`: kırmızı, üstü çizili yanlış cümle.
     - Kapanış kartında ingilizcecim.com var.
   - `src\Root.tsx`'e `<Composition id="<Ad>Short" …>` ekle. Tip kontrolü: `npx tsc --noEmit`.
     - Bridge.tsx'teki `Element | null` uyarıları şablondan gelir, zararsızdır.
5. **Still kontrolü (zorunlu):**
   - `COMP=<Ad>Short REMOTION_TMP=E:/remotion-tmp node scripts/bridge-stills.mjs out/<ad>/x_ <kareler> 0.5` (kare başı ~8 sn).
   - Her çekimin ortasından 6–8 still al.
   - `py scripts/sbs_sheet.py` ile becerinin `references/frames` kareleriyle yan yana koy.
   - Boş, sade, kadrajdan çıkmış ya da duvarın arkasında kalmış kamera varsa düzelt.
6. **Müzik + miks:**
   - `audio-halic\halic_audio.py`'yi kopyala ve bölümleri satır zamanlarına göre düzenle. Becerinin sentez bandını kullanır (tuba, fife, ıslık korosu, trampet, zil).
   - Ses −16 LUFS; müzik konuşma altında −9 dB kısılır.
   - Çalıştır: `E:\ingilizcecim\venv\Scripts\python audio-<ad>\<ad>_audio.py <film>\ses` → `out\<ad>\mix.wav`.
7. **Render (parça parça, zorunlu):** `sh scripts/render-chunks.sh <Ad>Short out/<ad> 0-224 225-449 450-674 ...`
   - 225 karelik parçalar, `--concurrency 3`, 2K ölçek. Script sonunda parçaları `video.mp4` olarak birleştirir.
   - Tek seferde render olmaz: Chrome'un GPU süreci her karede bellek sızdırıyor (170. karede 19 GB).
   - Varsayılan 8 sekme WebGL'i açamıyor ve zaman aşımına düşüyor.
   - Parça başı ~8 dk; 59 sn'lik video ~50 dk.
   - Ardından ffmpeg ile 1080×1920'ye indir ve mix.wav'ı ekle (`-map 0:v:0 -map 1:a:0`), AAC.
   - Ses −14 LUFS için: `-af "volume=2dB,alimiter=limit=0.89"`.
   - Boyut <50 MB: `-crf 20 -maxrate 5.5M` ile ~30 MB çıkar.
8. **Teslim:** `gunler\<tarih>\` altına şunları koy:
   - `<ad>.mp4`, `<ad>_kapak.jpg`, `<ad>_kareler.jpg` (8 kare), `<ad>.srt`, `<ad>_kaynak.md`
   - Kapak: en dolu kare + büyük başlık, ortadaki 1080×1350 alanında.
   - Sonra commit + push → kuyruk kaydı (`"uretim": "yerel (cartoon-3d-short)"`, `"stil": "cartoon-3d"`) → günlük satırı → push.

## 3. Kurallar (özet)

- 1080×1920, 30 fps, 35–60 sn, <50 MB.
- Altyazı ve önemli öğeler **üst 250 px** ve **alt 380 px** dışında kalır (altyazı y≈1080).
- Altyazı: ortada, kalın, beyaz, siyah kontur, kelime kelime, anahtar İngilizce kelime sarı.
- Ses her yerde net; satır sonunda tıslama/patlama yok (`parazit.py` / `ses_kontrol.py`).
- Müzik yalnızca becerinin kendi sentezi (lisans derdi yok).

## 4. Bilinen sorunlar ve çözümleri

- **`delayRender "bridge kit"` takılması** (178 sn zaman aşımı, rastgele): GLB yükleyen `loadKit` + `delayRender`'dan kaynaklanıyordu.
  - Halic kopyasında model yükleme tamamen kaldırıldı (ağaç ve çalılar prosedürel).
  - Kenney modeli gerekirse yükleme geri eklenmeli; takılırsa önce bunu hatırla.
- **Kenney sitesi** curl'e 403 veriyor: `media.githubusercontent.com/media/series-ai/jam-ready-assets/...` (LFS) kullan.
- **Gemini TTS kotası** (429): ses.py kendi kendine başka modele geçer; satırlar `E:\ingilizcecim\tmp\ses_cache`'te önbellekte.
- **Disk:** her bundle `E:\remotion-tmp`'ye ~1,3 GB kopyalar. Proje bitince oradaki `remotion-webpack-bundle-*` klasörlerini sil.

## 5. Dersler: Despite/Although v2 (24 Aralık 2026, Metin'in düzeltmeleri)

Örnek alınacak film artık bu sürüm: `filmler/2026-12-24-despite-although-3d/` (bilgisayarda `E:\ingilizcecim-3d\src\videos\halic`).
- **Titreyen zemin:** iki yüzey aynı yükseklikteyse kareden kareye biri öne çıkar. Yüzeyler arasında en az birkaç cm bırak. Durağan kare bunu göstermez: her çekimden ardışık 5–10 kareyi yan yana kontrol et.
- **Kesik başlangıç:** `ses.py` düzeltildi (Whisper 16 kHz, satır başı kırpılmıyor). Kelime zamanları artık doğru: eski `story.ts` kopyalarındaki `/ 1.5` bölmesi KALDIRILMALI.
- **Görünmeyen güverte:** üçgenlerin sırası ters olunca yüzey üstten görünmez. Yeni nesneye yukarıdan ve yandan bak.
- **Havada duran karakter:** yer yüksekliği rıhtımın dışında da rıhtım yüksekliğini verir; karakterleri gerçek zeminin üstüne koy, altlarına `blob` gölgesi ekle.
- **Söz ile görüntü aynı olmalı:** "yağlıyor" denirken çekiç olmaz.
- **Anlatım:** hikâye en çok ~15 sn. Türkçe cümle + iki İngilizce cümle kartta BÜTÜN ve renkli durur; altyazı y≈1405, yüz ve ağız kapanmaz; sonda geri sayımlı soru.
- **Bulutta render (bilgisayar kapalıyken):** `Cartoon 3D render` iş akışı (film, cikti) kareleri 45'lik parçalara böler, 18 iş paralel çalışır; 69 sn'lik film ~2 saat. Kapak: `Cartoon 3D kapak` (kare no).

