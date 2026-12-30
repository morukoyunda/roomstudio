# V0.41-B aday test kılavuzu

Aday statik V0.41, cache roomstudio-v41. Testler ücretsiz ve yereldir. Depo
kökünden çalıştırın. Doğrulanan araçlar Node 24.22.3 ve npm 11.19.1.
Playwright Test 1.60.0 ve alt bağımlılıklar package-lock.json ile sabit.
B15 ve B16 için tam Git geçmişi gerekir. Sığ klonda önce
`git fetch --unshallow origin main` çalıştırın.

```sh
git cat-file -e 50604d6a6bd5c4e0212770ca02215c0ae2d80392^{commit}
git cat-file -e ec00d969fdc8a9caaa37185479577c58df80e64f^{commit}
npm ci
npx playwright install --with-deps chromium webkit
npm test -- --list
npm test
```

Linux sistem bağımlılıkları zaten yüklüyse `npx playwright install chromium webkit`
yeterlidir. İşletim sistemi paketlerinin kurulumu yönetici izni gerektirebilir.
Varsayılan koşu her iki motoru da ister. Kurulum engeli test başarısı sayılmaz.
Motorları ayrı çalıştırmak veya tek sorunu incelemek için:

```sh
npm test -- --project=chromium
npm test -- --project=webkit
npm test -- --project=chromium -g B19
npm run report
```

Bulutta resmi tarayıcı indirmeleri engelliyse kurulu Chromium için kullanılan
alternatif aşağıdadır. Bu seçim yalnız Chromium'u etkiler. Sistemdeki tarayıcı
sürümü lockfile ile sabitlenmez, bu yüzden sürümü raporlayın.

```sh
export npm_config_cache=/tmp/npm041
npm ci --no-audit --no-fund
chromium --version
CHROMIUM_PATH=/usr/bin/chromium npm test -- --project=chromium
```

Her koşu son raporu değiştirir. Başka bir koşudan önce gerekli kanıtları
saklayın. HTML raporu playwright-report/index.html, JSON özeti
test-results/results.json altındadır. Başarısız test dizininde ekran görüntüsü,
error-context.md ve trace.zip bulunur. HTML raporundan izi açabilir veya
`npx playwright show-trace <iz-dosyası>` komutunda gerçek yolu kullanabilirsiniz.
Tarayıcı hiç başlamazsa ekran görüntüsü üretilemez. Çıktılar Git dışında tutulur.

## Kapsam

- Her test kendi geçici localhost portundan /roomstudio/ altında çalışır.
  Sunucu yalnız uygulama dosyalarını sunar. Harici sunucu başlatmak gerekmez.
- editor.spec.js B01–10, Snap eşikleri ve RS-017. 375×667 ve 667×375
  boyutlarında tüm sihirbaz, 412×915 boyutunda oda üretimi sınanır.
  Chromium B09 CDP dokunma hareketi, WebKit B09 fare sürüklemesi kullanır.
  İki motorda da mobil görünüm ve dokunma destekli düğmeler yapılandırılmıştır.
  B10 tarayıcıda WebGL context oluşturulmasını engeller.
- data.spec.js B11–13, B17–18. Gerçek indirme, bağımsız eski JSON örneği,
  bozuk kayıt ve ikinci sekmeden draw çağrısını kapsar.
- pwa.spec.js B14–16 ve B19. V0.39 index.html ve sw.js Git nesnelerinden
  okunur. Diğer statik varlıklar iki sürümde aynıdır. Aynı origin V0.40'a
  geçirilir. Testler tarihsel V0.39 otomatik yenilemesini ve V0.40 cache
  kimliğini hedefler. Aynı dosyada V0.40 → aday geçişleri de bulunur.
- geometry.spec.js B20–22. Alan, kesişme ve ince trapez sınırı tarayıcı
  içinde doğrudan uygulama fonksiyonlarıyla doğrulanır. Bunlar ve doğrudan
  model erişimleri tümüyle kullanıcı arayüzü testleri değildir.

## V0.41-B tarihsel otomatik karşılaştırması

Chromium 156.0.8078.79 ile 35 senaryo, 32 PASS, 3 FAIL, 0 atlanan.
Çıkış kodu 1. V0.41-A paketindeki 24 senaryo ve 11 ek kontrol çalışır.
WebKit build 2287 için resmi kurulum HTTP 403 ile engellendi. Yapılandırılmış
70 çalışmanın 35 WebKit çalışması BLOCKED. Fiziksel cihaz kabulü açık.

| Kontrol | Sonuç ve sınır |
|---|---|
| B17 ve RS-001 | Bozuk ve desteklenmeyen kayıt, özgün indirme, yeni oda, onaylı yedekleme ve geri yükleme geçti. |
| B18 ve RS-002 | Salt çizim testi ve ortak kilit arkasında iki eşzamanlı yazar geçti. Son mimariyle yarış testi ayrıca 10/10 geçti. |
| RS-003 ve RS-014 | Tarayıcıda yapay kota ve erişim istisnalarıyla uyarı ve JSON indirme geçti. Salt çizimde ana kayıt yazılmadı. |
| B19 ve RS-004 | SVG, manifest ve PNG navigasyonundan sonra çevrimdışı açılış geçti. |
| RS-012 | Gerçek ec00d96 → aday geçişinde beş köşe, bir geri alma kaydı ve aşama korundu. İptal ve açık güncelleme eyleminden sonra çevrimdışı V0.41 aynı modeli açtı. Simge 503 ve eski HTML deneylerinde kurulum reddedildi, V0.40 çevrimdışı çalıştı. |
| RS-017 | Üç alternatif ve dinamik sayı eşleşti. |
| B09 | Tek CDP hareketiyle hızlı Geri Al başarısız. Aynı sürüklemede altı hareket ve hemen dokunma geçti. |
| B16 | Geçmişteki 50604d6 → ec00d96 geçişinde zorla yenileme devam ediyor. Aday çalıştırılmıyor. |
| B22 | Yarım cm sınırı V0.42 için açık. |

B09 tanısı için uygulama kodu olmadan bir düğme ve touch-action:none
blok içeren mobil sayfada Chromium CDP touchStart → tek touchMove (30 px
iki eksende) → touchEnd → düğmeye tap dizisi denendi. Düğmeye dokunma
ulaştı ancak click oluşmadı. Hareketler arasına 60 ms konduğunda click
oluştu. Hareket zamanlaması tek başına sonucu etkiliyor. Özgün test aynen
tek hareketle çalışır. tests/touch.spec.js ek kontrolü hareketi böler,
Geri Al öncesi beklemez. Fiziksel cihazda aynı sorun olup olmadığı bilinmiyor.

Statik kabuk değiştiğinde test öncesi `node scripts/cache-digests.js` çalıştırın.
Dağıtılan dosya baytları değişirse kurulum reddedilir. Test sunucusu değişiklik
yapmadan geçmiş sürümlerin gerçek index.html ve sw.js içeriklerini sunar.

## V0.41-A tarihsel otomatik karşılaştırması

24 benzersiz senaryo, iki motorda 48 yapılandırılmış çalışma. Önceki
[denetimde](AUDIT-01.md) 22 senaryo vardı. Snap ve RS-017 eklendi.
Chromium 156.0.8078.79 altında 17 geçti, 7 başarısız oldu, 0 atlandı.
Başarısız koşunun çıkış kodu 1 olmalıdır. Retry, skip veya beklenen hata
işaretlemesi yoktur. [İş kayıtları](AUDIT-01-ISSUES.md) açıktır.

| Test | Gözlem |
|---|---|
| B09 | Köşe taşındı. Hemen ardından Geri Al dokunuşuyla ilk nokta eski konumuna dönmedi. Önceki denetimde undoEdit doğrudan çağrılmıştı. |
| B16 | V0.39 otomatik yenilemesi açık sihirbazı kapattı. |
| B17 | Bozuk kayıt yerine boş model yazıldı. |
| B18 | İkinci sekme temizlenmiş modelin üzerine yazdı. |
| B19 | SVG ziyaretinden sonra çevrimdışı ana ekran bulunamadı. |
| B22 | 0,5 cm seviye farkında prism hata verdi. |
| RS-017 | Üç onarım düğmesine rağmen açıklama iki seçenek bildirdi. |

B09 ayrı olay incelemesinde düğmeye touchstart ve touchend ulaştı, click
görülmedi. Emülasyon zamanlamasının etkisi açık. B08 geri alma/yineleme geçti.
WebKit 26.4 build 2287 BLOCKED. cdn.playwright.dev ve
playwright.download.prss.microsoft.com HTTP 403 Domain forbidden döndürdü.
B01 başlatma kontrolünde çalıştırılabilir dosya bulunamadı. WebKit uygulama
senaryoları çalışmadı. Gerçek Chromium otomasyonu fiziksel iOS/Android veya
Safari kabulü sağlamaz. Bu paket CI, yayın veya uygulama düzeltmesi içermez.

## V0.41-C sürüm doğrulaması

[Politika, yönetici geçişi, cihaz kontrolü ve geri dönüş](RELEASE.md).
Tek gerçek test envanteri tests/release-cases.json dosyasında tutulur.
Playwright tüm grupları aynı koşuda yürütür. Ham çıkış 1 olduğunda
scripts/release-check.js her sonucun grubunu ve hata türünü inceler.
Bir testin otomatik kapsamını değiştirirken envanteri de gözden geçirin.

Yerel doğrulama için temiz commit ve daha önce kullanılmamış bir geçici dizin kullanın.
Önce npm ci ve resmi tarayıcı kurulumunu tamamlayın.

```bash
set -e
candidate=$(mktemp -d)/site
node scripts/verify-site.js "$candidate" --stage
for engine in chromium webkit; do
  status=0
  ROOMSTUDIO_SITE="$candidate" npm test -- --project="$engine" || status=$?
  cp -r test-results "$(dirname "$candidate")/$engine-results"
  cp -r playwright-report "$(dirname "$candidate")/$engine-report"
  node scripts/release-check.js "$engine" "$status"
  node scripts/negative-check.js "$engine" "$status"
done
```

Yerel örnek ilk engelde durur. Actions matrisinde fail-fast kapalıdır.
Negatif kontroller gerçek JSON çıktısını değiştirmeden kopyalar üzerinde
B01 başarısızlığı, atlama ve boş koşu üretir. Her biri reddedilmelidir.
Uygulama başlığının yalnız geçici test kopyasında değiştirildiği ayrıca
çalıştırılan 35 senaryolu Chromium denemesinde B01 başarısız oldu ve
yayın denetimi Blocking: editor.spec.js / B01 mesajıyla durdu.

B09 orijinal tek hareketli CDP girdisini kullanır. Çok hareketli ayrı
kontrolde ilk denemede hızlı CDP örnekleriyle Geri Al başarısız oldu.
Sonraki örnekler arasına 40 ms kondu. Son hareket ile Geri Al arasında
ek bekleme yoktur. Aynı koordinatları ve gerçek geri almayı doğrulayan
kontrol yerel Chromium'da 10/10 geçti. Gerçek cihaz kabulü hâlâ gerekir.

### D03 — iPhone ana ekran uygulamasında yön değişimi

B03 aynı sihirbaz oturumunda ikinci adımı 375×667 → 667×375 → 375×667
olarak döndürür. SVG genişliğini, çizimin boyunu ve alt düğmeleri denetler.
Tam yüksekliğe eklenen 96 px üst kayma yapay bir hata girdisidir.
Eski Chromium koşusunda bu girdide Geri düğmesi ekran dışına çıktı.
Fiziksel iOS ölçümleri alınmadı.

Cihazda TEST 41.1 sürümünde 400 × 500 cm ile ikinci adımı açın.
Dikeyden yataya, sonra dikeye dönün. Planın tekrar okunur ölçekte çizildiğini,
iki düğmenin de kaydırmadan tam göründüğünü ve Devam et ile üçüncü adıma
geçilebildiğini doğrulayın. Geri ile dönüp ölçüleri kontrol edin.
Fiziksel tekrar testi bekleniyor.

## V0.41 RC — otomasyon öncelikli kabul

Onaylı kapsamda bulunan hatayı düzeltin ve her düzeltmeden sonra ilgili
regresyon paketini eksiksiz çalıştırın. Gerçek tarayıcı çıktısını, ekran
görüntülerini ve başarısızlık izlerini inceleyin. Kullanıcıya ara test
vermeyin. Yalnız teknik engel veya ürün kararı için başvurun.

Her motor için 38 senaryo çalışır. 35 zorunlu testin tümü geçmelidir.
B09, B16 ve B22 ham raporda kalır. Önceki sayılar tarihsel koşulara aittir.
Yerelde npm ci ve npx playwright install --with-deps chromium webkit
sonrasında npm test -- --project=chromium ve npm test -- --project=webkit
komutlarını ayrı çalıştırın. Her koşunun hemen ardından çıkış koduyla
node scripts/release-check.js MOTOR KOD komutunu çalıştırın. Raporu
diğer motor başlamadan saklayın. CI her motoru ayrı işte saklar.

Önizleme deposunun yerel kopyasında ROOMSTUDIO_SITE değişkenini bu
kopyanın mutlak dizinine ayarlayıp npx playwright test mobile.spec.js
touch.spec.js --project=chromium komutunu tek satırda çalıştırın.
Bu testler geçici bir yerel origin kullanır. Genel HTTPS dosya eşitliğini
preview deposundaki Verify public preview işi ayrıca denetler.

### D01–D10 kapsam eşlemesi

Eski belgede numaralı listenin tamamı bulunmadığından D03 dışındaki
numaralar mevcut kabul kapsamını izlemek için burada düzenlendi.

| Kabul | Otomatik kanıt | Fiziksel sınır |
|---|---|---|
| D01 Açılış | B01, B02, B19 | Safari oturumu |
| D02 PWA | B14, RS-004 | Ana ekrana kurma ve simgeden açma |
| D03 Yön | B03, B04 ve üç mobile.spec testi | Gerçek iOS dönüşü ve güvenli kenarlar |
| D04 Ölçü | B06, daraltılmış visualViewport, 410 × 500 | Sistem klavyesi |
| D05 Sketch | B08, B09, çok hareketli sürükleme, Snap, dokunarak kenar ekleme ve geçmiş | Parmak hareketi ve zamanlama |
| D06 Görünüm | B07, B10, 2D ve 3D seçimi | Cihaz GPU performansı |
| D07 Kayıt | B11–B13, RS-001–003 | Dosyalar ve işletim sistemi kotası |
| D08 Çevrimdışı | B14, B19, RS-012 | Uçak modunda soğuk açılış |
| D09 Güncelleme | RS-012 gerçek V0.40 geçişi, eksik ve karışık kaynaklar | iOS güncelleme zamanlaması |
| D10 Tablet | 768 × 1024 ve tersi, dört adım | iPadOS çoklu görev |

Her ekran profili dört adımı iki yönde sınar. HTML raporunda sekiz PNG
bulunur. Alt düğmelerin üç ayrı noktasına başka bir katmanın engel
olmadığını, planın kaydırılarak erişildiğini, ölçeğini ve merkezini ölçer.
WebKit sürüklemeleri fareyle, dokunma adımları Playwright tap ile çalışır.
Chromium CDP hareketleri de parmak testi sayılmaz.

### Tek nihai fiziksel paket — en çok 5 dakika

Yapay proje ve ayrı test profili kullanın. Önceki başarılı adımları her
yamadan sonra istemeyin. Gerçek cihazda yürütülmeyenler NOT RUN kalır.

1. 90 sn — iPhone ana ekran uygulamasında ikinci adımda klavyeyi açıp kapatın.
   Yatay ve dikey dönüşte düğmeleri, planı ve ölçüleri kontrol edin.
2. 60 sn — Köşeyi hızlı ve yavaş sürükleyin. Hemen Geri al ve Yinele yapın.
3. 90 sn — Odayı tamamlayın. Uçak modunda kapatıp simgeden açın.
   Kayıtlı odayı kontrol edip bağlantıyı geri açın.
4. 60 sn — iPad Safari'de Sketch açıkken yönü ve pencere genişliğini
   değiştirin. Düğmeler ve plan erişilebilir kalmalı.

Sürüm, cihaz, işletim sistemi ve sapmaları tek seferde kaydedin.
Gerçek iOS sürüm yükseltmesi ayrı iki paket ve sistemin güncelleme
döngüsünü gerektirir. Tek sürümlü preview üzerinde zorlamayın.

## V0.42 preview

Güncel kapsam ve geri dönüş için [V0.42 teknik kabul](V042.md) belgesini izleyin. Önceki sayılar V0.41 geçmişidir. 41 senaryonun 40 tanesi zorunlu. B09 ve B22 zorunlu, B16 tarihseldir. Production onayı yoktur.

## V0.43 preview

[Güncel dört adım, v2 kayıt sözleşmesi ve kabul planı](V043.md). Önceki sürüm notları tarihseldir. TEST 43 yalnız v43/ altında yayınlanır.

## V0.43.1

[Model 01 akışı, görsel kimlik, v3 veri uyumluluğu ve test planı](V0431.md). Eski bağımsız eşya adımı kaldırıldı.

## V0.45

[Parametrik iç mekân ve şema 5](V045.md) · [Tarayıcı ölçümleri](PERF45.md)
