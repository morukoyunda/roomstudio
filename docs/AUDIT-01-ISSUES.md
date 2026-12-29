# AUDIT-01 teknik iş kayıtları

[Ana rapor](AUDIT-01.md) · [Test talimatı](TESTING.md)

Aşağıdaki 18 kayıt açık. Her kayıt kendi kimliğiyle PR, test veya karar
belgesine bağlanmalı. Kapanışta doğrulama kanıtı ve commit eklenmeli.
Satırlar 980776a sürümünde aksi belirtilmedikçe index.html içindir.
P0 güvenli yayın engeli, P1 temel doğruluk veya mimari bağımlılık,
P2 kalite ve performans, P3 bakım iyileştirmesidir.

| ID | Öncelik | Risk ve kaynak | Yapılacak iş | Kabul ve kanıt |
|---|---|---|---|---|
| RS-001 | P0 | Bozuk kayıt başlangıçta eziliyor, 289/311/611 | Yükleme hatasında yazmayı durdur, kurtarma sun | B17 ve desteklenmeyen şemada özgün veri korunur |
| RS-002 | P0 | Eski sekme güncel kaydı eziyor, 311/399/611/616 | Revizyonu atomik kontrol et, çakışmayı göster | B18 ve eşzamanlı yazmada iki sürüm de kurtarılabilir |
| RS-003 | P0 | Yazma hatası gizleniyor, 311 | Kayıt durumunu ve dışa aktarmayı sun | Kota ve erişim hatasında uyarı görülür, JSON indirilebilir |
| RS-004 | P0 | SVG çevrimdışı kabuğu değiştiriyor, sw.js 4–6 | Rota, tür ve HTML kimliğini doğrula | B19 ve manifest ziyaretinden sonra çevrimdışı oda açılır |
| RS-005 | P0 | Otomasyon ve zorunlu yayın kontrolü eksik, TEST_PLAN.md 100 | A paketinde testler, sonraki onayda CI ve Pages kontrolü | Kırmızı, eksik veya sıfır testli yayın engellenir |
| RS-006 | P1 | Tek dosyada bağımlılıklar, 289–617 | Geometri, UI, renderer ve kaydı ayır | Geometri DOM olmadan test edilir |
| RS-007 | P1 | Sketch geçici, 496–503/537/611 | Kalıcı oda sınırı ve düzenleme kopyası tasarla | Açılan projede aynı köşeler düzenlenir, iptal kayıpsızdır |
| RS-008 | P1 | İnce yardımcı parça geçerli odayı engelliyor, 486/490/494 | Yardımcı parça toleransını ayır | B22 alanı 119900 cm² korunur |
| RS-009 | P1 | Onarımda yüksek alan kaybı, 511/517–524 | Açı, alan ve köşe hareketlerini değerlendir | Büyük değişiklik önizleme ve onay gerektirir |
| RS-010 | P1 | Şemasız import, 289/611 | Sürüm, yedek, migrasyon ve legacy modu | B12–13 yanında açık geometriler kayıpsız açılır veya kurtarılır |
| RS-011 | P1 | Safari ve klavye kabulü eksik, 533–554 | WebKit ve fiziksel cihaz matrisi uygula | B03–04 ve cihazlarda klavyeyle dört aşamaya erişilir |
| RS-012 | P1 | Yükseltmede düzenleme kaybı ve karışık kaynak riski, sw.js 2–6 ve 613–617 | Etkinleştirmeyi koordine et, eksik cache'i reddet | B15–16 tarihsel kanıt, sonraki geçişte açık taslak ve çalışan sürüm korunur |
| RS-013 | P1 | Oda ve mobilya ayrımı yok, 289/309/473–495/537 | Bağımsız kimlik, dönüşüm ve katman tasarla | Oda küçülünce mobilya korunur ve çakışma gösterilir |
| RS-014 | P2 | Çizimde depolama ve tekrar hesap, 311/356/399 | Model değişimini çizimden ayır | Kamera ve görünüm değişiminde kayıt yazılmaz |
| RS-015 | P2 | Toleranslar dağınık, 484–514 | Birime göre ortak sınırlar belirle | Eşik altı, eşit ve üstü tutarlı sonuç verir |
| RS-016 | P2 | GPU kaybı ve maliyet belirsiz, 351–377 | Context kaybı, geri yükleme ve cihaz ölçümü ekle | B10 yanında çalışma sırasında GPU kaybında model kullanılabilir kalır |
| RS-017 | P2 | Sabit iki seçenek metni, 288/517–524 | Sayıyı ve alan farkını adaylardan üret | RS-017 testi ve iki adayda metin gerçekle uyumlu olur |
| RS-018 | P3 | Tarihsel ve güncel kararlar karışıyor, docs/ARCHITECTURE.md ve ROADMAP.md | Güncel durum, plan ve geçmişi ayır | Uygulanmamış özellikler güncel durumdan açıkça ayırt edilir |

## V0.41-B dalındaki ilerleme

Üstteki tablo ilk denetim kaydıdır. [Test kanıtları](TESTING.md) ve
[mimari sınırlar](ARCHITECTURE.md) dalda doğrulanan durumu açıklar.

- RS-001, RS-002, RS-003, RS-004 ve RS-017 adayda uygulandı ve Chromium'da geçti.
- RS-012 için 40 → 41 geçti. Tarihsel B16 kırmızı kalır. Eski istemcinin
  kodu ve fiziksel cihaz davranışı aday tarafından değiştirilemez.
- RS-014 için gereksiz kalıcı yazma giderildi. Çizim maliyeti çalışması açık.
- RS-011 kapsamında B09 emülasyon bulgusu fiziksel cihazda incelenmeli.
- RS-008/B22 V0.42'ye bırakıldı. RS-005 yayın kontrolü için ayrı onay bekliyor.

## V0.41-C

RS-005 için iki motorlu Actions ve ortak zorunlu kontrol dalda uygulandı.
[Engelleme kanıtı ve açık yönetim adımları](RELEASE.md). Yönetici
ayarları ve cihaz onayı tamamlanmadan RS-005 kapatılmamalı.
RS-008/B22 gerçek kusur olarak açık ve V0.42 kapsamındadır.
