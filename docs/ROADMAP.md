# RoomStudio — Geliştirme yol haritası

**Doküman revizyonu:** 1.0 · 27 Aralık 2026  
**Referans uygulama:** V0.23 · `568d6a589f1b3944dcadeaee32528607000b8986`  
**Durum:** Başlangıç teknik kaydı. Koddan doğrulanan davranış, geçmiş test kaydı ve öneri birbirinden ayrılır.

## Yön ve durum
V0.23 prototip baseline. Aşağıdaki sıra öneridir; kullanıcı onayı alınmadan kod değişmez. Sürüm numarası, takvim veya teslim taahhüdü değildir.

| Faz | Amaç | Önerilen işler | Çıkış ölçütü |
|---|---|---|---|
| A — Stabilizasyon | Veri ve mobil güvenilirlik | BL-01–06: cihaz kabulü, güvenli temizleme, import, test fixture, PWA update, undo | Kritik veri kaybı senaryoları kapalı; fiziksel cihaz test kaydı |
| B — Modelleme ergonomisi | Daha az dokunuş, kontrollü hassasiyet | BL-07–10: Create navigasyonu, Snap geri bildirimi, kalıcı ID, kalınlık referansı | İki nokta ve ölçülü düzenleme uçtan uca kabul |
| C — Ölçek ve sürdürülebilirlik | Modüler, ölçülen performans | BL-11–13: cache/dirty flags, modül ayrımı, 2D yoğunluk | 300 yüzey benchmark ve regresyon; hedefler kullanıcıyla netleşmiş |
| D — İç mekân elemanları | Oda geometrisinden tasarıma | BL-14–16: kapı/pencere, mobilya, parametrik mutfak | Bağımlı eleman davranışı, kayıt uyumu, 2D/3D tutarlılığı |
| E — Çıktı ve gelişmiş kullanım | Paylaşım ve imalat öncesi iletişim | BL-17–18: PDF/SVG/DXF fizibilitesi, malzeme/ölçü listesi | Çıktı ölçü doğruluğu ve kullanım kapsamı doğrulanmış |

## Öncelik ilkesi
P0 veri kaybı ve temel kullanım; P1 sık kullanım/geometri; P2 performans ve ölçek; P3 yeni kapsam. Birden çok faz paralel tartışılabilir fakat geometri/şema değişiklikleri koordineli uygulanmalı. Önce hata ve veri güvenliği, sonra karmaşık nesneler.

## V0.24 karar kapısı
Kullanıcının 28 Aralık 09:00 değerlendirmesi için seçenekler: (A) mobil toolbar/Properties kabulü + kritik veri güvenliği, (B) Create/Snap ergonomisi, (C) altyapı/undo. Öneri A, ardından B. Kesin içerik henüz onaylı değil.

## Sürüm yönetimi
GitHub ana kaynak. Küçük kapsamlı değişiklik, test ve doküman senkronizasyonu. Öneri: ileride feature branch + PR + sürüm etiketi; şu anda uygulanmış süreç olarak varsayılmaz. Yayın başarılı olmadan canlı diye bildirme. Doküman-only commit uygulama sürümünü değiştirmez.

## V0.24 uygulama adımı
Temel bağlamsal araçlar, oturum Undo/Redo ve değiştirme onayları uygulandı. Shapr3D referanslı sonraki öneri: Move/Rotate gizmo, düzenlenebilir ölçüler, Snap hizalama. Genel CAD çekirdeği kapsam dışı. Sonraki sürümler henüz kesinleştirilmedi.

## V0.25
Transform Gizmo ilk uygulama; sonraki öneri dinamik ölçülendirme/Resize. Cihaz kabulü tamamlanmadan kararlı kabul edilmez.

## V0.26
Kullanıcı geri bildirimiyle transform düzeltmesi, Interactive Dimensions/Resize sonraki kapsama kaldı. X/Y tilt ayrı mimari değerlendirme.

## V0.27
Transform ergonomisi geri bildirimle revize edildi; Interactive Dimensions/Resize sonraki kapsam. Fiziksel kabul bekleniyor.

## Dönüm noktası: kullanıcı odaklı ürün dönüşümü
V0.28 referansı: dc865bd77c07e3e04e32c4822a50bb6bf24bd680; arşiv dalı baseline/v0.28-pre-redesign. Yeni geliştirmeler main üzerinde devam eder; arşiv dalına yazılmaz. Öncelik: (1) V0.29 oda oluşturma sihirbazı; (2) basit/gelişmiş çalışma alanı ve sade terminoloji; (3) kapı/pencere, akıllı hizalama; (4) hazır ve parametrik mobilya; (5) malzeme, görselleştirme ve teknik çıktı. 2–5 sırası öneri, ayrıntılı kapsam ayrı onaylanır. Eski yol haritası tarihsel referanstır. Mevcut JSON, geometri, Undo, PWA ve ileri modelleme yetenekleri korunmalı. Kabul: teknik bilgisi olmayan kişi yardım almadan ilk odasını oluşturabilmeli; ölçü doğruluğu ve veri güvenliği regresyonları geçmeli.

## V0.29
Phase II ilk adım: başlangıç ekranı ve oda sihirbazı. Bir sonraki öneri sade çalışma alanı / gelişmiş araçları isteğe bağlı açma, ardından kapı/pencere ve mobilya. Önce V0.29 kullanıcı kabulü; V0.28 arşivi korunur.

## V0.30
Smart Room Editor temel ölçülü işlemler uygulandı; sırada fiziksel kabul, doğrudan sürükleme ve sade çalışma alanı; serbest kolon, oda sonrası sınır düzenleme ve kapı/pencere ayrı kapsam.

## V0.31
Smart Editing kullanıcı geri bildirimiyle eklendi; doğrudan sürükleme ve kalıcı oda düzenleme sonraki kapsam.

## V0.32
Kullanıcı onayıyla Dynamic Sketch Editor temel yaklaşım. Sonraki öneri fiziksel kabul ve doğrudan ölçü/hizalama, kalıcı sketch ve sade çalışma alanı. V0.28 arşivi korunur.

## V0.33
Mobil ergonomi geri bildirimiyle tam ekran sketch ve başlangıç ekranı. Fiziksel kabul sonrası kalıcı sketch ve sade çalışma alanı.

## V0.34
Akıllı snap ve geometri onarım seçenekleri. Fiziksel kabul, kalıcı sketch ve sade çalışma alanı sonraki kapsam.

## V0.35
Welcome & Guided Experience uygulandı. Sonraki kullanıcı onayıyla onarım seçeneklerinin oda mantığına göre iyileştirilmesi, kalıcı sketch ve sade çalışma alanı. Kapı/pencere/mobilya henüz yok.

## V0.36
Warm Brand Identity; sonraki adım gerçek cihaz görsel kabulü ve geometrik onarım seçeneklerinin mimari açıdan iyileştirilmesi. Kalıcı sketch, kapı/pencere ve mobilya ayrı geliştirmeler.

## V0.37: görsel iyileştirme; mimari onarım filtreleme sonraki kapsam.

## V0.38: workspace simplification, brand palette complete for model views; next user acceptance.

## V0.40: compatibility release; real-device acceptance before next modeling feature.


## Codex teslimat planı
Güncel önerilen V0.41–V0.50 sıralaması docs/CODEX_HANDOFF.md içinde. İlk öncelik otomatik test ve güvenli yayın; her kapsam ayrı onaylanır.
