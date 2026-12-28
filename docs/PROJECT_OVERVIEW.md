# RoomStudio — Proje tanımı

**Doküman revizyonu:** 1.0 · 27 Aralık 2026  
**Referans uygulama:** V0.23 · `568d6a589f1b3944dcadeaee32528607000b8986`  
**Durum:** Başlangıç teknik kaydı. Koddan doğrulanan davranış, geçmiş test kaydı ve öneri birbirinden ayrılır.

## 1. Amaç ve kapsam
RoomStudio, mobil öncelikli, parametrik üç boyutlu iç mekân geometrisi oluşturma ve teknik üst görünüş üretme uygulamasıdır. Hedef, ölçü kontrollü tasarım ile kolay görsel modellemeyi birleştirmektir. V0.23 bir prototiptir; üretim seviyesinde CAD, yapısal analiz veya imalat doğrulaması değildir.

- Ürün sahibi ve kabul yetkilisi: Selman.
- Kaynak kodu: https://github.com/morukoyunda/roomstudio
- Canlı uygulama: https://morukoyunda.github.io/roomstudio/
- Dağıtım: GitHub Pages, main/root; kurulabilir PWA.
- Referans yayın: V0.23 cache commit'i için Pages workflow sonucu success.

## 2. Mevcut kabiliyet
| Alan | V0.23 |
|---|---|
| Geometri | YZ/XZ dikey, XY yatay dikdörtgen prizmalar; her grupta 100, toplam 300 |
| Parametrik düzenleme | Uzunluk, yükseklik/derinlik, kalınlık, konum, dikey duvar açısı |
| Görsel düzenleme | 3D seçimi; Select/Create/Properties araç çubuğu; sağ özellik paneli |
| Create | XY üst görünümünde iki nokta, manuel koordinat, H/T, uç yakalama |
| Snap | Dikey duvar başlangıcı başka dikey duvar başlangıcına/bitişine bağlı; P2 kalıcı bağlantı değil |
| 3D/2D | WebGL perspektif, orbit/pan/zoom, SVG teknik pafta ve ölçüler |
| Veri | Cihazda localStorage; JSON dışa/içe aktarma |
| Yönetim | Tek yüzey silme, adet ayarı, açılır paneller, örnek oda, temizle |

## 3. Kullanıcı akışı
Create → P1/P2 → H/T → oluştur → 3D seç → Properties → sayısal düzenle → 2D kontrol → JSON kaydet. Alternatif: düzlem bazlı parametrik panel. İlk parametrik yüzey orijine sabit; Create ile oluşturulan ilk yüzey serbesttir.

## 4. Kapsam dışı / henüz yok
Kapı/pencere boşlukları, mobilya/dolap, malzeme kütüphanesi, boolean katı işlemleri, çoklu kat, ortak çalışma, cloud sync, undo/redo, PDF/DXF/STEP dışa aktarma yok. 300 yüzey bir yazılım sınırıdır; fiziksel cihaz performans garantisi değildir.

## 5. Yönetim ve başarı
Kullanıcı onaylı kapsam; geriye uyumluluk; geometrik doğruluk; iPhone/iPad testleri; veri kaybını önleme. Her uygulama değişikliğinde sürüm/cache, test kanıtı ve yayın sonucu kaydedilir. Yalnız doküman değişikliğinde uygulama sürümü artırılmaz. GitHub ana kaynak; ChatGPT proje kopyaları manuel senkronize edilir.

## 6. Doküman indeksi
[Gereksinimler](REQUIREMENTS.md) · [Mimari](ARCHITECTURE.md) · [Sürüm geçmişi](../CHANGELOG.md) · [Yol haritası](ROADMAP.md) · [Backlog](BACKLOG.md) · [Test planı](TEST_PLAN.md) · [Tasarım](DESIGN_GUIDELINES.md).

## V0.24 güncellemesi
3D bağlamsal Copy/Delete, oturum Undo/Redo (40 snapshot), model değiştirme onayı. Kayıt şeması değişmedi. Önceki tablodaki V0.23 kısıtları tarihsel baseline'dır; undo/redo artık temel düzeyde vardır. Kalıcı işlem geçmişi yoktur.

## V0.25
Seçili duvar/yatay yüzey global eksen taşıma, dikey duvar Z dönüşü, sayısal delta ve 3D sürükleme. Kayıt formatı aynı; Snap ve fixed kuralları korunur.

## V0.26
Negatif Move ve seçilebilir Z dönüş pivotu. Genel 3D tilt yok; dikey duvar ve yatay yüzey geometrisi korunur.

## V0.27
Move işaret kontrolü sadeleştirildi, Rotate doğrudan dikey kenar seçimiyle çalışır. Dönüş Z doğrusu etrafında, şema aynı.

## Ürün dönüm noktası — 27 Aralık 2026
Onaylı hedef kitle: herkes, öncelik teknik bilgisi olmayan kullanıcılar. V0.28 yeniden tasarım öncesi mühendislik baseline'ıdır. Yeni vizyon: teknik bilgi gerektirmeden yaşam alanını gerçek ölçülerle oluşturma, düzenleme ve görselleştirme; mühendislik hassasiyeti arka planda korunur. Nesne odaklı iş akışı; temel mod varsayılan, gelişmiş araçlar isteğe bağlı, aynı geometri ve veri altyapısı. İlk adım V0.29 oda oluşturma sihirbazı. Kapı/pencere/mobilya gelecek kapsamıdır; henüz uygulanmadı.

## V0.29
Phase II başlangıcı: boş projede sade karşılama, üç adım oda sihirbazı, dikdörtgen/L/U oda, iç ölçü ve alan, mevcut çalışma alanına geçiş. Mevcut kayıtla açılış doğrudan çalışma alanı; Başlangıç ile sihirbaz erişimi. Yeni model mevcut JSON düzlem yapısını kullanır. Kapı/pencere/mobilya ve Basic/Advanced ayrımı henüz yok.

## V0.30
Sihirbaz içinde gerçek oda sınırı düzenleme, dört işlem ve tam alanlı açılı zemin. Eski kayıtlar desteklenir, yeni footprint eski sürümlerde okunamaz. Oda sınırı ilişkisi sihirbaz sonrası kalıcı değil; model bağımsız elemanlara dönüşür. Serbest kolon ve drag yok.

## V0.31
Sihirbaz içinde eklenen şekil detayları parametrik olarak yeniden düzenlenebilir. Onay sonrası mevcut geometriye dönüşür; kalıcı oda düzenleme kapsam dışı.

## V0.32
Dynamic Sketch Editor: kapalı oda sınırının ortak noktaları, gerçek zamanlı geometri ve alan, hassas konum, nokta ekle/sil. V0.31 feature replay artık tarihsel. Sihirbaz sonrası kalıcı parametrik oda henüz desteklenmez.

## V0.33
Dynamic Sketch tam ekran, scroll kilidi ve gerçek ekran alanına fit. Uygulama açılışı her zaman welcome; mevcut kayıt devam seçeneği. Geometri şeması aynı.

## V0.34
Dynamic Sketch akıllı hizalama ve kapalı sınır onarımı; tek güvenli aday otomatik, çoklu aday seçimli. Sihirbaz kapsamı.

## V0.35
Welcome & Guided Experience: tanıtım ve her mevcut aşamada bağlama özel animasyonlu Discover. Teknik bilgi gerektirmeyen deneyim; yalnız mevcut yetenekler, modelden izole örnekler. Kayıt şeması aynı.

## V0.36
RoomStudio sıcak, yaratıcı ve kullanıcı odaklı marka görünümüne geçti; onaylı minyatür oda illüstrasyonu ve yeni slogan. UI teması değişti, teknik geometri motoru ve mevcut kayıtlar korunur.

## V0.37: marka paleti plan ve rehber örneklerine genişletildi, kenar seçimi üst katmanda.

## V0.38: simplified single workspace, hidden technical inspector, coherent model render colors. Existing JSON preserved.

## V0.40 compatibility milestone: viewport, CTA access, update reliability and fallback; current model schema maintained.


## Codex geçişi — güncel referans
V0.40 mevcut uygulama; güncel ürün yönü ve kapsam ayrımı docs/CODEX_HANDOFF.md dosyasındadır. Eski sürüm başlıkları tarihsel kayıttır.
