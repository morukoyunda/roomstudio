# RoomStudio — Gereksinimler

**Doküman revizyonu:** 1.0 · 27 Aralık 2026  
**Referans uygulama:** V0.23 · `568d6a589f1b3944dcadeaee32528607000b8986`  
**Durum:** Başlangıç teknik kaydı. Koddan doğrulanan davranış, geçmiş test kaydı ve öneri birbirinden ayrılır.

## 1. İzlenebilirlik
Aşağıdaki gereksinimler V0.23 davranışı ve onaylı proje kurallarından türetilmiştir. Durum K = kodda mevcut, D = kabul/doğrulama gerekli; K/D kodun varlığını, gerçek cihazda kabul edildiğini değil belirtir. Test ID'leri TEST_PLAN.md ile eşleşir. Ölçüler cm, açılar derece.

| ID | Gereksinim ve kabul kriteri | Durum | Test |
|---|---|---|---|
| RS-GEO-001 | YZ, XZ, XY ayrı 0–100 yüzey; 101. yüzey eklenmemeli; toplam 300 | K/D | T01 |
| RS-GEO-002 | İki farklı XY noktasından dikey duvar; L=hypot(dx,dy), referans uçları verilen noktalarla örtüşmeli | K/D | T02 |
| RS-GEO-003 | Dikey yüzeyler Z etrafında -180…180° dönmeli; XY dönüşü 0 | K/D | T03 |
| RS-GEO-004 | Boyutlar 1…100000 cm; koordinatlar ±100000 cm; geçersiz giriş reddedilmeli | K/D | T04 |
| RS-GEO-005 | Parametrik ilk yüzey orijine sabit; Create ilk yüzeyi serbest; silme sonrası kalan yüzey konumu korunmalı | K/D | T05 |
| RS-GEO-006 | Bir yüzeyi onayla sil; diğer geometri korunmalı; bağımlı Snap ayrılmalı veya doğru indekse taşınmalı | K/D | T06 |
| RS-SNP-001 | Başlangıç noktası başka YZ/XZ referans ucuna bağlanabilmeli; hedef hareketini XY'de izlemeli | K/D | T07 |
| RS-SNP-002 | Öz bağlantı/döngü engellenmeli; ayırma dünya XY konumunu korumalı | K/D | T08 |
| RS-SNP-003 | Create uç yakınlığında 20 CSS px eşiğiyle en yakın aday seçilmeli; yalnız P1 kalıcı bağ | K/D | T09 |
| RS-UI-001 | Select/Create/Properties, viewport üzerinde normal ve tam ekran modunda erişilebilir olmalı | K/D | T10 |
| RS-UI-002 | Duvara dokunma yalnız seçim yapmalı; Properties butonu açmalı/kapatmalı; açık panel yeni seçime güncellenmeli | K/D | T11 |
| RS-UI-003 | Parametrik paneller ayrı açılıp kapanmalı; kapatma geometriyi değiştirmemeli | K/D | T12 |
| RS-UI-004 | Create P1/P2, H/T düzenlenebilir; iptal/sıfırla model değiştirmemeli; oluşturunca 3D ve panel kapalı | K/D | T13 |
| RS-VIS-001 | WebGL görünüm model ve seçimi göstermeli; orbit, pinch zoom, pan, sığdır ve XYZ gizmo çalışmalı | K/D | T14 |
| RS-VIS-002 | Teknik 2D pafta gerçek duvar boylarını ve referans ölçülerini göstermeli; aynı aralıklar tekrarlanmamalı | K/D | T15 |
| RS-VIS-003 | WebGL yoksa 2D kullanılabilir olmalı | K/D | T16 |
| RS-DAT-001 | Model düzenleme localStorage ile otomatik kaydedilmeli ve yeniden açılınca geri yüklenmeli | K/D | T17 |
| RS-DAT-002 | cm/planes JSON dışa/içe aktarımı geometriyi ve Snap'i korumalı; eski rotation/snap/fixed eksiklikleri normalize edilmeli | K/D | T18 |
| RS-DAT-003 | Geçersiz JSON içe aktarımı mevcut modeli değiştirmemeli | K/D | T19 |
| RS-PWA-001 | Standalone manifest, offline cache ve yeni cache sürümü; güncellenince eski cache temizlenmeli | K/D | T20 |
| RS-MOB-001 | iPhone/iPad dikey/yatay, Safari ve Home Screen PWA'da kontroller kullanılabilir olmalı | D | T21 |
| RS-PER-001 | 300 yüzeyde işlev ve etkileşim kabulü ölçülmeli; başlangıç hedefi p95 frame ≤33 ms, ürün sahibi onayı bekliyor | D | T22 |
| RS-REL-001 | Uygulama sürümü/cache uyumlu; yayın başarılı; değişiklik ve test kaydı mevcut; rollback mümkün | K/D | T23 |

## 2. Kabul politikası
Geometrik otomasyon testlerinde koordinat toleransı önerisi 1e-6 cm (double hesap); ekrandaki sayısal yuvarlama bundan ayrıdır. Kullanıcı kabulü fiziksel cihazda gerekir. Performans hedefi onaylanmış garanti değildir. Geriye uyumluluk için eski proje fixture'ları oluşturulmalıdır. Yeni gereksinimler kullanıcı onayıyla ID alır; silinen ID tekrar kullanılmaz.

## 3. Gelecek kapsamı
Undo/redo, güvenli import, kalıcı kimlik, P2 ilişkisi, kapı/pencere ve dolaplar henüz gereksinim baseline'ına dahil değildir; BACKLOG.md önerileridir.

## V0.24 ek gereksinimler
| ID | Kabul kriteri | Test |
|---|---|---|
| RS-UI-005 | 3D seçiminde Copy/Delete görünür, boş alanda gizlenir; Properties yalnız komutla açılır | T24 |
| RS-DAT-004 | Oturum içinde en çok 40 geri alma snapshot; redo yeni değişiklikte sıfırlanır | T25 |
| RS-DAT-005 | Clear/örnek/import mevcut modeli değiştirmeden önce onay alır | T26 |
| RS-GEO-007 | Copy bağımsız nesne üretir, boyut ve açı aynı, düzlem normalinde +20 cm; limit korunur | T27 |

## V0.25 ek gereksinimler
RS-GEO-008 (T28): Move global XYZ delta; fixed konum kilitli, Snap XY kilitli. RS-GEO-009 (T29): dikey duvar Z dönüşü referans başlangıcında, XY dönüşü yasak. RS-UI-006 (T30): ekran projeksiyonlu ok/ring, sayısal delta, tek undo ve iptal.

## V0.26
RS-GEO-010 (T31): negatif XYZ delta ve iki yönlü ok; RS-GEO-011 (T32): Z dönüşünde dört dikey kenar/merkez pivotu sabit kalır, fixed/Snap yalnız referans pivotu.

## V0.27
RS-UI-007 (T33): bağımsız +/−, varsayılan pozitif, negatif giriş. RS-UI-008 (T34): Rotate uygun dikey kenarları sarı gösterir, doğrudan seçim, seçilene kadar dönüş kapalı, ring seçilen kenar üzerinde. Önceki merkez seçimi ve dropdown kullanıcı talebiyle kaldırıldı.

## Ürün vizyonu kabul ilkeleri
RS-UX-001: teknik bilgisi olmayan kullanıcı şekil ve ölçü seçerek yardım almadan oda oluşturabilmeli (gelecek V0.29, test edilmedi). RS-UX-002: teknik detaylar varsayılan akışı engellememeli; ileri araçlara erişim korunmalı. RS-UX-003: eski projeler ve gerçek ölçüler yeni akışta korunmalı; değiştirme onayı, geri alma ve dışa aktarma regresyonları geçmeli. Ayrıntılı kabul testleri uygulama aşamasında tanımlanır.

## V0.29 gereksinim detayı
RS-UX-001 / T35: boş projede başlangıç ekranı, şekil→ölçü→önizleme→oda; iptal mevcut modeli değiştirmez. RS-UX-003 / T36: mevcut projeyi onaysız değiştirmez; tek undo ile eski model. RS-GEO-012 / T37: dikdörtgen/L/U iç ölçüler, dış kalınlık, zemin alanı; tavan yüksekliği gerçek duvar H. RS-UX-004 / T38: kayıtlı proje otomatik açılır ve başlangıca dönüş mümkündür. Fiziksel kullanıcı kabulü bekleniyor.

## V0.30
RS-UX-005/T39: plan üzerinde duvar/köşe seçerek girinti/çıkıntı/bitişik kolon/açılı köşe, ölçülü önizleme ve taslak undo. RS-GEO-013/T40: basit CCW sınır, kesişim reddi, dışa duvar kalınlığı, tam alanlı zemin. RS-DAT-006/T41: footprint opsiyonel, eski dosyalar açılır, yeni dosya eski sürümde geometri kaybı riski. Sürükleme ve bağımsız kolon sonraki kapsam.

## V0.31
RS-UX-006: eklenen öğe seçilebilir, ölçü ve konumu değiştirilebilir, tekil silinebilir, undo ile geri alınır; bağımlı geometriler geçersizleşirse reddedilir. Sihirbaz kapsamı.

## V0.32
RS-UX-006 revize: eklenen detayların tüm ortak noktaları sürükleme veya sayısal konumla düzenlenebilir, bağlı kenarlar ve alan anlık değişir. RS-UX-007: nokta ekle/sil, taslak undo/redo, geçersiz sınırı reddet. Sihirbaz kapsamı; onay sonrası kalıcı sketch henüz yok.

## V0.33
RS-UX-008: adım 3 sabit ekran, plan sürüklemesi sayfayı kaydırmaz, araç ve onay erişilebilir, plan mevcut alana sığar. RS-UX-004 revize: her açılış welcome, kayıtlı proje devam düğmesiyle açılır; veri korunur.

## V0.34
RS-UX-009: geçici yatay/dikey snap ve görsel geri bildirim. RS-UX-010: nokta/çizgi silme, geçerli kapalı sınır, çoklu çözümde önizleme ve iptal. Keyfi kesişim temizleme kapsam dışı.

## V0.35
RS-UX-011: her açılışta atlanabilir tanıtım, bir daha gösterme ve manuel yeniden açma. RS-UX-012: bağlama özel Discover, otomatik gösterim, duraklatma ve geçiş, kapatma; gerçek model/draft/history değişmez. İlk kullanımda Discover işareti, zorunlu otomatik rehber yok.

## V0.36
RS-UX-013: sıcak marka paleti, onaylı illüstrasyon, slogan ve üç bilgi satırı; mobil/dikey/yatay düzen; atla ve tekrar gösterme kontrolü korunur. Teknik çizim semantik renkleri ve model davranışı değişmez.

## V0.37: seçili kenar belirgin amber, snap ayrı açık mavi, çizim alanı marka paletiyle uyumlu.

## V0.38: technical plane panel invisible; main workspace tools and project menu accessible; 2D/3D/Create brand colors. Legacy count controls not exposed; floor add via menu.

## V0.40: reachable wizard footer, responsive visual viewport, no forced update during design, pointer/touch and 2D fallback. Physical iOS/Android acceptance pending.


## Yeni ürün yönü — henüz uygulanmadı
Oda türü, birleşik şekil/ölçü, Dynamic Sketch ve mobilya odaklı son aşama. Mevcut oda sınırına geri dönme, mobilya koruma ve çakışma uyarısı zorunlu hedefler. Şema ve kabul kriterleri uygulama öncesi ayrıntılandırılacak. docs/CODEX_HANDOFF.md.

## V0.43 preview

[Güncel dört adım, v2 kayıt sözleşmesi ve kabul planı](V043.md). Önceki sürüm notları tarihseldir. TEST 43 yalnız v43/ altında yayınlanır.

## V0.43.1

[Model 01 akışı, görsel kimlik, v3 veri uyumluluğu ve test planı](V0431.md). Eski bağımsız eşya adımı kaldırıldı.
