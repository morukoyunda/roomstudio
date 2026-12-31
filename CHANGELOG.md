# RoomStudio — Sürüm geçmişi

## V0.45.1.2 · Kurtarma arayüzü
- Yedeklerin bulunması artık sabit kayıt uyarısını açmıyor. Model 01 üst menüsündeki Kurtarma kopyaları mevcut kurtarma penceresini açar.
- Başarılı kayıt ve kurtarma sonrasında çözülmüş uyarılar temizlenir. Bozuk kayıt, kota ve çakışma uyarıları korunur. Yedek biçimi, veri anahtarları ve proje şeması değişmedi.
- Telefon ve tablet dönüşlerinde menü erişimi, uyarıların yaşam döngüsü ve V0.45.1.1 üzerinden güncelleme regresyonlarına yer verildi.


## V0.45.1.1 · TEST
- Model 01'de isteğe bağlı seri ekleme, uygun uçtan devam, üst dolap önerisi ve ayarlanabilir bağlantı mesafesi.
- Grup ölçüleri, toplu işlemler, dolap ve tezgâh renkleri. V6 dosyaları boşluksuz JSON ile yazılır.
- Sabit çizim tamponları, değişen parçaların güncellenmesi ve yüksek piksel yoğunluğunda geçici kamera çözünürlüğü.
- [Doğrulama](docs/V04511.md) · [Ölçümler](docs/PERF4511.md) · [Ankastre değerlendirmesi](docs/APPLIANCES452.md)


**Doküman revizyonu:** 1.0 · 27 Aralık 2026  
**Referans uygulama:** V0.23 · `568d6a589f1b3944dcadeaee32528607000b8986`  
**Durum:** Başlangıç teknik kaydı. Koddan doğrulanan davranış, geçmiş test kaydı ve öneri birbirinden ayrılır.

## Kayıt yöntemi
Git commit mesajları ve mevcut konuşma geçmişi temel alınmıştır. Commit bulunması test veya cihaz kabulü anlamına gelmez. İlk sürümlerin ayrıntıları tahmin edilmemiştir. Aşağıdaki kısa SHA'lar kaynak commit'leridir.

| Sürüm | Değişiklik | Kaynak commit |
|---|---|---|
| V0.23 | Viewport üstünde ikonlu toolbar; Properties erişilebilirliği ve tam ekran düzeni | 0bd0f3da / 568d6a58 |
| V0.22 | Properties yalnız toolbar komutuyla açılır; Create sonrası otomatik açılmaz | 8ac20246 / 805240dd |
| V0.21 | Çift dokunuşla Properties, sabit alt toolbar (sonradan değiştirildi) | 832c55e2 / 8df29084 |
| V0.20 | 3D Properties ve iki noktadan Create | 1c9296a7 / 6cc59515 |
| V0.19 | 100/düzlem; açılır paneller; yalnız açık alanları üretme | 8202557b / e77a9e1f |
| V0.18 | Tek yüzey silme; geometri ve Snap indeks koruma | ad3e439b / af42a3c5 |
| V0.17 | Açılı duvar kısayolu; navigation HTTP cache bypass | 51f5b6d3 / a7af0eaa |
| V0.16 | Açılı geometri ve kalıcı uç Snap | 60c5175e / 350c0435 |
| V0.15 | Kalınlık ve referans ofset alanları | 7a585917 / e38894e8 |
| V0.14 | Üç kolon kompakt inspector, adet steppers | ec993764 / 17422a5a |
| V0.13 | İki görünüm sekmesi ve tekil referans ölçüleri | 0594d49b / c16c0de8 |
| V0.12 | Tekil canlı plan ölçüleri, ayrı ölçü şeritleri | 109b2e85 / c624401d |
| V0.11 | Teknik plan için ayrı HTML image viewport | 27ff187d / db64a39e |
| V0.10 | Mobil SVG hidden düzeltme girişimi ve ölçüler | 0a371465 / 368d5c7d |
| V0.9 | Beyaz teknik çizim 2D Plan'da | c09aaf1d / 37ac479b |
| V0.8 | Creator geri getirildi, ayrı üst plan | 1835f0e8 / 7d1f6088 |
| V0.7 | Kamera ile senkron XYZ gizmo, üç sekme | 11cf7869 / 6cd38a24 |
| V0.6 dönemi | iOS Home Screen ikon düzeltmesi, versiyonlu PNG | afddd65e |
| V0.5 | WebGL perspektif, orbit/pinch/pan, CAD inspector | dcfd37e5 / 5e4e5284 |
| V0.4 | Koyu arayüz, dokunmatik orbit; birden fazla aynı mesajlı commit | 577e80ed, 3e486fc8, e73b6199, 3278b54e |
| İlk PWA | index, manifest, icon, sw, .nojekyll; ilk repo | 3a6a8016, d8211acf, 47d5960f, 005b4d14, d34baeda, 4d4590e7 |

## V0.23 doğrulama kaydı
Pages workflow (head 568d6a58) completed/success. V0.23 önceki sohbet kaydı JS syntax başarılı; iPhone görsel testi yapılmadı. V0.18–V0.22 geçmişte mock DOM/JS fonksiyon testleri raporlandı; gerçek GPU/dokunma testi veya CI kanıtı değildir. V0.9–V0.10 mobil 2D görünmeme sorunu geçmiş konuşmada bildirildi; V0.11 yaklaşım değişti. Kullanıcı V0.22 toolbar görünürlüğü problemi bildirdi; V0.23 düzeni revize edildi, kullanıcı kabulü bekliyor.

## Dokümantasyon revizyonu 1.0
Sekiz başlangıç teknik dokümanı; uygulama kaynakları, manifest, ikonlar ve cache sürümü değişmez. V0.23 referansında kalır.

## Yeni kayıt şablonu
Sürüm / tarih; onaylanan iş ID'leri; Added/Changed/Fixed; migration ve uyumluluk; test ID ve kanıt; commit/cache; Pages sonucu; cihaz kabulü; bilinen kısıt; rollback referansı.

## V0.24 — Bağlama duyarlı işlemler
- 3D seçimine göre Copy/Delete; boş alana dokunma seçimi kaldırır. Undo/Redo (oturum içi 40 model snapshot), sayısal giriş oturumu birleştirme; yeni işlem redo'yu temizler.
- Copy mevcut dünya konumundan düzlem normalinde +20 cm, bağımsız Snap ve fixed=false. Clear/örnek/import için değiştirme onayı. Create sırasında inspector inert; geçmiş işlemleri devre dışı.
- Kayıt formatı aynı; cache roomstudio-v24. JS syntax ve mock DOM testleri: 16 başarılı kontrol. Fiziksel cihaz/GPU testleri yapılmadı.

## V0.25 — Transform Gizmo
- Seçili nesnede Move (global XYZ), Rotate (Z, referans başlangıcı pivot). Görünür eksen/ring kolları, sürükleme önizlemesi ve sayısal delta. Sabit konum ve Snap XY kilitleri korunur; XY yüzey döndürülmez. Sürükleme tek Undo, iptal geri döner. Cache v25; kayıt şeması aynı.
- JS syntax ve 22 mock DOM/matematik kontrolü başarılı; gerçek WebGL/pointer/iOS testi yapılmadı.

## V0.26 — Transform düzeltmeleri
Move ± eksen okları ve −/+ sayısal işaret kontrolü; Rotate Z etrafında dört dikey kenar veya merkez pivotu. Sabit/Snap nesnelerde yalnız referans pivotu; kayıt şeması aynı. X/Y tilt mevcut model dışında. Cache v26. 27 simüle kontrol başarılı; fiziksel iOS/GPU test edilmedi.

## V0.27 — Doğrudan kenar seçimi ve işaret kontrolü
Rotate dropdown kaldırıldı; dört uygun dikey kenar sarı, seçili kenar parlak sarı. Kenar seçilmeden dönüş yok; ring kenarın orta yüksekliğinde. Fixed/Snap yalnız referans kenarı. Move/Rotate ayrı + ve − butonları; varsayılan pozitif, yazılan negatif kabul. Cache v27, şema aynı. 36 simüle kontrol; fiziksel cihaz/GPU test edilmedi.

## V0.28 — SVG görünürlük düzeltmesi
V0.27 SVG overlay hidden attribute kaldığı için CSS [hidden] display:none uyguluyordu. SVG attribute açıkça kaldırılır/eklenir; display senkron. Sarı kenarlar kalınlaştırıldı, hit alanı 26px. 12 mock WebGL/DOM kontrolü; gerçek cihaz yok. Cache v28.

## Milestone — V0.28 Pre-redesign (27 Aralık 2026)
Teknik prototipten geniş kitleye yönelik sade iç mekân tasarımına geçiş onaylandı. Arşiv dalı baseline/v0.28-pre-redesign, commit dc865bd77c07e3e04e32c4822a50bb6bf24bd680. Bu commit için Pages workflow completed/success doğrulandı; fiziksel cihaz kabulü henüz kayıtlı değil. Dokümantasyon güncellemesi uygulama kodunu/cache'i değiştirmez. V0.29 ilk ürün dönüşümü adımı olarak oda sihirbazı hedeflenir.

## V0.29 — Room Creation Wizard / Phase II
Yeni boş başlangıç ekranı: yeni oda, mevcut projeye devam, JSON aç, serbest tasarım. Üç adım: dikdörtgen/L/U şekli, iç ölçüler/H/T ve girinti, plan önizleme/onay. Otomatik dış duvarlar ve iç zemini temsil eden XY dikdörtgen parçaları; mevcut şema, undo/redo ve değiştirme onayı korunur. Kapı/pencere, özel şekil sihirbazı, hazır şablon ve Basic/Advanced ayrımı henüz yok. V0.28 arşivi değişmedi. Cache v29. 48 mock DOM/geometri kontrolü başarılı; fiziksel cihaz testi yapılmadı.

## V0.30 — Smart Room Editor
Oda sihirbazında 4. adım öncesi plan düzenleme: duvar/köşe seçimi, girinti/çıkıntı/duvara bitişik kolon, açılı dışbükey köşe; ölçü, konum, canlı önizleme, taslak undo ve sıfırla. Kesin çokgen alanı, dışa miterli duvarlar ve trapez zemin prizması; isteğe bağlı footprint alanı, eski JSON'lar okunur. V0.29 ve önceki okuyucular yeni footprint'i anlamaz (geri uyumluluk tek yönlü). Serbest kolon ve sürükleyerek boyutlandırma henüz yok. Cache v30. 41 simüle test başarılı; gerçek cihaz/GPU yok.

## V0.31 — Smart Editing
Sihirbazda her eklenen değişiklik ayrı parametreli kayıt; plan üzerindeki sarı kalem ve öğe düğmesi ile genişlik/derinlik/konum yeniden düzenleme, tekil silme, geri alma. Bağımlı geometriler bozulacaksa işlem reddedilir. Sihirbaz sonrası öğe kayıtları kalıcı değildir; eski JSON aynı. Cache v31. 12 mock kontrolü; cihaz testi yok.

## V0.32 — Dynamic Sketch Editor
V0.31 feature replay yaklaşımı kullanıcı tercihiyle yerine ortak köşeli kapalı sınır getirildi. Her nokta sürüklenebilir ve sayısal XY konumla düzenlenebilir; komşu duvarlar ve alan anlık değişir. Nokta ekle/sil, taslak undo/redo, geçersiz geometri reddi, sürüklemede sabit projeksiyon, tek undo. Girinti/çıkıntı/açılı köşe araçları nokta üretir; sonrasında tüm noktalar serbest. Sihirbaz sonrası model bağımsız prizmalar; kalıcı sketch henüz yok. Cache v32. 21 simüle kontrol; fiziksel cihaz yok.

## V0.33 — Full-screen Sketch & Welcome
Her açılışta başlangıç ekranı; kayıtlı proje korunur ve devam düğmesiyle açılır. Sihirbaz adım 3 sabit viewport, gövde/root scroll kilidi, nonpassive touch guard, gerçek canvas boyutuna fit, sabit drag projeksiyonu, kompakt araç çubuğu ve açılır ölçü/işlem paneli. Yatay ekran düzeni. Cache v33. 19 mock kontrol; fiziksel Safari/iPhone test edilmedi.

## V0.34 — Smart Snap & Repair
Geçici yatay/dikey snap (10px yakalama/16px bırakma), mavi çizgi ve giriş flaşı; sabit Sil butonu. Nokta silmede komşular bağlanır; çizgi silmede uzatma, doğrudan köprü ve uç kaldırma adayları doğrulanır; çoklu seçeneklerde önizleme penceresi. Yerel sıfır uzunluk ve geri izleyen çakışma temizlenir; diğer kesişimler reddedilir. Cache v34. 20 mock kontrol; fiziksel cihaz yok.

## V0.35 — Welcome & Guided Experience
Açılış tanıtımı, slogan, Atla/Tasarlamaya başla, Bir daha gösterme tercihi, başlangıçta Tanıtım ile yeniden açma. Discover başlangıç, sihirbazın dört adımı, 3D, 2D ve Create bağlamlarında; izole SVG örnek animasyonları, otomatik ilerleme, geri/ileri, duraklat/oynat/kapat, ilk kullanım işareti. Model ve undo/redo değişmez. Cache v35. 51 mock kontrol başarılı; gerçek iPhone ve animasyon görsel kabulü yapılmadı. Onarım adaylarının nitelik sıralaması ayrı kapsam.

## V0.36 — Warm Brand Identity
Onaylı izometrik cartoon oda görselinin 480×320 WebP kopyası (8,310 bayt), krem/petrol/amber açılış, Hayal et. Şekillendir. Yaşa. sloganı, üç bilgi ikonu, gerçek CTA ve atlama tercihi. Marka paleti başlangıç, sihirbaz, rehber ve çalışma alanı kontrollerine uygulandı; teknik çizim ve WebGL renkleri korunur. PWA cache v36, hero offline. 19 statik/mock kontrol; fiziksel cihaz ve tarayıcı görsel kabulü yapılmadı. Mobilya görseli marka illüstrasyonudur; mobilya ekleme henüz yok.

## V0.37 — Sketch Palette & Selection: seçili kenar ayrı üst katmanda amber vurgulu; görünmez hit path ayrıldı. Petrol/adaçayı plan, krem ölçüler, amber noktalar, açık mavi Snap korunur. Onarım ve Discover örnekleri uyumlu. Cache v37. 13 simüle kontrol; fiziksel Safari testi yok.

## V0.38 — Simplified Workspace: 3D petrol canvas, cream walls, sage floor, amber selection; 2D technical sheet cream/green/amber; Create colors aligned. Legacy inspector hidden (DOM/engine retained). Project menu exposes save/load/example/clear and floor add. Turkish main tools and property labels. Cache v38. 12 simulated checks; actual GPU/Safari not tested.

## V0.39 — Home copy cleanup
Başlangıç ekranındaki gereksiz açıklama kaldırıldı; marka sloganı ve tüm araçlar korundu. Cache v39. Statik kontrol başarılı; cihaz testi yapılmadı.

## V0.40 — Compatibility: persistent wizard footer, VisualViewport sizing, pointer/touch fallback, WebGL fallback to 2D, explicit update notice instead of automatic reload, fresh SW install/network-first navigation. No new modeling features. 52 static/mock checks; physical browser testing pending.


## 28 Aralık 2026 — Codex handoff (yalnız dokümantasyon)
AGENTS.md ve docs/CODEX_HANDOFF.md eklendi; ürün yönü ve geliştirme kuralları aktarıldı. V0.40 uygulama kodu ve cache aynı; yeni özellik veya test çalıştırıldığı iddia edilmez.

## V0.41-B — İnceleme adayı, yayımlanmadı

Korumalı yerel yükleme, kurtarma ve dışa aktarma, sekmeler arası yazma
denetimi, hata uyarıları, değişmeyen kayıtların atlanması ve dinamik onarım
sayısı eklendi. roomstudio-v41 içerik doğrulamalı uygulama kabuğuna geçti.
B09, tarihsel B16 ve V0.42 kapsamındaki B22 açık. JSON biçimi değişmedi.

### V0.41 RC — D03

Ekran dönüşünde sihirbazın üst kayması görünür alana sınırlandı. Ölçü ve onay adımlarında plan ölçeği ekran değişince yeniden hesaplanıyor.

## V0.42 preview
Hızlı dokunma sonrası Geri Al ve Yinele, 0,5 cm zemin dilimleri, sürümlü
cm JSON, kayıpsız geçiş denetimi, ayrı geometri ve depolama betikleri.
V0.40 ve V0.41 geçişleri zorunlu. Cache roomstudio-v42. Production beklemede.

## V0.43 preview
Sekiz oda türü, birleşik şekil ve ölçü adımı, geometriye kayıpsız dönüş,
isteğe bağlı eşya listesi ve v2 proje belgesi. PWA cache roomstudio-v43.
B09, B22 ve üç doğrudan sürüm geçişi zorunlu. B16 tarihsel teknik borç.

## V0.43.1 preview
Merkezi renkler, sekiz izometrik oda, sadeleştirilmiş plan araçları,
doğrudan Model 01, oda önerileri ve tüm eşya listesi. V3 belgelerinde
sınır ve düzenleme geçmişi. Cache roomstudio-v43.1.

## V0.43.2 · TEST
Model 01 araçları tek satıra toplandı. Ana işlemler modelin altına alındı.
WebGL görünümü sıcak palete geçti. [Test ve geri dönüş](docs/V0432.md)

## V0.44 · TEST
Kapı, pencere, dik bölme duvarı ve duvar ölçülerini Adım 3'te düzenleme.
Adım 4'te ortak plandan açıklıklar, kasa, cam, kanat ve semboller.
Şema 4, bağlantılı geçmiş ve çevrimdışı kayıt. [Kullanım ve sınırlar](docs/V044.md)

## V0.45 · TEST
- Bölme duvarına kimlik üzerinden bağlı kapı ve pencere, yarım duvar denetimi.
- Model 01'de altı parametrik aile, 2D/3D seçim, sürükleme, konum, dönüş ve ölçüler.
- Şema 5, bağımsız işlem geçmişi ve yükseklik duyarlı çakışma uyarıları.
- [Kullanım ve veri modeli](docs/V045.md) · [Performans](docs/PERF45.md)

## V0.45.0.1 · TEST
- Model 01 duvar kontrolü, varsayılan tam görünüm, kesit ve şeffaflık.
- Seçili mobilyanın alt düzleminde yönlü kontur. Teknik sınırlar korunur.
- 2D planda Oda Bilgileri, üç ölçü seviyesi, yakınlaştırma ve kaydırma.
- Proje şeması 5. PWA cache roomstudio-v45.0.1. Önizleme ayrı depolama kullanır.
- Hesap kabulleri ve testler docs/V04501.md, ölçümler docs/PERF4501.md.

## V0.45.1 · TEST
- Kamera dönüşünde mobilya mesh listesini yeniden kullanma, kapalı parçalar
  için arka yüz elemesi ve çakışmada eksen sınırlarıyla ön kontrol.
- Alt, üst, boy, L köşe, evye ve ada modülleri. Duvar referansları, ön yüz
  bağlantıları, grup düzenleme ve parametrik tezgâh parçaları.
- Şema 6 yalnız mutfak işlemiyle devreye girer. Eski kayıtlar ve geçmiş korunur.
- PWA roomstudio-v45.1, ayrı TEST önbelleği rsPreview451-shell-v45.1.
- Teknik kabuller docs/V0451.md, performans verileri docs/PERF451.md.
