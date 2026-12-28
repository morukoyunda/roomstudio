# AUDIT-01 — RoomStudio V0.40 teknik başlangıç denetimi

GitHub main 980776aae18c34f9e0f086868c736ac6e4bb4cf7, uygulama ec00d96,
önceki sürüm 50604d6, cache roomstudio-v40. Main ile eski bulut kopyasının
index.html ve sw.js içerikleri aynıydı. Kararlar için AGENTS.md ve
CODEX_HANDOFF.md esas alındı. ARCHITECTURE, REQUIREMENTS, ROADMAP, BACKLOG,
PROJECT_OVERVIEW, DESIGN_GUIDELINES, TEST_PLAN, README ve CHANGELOG incelendi.

**Karar:** Yeni modelleme işinden önce veri güvenliği ve yayın kontrolü gerekli.
Bu belge başlangıç kanıtlarını kaydeder. [Teknik işler](AUDIT-01-ISSUES.md)
ve [yeniden çalıştırma](TESTING.md) ayrı izlenir.

## Kanıt ve kapsam

Linux üzerinde Playwright ile gerçek Chromium 156.0.8078.79 çalıştırıldı.
Dokunma ve mobil görünüm emüle edildi. WebGL alternatifi kontrollü olarak
tetiklendi. Model kontrollerinin bir kısmı doğrudan sayfa işlevlerini çağırdı.
WebKit indirmesi HTTP 403 ile engellendi. Fiziksel iPhone, iPad, Android,
standalone PWA, sanal klavye, düşük güçlü GPU ve canlı Pages denenmedi.

İlk denetim 22 senaryoda 17 PASS, 5 FAIL verdi. Bu tarihsel tablo otomatik
paketin son koşusundan bağımsızdır.

| Kimlik | Kontrol | İlk sonuç |
|---|---|---|
| B01 | Uygulama açılışı | PASS |
| B02 | Tanıtımı atlama | PASS |
| B03 | 375×667 dört aşama | PASS |
| B04 | 667×375 dört aşama | PASS |
| B05 | Sıfır genişliği engelleme | PASS |
| B06 | Düzeltilen ölçüyle ilerleme | PASS |
| B07 | Oda üretimi | PASS |
| B08 | Köşe ekleme, geri alma, yineleme | PASS |
| B09 | Dokunarak sürükleme ve geri alma | PASS |
| B10 | WebGL yokken plan | PASS |
| B11 | Yenilemede kayıt | PASS |
| B12 | JSON indirme | PASS |
| B13 | JSON içe aktarma | PASS |
| B14 | Normal çevrimdışı başlangıç | PASS |
| B15 | 39 → 40 kayıtlı model | PASS |
| B16 | 39 → 40 açık sihirbaz | FAIL |
| B17 | Bozuk kaydı koruma | FAIL |
| B18 | Eski sekmenin yazmasını önleme | FAIL |
| B19 | SVG ziyaretinden sonra çevrimdışı açılış | FAIL |
| B20 | Üç şekil ve iki üretim yolunda alan | PASS |
| B21 | Kesişmeyi reddetme | PASS |
| B22 | 0,5 cm kot farkını üretme | FAIL |

## Mimari, performans ve testler

Yaklaşık 158 KB ve 618 satırlık index.html içinde global model, arayüz,
WebGL, 2D, geçmiş, editör ve kayıt birlikte yönetiliyor. draw() geçmişi
güncelliyor, modeli serileştiriyor ve çiziyor. boxes() renderScene içinde
tekrar çağrılabiliyor. Statik dağıtım basit kalabilir. Önce regresyonlar,
sonra bağımsız geometri, model, editör komutları, renderer ve kayıt modülleri
öneriliyor. Her düzlemde 100 yüzeyle 20 senkron draw çağrısının ortalaması
2D Chromium örneğinde 10,36 ms idi. Bu ölçüm boyama, GPU ve FPS içermez.
Önceki 52 statik/mock kontrol gerçek cihaz kabulü sağlamıyor. Başlangıç
commit'inde çalıştırılabilir test paketi veya zorunlu CI dosyası yoktu.
GitHub koruma ayarları denetlenmedi.

## Matematik ve Dynamic Sketch

XZ/YZ duvarları ve XY zemini cm ve derece kullanıyor. İki noktadan uzunluk
hypot, açı atan2 ile hesaplanıyor. (100,200) → (300,350) için analitik
referans 250 cm ve 36,86989765°. Tüm yönler ve snap zincirleri henüz açık.
400×300 cm, H=280, T=10 ve 120×100 girintiyle dikdörtgen 120000,
L ve U 108000 cm² verdi. Her iki üretim yolunda zemin alanı eşleşti.
validatePoly 3–48 köşe, alan, sonlu koordinat, minimum kenar, geri katlanma
ve kesişme denetliyor. (0,0), (400,0.5), (400,300), (0,300) geçerli iken
yatay trapezlerden biri 1 cm altında kaldığı için prism bunu reddetti.
Yardımcı parçaların alt sınırı gerçek duvar kuralından ayrılmalı.

Köşe sayısı 4 → 5 → 4 → 5, sürüklemede ilk nokta (0,0) → (45.9,-45.9)
oldu ve geri döndü. Ortogonal snap yakalama/bırakma eşikleri 10/16 piksel.
Onarım komşuları uzatma, uçları bağlama ve uçlardan birini kaldırma
adaylarını doğruluyor. 10,8 m² L oda için kenar sırasıyla elde edilen m²:

| Kenar | Aday alanları |
|---|---|
| 0 | 4,8 / 6,8 |
| 1 | 5,6 / 6,8 / 9,6 |
| 2 | 10,2 / 9,6 / 11,4 |
| 3 | 10,0 / 11,4 / 9,4 |
| 4 | 5,2 / 9,4 / 6,6 |
| 5 | 6,6 / 4,8 |

Alan kaybı %55,6 olabiliyor. Geçerlilikten sonra alan ve köşe kayması,
dar açı, kısa kenar, gereksiz girinti ve diklik kaybı değerlendirilmeli.
Kritik eşikler ürün onayı gerektiriyor. Tek aday da büyük değişiklik
yaratıyorsa onay alınmalı. Üç seçenek için sabit iki seçenek metni yanıltıcı.

## Mobil, PWA ve kayıt

Dikey/yatay dört aşamada alt eylemler dokunulabildi. Üçüncü aşamada alt
boşluk 6 px, diğerlerinde 19 px. WebGL kapalıyken plan ve beş yüzey oluştu.
Gerçek güvenli alan, klavye ve yön değişimi kabulü açık.

Manifest göreceli scope kullanıyor. On kaynak önbelleğe alınıyor.
icon.svg sayfa olarak ziyaret edilince çevrimdışı kök HTTP 200 ile SVG verdi.
Navigasyon rotası, HTML türü ve uygulama kimliği doğrulanmalı. V0.39'un
controllerchange sırasında otomatik yenilemesi açık sihirbazı kapattı.
Kayıtlı örnek model V0.40 cache ile çevrimdışı korundu. V0.40 güncelleme
butonu aktif düzenlemeyi kontrol ediyor. 40 → 41 geçişi henüz denenmedi.

roomstudio.project içindeki bozuk `{bad` açılışta boş YZ/XZ/XY dizileriyle
değiştirildi. İkinci sekmede draw çağrısı ilk sekmenin temizlediği modeli
geri yazdı. Yazma hataları sessizce yutuluyor. Kota testi henüz yapılmadı.
Özgün belgeyi koruma, kurtarma, atomik revizyon kontrolü ve dışa aktarım gerekli.

## Ürün ve geçiş önerisi

V0.40 akışı şekil, ölçüler, geçici Sketch, onay ve ayrı çalışma alanıdır.
Hedef akış oda türü (katalog önerisi), birleşik şekil/ölçü, kalıcı Sketch
ve mobilya çalışma alanıdır. Odayı düzenle geçici kopya üzerinde çalışmalı.
İptal eski modeli korumalı. Onayda oda ve ilişkili geçmiş birlikte güncellenmeli,
çakışan mobilyalar işaretlenmeli. Serbest tasarım erişilebilir kalmalı.

Sürümlü proje kimliği, revizyon, cm birimi, oda sınırı ve bağımsız mobilya
katmanı öneriliyor. Mobilya tanım sürümü, nesne kimliği, yerel dönüşüm,
parametre ve malzemeler türetilmiş yüzeylerden ayrı tutulmalı. Açık veya
bağımsız legacy düzlemler zorla polygon yapılmamalı. Migrasyon, yedek ve
fixture kabulü ayrıca onaylanmalı.

## V0.41 için önerilen iş sırası

1. A paketinde kilitli bağımlılıklar, Chromium/WebKit, mobil akışlar, iz ve
   hata raporlarıyla başlangıç davranışını kaydet. Kırmızı testleri koru.
2. Ayrı onaylarla geometri ve editör sınırlarını genişlet, RS-001–004 için
   kurtarma, çakışma, yazma hatası ve güvenli HTML önbelleği düzeltmelerini doğrula.
3. PR ve main üzerinde zorunlu testler çalıştır. Eksik motor, sıfır test,
   atlama, hata veya sürüm uyuşmazlığı yayını durdurmalı. Başarısız örnekle
   korumayı doğrula. Doğrudan kökten Pages yayını etkinse kontrollü Actions
   dağıtımına geç. Bu ayarlar A paketinde uygulanmaz.
4. Sahip onayıyla yalnız test edilen commit'in statik çıktılarını yayımla.
   Sürüm, cache, changelog, temiz başlangıç, yükseltme, offline ve JSON
   döngüsünü doğrula. Son çalışan commit'i sakla. Geri dönüş için yeni cache
   kimliğiyle test ve onayı yinele. Kullanıcı depolamasını silme.
5. Sonraki öneriler 0.42 modüller/şema, 0.43 yeni akış, 0.44 oda düzenleme,
   0.45 mobilya, 0.46 katalog, 0.47 çakışma, 0.48 malzeme, 0.49 performans,
   0.50 beta. Her kapsam ayrı onay gerektirir.
