# RoomStudio — Test ve doğrulama planı

**Doküman revizyonu:** 1.0 · 27 Aralık 2026  
**Referans uygulama:** V0.23 · `568d6a589f1b3944dcadeaee32528607000b8986`  
**Durum:** Başlangıç teknik kaydı. Koddan doğrulanan davranış, geçmiş test kaydı ve öneri birbirinden ayrılır.

## 1. Strateji
Saf geometri/validasyon, mock DOM fonksiyon testleri, gerçek tarayıcı entegrasyonu, fiziksel iPhone/iPad kabulü ve Pages/PWA dağıtımı ayrı katmanlar. Test raporu: sürüm/commit, tarih, ortam/cihaz/OS, adımlar, beklenen/gerçek, PASS/FAIL/BLOCKED, kanıt. Çalıştırılmamış test NOT RUN. Geometrik hesap toleransı öneri 1e-6 cm; görsel ölçü yuvarlaması ayrı.

| ID | Gereksinim | Adım / fixture | Beklenen |
|---|---|---|---|
| T01 | GEO-001 | Her düzlem 100, 101 dene, export/import | 300; limit uygulanır, tüm kayıtlar geri gelir |
| T02 | GEO-002 | P1(100,200), P2(300,350), H280,T10; ters ve negatif yönler de | L250, theta36.86989765°, referans uçları doğru; YZ için theta−90° |
| T03 | GEO-003 | XZ ve YZ 0,45,90,-90,180°, XY | 8 köşe ve gerçek boylar; XY dönüşü sıfır |
| T04 | GEO-004 | 0, negatif, NaN, 100001, ondalık ve sınır | Geçersiz değer model değiştirmez; sınırlar korunur |
| T05 | GEO-005 | İlk parametrik duvar, ilk Create, ilk duvarı sil, yeniden yükle | Orijin kuralı doğru; kalan koordinatlar aynı |
| T06 | GEO-006 | 5 duvar; üçüncüyü sil; farklı düzlem ve transitif bağ; son/adet azalt | Kalan tüm köşeler aynı, indeks doğru, hedefi silinen bağ ayrılır |
| T07 | SNP-001 | A bitişine B başlangıcı bağla; A uzat/döndür, B base değiştir | B XY hedefi izler; B Z bağımsız |
| T08 | SNP-002 | A→B→C; C→A dene; serbest yap | Döngü yok; dünya konumu korunur |
| T09 | SNP-003 | 20 CSS px eşiği içi/dışı; P1 ve P2 uç | En yakın uygun uç; P1 snap, P2 yalnız nokta |
| T10 | UI-001 | 3D/2D/Create, normal/tam ekran, mobil yatay/dikey | Üç toolbar butonu ulaşılabilir, kesilmez |
| T11 | UI-002 | Tek/çift tap; Properties; başka duvar; tekrar buton; boş alan | Dokunma kapalı paneli açmaz, açık panel güncellenir; boş alan kapatır |
| T12 | UI-003 | 100 yüzey, 2 panel aç/kapat, sil | Yalnız açık alanlar üretilir; geometri aynı |
| T13 | UI-004 | Nokta/manuel giriş, sıfırla, iptal, oluştur; aynı nokta | İptal değişiklik yok; geçerli model 3D'de, Properties kapalı |
| T14 | VIS-001 | Orbit, pinch, pan, wheel, pick, gizmo, reset | Kamera kararlı; doğru nesne seçilir |
| T15 | VIS-002 | Dikdörtgen 540×250, açılı duvar, yatay yüzey, yoğun model | Gerçek uzunluk, tekil aralık, okunabilir pafta; boş plan görünür |
| T16 | VIS-003 | WebGL kapalı/başlatma hatası | 2D ve model düzenleme çalışır |
| T17 | DAT-001 | Düzenle, reload, PWA kapat/aç; quota ve bozuk storage | Model geri gelir; hata/bozuk veri senaryosu ayrıca değerlendirilir |
| T18 | DAT-002 | Export/import, eski eksik alanlar, snap index99 | Aynı geometri ve ilişkiler; eski kayıt normalize |
| T19 | DAT-003 | Hatalı JSON, unit, fazla yüzey, sonsuz sayı, döngü | Geçersiz import mevcut state'i bozmaz; düzeltme davranışı belgelenir |
| T20 | PWA-001 | İlk online, offline aç, güncelle, eski cache, controllerchange | Offline shell, doğru sürüm, model korunur |
| T21 | MOB-001 | Gerçek iPhone/iPad Safari ve standalone, portrait/landscape | Dokunma, klavye, safe area, panel scroll, full screen kullanılabilir |
| T22 | PER-001 | 10/100/300 yüzey, 0/50/200 Snap; 30 sn orbit ve 2D | FPS/frame p50/p95, render/2D süresi, bellek ve crash ölç; p95≤33ms öneri, kabul onayı bekliyor |
| T23 | REL-001 | index version, sw cache, GitHub workflow, canlı açılış, rollback | Sürüm uyumu, workflow success, smoke test; geri dönüş referansı |

## 2. Baseline kanıtları
| Sürüm | Geçmişte raporlanan test | Sınır |
|---|---|---|
| V0.18 | Orta/ilk silme, Snap remap, köşe korunumu, validate | JS mock DOM, gerçek tarayıcı değil |
| V0.19 | 300 kayıt, 100 sınırı, index99 Snap, collapse, silme, plan | JS mock DOM; 86 ms raporlanan tüm test süresi GPU benchmark değil |
| V0.20 | 2 nokta, exact endpoints, Snap, Properties, kayıt, plan | JS mock DOM |
| V0.21 | Tek/çift dokunuş handler, zaman/mesafe, görünüm | Simülasyon, fiziksel dokunma değil; davranış değişti |
| V0.22 | Seçim-only, Properties toggle, Create kapalı, açık panel seçimi | JS mock DOM |
| V0.23 | JS syntax, toolbar/panel markup | Cihaz yerleşimi NOT RUN |
| V0.23 | Pages workflow head 568d6a58 completed/success | Dağıtım sonucu; canlı tarayıcı smoke değil |

Bu doküman hazırlanırken uygulama fonksiyon testleri yeniden çalıştırılmadı; kaynak ve workflow incelendi. Yukarıdaki T01–T23 kapsamlı kabul planı yeni koşu olarak NOT RUN. Repo içinde kalıcı test harness mevcut değil.

## 3. Release kontrolü
Onaylı kapsam → kaynak diff → uygun testler ve eski fixture → version/cache eşleştir → deploy sonucu → canlı tarayıcı smoke → fiziksel kabul → changelog. Hata durumunda veri export et; önceki doğrulanmış commit'e kontrollü geri dönüş (tercihen revert, yeni cache adı), ardından tekrar yayın ve test. Doküman-only commit için çalışma dosyalarının blob SHA eşitliği kontrolü yeterli kapsam doğrulaması; fonksiyonel regresyon iddiası yapılmaz.

## V0.24 ek testler
T24: 3D seç/boş alan/Create → bağlamsal butonlar, Properties davranışı. T25: oluştur/sil/Snap/clear → undo/redo, yeni edit redo sıfır, 40 limit, giriş birleştirme. T26: Clear/örnek/import iptal ve onay; geçersiz import. T27: Copy, sabit/Snap kaynak ve kapasite; koordinat kontrolü.
Mock DOM koşusu: create history; copy +20; undo copy; redo copy; delete snap preservation; undo snap delete; clear; undo clear; new edit clears redo; blank deselect; create context; two point create; properties closed; undo create; 300 surfaces; save format. JS syntax başarılı. Fiziksel cihaz, klavye focus birleştirme, import dosya seçici, onay iptali ve GPU testleri NOT RUN.

## V0.25
T28: XYZ delta, fixed/Snap kilitleri, koordinat sınırı. T29: Z açı, wrap, XY yasak. T30: gerçek WebGL ok/ring hit, sürükleme, pointercancel, tek Undo, kamera sabitliği ve iOS. Mock DOM/matematik: X move; Y move; Z move; undo move; redo move; Z rotation; angle wrap; fixed move blocked; fixed rotation allowed; snap XY blocked; snap Z allowed; XY rotation blocked; XY Z move; coordinate bounds; perspective axis math; rotation plane math; cancel preview; commit one history; undo drag; create hides gizmo; create regression; saved schema. Gerçek tarayıcı/GPU/dokunmatik NOT RUN.

## V0.26
T31 ± ok ve işaret düğmesi, negatif XYZ, iOS klavye. T32 XZ/YZ 5 pivot, değişmeyen dünya pivotu, undo/redo, fixed/Snap. Simüle kontroller: minus toggle; negative X; minus before typing; sign toggle back; negative Y; negative Z; undo negative; redo negative; XZ pivot 0; XZ pivot 1; XZ pivot 2; XZ pivot 3; XZ pivot 4; YZ pivot 0; YZ pivot 1; YZ pivot 2; YZ pivot 3; YZ pivot 4; pivot rotation; undo pivot origin and rotation; fixed pivot locked; fixed reference rotation; snap pivot locked; snap reference preserved; snap XY lock; snap negative Z; save schema. Gerçek iOS, SVG hit/pointer ve GPU NOT RUN.

## V0.27
T33: varsayılan pozitif, ayrı +/−, önceden işaret, yazılan eksi. T34: dört kenar, seçim öncesi kilit, seçili kenar koordinatı, yeni nesne reset, fixed/Snap. Mock DOM/matematik/SVG markup: default positive; minus explicit; minus idempotent; plus explicit; positive move; minus before entry; negative move; typed negative; wait for edge; no implicit pivot; four selectable edges; no ring until selected; XZ select 0; XZ rotate 0; XZ select 1; XZ rotate 1; XZ select 2; XZ rotate 2; XZ select 3; XZ rotate 3; YZ select 0; YZ rotate 0; YZ select 1; YZ rotate 1; YZ select 2; YZ rotate 2; YZ select 3; YZ rotate 3; ring after selection; selected edge highlight; new object resets edge; fixed edge only; fixed lock; snap edge only; snap preserved; schema preserved. Test ortamında WebGL uygunluk kontrolü yalnız simülasyon için devre dışı bırakıldı. Fiziksel iOS/GPU/gerçek hit NOT RUN.

## V0.28
V0.27 mock SVG'de hidden attribute kalırken edge markup üretildiği yeniden üretildi. V0.28 mock WebGL/DOM: initial hidden; SVG hidden attribute removed; free wall four edges; yellow paths; selected edge and ring; pivot invariant; fixed edge; close hides; move visible; plan hides; return rotate visible; deselect hides. Gerçek Safari/GPU testi NOT RUN.

## V0.29
T35 başlangıç, şekil, ölçü, önizleme, iptal; T36 değiştirme onayı, undo/redo; T37 iç ölçü, duvar dışa, zemin alanı ve yükseklik; T38 mevcut proje ve başlangıç erişimi. Mock DOM/geometri: empty welcome; rect wall count; rect floor area; rect wall height/thickness; rect floor elevation; rect wall outside interior YZ0; rect wall outside interior YZ1; rect wall outside interior XZ0; rect wall outside interior XZ1; rect saved schema; l wall count; l floor area; l wall height/thickness; l floor elevation; l wall outside interior YZ0; l wall outside interior YZ1; l wall outside interior YZ2; l wall outside interior XZ0; l wall outside interior XZ1; l wall outside interior XZ2; l saved schema; u wall count; u floor area; u wall height/thickness; u floor elevation; u wall outside interior YZ0; u wall outside interior YZ1; u wall outside interior YZ2; u wall outside interior YZ3; u wall outside interior XZ0; u wall outside interior XZ1; u wall outside interior XZ2; u wall outside interior XZ3; u saved schema; invalid dimensions rejected; wizard opens; measure step; invalid blocks next; review step; cancel untouched; commit room; workspace no selection; replacement decline; replace confirmed; undo replacement; redo replacement; continue existing; normalized model. Gerçek Safari/WebGL, fiziksel kullanıcı kabulü, dosya seçici NOT RUN.

## V0.30
T39 seçim/önizleme/onay/iptal/undo; T40 alan, duvar shell, açılı köşe ve geçersiz kesişim; T41 kayıt roundtrip, eski şema. Simüle testler: recess exact area; recess wall count; recess exact floor; recess height; recess mitered walls; recess exact wall shell; recess save roundtrip; out exact area; out wall count; out exact floor; out height; out mitered walls; out exact wall shell; out save roundtrip; column exact area; column wall count; column exact floor; column height; column mitered walls; column exact wall shell; column save roundtrip; angle exact area; angle wall count; angle exact floor; angle height; angle mitered walls; angle exact wall shell; angle save roundtrip; reject crossing and invalid edits; editor initialized; live preview blocks uncommitted; apply edit; draft undo; angle applied; review valid; commit custom room; custom floor saved; cancel draft untouched; undo room; redo room; legacy unchanged. Gerçek tarayıcı SVG hit, WebGL render/pick, iOS ve dosya import NOT RUN.

## V0.31
Mock DOM/geometri: add recess; feature marker; add independent out; restore parameters; resize first preserves second; move first; delete only first; undo delete; invalid edit atomic; commit revised room; exact floor after edits; save roundtrip. Gerçek dokunma, Safari/GPU ve fiziksel kabul NOT RUN.

## V0.32
Mock DOM/geometri/pointer koordinat kontrolleri: initial rectangle; shared vertex only; point commit; updated area; crossing rejected atomically; undo vertex; redo vertex; insert midpoint; collinear point simplification for mesh; move inserted point; remove point; recess points; recess vertex exists; recess vertex independently editable; undo recess vertex; pointer coordinate conversion; drag single undo; pointer cancellation; commit edited room; exact floor after sketch; save roundtrip. Fiziksel iPhone/Safari pointer capture, gerçek SVG hit ve WebGL NOT RUN.

## V0.33
Mock DOM/pointer: welcome startup with saved room; saved room retained; continue opens workspace; full screen and scroll lock; drawer initially closed; responsive canvas dimensions; room fit uses actual canvas; drag accurate screen mapping; drag projection stable; single undo; point numeric panel accessible; drawer closes; undo retained; redo retained; nonpassive touch guard; touch scroll prevented; exit unlocks; scroll restored; cancel unlocks. Gerçek iOS Safari/PWA scroll, klavye, yatay/dikey layout ve GPU NOT RUN.

## V0.34
Mock DOM/geometri: two axis snap; horizontal snap; vertical snap; hysteresis hold; hysteresis release; notch generated; point delete accessible; point deleted; point undo; edge delete accessible; ambiguous repair popup; popup non destructive; cancel preserves; chosen repair; repair undo; overlap cleanup; rectangle parallel repair alternatives; minimum polygon guard; drag snap highlight; drag ends. Gerçek iOS animasyon, dokunma ve WebGL NOT RUN.

## V0.35
Simüle DOM/rehber: first launch intro; home behind intro; intro illustration; skip preference persisted; welcome restored; manual reopen retained preference; home guide autoplay; guide inert background; animation time; guide next; pause; resume; close restores; home guide model untouched; step 1 context; step 1 guide; demo shape; demo shapes; step 1 draft preserved; step 2 context; step 2 guide; demo measure; demo height; demo area; step 2 draft preserved; step 3 context; step 3 guide; demo drag; demo snap; demo notch; demo insert; demo repair; demo undo; step 3 draft preserved; step 4 context; step 4 guide; demo area; demo orbit; step 4 draft preserved; workspace guide; scene workspace orbit; scene workspace select; scene workspace move; scene workspace measure; scene workspace save; scene plan measure; scene plan orbit; scene create insert; scene create measure; all guides model unchanged; seen context persisted. Fiziksel iOS Safari/PWA, gerçek animasyon görünümü ve erişilebilirlik kabulü NOT RUN.

## V0.36
Statik/mock kontroller: approved image linked; approved slogan; old slogan removed; cache and offline hero; PWA theme; three feature layout; all model and guide JS unchanged; unique ids; startup intro; existing project preserved; intro CTA and preference; reopen intro; skip; Discover; guide isolation; sketch retained; sketch edit; undo; cancel preserved project. Görsel kabul, gerçek iPhone/Safari, PWA offline ve GPU NOT RUN.

## V0.37: sage floor; no selection; edge selected; explicit amber edge; highlight after all walls; touch hit retained; delete selection retained; switch selected edge; selection geometry unchanged; snap still cyan; undo drag; repair palette; guide palette. Mock DOM; gerçek Safari SVG görsel kabulü NOT RUN.

## V0.38 mock DOM/WebGL: WebGL background; WebGL batches; amber selected mesh; 2D theme; view no model mutation; project menu opens; floor accessible; menu closes; floor undo; Create palette; create wall retained; schema compatible. Real GPU, iPhone and download/import UI not tested.

## V0.40 checks: action footer outside scroll body; no auto reload; fresh cache install and navigation; offline canonical fallback; pointer/GL: visual viewport; pointer/GL: shape next; pointer/GL: dimensions next; pointer/GL: sketch layout; pointer/GL: input fallback registration; pointer/GL: review CTA; pointer/GL: review exits lock; pointer/GL: room created; pointer/GL: GPU fallback; pointer/GL: saved schema; pointer/GL: invalid dims block; pointer/GL: valid dims recover; pointer/noGL: visual viewport; pointer/noGL: shape next; pointer/noGL: dimensions next; pointer/noGL: sketch layout; pointer/noGL: input fallback registration; pointer/noGL: review CTA; pointer/noGL: review exits lock; pointer/noGL: room created; pointer/noGL: GPU fallback; pointer/noGL: saved schema; pointer/noGL: invalid dims block; pointer/noGL: valid dims recover; touch/GL: visual viewport; touch/GL: shape next; touch/GL: dimensions next; touch/GL: sketch layout; touch/GL: input fallback registration; touch/GL: review CTA; touch/GL: review exits lock; touch/GL: room created; touch/GL: GPU fallback; touch/GL: saved schema; touch/GL: invalid dims block; touch/GL: valid dims recover; touch/noGL: visual viewport; touch/noGL: shape next; touch/noGL: dimensions next; touch/noGL: sketch layout; touch/noGL: input fallback registration; touch/noGL: review CTA; touch/noGL: review exits lock; touch/noGL: room created; touch/noGL: GPU fallback; touch/noGL: saved schema; touch/noGL: invalid dims block; touch/noGL: valid dims recover. Static and simulated DOM/WebGL only; real Safari/Chrome/WhatsApp, PWA offline/install, actual GPU not run.


## Codex doğrulama kuralı
V0.41 hedefi: gerçek tarayıcı otomasyonu ve yayın öncesi zorunlu test. Mock, Chromium, WebKit ve fiziksel cihaz ayrı raporlanır. Setup raporunda Chromium açılış/offline başarılı bildirildi; bağımsız teyit yok. Fiziksel kabul açık.

## V0.41-B

[Koşum ve kanıtlar](TESTING.md). 35 Chromium senaryosunun 32'si geçti.
Açık B09, tarihsel B16 ve B22. WebKit ve fiziksel cihaz kabulü bekliyor.
Sürüm geçişinde eski sayfa belleği ve yeni çevrimdışı kabuk ayrı kontrol edilir.

## V0.41-C

[Karar, yayın kontrolü ve fiziksel kabul](RELEASE.md).
[Çalıştırma ve sınıflandırma](TESTING.md). Her tarayıcıda 35 senaryonun
tamamı çalışır. 32 zorunlu test, 1 tarihsel B16 ve 2 açık sorun B09/B22
ayrı izlenir. Yeni bir hata imzası veya eksik çalışma engeldir.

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
