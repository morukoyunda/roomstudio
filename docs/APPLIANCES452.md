# V0.45.2 için teknik karar önerileri

Bu not tasarım incelemesidir. 45.1.1 ile yeni cihaz, katalog veya şema alanı gelmez.

V6 oda koordinatı, z, dönüş açısı, renkler, kimlik ve geçmiş için yeterli.
Dolap bağlantı grafı eş seviyeli, en çok iki uçlu ve çevrimsizdir. Cihazı bu
zincire üçüncü komşu olarak eklemek, köşe ve genişlik güncellemelerini bozar.
Cihaz montajını ayrı, tek ebeveynli bir ilişki olarak ele alın. Çocuğun
koordinatlarını, dolap iç yüzünden yerel ofsetlerden türetin. Duvara veya
zemine bağımsız bağlanan cihazlarda çevre duvarı referansı isteğe bağlıdır.
Montaj ilişkisi gerektiğinde sürümlü şema ve eski istemcide açık ret gerekir.

| Cihaz | Referans ve gerekli doğrulama |
|---|---|
| Fırın | Alt veya boy dolabı nişi. Panel, baza ve taşıyıcı raf sonrası net boşluk, ön hizalama ve z. |
| Ocak | Tabla yerel düzlemi. Üretici kesim profili, kenar payları, altındaki düşey hacim ve diğer açıklıklar. |
| Davlumbaz | Üst dolap veya duvar. Ocağın merkez ekseni, ayrı montaj kotu, yükseklik ve açıklıklar. |
| Buzdolabı | Serbest zemin veya boy dolabı nişi. Net derinlik ve üst havalandırma payı. |
| Bulaşık makinesi | İki dolap arasındaki zemin boşluğu. Üstte bağımsız tezgâh köprüsü ve yan destekler. |
| Mikrodalga | Boy ya da üst dolapta taşıyıcı raf. Yerel montaj yüksekliği ve net boşluk. |
| Çamaşır makinesi | Zeminde bağımsız veya tezgâh altı boşluk. Bağlantı ve titreşim payları. |

Bugünkü kapalı dolap çakışma hacmi ebeveyn içine yerleşimi reddeder.
İleride tüm ebeveyni çakışmadan muaf tutmak yerine panel, raf ve cihaz
hacimlerini ayrı sınayın. Evye kesimi yalnız tek modülde dikdörtgen boşluk
sağlar. Ocakta ortak tabla koordinatına izdüşüm ve her modüle kırpma gerekir.
Cihaz ölçülerini ve zorunlu boşlukları üretici çiziminden alın, evrensel ölçü
varsaymayın. Taşıma, yeniden boyutlandırma ve silmede montajı yeniden doğrulayın.
Geçersiz işlemde cihaz kendiliğinden silinmemeli, geçerli durum korunmalı.
Birleşik değişiklikler tek Undo adımında ve çevrimdışı geri yüklenebilmelidir.
