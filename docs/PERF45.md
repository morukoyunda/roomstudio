# V0.45 · Mobil tarayıcı simülasyonu

393 × 852 CSS px, 2500 × 2500 cm oda. Her sahnede 20 ardışık animasyon
karesinde kamera döndürüldü. FPS, bu kısa örnekteki ortalama kare süresinin
tersidir. Bunlar sunucu üzerindeki tarayıcı ölçümleridir. Fiziksel iPhone,
iPad, termal davranış ve uzun süreli bellek kullanımı NOT RUN.

V0.44 tabanı için 32b439e kaynaklarını ayrı bir dizine çıkarın.
Aynı bilgisayarda tarayıcıları sırayla çalıştırın.

```sh
node checks/perf.cjs chromium /tmp/site44
node checks/perf.cjs webkit /tmp/site44
```

|Motor|Sürüm|Adet|FPS|Kare ms|Üretim ms|Güncelleme ms|Çağrı|Vertex|Üçgen|JS MiB|JSON bayt|
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|chromium|0.44|0|57,42|17,42|—|—|3|598|60|4,23|1599|
|chromium|0.45|0|60,01|16,66|—|—|3|598|60|4,23|1599|
|chromium|0.45|10|59,74|16,74|13,1|0,45|4|12742|4124|4,12|8914|
|chromium|0.45|25|38,5|25,98|18,7|0,68|4|30130|9920|4,38|19725|
|chromium|0.45|50|27,67|36,14|54,5|0,42|4|60178|19936|6,41|37814|
|chromium|0.45|100|17,6|56,81|43,4|0,21|4|121582|40388|12,88|74098|
|webkit|0.44|0|59,52|16,8|—|—|3|598|60|—|1599|
|webkit|0.45|0|59,88|16,7|—|—|3|598|60|—|1599|
|webkit|0.45|10|59,17|16,9|25|1,6|4|12742|4124|—|8914|
|webkit|0.45|25|50,25|19,9|32|3,7|4|30130|9920|—|19725|
|webkit|0.45|50|33,0|30,3|33|1,8|4|60178|19936|—|37814|
|webkit|0.45|100|27,59|36,25|169|0,4|4|121582|40388|—|74098|

Üretim tüm sahnenin parça ve CPU üçgen hesabını içerir. Güncelleme tek
masanın genişliğini on kez 0,5 cm artırmanın ortalamasıdır. GPU yükleme ve
kayıt süreleri bu iki ölçüme dahil değildir. Vertex çizgi uçları dahil
gönderilen vertex sayısıdır. JSON örnekleri geçmişi boş sahnelerdir.
JS MiB, Chromium JS yığınının anlık değeridir. GPU belleği veya toplam
süreç belleği ölçülmedi. WebKit yığın değerini sunmuyor.

Sahne boşaltıldığında GPU tamponunun geçersizleştiği, dünya ağlarının
ve parça önbelleğinin sıfırlandığı test edildi. Paylaşılan yüzeyler zayıf
referanslıdır. Renk verileri örneklerle saklanır. Doku kaynağı açılmaz.
Bu kontroller işletim sisteminin belleği hemen geri aldığını kanıtlamaz.

Boş odada gözle görülür bir yavaşlama işareti yok. Kısa örnekte görülen
küçük fark bir hızlanma iddiası için yeterli değildir. 50 ve 100 öğede
kare süresi artar. 100 öğede akıcılık risklidir. [Ham kayıt](PERF45.json).
