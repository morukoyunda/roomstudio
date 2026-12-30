# RoomStudio — Yazılım mimarisi

**Doküman revizyonu:** 1.0 · 27 Aralık 2026  
**Referans uygulama:** V0.23 · `568d6a589f1b3944dcadeaee32528607000b8986`  
**Durum:** Başlangıç teknik kaydı. Koddan doğrulanan davranış, geçmiş test kaydı ve öneri birbirinden ayrılır.

## 1. Mevcut yapı
Framework ve build zinciri olmayan statik PWA. HTML, CSS ve JavaScript index.html içinde; sw.js service worker; manifest.webmanifest standalone ve scope/start_url './'; PNG/SVG ikonlar; .nojekyll. Sunucu veritabanı veya kullanıcı hesabı yok. Kaynak blobları: index.html 3cfd38421a493ac1e267dc2d0c842b4fb7904d2c, sw.js 989e60734b0f21bcdbc6d124c43e3aafc424240c.

```mermaid
flowchart LR
 UI[Inspector / Properties / Create] --> S[state.planes concept: YZ XZ XY]
 S --> G[wallOrigin / boxes]
 G --> R[WebGL renderScene]
 G --> P[drawTopPlan SVG image]
 G --> C[drawCreate / endpoint candidates]
 S --> L[localStorage / JSON export]
 J[JSON import] --> V[validate] --> S
 SW[Service worker] --> UI
```
Not: JS state doğrudan düzlem dizileridir; planes dışa aktarma zarfındaki anahtardır.

## 2. Veri modeli
```json
{"unit":"cm","planes":{"YZ":[],"XZ":[{"offset":200,"start":100,"base":0,"length":250,"height":280,"thickness":10,"rotation":36.86989764584402,"snap":null,"fixed":false}],"XY":[]}}
```
Her düzlem 100 kayıt; indeks geçici kimliktir. fixed yalnız ilk kayıt için anlamlıdır; eski kayıtlar ilk yüzeyi sabit kabul eder. Eski rotation/snap/fixed eksikliği validate ile normalize edilir; sürümlü şema alanı yok.

| Alan | YZ | XZ | XY |
|---|---|---|---|
| origin | offset,start,base | start,offset,base | start,base,offset |
| yerel boyut X,Y,Z | T,L,H | L,T,H | L,D,T |
| uzunluk yönü (a=rotation) | (-sin a, cos a,0) | (cos a,sin a,0) | +X |

Z yukarı; pozitif açı +Z etrafında. Köşe dönüşümü x=oX+u cos a-v sin a, y=oY+u sin a+v cos a, z=oZ+t. boxes() sekiz köşe, AABB lo/hi ve yerel boyutlar üretir. P1/P2 duvarın referans kenarıdır; merkez çizgisi değildir. Kalınlık yerel pozitif eksene uzar (XZ +Y, YZ +X); yön/kategori değişimi kalınlık tarafını etkileyebilir.

## 3. Create ve Snap
finishCreate: dx,dy, L=hypot; theta=atan2(dy,dx); |dx|≥|dy| XZ, aksi YZ; dolu düzlemde diğerine geçer. rotation XZ theta, YZ theta−90°, normalize [-180,180). fixed=false. H/T varsayılan 280/10. Serbest dokunma 1 cm'ye yuvarlanır; manuel giriş ondalık destekler; uç yakalama en yakın aday için 20 CSS px.
snap={p,i,end}, end 0/1. wallOrigin özyinelemeli hedef uç XY hesabı; bağlı duvarın Z'si kendi base alanından. depends ve validate döngüyü kontrol eder. P2 yakalansa bile yalnız P1 ilişkisi kaydedilir. removeWalls önce doğrudan bağımlıların konumunu hesaplayıp bağını ayırır, ardından kalan indeksleri eşler; ilk silinirse yeni ilk fixed=false.
Risk: indeks temelli ilişkiler, uzun Snap zinciri, Create sırasında dış inspector üzerinden hedefin silinmesi; kalıcı ID ve işlem sınırı önerilir.

## 4. Görüntüleme ve etkileşim
- renderScene(): WebGL 1, özel shader, depth test, üçgen/çizgi batch, dinamik vertex buffer; DPR en çok 2. Kamera scene bounds üzerinden fit; pointer orbit, pinch/pan, wheel; requestAnimationFrame ile etkileşim.
- pick(): kamera ray'i yerel prizma koordinatına dönüşür, slab kesişiminde en yakın nesne seçilir.
- drawTopPlan(): köşelerin XY izdüşümü, beyaz SVG veri URI'si img içinde; 1000×720 taban pafta genişletilir; aralıklar altı ondalık anahtarla tekilleştirilir, ölçü şeritleri; açılı uzunluk etiketi paralel. Çakışmasızlık tüm yoğun modeller için ispatlanmış değil.
- drawCreate(): ayrı 800×560 SVG, fit transform, koordinat dönüşümü, P1/P2 önizleme.
- controls(): üç kolon inspector; WeakSet ile açılan yüzeyler; yalnız açık alanlar oluşturulur.
- refreshProperties(): seçili nesne için global XYZ ve parametreler; Snap durumunda XY girişleri kilitli; fixed ise tüm konum kilitli.
- draw(): localStorage yazımı, boxes, aktif 2D/Create güncellemesi, WebGL ve istatistik. state ile DOM doğrudan bağlı; undo/redo yok.

## 5. Veri ve PWA
localStorage anahtarı roomstudio.project, doğrudan düzlem dizileri. JSON export unit/planes zarfı; validate sayısal alanları ve limitleri kontrol eder. Import başarısızsa alert. Başlangıç yükleme hatası ve storage yazma hatası sessiz yakalanır; veri kaybı riski. Clear/example geri alma veya onay olmadan modeli değiştirir. Service worker roomstudio-v23; install precache, skipWaiting; activate eski roomstudio-* cache temizliği, clients.claim; aynı origin GET network-first, navigation no-store, offline cache fallback. updateViaCache none, controllerchange reload. Offline ve güncelleme yarışı gerçek cihazda test edilmeli.

## 6. Önerilen mimari evrim (uygulanmadı)
Önce test fixture ve schemaVersion + migration; stable IDs; command/undo store; geometry ve Snap saf modülleri; render ve UI adaptörleri; dirty flags / geometri cache; sürüm etiketleri ve test otomasyonu. Tek dosyayı riskli büyük refactor yerine küçük geriye uyumlu adımlarla ayır. Harici CAD motoruna geçiş gerekliliği henüz kanıtlanmadı.

## V0.24 ek mimari
recordHistory draw sırasında JSON snapshot değişikliklerini kaydeder; 40 undo/redo limiti, input focus süresinde birleştirme, restore sırasında kayıt baskılanır. Geçmiş yalnız RAM'de; reload sonrası yok. Copy dünya origin +20 cm düzlem normali, Snap ayrılmış; validate ve mevcut JSON şeması korunur. Create sırasında inspector inert ve history disabled. Context row 3D seçim durumuna bağlı.

## V0.25 transform
SVG overlay projeksiyonla çizilir; dünya ekseninde ray/line en yakın parametre, dönüşte ray/XY düzlemi kesişim açısı. Drag kamera başlangıç parametrelerini sabit tutar, state RAM önizleme, pointerup draw/history, cancel eski alanları geri yükler. 0.1 cm/° drag yuvarlama, sayısal delta ondalık; pivot wallOrigin. Fixed ve Snap kısıtları transformResult ile korunur. GPU ve fiziksel pointer doğrulaması bekliyor.

## V0.26
pivotLocal düzlem bazlı 4 köşe/merkez; rotation sonrası origin O'=O+Rold·v−Rnew·v. Tek patch ve tek undo. ± ok aynı eksen ray parametresini kullanır; işaret kontrolü mobil klavyeden bağımsız. X/Y tilt desteklenmez.

## V0.27
SVG edge-hit yolları, dört world-space dikey kenarın projeksiyonu; pivot seçimi -1 ile başlar, nesne değişince sıfırlanır. Seçilen kenar parlak sarı; ring orta yükseklikte aynı Z doğrusu üzerinde. Kenar hit yolu ring üstünde. Sign ayrı idempotent +/− düğmeleri. Rotate WebGL gerektirir; şema değişmez.

## V0.28
showTransformOverlay SVG hidden attribute ve inline display değerini açıkça senkronize eder; HTMLElement.hidden yansımasına dayanmaz.

## V0.29
Wizard draft state dışında tutulur. roomSpec doğrular, roomPolygon CCW dik eksenli iç sınır, roomModel duvarları dış tarafa eksen hizalı YZ/XZ prizmaları, zemini ayrı XY dikdörtgen parçalara böler. Zemin üstü z=0; kalınlık T. Yatay duvarlar dışbükey köşeleri kapatır, düşey duvarlar içbükey köşede kısalır; sabit ve Snap yok. Model validate ile mevcut şemaya aktarılır; tek snapshot değişikliği. Başlangıçta boş model welcome; kayıtlı model workspace. Kapı/pencere ve çokgen tek parça zemin henüz desteklenmez.

## V0.30
Sihirbaz CCW kapalı çokgen taslak; editBoundary, validatePoly, offsetRoom; iç sınırdan dışa miterli dörtgen duvar ve y-band trapez döşeme. Opsiyonel normalize dört noktalı convex footprint (üçgen için tekrarlı köşe), boxes ve ray picking destekler; eski dikdörtgen varsayılan. Custom duvar kaynak Snap devre dışı, hedef referans uçları gerçek footprint. Eski uygulamalar footprint'i yok sayacağından yeni proje dosyası eski sürüme açılmamalı. Tam onayda tek snapshot; oda ilişkileri sadece sihirbaz içinde. Sonrasında bağımsız parçalar.

## V0.31
editFeatures sıralı parametre kayıtları ve geometrik host anchor; replayFeatures taban çokgeni yeniden üretir, checkedReplay doğrular. Bağımsız değişiklikler korunur, bağlı işlemlerde geçersiz replay atomik reddedilir. Taslak history feature snapshot. Kayıt şeması değişmez, parametre kayıtları sihirbaz içinde.

## V0.32
editPoly tek kaynak kapalı CCW sketch; komşu kenarlar ortak vertex. Feature replay kaldırıldı. checkedSketch sınırı ve sadeleştirilmiş mesh'i doğrular, collinear edit noktaları taslakta saklanır, mesh için sadeleştirilir. Pointer capture kök SVG, sabit dönüşüm, 0.1 cm adım, tek undo; iptal snapshot. Taslak history max60; onay mevcut prizma JSON şeması.

## V0.33
setSketchFullscreen root/body scroll lock, fixed 100dvh grid, ayrı scroll edilebilir araç paneli. previewRoom gerçek SVG rect ölçüsüyle viewBox ve fit hesaplar; drag başlangıç rect/projection sabit. ResizeObserver ve resize refit. Touchstart/move nonpassive guard. Başlangıç her yüklemede welcome, state değişmez.

## V0.34
orthogonalCandidate komşu koordinatlarını ekran piksel toleransıyla yakalar, hysteresis; movedSketch yerel overlap cleanup ve checkedSketch doğrulaması. edgeRepairOptions geçerli adayları üretir; çoklu aday repairDialog ile atomik seçim. Geometri ve kayıt şeması aynı.

## V0.35
intro/discover ayrı overlay, GUIDE lessons ve guideArt salt örnek SVG, requestAnimationFrame yalnız açık/oynayan rehberde; stopGuide iptal. Ayrı localStorage tercih anahtarları; gerçek state/editPoly/history yazılmaz. Inert arka plan korunur, reduced motion tercihi otomatik oynatmayı kapatır.

## V0.36
Onboarding hero roomstudio-hero-v36.webp (onaylı görselin optimize kopyası). UI CSS override/renk tokenları; model, guide, history ve JSON şeması değişmez. PWA manifest tema/arka plan krem, hero precache. Teknik canvas render renkleri korunur.

## V0.37: previewRoom normal kenar, vurgu, görünmez dokunma ve köşe katmanlarını ayırır. Geometri/JSON aynı.

## V0.38: hidden legacy inspector retained for existing controls/event handlers. Single workspace; project menu delegates existing operations, floor creation uses current XY schema. Renderer color changes only; geometry unchanged.

## V0.40: wizardBody scrolls separately from action footer; sketch display:contents preserves grid. VisualViewport CSS variables with window fallback. SW canonical offline HTML, fresh precache, no forced reload; update notice suppressed in active wizard/guide. WebGL unavailable uses 2D. Schema unchanged.


## Codex geçişi
V0.40 statik mimari korunur. Kalıcı oda sınırı ve bağımsız mobilya katmanı planlanır; sürümlü şema, geriye uyumlu göç ve fixture testleri önkoşuldur. Henüz uygulanmadı. docs/CODEX_HANDOFF.md.

## V0.41-B adayının veri güvenliği

- Yerel anahtar `roomstudio.project` ve dosya sözleşmesi `{unit:"cm",planes}` korunur.
  Yüklemede validate sonucuyla karşılaştırılan özgün alanlar kayıpsız olmalıdır.
  Bozuk, bilinmeyen veya normalleştirmede değer kaybedecek kayıt korumaya alınır.
  Boş ilk çizim dahil değişmeyen model yazılmaz. Çizim ve geçmişin bütünüyle
  ayrıştırılması RS-006/014 kapsamında açık.
- Değişen modelin anlık kopyaları sekme içinde sıraya girer. Web Locks aynı
  origin'deki uyumlu yazarları sıraya koyar. IndexedDB roomstudio.saves içindeki
  revisions deposu, son ana kayıt metnini karşılaştırma değeri olarak tutar.
  Bu ikinci kontrolün gerekçesi, yalnız kilit ve localStorage ile yapılan
  10 eşzamanlı denemenin birinde görülen kayıptır. İki sekmenin yerel
  görünümleri kilit devrinde farklı olabilir. IDB işlemi bitmeden kilit bırakılmaz.
- Çakışan sekme ayrı bir roomstudio.project.backup.UUID anahtarına JSON yazar
  ve kullanıcıyı bilgilendirir. Bu sekmenin sonraki değişiklikleri aynı kopyada
  kalır. Kurtarma düğmesinden dosyayı indirip ana kaydı yeniden yükleyen
  sekmede Aç ile içe aktarın. Bozuk ana kayıt için özgün metni indirme ve
  açık geçerli modeli onayla ana kayıt yapma seçenekleri vardır. İlk işlem
  özgün metni ayrıca yedeklemektir. Yedekler otomatik silinmez ve kota kullanır.
- İki depo arasında ortak atomik işlem yoktur. Kesinti, eski istemci veya
  elle değişiklik sonucu uyuşmazlıkta ayrı kopya gerekebilir. V0.40 ve daha
  eski sekmeler kilidi tanımaz. Desteklenmeyen kilit, kota veya erişim hatasında
  otomatik kayıt güvenilir sayılmaz. JSON indirin. Sekme kapanışı uyarısı mobilde
  garanti değildir. Bellekteki tamamlanmamış Sketch kalıcı proje değildir.

## V0.41-B önbellek sözleşmesi

`sw.js` tam sürümün yedi benzersiz dosyasını ağdan alır, HTTP durumu,
HTML türü ve SHA-256 özetlerini kontrol eder. Kök ve index.html tek kayda,
sorgulu simge ve manifest URL'leri aynı dosyaya çözülür. Gezinme yanıtları
uygulama kabuğuna yazılmaz. Kurulum tamamlanmadan etkinleştirme yapılmaz.
V0.40 önbelleği tutulur. Önceki sürümün açık sayfası controllerchange olayında
bildirim alır. Sketch otomatik yenilenmez. V0.41 güncelleme düğmesi kayıt
kuyruğunu bekler ve düzenleme durumunu yeniden kontrol eder.

Statik dosyalar değiştikten sonra depo kökünde `node scripts/cache-digests.js`
çalıştırın ve sw.js farkını inceleyin. Yeni yayın için yeni cache kimliği
kullanın. Dosyaları dağıtım sırasında yeniden yazmayın. Özetler sürüm
tutarlılığını kontrol eder. İlk kontrolsüz ağ navigasyonu ve eski worker'ın
önceki davranışı bu garantinin dışındadır.

## V0.42 preview

Güncel kapsam ve geri dönüş için [V0.42 teknik kabul](V042.md) belgesini izleyin. Önceki sayılar V0.41 geçmişidir. 41 senaryonun 40 tanesi zorunlu. B09 ve B22 zorunlu, B16 tarihseldir. Production onayı yoktur.

## V0.43 preview

[Güncel dört adım, v2 kayıt sözleşmesi ve kabul planı](V043.md). Önceki sürüm notları tarihseldir. TEST 43 yalnız v43/ altında yayınlanır.

## V0.43.1

[Model 01 akışı, görsel kimlik, v3 veri uyumluluğu ve test planı](V0431.md). Eski bağımsız eşya adımı kaldırıldı.

## V0.44

[Parametrik duvarlar, şema 4 ve kabul senaryosu](V044.md)

## V0.45

[Parametrik iç mekân ve şema 5](V045.md) · [Tarayıcı ölçümleri](PERF45.md)
