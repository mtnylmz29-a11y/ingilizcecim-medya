# ingilizcecim — İzinli stil listesi

## ⚠️ YENİ SİSTEM 10 Aralık 2026 (Metin) — BU BÖLÜM AŞAĞIDAKİ HER ŞEYDEN ÖNCE GELİR
Metin: "Benim sana attıklarımın stilleri hangileriyse o stilleri kullanmanı istiyorum." Son videolar her gün sıfırdan basit şekillerle çizildiği için kalitesizdi. **Bundan sonra yalnızca aşağıdaki 19 stil (sırayla) kullanılır; aşağıdaki eski stil listesi ARŞİVDİR, kullanılmaz.**

### Kural: SIFIRDAN ÇİZİM YASAK — kütüphanenin hazır demosundan başla
lemo-opuscar kütüphanesinde (`$LIB/styles/<stil>/`) her stilin `STYLE.md` (görsel dil), `DEMO.md` (çekim, ritim, hikâye yapısı) ve çalışan `demo/` kodu var (karakter çizimi, ışık, kamera, yazı tipleri hazır).
1. `STYLE.md` ve `DEMO.md`'yi baştan sona oku.
2. `demo/` klasörünü olduğu gibi `filmler/<film>/` içine kopyala. Karakter motorunu (chars.js vb.), sahne/ışık kodunu, kamera hareketlerini, yazı tiplerini **koru**; yalnızca hikâyeyi, sahneleri, replikleri, renkleri ve karakterlerin görünüşünü bizim konumuza göre değiştir. Zamanlamayı `ses/zaman.json`'a bağla (BULUT_LEMO.md sözleşmesi).
3. Demo kalitesinin ALTINA düşme: sahne dolu, ışıklı, katmanlı; karakterler demo kadar ayrıntılı; kamera hareketi (yakın/geniş çekim, itme, kesme) var. Demoyu "basitleştirmek" yasak.
4. Demo hikâyesini, karakterlerini, şakalarını kopyalama (DEMO.md'nin dediği gibi); dil bilgisini taşıyan kendi mantıklı hikâyemizi kur.

### İzinli stiller (Metin'in seçtikleri + referanslarından) — 19 stil, SIRAYLA döner
Hepsi `$LIB/styles/<ad>/` altında hazır demosuyla var: game-show, desktop-flythrough, crayon-book, comic-history, crayon-world, impasto, paper-popup, microgame, ipad-sketch, midcentury-toon, iso-infographic, scifi-toon, scratch-film, ukiyoe, urban-sketch, stick-explainer, tilt-shift (Metin'in listesi, 10 Aralık) + hd-2d, flat-space-explainer (referans videolardan). Ayrıca yerel üretimde `cartoon-3d` (Segment Zero tarzı, sistem/CARTOON3D.md).

**SEÇİM KURALI (zorunlu, Metin: "her gün aynı stil yaptın"):** stil `veri/stil_sirasi.json`'dan alınır: `stiller[sonraki]`. Video kuyruğa yazılırken aynı yazımda `sonraki` 1 artırılır (sona gelince 0) ve `gecmis`e {tarih, id, stil} eklenir. Konuya hiç uymuyorsa yalnızca bir sonrakiyle yer değiştirilebilir. **Son 10 videoda kullanılmış stil asla seçilmez.** Denetmen: kayıttaki stil sıradaki stil değilse ya da son 10'da varsa DUZELT.

Referans eşleşmeleri (ipucu): scifi-toon ↔ cizgi.anilar / cizgilianilarimiz; ipad-sketch ↔ koraygunes; midcentury-toon ↔ onurhuseyinkocak; hd-2d ↔ Clue/fidelis; flat-space-explainer ↔ ayvalik.defteri; cartoon-3d ↔ Segment Zero.

### cartoon-3d (Metin 25 Aralık 2026'da beğendi: "Tarzını beğendim, bu stili kullanarak videolar yapabilirsin")
`stil_sirasi.json`'da sıraya eklendi; artık BULUTTA da üretilir. lemo-opuscar'da yoktur: demo olarak `filmler/2026-12-24-despite-although-3d/` klasörü kopyalanır. Önce `sistem/CARTOON3D.md`'yi (özellikle §5) oku. Klasör ve kompozisyon adları (`src/videos/halic`, `HalicShort`) aynı kalır, iş akışları bunlara bağlıdır; konuya göre dünya, sahne, karakter, kart metinleri ve `ses_birlestir.py` içindeki satır listesi değişir. Aynı Haliç sahnesi yeniden kullanılmaz. Render: `Cartoon 3D render` (~2 saat; üretime erken başla), takılan parça için `Cartoon 3D tamir`, kapak için `Cartoon 3D kapak`. Denetmen bu stili lemo posteri yerine Despite/Although v2 videosuyla karşılaştırır.

### Diğer
- `stil` alanına kütüphane adını aynen yaz (örn. `scifi-toon`).
- Ortak: yazılar kalın ve net, anahtar kelime sarı/yeşil vurgulu; Türkçe harf yaması otomatik; 15+ kitle; mantıklı hikâye; müzik kuralı (aşağıdaki bölümler hâlâ geçerli).
- Denetmen: videoyu stilin `poster.jpg`'si ve demosuyla karşılaştırır; belirgin şekilde daha basit/boş/özensizse DUZELT verir.

---

## (ARŞİV — 10 Aralık öncesi kurallar; yukarıdaki yeni sistemle çelişen her şey geçersiz)


## ⚠️ 10 Aralık: Bu bölümün YERİNE sistem/ANLATIM_SABLONU.md geçer (hikâye yok, öğretmen anlatımı). Aşağısı arşiv.
## (ARŞİV) GÜNCELLEME 9 Aralık 2026 (akşam) — ANLATIM: MANTIKLI HİKÂYE (Metin; tüm stillerden ÖNCE gelir)
Metin: "Konuyu mantıklı, gündelik hayattan ya da tarihten bir olayı canlandırarak, hikâyelendirerek anlat. Ali Ayşe'ye ip uzatmış falan… saçmalık."
- Her video **tek, mantıklı, gerçekçi bir sahne/olay** üzerine kurulur ve dilbilgisi o olayın içinde **doğal olarak** geçer. Önce olay, sonra kural.
- Kaynak: (a) gündelik hayat — sınav sabahı, kayıp telefon, kafede sipariş karışıklığı, maç sonrası, iş görüşmesi, kargo gecikmesi, yurt odası; (b) tarih/gerçek olay — Titanik ("Had they seen the iceberg earlier…"), Apollo 13, Fleming'in penisilini, Pompeii, Türk tarihinden olaylar.
  Örnek (it-cleft): Bir kafede yanlış sipariş gelir; garson "It was the latte that you ordered, not the mocha" der → vurgu yapısı bu cümleden açılır.
- **Yasak:** sembolik/absürt eylemler (birine ip uzatmak, havada uçan harfler arasında koşmak), bağlamsız karakter adları (Ali, Ayşe) ile anlamsız diyaloglar, olaysız "karakter kuralı söyler" sahneleri.
- Karakterlerin her hareketi sahnede bir sebebe dayanmalı; izleyici "neden böyle yaptı?" diye sormamalı.
- Denetmen: olay mantıksız ya da dilbilgisi olaya zorla eklenmişse DUZELT.

## GÜNCELLEME 9 Aralık 2026 — HEDEF KİTLE 15 YAŞ ÜSTÜ (Metin; tüm stillerden ÖNCE gelir)
İzleyici lise (9–12. sınıf), YDT/YDS adayı ve yetişkin. Videolar **çocuğa anlatır gibi OLMAYACAK**.
- **Yasak:** bilge baykuş, sevimli hayvan maskotlar (tilki, kedi, ayıcık vb.) anlatıcı/öğretmen olarak; bebeksi, iri gözlü "tatlı" çocuk karakterler; masal anlatıcısı tonu ("bir varmış bir yokmuş", "haydi bakalım", "aferin"); çocuk kitabı sesi.
- **Kullan:** genç/yetişkin karakterler (lise öğrencisi, üniversiteli, çalışan, tarihî kişiler); gerçek hayat sahneleri (sınav salonu, kampüs, ofis, kafe, sosyal medya, yolculuk); esprili ama zeki, akranla konuşan bir ton; kısa ve net cümleler; sınav ipuçları ("YDT'de bu tuzak sık çıkar").
- Stil listesindeki "sevimli/çocuk kitabı" tarifleri yalnızca **çizim tekniği** olarak alınır; karakterler ve anlatım yine 15+ olmalı (ör. `storybook` dokusu olabilir ama masal tonu olmaz; `ip-hikaye-3b`'deki tilki maskot kullanılmaz).
- Denetmen bu kurala aykırı videoya DUZELT verir.

**Kural:** Videolar bu listedeki stillerden ya da aşağıdaki "Yeni stil" kuralına uyan yeni stillerden üretilir.
Metin bir stili beğenmezse "Liste dışı"na taşınır, beğendiği yeni stil "İzinli"ye eklenir. Kuyruk kaydının `stil` alanına aşağıdaki adı aynen yaz.

**GÜNCELLEME 28 Kasım 2026 — Metin: "Aynı stilleri tekrar edip durma."**
- **Tekrar yasağı:** Bir stil, son **8 videoda** (kuyruktaki son 8 üretim, ekstralar dahil) kullanıldıysa yeniden seçilmez. Önce hiç kullanılmamış ya da en uzun süredir kullanılmayan stili seç. (Son günlerde storybook, scifi-toon, buyuk-kafa-flat ve flat-vector üst üste döndü; bu olmayacak.)
- **Yeni stil:** Metin'in zevki bu dosyadaki stillerden ve "Ortak beğeniler"den öğrenildi. Bu listede OLMAYAN yeni stiller de kullanılabilir; şartlar: (1) "Ortak beğeniler"e uyar (sıcak, sakin, nazik karakterler, barışçıl yüzler, karakter + hikâye, en az 5 sahne, okunaklı altyazı); (2) bulutta ücretsiz, kodla yapılabilir (görüntü üreteci yok); (3) telifli karakter/marka yok, 18 yaş altına uygun; (4) "Liste dışı"ndaki ve aşağıdaki "eski" stillerden biri değil. Yeni stilin `stil` adı `yeni-<kisa-ad>` olur ve aşağıdaki "Denenen yeni stiller" tablosuna bir satır eklenir (tarih, video, nasıl göründüğü). Metin beğenirse İzinli'ye, beğenmezse Liste dışı'na taşınır.
- **Oran:** Yaklaşık her 3 videodan biri yeni bir stil olsun; diğerleri İzinli listeden, tekrar yasağına uyarak.
- Denetmen, bu şartlara uyan `yeni-` stile "listede yok" diye DUZELT vermez; yalnızca tekrar yasağını ve şartları denetler.

## İzinli stiller

| Stil | Nasıl görünür |
|---|---|
| `stickman` | **Metin'in favorisi (ilk referans resmi, RedStick hissi).** lemo-opuscar kütüphanesindeki `stick-explainer` stilini temel al (styles/stick-explainer/STYLE.md ve demosu). Kalın siyah çizgili ince gövde, büyük yuvarlak renkli kafa (kendi rengimiz: lacivert #13235B ya da mercan #FF5A4E; RedStick'in kırmızı karakteri kopyalanmaz); beyaz yuvarlak kafalı çöp adam + sıcak, boyalı/çizgi film arka planlar (mahkeme salonu, göl kenarı, sınıf) de olur (örnekler: stickmancomedyusa, mrstickman_1, marisol_vane1, momentumkafasi); sade, açık renkli sınıf/ev/kafe arka planları; diyalogla komik ama kısa sahneler. **Yüz ifadeleri barışçıl ve sıcak olmalı:** gülümseme, meraklı/şaşkın ama tatlı bakış, hafif kaş kaldırma. Öfkeli, bağıran, kaşları çatık, dişleri görünen ya da alaycı/kötü niyetli yüz YOK; şaşkınlık bile yumuşak (küçük 'o' ağız). Karakterler birbirine nazik davranır. |
| `cartoon` | Yumuşak, yuvarlak hatlı sevimli çizgi film; sıcak ışık (lamba ışığı, gölge), pastel/toprak renkler, tüylü sevimli hayvan ya da karakterler; ortada tek kalın beyaz altyazı kelimesi (örnekler: bahcemor civcivleri, kisabirmesele uçurumdaki koyunlar). Düz 2B halk hikâyesi/fıkra sahneleri de bu stile girer (örnek: otstudio1 — çam ormanı, köylü dede, masal karakterleri). |
| `flat-vector` | Kalın koyu dış çizgili düz vektör; büyük gözlü sevimli karakterler (kask, yelek gibi detaylar); tarihî sahneler de olur (örn. Osmanlı sarayı, padişah ve yeniçeriler; olaayinasili), basit nesne hikâyeleri (fanustaki japon balığı; dominohikaye); turuncu/sarı sıcak gökyüzü, şantiye/şehir gibi sahneler; üstte koyu bantta büyük harfli başlık, nesnelerin üstünde krem etiket balonları, altta krem kutuda altyazı. |
| `explainer-3d` | Koyu lacivert zeminli 3B anlatım: sarı numara rozeti + kalın başlık, telefon/kasa gibi canlanan nesneler, 1-2-3 adım çipleri. |
| `scifi-toon` | "Have / Get Something Done" (19 Kasım) videosu: renkli atölye/garaj, Ece + usta + robot, sahneye göre değişen renk teması. |
| `storybook` | Resimli çocuk kitabı: suluboya/pastel boya dokusu, sıcak renkler, anlatıcı sesiyle masal akışı (etimoloji için çok uygun). |
| `comic-art` | Çizgi roman: paneller, kalın mürekkep çizgisi, konuşma balonları, "POW" tarzı ses yazıları, nokta tram dokusu. |
| `claymation` | Hamur animasyonu görünümü: yumuşak, parmak izi dokulu yuvarlak 3B karakterler, sıcak stüdyo ışığı. |
| `anime` | Anime tarzı: büyük parlak gözler, temiz çizgi, cel gölgelendirme, canlı gökyüzü arka planları. Gerçek anime karakterleri kullanılmaz. |
| `3d-animation` | Yumuşak ışıklı, Pixar benzeri ama özgün 3B karakterler. |
| `cgi-motion` | Parlak 3B nesneler ve hareketli tipografi; kamera hareketli, modern reklam hissi. |
| `retro-low-poly` | PS2 dönemi düşük poligonlu 3B: köşeli modeller, düz renkler, hafif bulanık doku; karlı orman, kütük kulübe, kar fırtınası gibi sahneler, ekranın üstünde beyaz kalın altyazı. (Örnekler: gravur.studyo, kendinyap3d, gercekhikaye — blok/voksel dünya.) |
| `harita-anlatim` | Uydu görüntüsü haritada animasyonlu anlatım: koyu ton harita (NASA Blue Marble gibi kamu malı görüntü), çizilen sınırlar, hareket eden oklar/yollar, küçük ikon işaretleri, üstte koyu kutuda kalın büyük harfli başlık ("MISIR NEDEN NİL'DE?"), renkli rozetlerle sayı/yüzde. **Kelimelerin Tarihçesi için çok uygun:** kelimenin ülkeden ülkeye yolculuğu harita üzerinde çizilir. (Örnekler: haritaninardi, haritadanhikaye, fiskosya, aklindakalsinw, meridyentarih, merak.sizsiniz.) |
| `silhouette-hikaye` | Bej, kâğıt dokulu sade zemin; siyah siluet karakter (şapkalı çiftçi gibi), basit güneş/ağaç/çit; ufuk çizgisi; altta krem kutuda altyazı, anahtar kelime turuncu vurgulu. Sakin, masal gibi anlatım. (Örnekler: infoboxtr, kissa.dan.hisse — omuzunda kova taşıyan köylü.) |
| `tabela-tipografi` | Düz illüstrasyon: iki elin tuttuğu sarı karton/tabela üzerinde el yazısı büyük yazı; mavi düz zemin; yazı kelime kelime belirir. Kısa vurucu cümleler, kural/özet ekranları için. (Örnek: mezgilika.) |
| `yuvarlak-kafa` | Beyaz yuvarlak kafalı, iki nokta gözlü sevimli karakter (eldivenli el, yöresel kıyafet olabilir); arka plan sıcak, boyalı görünümlü; ifadeler sakin ve tatlı; bazen ekranda el yazısı soru metni ("Yemek bittiği zaman tabaklara ne deniyor?"). (Örnekler: senindevrin, rehberce, boy.finans — melon şapkalı takım elbiseli karakter, krem zemin, el çizimi bulutlar.) |
| `buyuk-kafa-flat` | Düz 2B, iri kafalı kısa boylu sevimli karakterler (sakallı dede gibi), yumuşak geçişli gökyüzü; sahne ortadan ikiye bölünüp karşıtlık gösterir (bir yanda güneş, bir yanda yağmur). **Doğru/yanlış ya da iki anlamı karşılaştırma için çok uygun.** (Örnekler: buyukkafalar — dede, eşekler gün batımında.) |
| `sepya-sembolik` | Sepya/eski kâğıt zemin, ince çizgili sade soluk figürlerden kalabalık, sembolik nesneler (dev soru işareti, kapılar, külah); düşündüren, felsefi anlatım; altta beyaz-siyah kutuda altyazı. (Örnekler: baymorfe — güneş gözlüklü, atkılı yuvarlak kafalı karakter; momentumkafasi.) |
| `eski-kagit-cizim` | Lekeli, sararmış eski kâğıt zemin; siyah kalemle canlı canlı çizilen çizgiler, el yazısıyla tarihler/kelimeler (örn. zaman çizelgesi "1923"); belgesel/tarih havası. **Kelimelerin Tarihçesi'nde yüzyılları zaman çizelgesinde göstermek için çok uygun.** (Örnek: bilal_yildirim.) |
| `ip-hikaye-3b` | **(Metin, 8 Aralık 2026 — referans: fidelisdilegitimi, Dgp7G40MgwI, "clue" etimolojisi.)** Yarı 3B sahne (low-poly/cel-shaded mimari: Minos sarayı kırmızı sütunları, meşaleler, taş duvar, sıcak turuncu-kahve ışık) içinde düz 2B, kalın siyah konturlu sevimli karakterler (iri kafa, yuvarlak gözler, sade gövde). Konuşma balonunda İngilizce replik, anahtar sözcük renkli (kırmızı-turuncu). **Anlatıyı taşıyan nesne kelimenin kendisine dönüşür:** kırmızı iplik yumağı çözülür, iplik ekranda el yazısıyla "clue" yazar, sonra Türkçe karşılığı ("ipucu") yazılır. Kuşbakışı masa/parşömen sahnesi (köşede kitap, mürekkep hokkası), maskot (sevimli tilki) ipin ucunu tutar. Altta kalın beyaz, siyah gölgeli kelime kelime altyazı. **Kelimelerin Tarihçesi için çok uygun:** kökeni anlatan nesneyle kelimeyi yazdır (ör. sabot → ayakkabı izi, salary → tuz). |

3B gerektiren stiller (`claymation`, `3d-animation`, `cgi-motion`, `retro-low-poly`, `explainer-3d`, `anime`) bulutta kodla (three.js ve benzeri) yapılır; ilk kez yapılırken önce tek bir deneme karesi üret ve görüntü kötüyse başka izinli stil seç.

## Stickman için ikinci kütüphane: stickman-video-director (Metin, 24 Kasım 2026)

`stickman` stilinde lemo-opuscar `stick-explainer`'a ek olarak bu kütüphane de kullanılabilir:
`git clone -q --depth 1 https://github.com/kaomei/stickman-video-director.git ~/smvd` (MIT lisanslı).
Ajan talimatı: `skills/directing-stickman-videos/SKILL.md`; stil ayrıntıları `references/` altında.

- **Yalnızca B · Code Engine** (yerel render) kullanılır: önerilen B2 (Renkli El Çizimi), B1 (Minimal Çizgi), B5 (Karakterli Anlatım). B6 (Meme) yalnızca yüzler barışçıl kalırsa.
- **A · Model Engine KULLANILMAZ** (ücretli video üretim modelleri ister; üretim ücretsiz kalacak). Görüntü üreteci ya da ücretli TTS gerektiren adımlar atlanır.
- Ses yine Gemini **Kore**; kütüphanenin varsayılan sesleri ve müzikleri kullanılmaz (lisansı belirsiz müzik ekleme).
- Kütüphanedeki örnek karakterler, örnek filmler ve görseller yalnızca referanstır; videoya kopyalanmaz.
- Yüz ifadeleri bu dosyadaki `stickman` kuralına uyar: barışçıl, sıcak, öfke/alay yok.
- İlk kullanımda önce kısa bir deneme karesi üret; kurulum ya da render bulutta çalışmazsa lemo-opuscar `stick-explainer` ile devam et, yayın aksamasın. Günlüğe not düş.

## Ortak beğeniler (Metin'in 24 Kasım referanslarından)

- Altyazı: kelime kelime ya da kısa öbek; o anki **anahtar kelime sarı/turuncu vurgulu** (örn. "yaşlı **bir adam** yaşardı", "Anlatılır ki bir **çiftçi**").
- Üstte kalın, okunaklı başlık kutusu (koyu zemin + beyaz büyük harf, ya da renkli şerit).
- **İkiye bölünmüş ekran karşılaştırması:** sol/sağ iki sahne yan yana (örn. aynı şeyi isteyen iki kişi; caşadamımotivasyon, buyukkafalar). Doğru/yanlış cümle karşılaştırmasında kullan.
- Sıcak ışık, sakin ve samimi atmosfer; karakterler nazik, yüzler barışçıl.
- Büyük, el yazısı ya da yuvarlak hatlı başlık yazısı tek bir nesnenin üstünde (örn. çiçek üstünde "YOLUNDA GİDİYORSA"; withumish).

## Beğenilen ama şimdilik yapılamayan (görüntü üreteci gerekiyor)

Bunlar yapay zekâ görüntü/video üreteciyle yapılmış; bulutta kodla aynı kalitede çizilemez, ücretsiz kalma kuralı yüzünden şimdilik kullanılmaz. Ücretsiz bir görüntü üreteci bulunursa İzinli'ye alınabilir:
- Sıcak 3B diorama / sevimli minyatür sahneler (kar altında ağaç kovuğu ev, karınca odası; turkishdreamworld, motion.in.me, ai.video.uz2026)
- Elle boyanmış anime manzara (karlı köy evi, kırsal akşam, karlı dağ yolu; ghiblifarmerliving, viressai77, moon_pillow10) — belirli bir stüdyonun adı ya da karakterleri kullanılmaz
- Pixar benzeri 3B hayvan/insan karakterleri (mahallecesu, mirzatalks, alsfti — bıyıklı 3B oyuncak adam)
- Renkli kalem/gravür köy masalı (ozanoba) → kodla yaklaşık hâli `storybook` içinde denenebilir
- Mağara çocuğu çizgi film (kokenbaz) → kodla yaklaşık hâli `cartoon` içinde denenebilir

Kullanılmaz: idam, şiddet, ölüm gibi karanlık konular (stickman07.08 örneğinin yalnızca çizim tarzı alınır, konusu alınmaz). Tanınmış çizgi film karakterlerini (Looney Tunes, Garfield, Taş Devri vb.) içeren nostalji videoları — telifli karakterler.

## Referans linkleri (Metin, 24 Kasım 2026)
DecWI-OCc9l, DemYX-VNqAZ, DehIrWVIsvX, DdpEe5rT-4L, Df4q6pbB31W, DeXQU0HN73D, Df7Z_20tDf_, DctrFIAsDHc, De4cIz6N1AA, Deq7DBEo_tK, DezJaLhBDYm, DfsEQvrNRjw, DfSfMB-p2KZ, DecEa1DowUn, DfbYBS-IoQu, De14DSesox5, DgAZWZ6yPLs, DeURlF6ocP3, Dc_SetbOW0b, Df72gFqmR3t (instagram.com/reel/<kod>)
2. grup (24 Kasım 23:26): Df11_qwOXqN, DgClCzpMCdd, Df1lEufIZG9, DcwPzIBNy8G, DfuixhLq6uO, Df7YSl8sYxj, Df44pISih4Y (açılamadı), DfrmR9Aik8A
3. grup (24 Kasım 23:41): DfQRSC3uxrN, DgAaJXIOLPu, DgFBYfpMeIs, Dewb_g0N5bd, DfzwKiYIJPE, DgFp1S3HMZh, DgFWHwboa0y (açılamadı), DffjnCoRnd9, Dfz7Z_8Ctdz, DegcBfORc8K, Dfc_Jfwsmw7, DgDfQHrtf5V, DfMsXkmMHdS, DdHf97vu5Bu, DfhhGjpSkh8, DgHN1Z_ie1A, DfuuKwPqrSS, Dd_mKr0ILyX, DdumSG_IrZp, DgIUw2AI8t1, DfMvspQlW4Z, Dfz4RVFqjMM, DfbCSkqAZta
4. grup (8 Aralık 2026): Dgp7G40MgwI (instagram.com/p/<kod>; fidelisdilegitimi — `ip-hikaye-3b` stilinin kaynağı; Metin özellikle beğendi)

## Denenen yeni stiller

| Tarih | Video | Stil adı | Nasıl görünür | Metin'in kararı |
|---|---|---|---|---|
| 2026-12-03 | 2026-12-03-gonderi (Used To mı, Be Used To mu?) | `yeni-kece` | Keçe/kumaş aplike: kumaş dokulu sıcak pastel şekiller, kenarlarda krem dikiş izi, yumuşak gölge; keçe bebek karakterler (Selin, fırıncı dede), kumaş perde geçişi, dikişli altyazı kutusu | (bekliyor) |

## Fon müziği (Metin, 8 Aralık 2026: "arka plandaki aptal müziği değiştir, ara sıra değişsin")
Eski tek tip `yumusak` sinüs fonu artık varsayılan DEĞİL. `sistem/lemo/mix.py` şu fonları üretir: `marimba` (neşeli, tıkırtılı), `lofi` (sakin elektrik piyano + hafif davul), `pizzicato` (oyunbaz, kısa tel), `piyano` (sakin, düşündüren), `ukulele` (sıcak, güneşli), `yumusak` (eski pad; nadiren), `yok`.
- Her filmin `miks.json` dosyasına `"fon": "<tür>"` yaz (**şablondaki `"fon": "yumusak"` satırını KOPYALAMA**; mix.py artık onu yok sayıp başka tür seçer); **son 3 videoda kullanılmış fonu seçme** (kuyruktaki filmlerin miks.json'una bak). Konuya uydur: komik/oyunbaz → pizzicato/marimba/ukulele; tarih/hikâye → piyano/lofi.
- `"akorlar"` yazma (her türün kendi akorları var). `fon_db` −25 civarı; konuşma her zaman net duyulmalı.
- `miks.json` yoksa ya da `"fon": "auto"` ise mix.py film adına göre kendisi döndürür.

## Liste dışı (kullanılmaz)

| Stil | Neden |
|---|---|
| — | (Metin beğenmediklerini buraya ekletecek) |

Eski stiller (watercolor, woodcut, silent-film, midcentury-toon, pixel-rpg, whiteboard, chalkboard vb.) artık kullanılmaz; "Yeni stil" kuralı bunlara uygulanmaz.
