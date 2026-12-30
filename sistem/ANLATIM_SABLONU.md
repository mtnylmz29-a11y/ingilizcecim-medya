> **📌 SIRADAKİ KONU HAZIR (Metin, 30 Aralık 2026):** veri/siradaki_konu.md dosyasında "durum: bekliyor" yazıyorsa bir sonraki senaryo ve video ODUR (Until mi, By mı?). Konu, akış ve seslendirme oradan alınır; konu haritası ve kelime döngüsü o video için atlanır. "kullanildi" ise bu notu yok say.

# Dilbilgisi videosu ANLATIM ŞABLONU (Metin, 10 Aralık 2026 — zorunlu)
## ⚠️ KALİTE KURALI (Metin, 23 Aralık 2026) — senaryo, üretim ve denetimde ÖNCE bu uygulanır
Metin: "Video tarzına dikkat et. Hedef 15+ yaş grubu. Hikâyelendirme yapılacaksa da kaliteli olsun. Salak salak söz yazma."
- Varsayılan anlatım aşağıdaki öğretmen şablonudur. Hikâye zorunlu değil; kullanılacaksa gerçek bir tarihî olay ya da inandırıcı bir gündelik an olur, hedef yapı o olayın içinde kendiliğinden geçer. Hikâye çıkarılınca konu daha iyi anlaşılıyorsa hikâyeyi çıkar.
- Her cümle bir iş yapar: bilgi verir, soru sorar ya da örnek gösterir. Doldurma söz, zorlama espri, yapay kafiye, slogan, bebeksi hitap ("haydi bakalım", "aferin", "minik dostlar"), maskot ve konuşan eşya/hayvan YOK.
- İngilizce replikler bir insanın o durumda gerçekten söyleyeceği cümlelerdir; Türkçe anlatım da doğal konuşma dilidir, çeviri kokmaz.
- Karakterler lise öğrencisi, genç yetişkin ya da tarihî kişidir; görünüş ve ortam da 15+ olur (crayon-world, crayon-book, paper-popup gibi stillerde yalnızca çizim tekniği alınır, çocuk kitabı havası alınmaz).
- Son okuma (zorunlu): seslendirme metnini baştan sona oku ve her cümleye sor: "22 yıllık bir İngilizce öğretmeni bunu lise sınıfında söyler mi? 17 yaşındaki öğrenci bunu saçma bulur mu?" Takılan cümleyi yeniden yaz.
- Denetmen: bu maddelere aykırı cümle ya da sahne DUZELT sebebidir; cümleyi aynen alıntıla.
- Takvim: 23, 24, 25 Aralık dilbilgisi; kelime günleri 26, 30 Aralık ve sonrası her 4. gün (görev metinlerindeki 13, 17, 21… yerine geçer). Bekleyen kelime yoksa dilbilgisi.

## 🎙️ SÖZLÜ ANLATIM KURALI (Metin, 25 Aralık 2026: "Sözlü anlatımlara daha dikkat et")
Senaryo yazarı, üretim ve Denetmen uygular; her stil için geçerlidir.
- **Kulağa göre yaz:** cümleler kısa (en çok ~12 kelime), tek düşünce. Metni sesli okur gibi oku; takılan, yazı dili kokan ya da emir listesi gibi duran cümleyi yeniden yaz. Ekranda "+" ve "-ing" yazılır ama sesli metne "artı", "ing hâli" gibi formül okuması konmaz: "despite artı isim" yerine "despite'tan sonra isim gelir"; "fiilin -ing hâli" yerine bir örnek söyle ("despite seeing the chain").
- **Ekran ile ses birbirini tamamlar:** kartta yazanı kelimesi kelimesine tekrar okuma; anlatıcı nedenini söyler.
- **İngilizce, İngilizce okunur:** tam İngilizce cümleler ayrı `dil: en` satırıdır. Türkçe cümle içinde en çok bir-iki İngilizce kelime kalır, İngilizce yazımıyla.
- **Akış:** satırlar birbirine bağlanır (Peki, ama, çünkü), art arda kopuk bildirimler dizilmez. Hız bütün satırlarda aynı duyulur; süreyi tutturmak için hızlandırma (tempo en çok 1.15), metni kısalt.
- **Üretimden sonra zorunlu kontrol:** `ses/zaman.json` içindeki "duyulan" alanını her satırda metinle karşılaştır. Yanlış ya da eksik duyulan kelime varsa (özellikle konunun anahtar kelimesi) `okunus` alanını düzeltip satırı yeniden üret. İlk kelimenin baştan duyulduğunu kontrol et.
- Denetmen: kopuk, formül gibi okunan ya da yanlış telaffuz edilen satır DUZELT sebebidir; satırı alıntıla.

Bu şablon "mantıklı hikâye" kuralının YERİNE geçer. Hikâye anlatmıyoruz; **öğretmen gibi** anlatıyoruz. Sahneler yalnızca hedef yapının kullanıldığı ANI göstermek içindir (kısa, gerçekçi, konunun kendisi). Robot yarışması, köprü, ip uzatma gibi konuyla ilgisiz olay örgüsü YASAK.

Ton: lise İngilizce öğretmeni. Türkçe anlatım, doğal İngilizce örnekler. Terimler Türkçe ("fiilin yalın hâli"). Kullanım eğilimlerini KESİN KURALA ÇEVİRME ("I think varsa mutlaka will" gibi genellemeler yasak; "genellikle", "daha doğal" de).

## Sıra (her videoda aynı): Sahneyi göster → Anlamı buldur → Kalıbı görünür yap → Öğrenciye kullandır
0. **Açılış (ilk 3–5 sn): tek Türkçe cümle, iki çeviri.** Örn. ekranda "Annemi arayacağım." → altında "I'll call my mum." / "I'm going to call my mum." Anlatıcı: "İkisi de doğru. Fark ne?" (Karşılaştırma konularında; tek yapı konularında hedef yapının en çok karıştırıldığı Türkçe cümleyle aç.)
1. **Kısa sahne.** Hedef yapının doğal olarak kullanıldığı tek an. Karakter İngilizce repliği söyler (seslendirilir) ve replik ekrana yazılır. İki yapı karşılaştırılıyorsa AYNI cümle/olay iki farklı anda gösterilir (ör. arkadaşı "Your mum called" der → "I'll call her now." / sabah telefona "18.00 annemi ara" hatırlatıcısı kurmuş → "I'm going to call my mum.").
2. **Anlamı soruyla buldur.** Konuya uygun TEK soru ("Bu kararı ne zaman verdi?", "Olay hâlâ sürüyor mu?", "Eylemi kimin yaptığı önemli mi?"). Görüntü donar, cevaptan önce 2–3 sn duraklama.
3. **Repliği parçalara ayır, kalıbı göster.** Az önceki repliği ekranda tut → sözcükleri anlamlı gruplara ayır → her grubun altına görevini yaz. Sıra: Örnek → Parçalar → Genel kalıp. **Aynı dilbilgisel görev video boyunca aynı renk** (özne, yardımcı fiil, ana fiil, nesne…).
4. **Neyin değiştiğini göster.** Gerekiyorsa olumlu → olumsuz → soru; her geçişte YALNIZCA eklenen/değişen/yer değiştiren parça vurgulanır, kalanı yerinde durur. Özne değişince yardımcı fiil değişiyorsa sırayla göster (ör. I am going to call → She is going to call → They are going to call: am→is→are parlar, "going to call" sabit kalır).
5. **İki kısa soruyla kontrol.** (a) Bağlama uygun yapıyı seç (görüntü donar, seçenekler, 3 sn, cevap + tek cümle gerekçe). (b) Verilen durum için kendi cümleni kur (3 sn, örnek cevap + gerekçe).
6. **Tek ekranlık özet:** "Ne zaman kullanırım?" · "Nasıl kurarım?" · "Bir örnek". Açılıştaki iki cümleye dönüş: hangisi hangi an.

## Kalıp ekranı örneği (will / be going to)
| | Will | Be going to |
|---|---|---|
| Sahnede duyduğun | "I'll call her." | "I'm going to call her." |
| Cümlenin parçaları | I · will · call · her | I · am · going to · call · her |
| Olumlu kalıp | Özne + will + fiilin yalın hâli | Özne + am/is/are + going to + fiilin yalın hâli |
| Olumsuz | I won't call her. | I'm not going to call her. |
| Soru | Will you call her? | Are you going to call her? |

## Görsel
- Yazılar akıllı tahtadan/telefondan okunacak kadar büyük; renk kodu tutarlı.
- Stil sıradan gelir (STILLER.md); sahneler stilin demosuyla çizilir, kalıp/tablo ekranları stile uygun kartlarla.
- Süre: senaryo dosyasındaki "sure" alanı (Metin'in kararına göre; şimdilik 60–90 sn).

## Kelime Tarihçesi videoları
Aynı ruh: kelimenin Türkçe karşılığıyla aç → kökünü parçalara ayır (kök · ek, renkli) → anlamın nasıl değiştiğini sırayla göster → bugünkü kullanım + bir YDT cümlesi → tek ekran özet.
