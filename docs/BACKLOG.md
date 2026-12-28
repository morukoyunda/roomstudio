# RoomStudio — İş ve hata takip listesi

**Doküman revizyonu:** 1.0 · 27 Aralık 2026  
**Referans uygulama:** V0.23 · `568d6a589f1b3944dcadeaee32528607000b8986`  
**Durum:** Başlangıç teknik kaydı. Koddan doğrulanan davranış, geçmiş test kaydı ve öneri birbirinden ayrılır.

## Durum sözlüğü
OPEN = kaynak incelemesinde tespit edilen risk veya kullanıcı bildirimi, doğrulama/çözüm bekliyor. PROPOSED = yeni fikir, onaysız. P0 kritik, P1 yüksek, P2 orta, P3 sonraki. Zorluk S/M/L göreli; süre tahmini değil. Tespitler reproduksiyonla teyit edilmelidir.

| ID | İş / gözlem | Kanıt veya gerekçe | Öncelik | Zorluk | Durum | Kabul ölçütü |
|---|---|---|---|---|---|---|
| BL-01 | iPhone/iPad toolbar ve Properties | V0.22 kullanıcı görünürlük bildirimi; V0.23 revizyonu | P0 | S | OPEN | T10/T11/T21 fiziksel kabul |
| BL-02 | Temizle/örnek oda veri kaybı | handler doğrudan state değiştirir | P0 | S | OPEN | Onay ve geri yükleme; T17 |
| BL-03 | Storage ve bozuk proje hata yönetimi | catch sessiz; açılış draw boş state yazabilir | P0 | M | OPEN | Bozuk veri yedeklenir, hata gösterilir; T19 |
| BL-04 | Regresyon fixture ve otomatik test | Repoda test dosyası yok | P1 | M | PROPOSED | T01–T19 tekrar çalıştırılabilir |
| BL-05 | PWA güncelleme güvenliği | controllerchange reload; iOS cache geçmişi | P1 | M | OPEN | T20, açık model korunur, sürüm görünür |
| BL-06 | Undo/redo | Komut geçmişi yok | P1 | M/L | PROPOSED | Oluştur/düzenle/sil/clear geri alınabilir |
| BL-07 | Create pan/zoom ve hassas grid | Sabit fit; serbest 1 cm yuvarlama | P1 | M | PROPOSED | Nokta seçimi yakınlaştırma ile tutarlı |
| BL-08 | Snap önizleme/ortho/grid ve P2 kısıtı | Yalnız P1 kalıcı; P2 koordinat yakalama | P1 | M/L | PROPOSED | İlişki türü açık, döngü ve çelişki yönetilir |
| BL-09 | Kalıcı ID, schemaVersion, migration | İndeks temelli Snap, versiyonsuz JSON | P1 | L | PROPOSED | Eski JSON migrasyonu, silme referansı güvenli |
| BL-10 | Duvar referans kenarı/kalınlık tarafı | XZ/YZ farklı yerel T yönü; Create kategori değişebilir | P1 | M | OPEN | Kullanıcı seçilebilir referans; uç/kalınlık testi |
| BL-11 | 300 yüzey performansı | Her draw geometri hesaplar; gerçek cihaz benchmark yok | P2 | M | OPEN | T22 ölçülür, kabul eşiği onaylanır |
| BL-12 | Modüler mimari | index.html tek dosya, DOM/state bağlı | P2 | L | PROPOSED | Saf geometri ve UI ayrımı, aynı davranış |
| BL-13 | Yoğun 2D ölçüler | Şerit/etiket heuristiği; genel çakışma garantisi yok | P2 | M | OPEN | Yoğun plan fixture'larında okunabilir ölçüler |
| BL-14 | Kapı/pencere açıklıkları | Mevcut model yalnız prizma | P2 | L | PROPOSED | Host duvar ilişkisi ve gerçek boşluk |
| BL-15 | Mobilya kütüphanesi | Yeni kapsam | P3 | L | PROPOSED | Yerleşim, ölçü, yön, kayıt |
| BL-16 | Parametrik mutfak dolapları | Ürün vizyonu | P3 | L | PROPOSED | Modül, kapak/çekmece, ölçü bağımlılığı |
| BL-17 | Teknik çıktı | JSON var; PDF/DXF yok | P3 | M/L | PROPOSED | Ölçülü çıktı doğruluğu, format kararı |
| BL-18 | Malzeme ve parça listesi | Yeni kapsam | P3 | L | PROPOSED | Malzeme/ölçü veri modeli, doğrulanmış liste |
| BL-19 | Create sırasında hedef değişmesi | Inspector erişilebilir; P1 snap indeks referansı taslakta | P1 | M | OPEN | Hedef silinirse taslak güvenli iptal/ayırma |
| BL-20 | Properties boş alan seçimi semantiği | handleSurfaceTap(null) paneli kapatır fakat active/selected kalır | P2 | S | OPEN | Ürün sahibi seçim kaldırma davranışını onaylar |

## İş yönetimi
Yeni iş: ID, açıklama, kaynak/repro, etki, kabul kriteri, risk ve öncelik. APPROVED ancak Selman onayıyla; IN_PROGRESS kod başladığında; DONE test kanıtı ve yayın/kabul durumuyla. Bu dosya GitHub Issues yerine başlangıç kayıt defteridir; issue'lar henüz açılmadı.

## V0.24 durum güncellemesi
BL-02 kısmen çözüldü (onay + oturum undo; kalıcı kurtarma yok). BL-06 temel undo/redo uygulandı, gerçek cihaz kabulü bekliyor. BL-19 Create sırasında inspector inert ve hedef koordinatı kontrolü; cihaz testi bekliyor. BL-20 boş alan seçimi kaldırır. Yeni öneriler: bağlama duyarlı Move/Rotate/Resize, dinamik ölçüler; sürükleme gizmo sonraki onaylı kapsam.

## V0.25 güncellemesi
Move/Rotate gizmo temel uygulama tamamlandı; fiziksel cihaz kabulü açık. Ekrana paralel olmayan/foreshortened eksenlerde sayısal giriş alternatifi. BL-08/BL-09 ve Resize ayrı kapsam.

## V0.26
Negatif hareket ve seçilebilir dikey pivot eklendi. X/Y ekseninde tilt için düzlem tabanlı veri modeli, Snap ve 2D izdüşüm tasarım kararı gerekli; henüz uygulanmadı. Cihaz kabulü açık.

## V0.27
Kullanıcı geri bildirimi: işaret toggle ve pivot dropdown kaldırıldı; doğrudan kenar seçimi eklendi. Fiziksel cihazda yakın/örtüşen kenarlar ve ring hit testi açık; X/Y tilt ayrı kapsam.

## V0.28
Rotate sarı kenarların görünmeme bildirimi: SVG hidden attribute problemi yeniden üretildi ve düzeltildi. Fiziksel iPhone kabulü açık.

## V0.29
Oda sihirbazı ilk aşama uygulandı. Açık işler: fiziksel kullanıcı testi, Basic/Advanced sadeleştirme, özel oda şekli, hazır şablonlar, kapı/pencere, tek semantik zemin ve ölçü düzenleme. L/U içe aktarma ve yoğun 2D görünüm cihazda doğrulanmalı.

## V0.30
Smart Room Editor ölçülü işlemler eklendi. Açık: sürükleme, serbest kolon, içbükey köşe kırpma, sihirbaz sonrası oda sınırı yeniden düzenleme, gerçek cihaz kabulü, footprint-aware tüm ileri araçların regresyonu, eski sürümde yeni dosya uyarısı.

## V0.31
Eklenen girinti/çıkıntı vb. tekrar düzenleme ve silme uygulandı. Sihirbaz sonrası parametre saklama, sürükleme ve fiziksel kabul açık.

## V0.32
V0.31 özellik listesi yerine ortak nokta düzenleme. Açık: fiziksel kabul, kalıcı oda sınırı ve tekrar açma, görsel ölçü düzenleme, eksen hizalama, pinch/pan, serbest kolon.

## V0.33
Scroll kilidi, tam ekran sketch ve welcome startup uygulandı; fiziksel iPhone/Safari kabulü açık. Pinch zoom/pan ayrı kapsam.

## V0.34
Snap, silme ve alternatif onarım uygulandı. Genel çokgen boolean/çakışma çözümü ve fiziksel kabul açık.

## V0.35
Karşılama ve bağlamsal animasyonlu Discover eklendi. Açık: gerçek cihaz UX kabulü, onarım alternatiflerini oda geometrisine uygunluk açısından filtreleme ve sıralama, kalıcı sketch, gelecekte mobilya rehberi.

## V0.36
Yeni sıcak marka dili UI'ya uygulandı. Açık: gerçek cihaz görsel ve kontrast kabulü, daha yüksek çözünürlükte hero gerekirse, uygulama ikonu uyarlaması ayrı kapsam, onarım adaylarının mimari filtrelenmesi, kalıcı sketch.

## V0.37: plan paleti/seçim uygulandı; fiziksel kabul açık.

## V0.38: hidden legacy controls, warm render palette. Physical acceptance, persistent sketch, architecture repair filtering open.

## V0.40: compatibility hardening; physical test matrix iOS Safari/PWA, Android Chrome, in-app browsers, small/landscape, keyboard, updates/offline pending. No modeling feature changes.


## Codex geçişi
P0: tekrarlanabilir Chromium/WebKit mobil testleri, yayın kapısı, mevcut CTA ve kayıt/upgrade regresyonu. P1: şema/mimari, kalıcı oda sınırı ve yeni dört aşama. Mobilya motoru sonraki kapsam. Mimari onarım filtreleme açık.
