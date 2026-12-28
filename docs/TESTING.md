# V0.41-A test kılavuzu

Uygulama statik V0.40 olarak kalır. Testler ücretsiz ve yereldir. Depo
kökünden çalıştırın. Doğrulanan araçlar Node 24.22.3 ve npm 11.19.1.
Playwright Test 1.60.0 ve alt bağımlılıklar package-lock.json ile sabit.
B15 ve B16 için tam Git geçmişi gerekir. Sığ klonda önce
`git fetch --unshallow origin main` çalıştırın.

```sh
git cat-file -e 50604d6a6bd5c4e0212770ca02215c0ae2d80392^{commit}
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
  kimliğini hedefler. Gelecek sürümde bu örnekler korunarak yeni geçiş eklenmeli.
- geometry.spec.js B20–22. Alan, kesişme ve ince trapez sınırı tarayıcı
  içinde doğrudan uygulama fonksiyonlarıyla doğrulanır. Bunlar ve doğrudan
  model erişimleri tümüyle kullanıcı arayüzü testleri değildir.

## İlk otomatik karşılaştırma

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
