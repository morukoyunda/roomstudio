# RoomStudio V0.41-C yayın güvenliği

## Karar ve yönetici denetimi

**NO-GO.** Adayın onayı için iki tarayıcının zorunlu sonuçları, fiziksel
kabul kaydı, B22 için açık risk kararı ve aşağıdaki yönetim ayarları gerekir.
Bir PR koşusunun yeşil olması tek başına yayın onayı vermez.

2026-12-28 tarihinde GitHub API gözlemleri:

- Pages legacy, main dalı / kökü, HTTPS açık. **Bu ayar sürerken main'e
  birleştirme Pages yayınını kendiliğinden başlatabilir.**
- branches/main için protected=false, rules/branches/main boş. Klasik
  protection ayrıntısı ve Actions izinleri uç noktaları HTTP 403 verdi.
- github-pages ortamında yalnız main dalı politikası vardı. Zorunlu
  incelemeci görünmedi. Yönetici atlamasına izin veriliyordu.
- Bu çalışma depo ayarlarını değiştirmedi. PR yalnız inceleme içindir.

## Yönetici geçişi (sahip onayı sonrası)

1. Birleştirmeyi durdurun. Son çalışan commit, sürüm, cache adı ve Pages
   koşusunu kaydedin. Settings → Actions → General bölümünde GitHub'ın
   resmi Actions bileşenlerine ve salt okunur varsayılan token'a izin verin.
2. Settings → Rules → Rulesets → New branch ruleset yolunda main dalını
   hedefleyin. Kuralı Active yapın. PR, güncel dal ve zorunlu durum
   kontrolü olarak GitHub Actions kaynağından **RoomStudio release gate**
   seçin. Force push ve silmeyi engelleyin. Atlamaya izin vermeyin.
   Bağımsız incelemeci varsa onay şartı ekleyin. Başarısız PR üzerinden
   birleştirme düğmesinin engellendiğini doğrulayın.
3. Settings → Environments → github-pages bölümünde yalnız main dalını
   koruyun. Required reviewers ile yayın sorumlusunu tanımlayın. Yönetici
   atlamasını kapatın. Bağımsız onay mümkünse Prevent self-review açın.
   Yeterli incelemeci yoksa yayını kapalı tutun.
4. **PR birleşmeden önce** Settings → Pages → Build and deployment →
   Source alanında GitHub Actions seçin. Ek bir dağıtım workflow'u
   oluşturmayın. API ile build_type=workflow olduğunu kontrol edin.
5. Release gate başarılı ve cihaz onayı kayıtlı olduğunda sahip ayrı
   birleştirme kararı verir. main push yalnız test çalıştırır. PR'ın
   geçici merge SHA'sı gerçek main SHA'sının yerine kullanılmaz.
6. Yalnız yayın yetkisi verildikten sonra Settings → Secrets and variables
   → Actions → Variables altında ROOMSTUDIO_PAGES_ENABLED=true tanımlayın.
   Actions → RoomStudio verification → Run workflow ekranında main ve
   onaylanan tam 40 karakterlik main SHA'sını seçin. Boş değer yalnız
   doğrulamadır. B22 ve cihaz sonuçlarını inceleyip ortam onayı verin.
   İşlem sonrası değişkeni tekrar kapatın. Hiçbir adım PR push ile üretimi
   otomatik başlatmaz. Eski legacy kaynağı kapatmak bu nedenle kritiktir.

## Kanıt ve politika

Workflow, git show ile GITHUB_SHA içinden sekiz statik dosya alır.
Uygulama 41, cache roomstudio-v41 ve yedi dosyanın SHA-256 değerleri
doğrulanır. sw.js dahil tüm dosyalar commit ile bayt düzeyinde karşılaştırılır.
Her tarayıcı aynı koşunun site-SHA paketini açar ve yeniden doğrular.
Test sunucusu bu dizini /roomstudio/ altında sunar. Tarihsel sayfa ve
worker çiftleri 50604d6 ve ec00d96 Git nesnelerinden okunur.
Deploy yalnız aynı koşudaki aynı isimli Pages artifact'ini kullanır.
Onay beklerken main değişirse iş durur. Paket iki gün içinde sona ererse
tüm doğrulamayı yeni bir koşuda tekrarlayın.

tests/release-cases.json 38 başlığın tam listesidir. 35 zorunlu kontrol
iki motorda da geçmelidir. B15 eski verinin korunması nedeniyle zorunludur.
B16 yalnız 39 → 40 zorla yenilemesini belgeler. B09 tek hareketli CDP
girdisiyle elde edilen sorundur. WebKit fare yolunu kullanır. Çok hareketli
kontrol zorunludur. B22 gerçek geometri kusurudur. 0,5 cm fark geçerli
olduğu halde prizma reddediliyor. V0.42'de çözülene kadar kullanıcı etkisi
ve erteleme kararı kayıt altına alınmadan yayın onaylanmamalıdır.

Playwright ham raporunda başarısızlıklar kırmızı kalır. Yalnız belgeli
hata imzaları ayrı değerlendirilir. Başka hata, eksik veya yinelenen
senaryo, atlama, sıfır test, farklı motor, kurulum hatası, zaman aşımı,
beklenmedik süreç kodu veya eksik rapor kontrolü durdurur. İki tarayıcı
birbirini iptal etmez. Her motorun HTML, JSON, trace ve hata ekranları
report-motor-SHA artifact'inde yedi gün tutulur. Tarayıcı başlamazsa
ekran görüntüsü üretilemez. Testler yalnız sentetik veri kullanmalıdır.

## Fiziksel kabul

Her yama için ayrı cihaz testi istemeyin. Aşağıdaki kapsamı önce otomasyonla sınayın. Cihaza özgü kalanlar için docs/TESTING.md içindeki tek beş dakikalık paketi kullanın. Ek süreyi ayrıca gerekçelendirin. Çalıştırılmayan cihaz adımlarını NOT RUN olarak kaydedin.

Cihaz, tarayıcı, işletim sistemi, SHA ve sonucu her satır için kaydedin.

- iPhone Safari ve ana ekran PWA, iPad Safari ve Android Chrome'da dört
  aşamayı dikey ve yatay, klavye açık ve kapalı tamamlayın.
- Sketch köşesini hızlı ve yavaş sürükleyin. Hemen Geri Al ve Yinele'ye
  dokunun. B09 için başlangıç koordinatlarını karşılaştırın.
- JSON indirip açın. Yenileme ve iki sekmedeki değişikliklerde tasarımları
  kontrol edin. Gerçek kullanıcı verisi kullanmayın.
- Çevrimdışı açın. V0.40 → V0.41 güncellemesinde açık Sketch, geçmiş,
  kullanıcı onayı ve kayıtlı modelin korunduğunu doğrulayın.
- 3D, 2D ve düşük kaynak durumunda kullanılabilirliği kontrol edin.

## Yayın sonrası ve geri dönüş

1. Pages deployment SHA'sı ile onaylanan koşuyu karşılaştırın. Canlı HTML,
   cache, kaynak özetleri, temiz ve yükseltilmiş profil, offline açılış,
   JSON döngüsü ve sihirbazı kontrol edin.
2. Kritik hata varsa değişkeni kapatın, bekleyen dağıtımları durdurun.
   Hatalı SHA, son çalışan SHA, tarayıcı ve sentetik hata kanıtını kaydedin.
3. Son güvenli kodu ayrı bir düzeltme PR'ına alın. Eski worker'ı körlemesine
   geri getirmeyin. Yeni cache kimliği, uyumlu görünen sürüm, doğrulayıcı
   sürüm beklentisi ve güncel özetlerle ileri yönlü kurtarma paketi hazırlayın.
   Eski istemcinin okuyamadığı kayıtları koruyun. Kullanıcı depolamasını silmeyin.
4. Aynı iki motoru ve hatalı sürümden kurtarma geçişini test edin.
   Yeni SHA için sahip ve ortam onayıyla aynı süreci izleyin. Eski bir
   artifact'i test etmeden doğrudan yüklemeyin.

## Engelleme deneyi

[Actions 52370464917](https://github.com/morukoyunda/roomstudio/actions/runs/52370464917)
üzerinde Chromium 32/35 ile zorunlu grubu geçti. WebKit 26/35 kaldı.
Yedi zorunlu çevrimdışı senaryo başarısız oldu. İki motor raporu da yüklendi.
RoomStudio release gate başarısız, deploy atlandı. PR'lar ayrıca doğrudan
deploy koşuluna girmez. Üretime deneme yayını yapılmadı.
Bu sonuç GitHub dal korumasının kendiliğinden etkin olduğu anlamına gelmez.

WebKit protokolünün setOffline(true) çağrısı gezinmelerde iç hata üretti.
Sonraki deneyde her iki motor için gerçek test sunucusu ve bağlantıları
kapatılır. Bağımsız HTTP istemcisinin ECONNREFUSED alması önkoşuldur.
Chromium ayrıca setOffline(true) kullanır. WebKit tarafında bu yöntem
origin kesintisini sınar. İşletim sisteminin uçak modu ve Safari kabulü
ayrı doğrulama gerektirir. Cache veya yanıt taklidi kullanılmaz.

Canlı sonuçlar için [PR #1 kontrollerini](https://github.com/morukoyunda/roomstudio/pull/1/checks)
açın. İlgili head commit'i ve koşunun geçici merge SHA'sını ayırın.
Sonuç sayıları her tarayıcının check bildiriminde expected, unexpected,
skipped ve flaky olarak verilir. Ham başarısızlıkların tümü raporda kalır.

## V0.42 preview

Güncel kapsam ve geri dönüş için [V0.42 teknik kabul](V042.md) belgesini izleyin. Önceki sayılar V0.41 geçmişidir. 41 senaryonun 40 tanesi zorunlu. B09 ve B22 zorunlu, B16 tarihseldir. Production onayı yoktur.

## V0.43 preview

[Güncel dört adım, v2 kayıt sözleşmesi ve kabul planı](V043.md). Önceki sürüm notları tarihseldir. TEST 43 yalnız v43/ altında yayınlanır.

## V0.43.1

[Model 01 akışı, görsel kimlik, v3 veri uyumluluğu ve test planı](V0431.md). Eski bağımsız eşya adımı kaldırıldı.
