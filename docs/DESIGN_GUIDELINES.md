# RoomStudio — Arayüz tasarım standartları

**Doküman revizyonu:** 1.0 · 27 Aralık 2026  
**Referans uygulama:** V0.23 · `568d6a589f1b3944dcadeaee32528607000b8986`  
**Durum:** Başlangıç teknik kaydı. Koddan doğrulanan davranış, geçmiş test kaydı ve öneri birbirinden ayrılır.

## 1. Tasarım ilkeleri
Mobil öncelikli, koyu CAD çalışma ortamı; beyaz teknik pafta. Birincil iş akışı viewport odaklı, ikincil sayısal inspector korunur. Sade, tutarlı, ölçü kontrollü; kullanıcı onayı olmadan yeni etkileşim davranışı eklenmez.

## 2. Mevcut görsel token'lar
| Token | Değer |
|---|---|
| Background | #0a1019 |
| Panel | #111d2a |
| Surface | #172536 |
| Border | #2a3b4f |
| Text | #e5edf5 |
| Muted | #8ea4ba |
| Accent | #6eaff2 |
| Active | #244f76 |
| X/Y/Z | #f2858b / #65d4ac / #78b8ff |
| 2D paper/ink | #ffffff / #203344 |
| Create preview | #eab85a |

Sistem fontu -apple-system/BlinkMacSystemFont/Segoe UI; temel 14px. Sayı girişleri çoğunlukla 16px (iOS klavye zoom azaltma amacı). Toolbar min-height 44px; 760px mobil breakpoint. Renk tek başına durum göstergesi olmasın: ikon, başlık, aktif border ve metin birlikte.

## 3. Yerleşim ve davranış
- Viewport üstünde Select, Create, Properties; 3D/2D sekmeleri ayrı. V0.23 toolbar normal akışta viewport üstünde; ekran kaydırılırken sabit alt bar değildir. Tam ekran workspace flex düzeninde toolbar sabit bölüm olarak kalır.
- Duvara tek/çift dokunma seçim; mavi vurgu. Properties yalnız butonla açılır; açıkken seçime göre güncellenir, tekrar buton veya × ile kapanır. Boş alan paneli kapatır.
- Create üst görünüm; P1/P2, gerçek W ve X'e göre açı, H/T; nokta sıfırlama ve iptal; oluşturunca 3D. Uç adayları yeşil, seçilen noktalar sarı. P1 kalıcı Snap ile P2 konumsal yakalama arasındaki fark ileride metinle görünür yapılmalı.
- Inspector: düzlem rengi, adet, katlanabilir satırlar, ölçü özeti, ayrı silme ikonu. Silme onayı. Orijin kilidi ve Snap kilitleri açık belirtilir.
- 2D pafta: yüksek kontrast, cm birimi, gerçek uzunluk, referans ölçüleri, seçili eleman ve legend. Yoğun paftada okunabilirlik test edilmeli.

## 4. Mobil kabul hedefleri (öneri)
44×44 CSS px dokunma hedefi yeni ana kontrollerde; mevcut küçük ikon/stepper'lar ayrıca değerlendirilmeli. Safe area, portrait/landscape, klavye açılması, panel scroll ve ekranın kesilmemesi. Properties mobilde alt sheet alternatifi ancak onayla; mevcut sağ panel korunur. Ekran okuyucu isimleri ve focus-visible; kontrast WCAG AA hedefi, henüz ölçülmedi. Renk/ikon görseli tek başına başarı kanıtı değildir.

## 5. Sayısal ve güvenli etkileşim
cm ve derece açık gösterilmeli. W/H/D/T, X/Y/Z, A° tutarlı; A° düzlem referansına göre, Create theta global X'e göre. İç hesaplar gösterim yuvarlamasından bağımsız. Geçersiz girişte açıklayıcı hata hedefi; şu an çoğu giriş sessiz reddedilir. Yıkıcı eylemler onay/undo hedefi; Clear/example mevcut risk.

## 6. Değişiklik değerlendirmesi
Her UI önerisi için normal ve tam ekran, iPhone portrait/landscape, iPad, boş/yoğun model mockup veya gerçek ekran; dokunma sayısı, okunabilirlik, geri dönüş, erişilebilirlik. Tasarım önerisi uygulamaya eklenmiş özellik olarak sunulmaz. Kabul T10–T15/T21 ile kaydedilir.

## V0.24 arayüz eki
Ana Select/Create/Properties satırı korunur; altında 44px Undo/Redo, seçim varsa Copy/Delete. Nesne etiketi ve sabit/Snap durumu. Create sırasında geçmiş ve nesne işlemleri kapalı. Copy +20 cm bağımsız kopya; Delete onayı. Boş alan gerçek seçimi kaldırır. Mobil yerleşim kabulü bekleniyor.

## V0.25
Move/Rotate bağlamsal düğmeler; X kırmızı Y yeşil Z mavi, ekran projeksiyonlu oklar ve mavi ring. Delta giriş satırı, Uygula, kapat. Kilitli eksen gizli/disabled; sayısal alternatif. Gerçek cihaz yerleşim kabulü bekliyor.

## V0.26
Move çift yönlü renkli eksen kolları, −/+ düğmesi; Rotate Z pivot seçicisi (başlangıç/bitiş referans/dış kenar, merkez). Kilitli seçenekler disabled.

## V0.27
+ ve − ayrı düğme, aktif işaret görünür; Rotate dropdown yok, sarı dikey kenar seçimi, parlak sarı aktif kenar ve ring. Kısa Türkçe yönlendirme; seçilene kadar açı ve uygula kapalı.

## V0.28
Rotate sarı çizgiler 4px, aktif 7px, hit stroke 26px; sabit/Snap kenar açıklaması.

## Yeni UX ilkesi — kullanıcı odaklı dönüşüm
Varsayılan deneyim: sade dil ve nesne odaklı görevler; XYZ, pivot, düzlem isimleri gelişmiş araçlarda kalır. Oda sihirbazı görsel şekil seçimi ve gerçek iç ölçülerle başlar; hazır şablon, proje açma, serbest tasarım ve mevcut projeye devam akışları düşünülür. Kapı/pencere ancak gerçek geometri özelliği hazır olduğunda sunulur. Yeni arayüz eski kayıtları sessizce değiştirmemeli; değiştirme onayı ve Undo korunmalı. Öncelik mobil kullanılabilirlik. Uygulama ayrıntıları geliştirmede doğrulanır.

## V0.29
Sade karşılama ekranı ve üç adım, görsel şekil kartları, cm iç ölçüler, alan önizleme, 44px kontroller, Türkçe kullanıcı odaklı dil. Mevcut çalışma alanı korunur; Başlangıç düğmesi. Gerçek olmayan kapı/pencere seçenekleri gösterilmez. Mobil fiziksel kabul bekliyor.

## V0.30
Plan üzerinde duvar çizgisi ve sarı köşe noktaları; seçili eleman sarı. Dört işlem kartı, cm giriş, canlı kesikli önizleme; açık taslak onaylanmadan sonraki adım yok. Vazgeç, geri al, şablona dön. Kolon yalnız duvara bitişik. Teknik terim yok.

## V0.31
Sarı kalem işareti ve öğe düğmeleriyle mevcut değişiklik seçimi. Ölçüler yeniden açılır; Kaydet/Sil/Vazgeç. Yeni öğelerden bağımsız düzenleme; bağlı işlemler hata açıklaması.

## V0.32
Sarı köşeler doğrudan sürüklenebilir; aktif nokta belirgin. Nokta sayısal konumu ve bağlı iki duvar uzunluğu; duvara nokta ekleme, nokta kaldırma, undo/redo. Hızlı şekil araçları kalır, özellik kalemleri kaldırılır. Sürüklemede plan ölçeği sabit.

## V0.33
Tam ekran sketch: sabit başlık, kompakt Geri al/Yinele/Nokta/Araçlar/Sığdır, geniş merkezi plan, alt Geri/Planı onayla. Ölçü ve şekil araçları isteğe bağlı drawer. Yatay ekranda yan araç alanı. Welcome her açılışta.

## V0.34
Açık mavi snap, 10/16px hysteresis, bağlama göre Sil, çoklu çözümlerde önizleme ve alan; kullanıcı seçer veya vazgeçer.

## V0.35
Learning by Watching, Designing by Doing. Hayalindeki yaşam alanını tasarla; mevcut gerçek yetenekler tanıtılır. Atla, Bir daha gösterme, Tanıtım ile yeniden aç. Discover her mevcut ekranda; kısa bağlamsal animasyon, duraklat/geri/ileri/kapat. İlk kullanım işareti zorunlu gösterim yerine. Örnek model ayrı.

## V0.36 — Warm identity
Onaylı cartoon minyatür oda, petrol #356B6B, adaçayı #89BFA8, amber #E99A42, krem #FCF0DF, terracotta #C78960, koyu petrol #263D40. Slogan: Hayal et. Şekillendir. Yaşa. Arayüzde rafine tipografi, doğal renkler, sade kontroller, minimum 44px ana mobil hedefler. Teknik canvas ayrı kontrast, mavi snap ve sarı noktalar korunur. Hero tanıtım illüstrasyonu; mobilya desteği vaadi değil.

## V0.37: plan zemini #527E70, sınır #C3DEC8, seçim #FFBF69, snap #64D9FF, arka plan #263D40. Vurgu katmanı tüm normal kenarlardan sonra çizilir; hit path ve köşeler etkileşimi korur.

## V0.38: cream walls, sage floor, amber selection, petrol canvas; cream technical sheet, dark petrol text. Main tools Turkish; no visible legacy plane panel.

## V0.39
Başlangıçta marka sloganı ve eylem kartları yeterli; tekrarlayan açıklama kaldırıldı.

## V0.40: persistent CTA footer, scrollable wizard content, stable full-screen sketch, compact landscape. Update only on explicit action; no automatic reload.


## Güncel ürün yönü
Yeni dört aşamada geometri yalnız Adım 3'te düzenlenir; son aşama mobilya odaklıdır. Odayı düzenle geri dönüşü ve bağlamsal Discover korunur. Önceki sıcak marka paleti geçerli; tasarım değişiklikleri onay gerektirir.

## V0.43 preview

[Güncel dört adım, v2 kayıt sözleşmesi ve kabul planı](V043.md). Önceki sürüm notları tarihseldir. TEST 43 yalnız v43/ altında yayınlanır.

## V0.43.1

[Model 01 akışı, görsel kimlik, v3 veri uyumluluğu ve test planı](V0431.md). Eski bağımsız eşya adımı kaldırıldı.
