# Üretim ön kontrolü (1 Aralık 2026 — Metin: "düzeltme turlarını azalt")

Denetmen'in son 3 haftada en çok DÜZELT verdiği hatalar. Videoyu kuyruğa yazmadan ÖNCE bunları kendin tara; Denetmen'e hatasız teslim et. Bir tur düzeltme = yeniden render + Opus denetimi = en pahalı kalem.

## Kendi kontrol listen (kuyruğa yazmadan önce, render'dan çıkan karelerle)
1. **Yazı/yüz çakışması:** rozet, damga, etiket, çip ya da harita kutusu hiçbir karakterin yüzünü/saçını örtmesin; altyazı bandıyla çakışmasın (en az ~40 px boşluk); kapanış rozeti alt güvenli alanın (alt 380 px) dışında ve yüzlerden uzakta olsun. Karakter haritanın/kartın önünde durmasın.
2. **Türkçe büyük harfler:** Ğ, İ, Ş, Ç, Ö, Ü seçilen yazı tipinde var mı? Başlık, damga ve kartlarda serif yedek yazı tipi çıkıyorsa büyük harf yerine 'Öğrenci' gibi yaz ya da harfleri içeren yazı tipi yükle. Kapaktaki başlığı da kontrol et.
3. **Bilgi:** tarih/yüzyıl, anlam ve örnek cümle en az 2 kaynakla doğrulanmış mı? Kaynaklar farklı yüzyıl veriyorsa en erken güvenilir tarihi (Merriam-Webster / Etymonline) kullan; emin değilsen "16. yüzyıl" gibi geniş yaz. "Only a few" gibi incelikleri gerçek kaynaktan doğrula.
4. **Tek konu:** video yalnızca bir kalıbı/kelimeyi anlatsın.
5. **Ses:** ses_kontrol.py temiz; satır sonu paraziti yok; Türkçe okunuş (ör. "when de") doğru; Whisper'ın bozuk duyduğu satırı dinleyerek kontrol et.
6. **Kapak:** var, dolu bir sahne, başlık okunaklı ve ortadaki 1080×1350 alanda.
7. **Stil:** son 8 videoda kullanılmamış izinli stil; karakter + hikâye + en az 5 sahne.
9. **Hedef kitle 15+:** baykuş/sevimli hayvan maskot, bebeksi karakter ya da masal tonu yok; anlatım lise/yetişkin akranla konuşur gibi (STILLER.md 9 Aralık).
10. **Mantıklı hikâye:** video gündelik hayattan ya da tarihten tek, gerçekçi bir olay anlatıyor mu? Dilbilgisi o olayın içinde doğal mı geçiyor? Absürt/sembolik sahne (ip uzatma vb.) yok (STILLER.md 9 Aralık akşam).
11. **Müzik:** miks.json'da fon `yumusak` DEĞİL ve son 3 videodakinden farklı.
8. **Teknik:** 35–60 sn, 1080×1920, <50 MB.

## Düzeltme yaparken (Düzeltme görevi)
- Düzeltmeden sonra mp4'ün sha'sı ESKİSİYLE AYNI kalmışsa render uygulanmamıştır: yeniden render et (tüm "aynı mp4 yeniden denetime geldi" turları buradan çıktı).
- Denetmen notundaki HER maddeyi uygula, sonra aynı kontrol listesini bir kez daha tara; ancak ondan sonra "denetimde" yap.
