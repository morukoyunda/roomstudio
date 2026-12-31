# TEST 45.1 · Tarayıcı profili

393 × 852 CSS px, 2500 × 2500 cm. Her satır üç ayrı sayfa açılışı,
her koşuda 20 kamera karesi. Referanslarla aynı konum ve aile sırası.
V0.45 yalnız otomatik duvar seçimini destekler. Diğerlerinde full tam,
cut kesit, glass şeffaf. Ortalama FPS koşu ortalamalarının ortalaması.
P95 üç koşudaki kare süresi yüzdeliklerinin ortalaması. Çağrı ve geometri
son kare, süreler ms, bellek JS heap MiB. Dokunma aynı sahnede son modda
pointerdown ile sonraki animasyon geri çağrısı arasıdır. Dokunmatik ekranın
fiziksel gecikmesini ölçmez. GPU zamanlayıcısı olmadan JS komut süresi
ile kare süresi farkı sadece GPU maliyeti olarak yorumlanamaz.

## 45 chromium
|Mod|Adet|FPS ort.|FPS med.|Kare|P95|JS|Çağrı|Vertex|Üçgen|MiB|Üretim|Değişim|Dokunma|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|auto|0|35.45|36.94|28.37|42.90|2.20|3|598|60|4.20|0.07|—|11.20|
|auto|10|20.25|18.10|50.73|84.10|3.17|4|12622|4100|4.96|25.40|0.65|36.57|
|auto|25|13.33|14.24|76.60|146.97|2.22|4|30010|9896|6.82|56.53|0.84|47.97|
|auto|50|10.38|9.13|99.91|151.13|2.59|4|60058|19912|8.55|54.37|0.55|46.20|
|auto|100|5.67|5.75|176.76|271.67|3.01|4|121342|40340|13.88|83.97|0.61|130.50|

## 45 webkit
|Mod|Adet|FPS ort.|FPS med.|Kare|P95|JS|Çağrı|Vertex|Üçgen|MiB|Üretim|Değişim|Dokunma|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|auto|0|32.35|34.48|31.50|45.00|3.58|3|598|60|—|0.33|—|13.33|
|auto|10|24.27|23.67|42.85|69.67|4.78|4|12622|4100|—|44.00|1.83|23.67|
|auto|25|26.60|27.03|37.83|54.33|4.55|4|30010|9896|—|88.33|0.53|32.67|
|auto|50|22.26|22.22|44.98|64|5.00|4|60058|19912|—|43.33|0.40|80.67|
|auto|100|15.09|14.05|68.58|101.67|10.73|4|121342|40340|—|81.67|0.37|162.00|

## 4501 chromium
|Mod|Adet|FPS ort.|FPS med.|Kare|P95|JS|Çağrı|Vertex|Üçgen|MiB|Üretim|Değişim|Dokunma|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|cut|0|18.11|18.50|58.15|90.80|4.83|3|478|36|3.77|0.13|—|12.30|
|cut|10|15.99|16.46|63.31|86.77|2.95|4|12742|4124|4.92|26.27|0.79|61.33|
|cut|25|15.82|19.43|73.31|116.80|2.34|4|30130|9920|8.24|37.77|0.78|37.73|
|cut|50|10.06|10.36|101.23|156.17|2.48|4|60178|19936|9.35|75.20|1.17|52.03|
|cut|100|6.76|7.50|165.63|265.50|2.14|4|121462|40364|10.74|73.53|0.34|82.20|
|full|0|24.82|23.59|40.70|76.20|3.17|3|598|60|3.24|0.13|—|12.30|
|full|10|15.32|16.03|77.31|162.10|6.35|4|12862|4148|5.92|26.27|0.79|61.33|
|full|25|11.79|13.99|92.81|163.57|4.21|4|30250|9944|8.45|37.77|0.78|37.73|
|full|50|8.74|10.44|127.13|203.57|3.74|4|60298|19960|12.37|75.20|1.17|52.03|
|full|100|5.87|6.10|170.89|254.80|4.45|4|121582|40388|12.54|73.53|0.34|82.20|
|glass|0|21.24|18.83|48.88|87.33|3.45|5|526|36|4.71|0.13|—|12.30|
|glass|10|13.83|13.18|74.59|122.47|4.14|6|12790|4124|5.87|26.27|0.79|61.33|
|glass|25|12.38|12.30|81.32|124.23|3.16|6|30178|9920|9.38|37.77|0.78|37.73|
|glass|50|11.40|10.64|91.24|146.77|2.41|6|60226|19936|7.45|75.20|1.17|52.03|
|glass|100|6.25|5.40|166.88|246.93|2.86|6|121510|40364|13.02|73.53|0.34|82.20|

## 4501 webkit
|Mod|Adet|FPS ort.|FPS med.|Kare|P95|JS|Çağrı|Vertex|Üçgen|MiB|Üretim|Değişim|Dokunma|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|cut|0|23.53|24.81|42.90|78|4.92|3|478|36|—|1.33|—|17.00|
|cut|10|24.82|27.74|42.20|59.67|4.38|4|12742|4124|—|40.67|1.87|30.33|
|cut|25|21.20|22.73|50.12|81.00|4.92|4|30130|9920|—|75.67|0.60|41.67|
|cut|50|18.97|16.47|55.78|100.33|8.12|4|60178|19936|—|59.33|2.33|88.33|
|cut|100|13.62|13.28|73.98|106.00|10.60|4|121462|40364|—|73.67|0.27|166|
|full|0|26.87|23.72|38.35|64|3.45|3|598|60|—|1.33|—|17.00|
|full|10|25.06|26.18|40.37|60.67|4.18|4|12862|4148|—|40.67|1.87|30.33|
|full|25|22.25|22.91|45.80|74.67|5.15|4|30250|9944|—|75.67|0.60|41.67|
|full|50|19.63|16.81|55.07|83.00|7.35|4|60298|19960|—|59.33|2.33|88.33|
|full|100|14.77|15.61|68.60|106.00|11.72|4|121582|40388|—|73.67|0.27|166|
|glass|0|28.85|28.05|35.40|54.33|3.37|5|526|36|—|1.33|—|17.00|
|glass|10|27.73|26.60|37.40|54.00|3.85|6|12790|4124|—|40.67|1.87|30.33|
|glass|25|22.62|21.21|46.65|67.33|4.97|6|30178|9920|—|75.67|0.60|41.67|
|glass|50|20.80|19.67|50.02|71|6.27|6|60226|19936|—|59.33|2.33|88.33|
|glass|100|10.26|9.57|99.30|177.00|14.55|6|121510|40364|—|73.67|0.27|166|

## 451 chromium
|Mod|Adet|FPS ort.|FPS med.|Kare|P95|JS|Çağrı|Vertex|Üçgen|MiB|Üretim|Değişim|Dokunma|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|cut|0|28.05|27.93|36.13|59.53|2.43|3|478|36|3.82|0.80|—|9.97|
|cut|10|17.88|17.03|57.31|87.50|2.85|4|12742|4124|6.29|41.60|1.09|19.17|
|cut|25|14.18|14.58|72.46|141.93|2.12|4|30130|9920|6.80|25.57|0.53|66.20|
|cut|50|10.95|10.73|99.80|155.87|3.27|4|60178|19936|7.77|62.20|0.37|77.40|
|cut|100|7.24|6.72|142.12|196.53|1.68|4|121462|40364|11.05|131.13|0.29|62.60|
|full|0|31.19|33.86|37.41|71.43|2.90|3|598|60|3.30|0.80|—|9.97|
|full|10|19.03|16.92|55.15|91.63|2.83|4|12862|4148|5.88|41.60|1.09|19.17|
|full|25|17.93|14.57|60.32|92.03|3.03|4|30250|9944|7.57|25.57|0.53|66.20|
|full|50|10.83|10.00|96.32|136.00|2.28|4|60298|19960|9.52|62.20|0.37|77.40|
|full|100|5.54|6.09|205.18|320.50|2.60|4|121582|40388|14.90|131.13|0.29|62.60|
|glass|0|30.26|31.06|33.13|63.33|3.23|5|526|36|4.70|0.80|—|9.97|
|glass|10|20.55|20.56|48.71|85.37|2.78|6|12790|4124|6.62|41.60|1.09|19.17|
|glass|25|18.41|19.60|55.20|84.40|1.97|6|30178|9920|8.72|25.57|0.53|66.20|
|glass|50|7.81|8.46|137.88|211.73|3.64|6|60226|19936|6.50|62.20|0.37|77.40|
|glass|100|8.06|6.94|130.55|205.03|1.99|6|121510|40364|10.12|131.13|0.29|62.60|

## 451 webkit
|Mod|Adet|FPS ort.|FPS med.|Kare|P95|JS|Çağrı|Vertex|Üçgen|MiB|Üretim|Değişim|Dokunma|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|cut|0|25.67|26.74|40.27|58.67|4.38|3|478|36|—|0.33|—|16.33|
|cut|10|24.31|26.56|45.10|62.00|5.97|4|12742|4124|—|67.67|3.67|46.33|
|cut|25|22.17|22.57|48.10|70.00|5.43|4|30130|9920|—|191.33|1.07|121.67|
|cut|50|22.66|22.60|44.40|71.33|5.92|4|60178|19936|—|122.33|1.63|104.67|
|cut|100|16.50|13.17|65.58|101.67|8.77|4|121462|40364|—|94.33|0.70|200.33|
|full|0|19.09|20.41|55.17|104.33|5.90|3|598|60|—|0.33|—|16.33|
|full|10|18.67|20.22|57.75|83|6.25|4|12862|4148|—|67.67|3.67|46.33|
|full|25|16.98|14.83|62.72|93.67|8.67|4|30250|9944|—|191.33|1.07|121.67|
|full|50|18.81|22.62|59.90|95.67|9.68|4|60298|19960|—|122.33|1.63|104.67|
|full|100|14.08|13.29|71.48|109.67|8.95|4|121582|40388|—|94.33|0.70|200.33|
|glass|0|19.51|18.20|52.32|95.00|5.02|5|526|36|—|0.33|—|16.33|
|glass|10|20.37|19.44|50.68|78.33|5.33|6|12790|4124|—|67.67|3.67|46.33|
|glass|25|19.90|16.84|53.30|96.33|5.97|6|30178|9920|—|191.33|1.07|121.67|
|glass|50|18.60|17.71|54.28|81|5.80|6|60226|19936|—|122.33|1.63|104.67|
|glass|100|13.38|13.47|75.55|117.33|10.85|6|121510|40364|—|94.33|0.70|200.33|


## WP01 incelemesi

- 100 parça, tam görünüm. Değişmeyen kamera sahnesinde mobilya GPU
  tamponu güncellemesi 0, çizim çağrısı toplam 4. İndeks tamponu yok.
  redraw zaten requestAnimationFrame ile istekleri birleştiriyor. Sürekli
  animasyon döngüsü veya seçili olmayan sahnede kontur çizimi yok.
- checks/profile451.cjs ile Chromium'da değişmeyen mesh listesini alma
  0,326 ms'den zamanlayıcı çözünürlüğünün altına, WebKit'te 0,615'ten
  0,005 ms'ye indi. Düzenlemeler yeni dizi üretir. Geçici referanslar
  releaseFurniture ile temizlenir. Aynı kamera hareketi artık nesneleri
  tekrar JSON'a çevirmiyor.
- Node 100 sandalye ayrık sahne, checks/layout451.cjs. Yönlü çokgen
  testinden önce eksen sınırı elemesi 50,75 → 8,94 ms. Tarayıcıdaki
  100 karışık nesne taraması Chromium 12,86 → 12,08 ms, WebKit 21,4 → 1,8 ms.
  Birbirine değen yüzler serbest. Bu tarama kamera dönüşünde yapılmıyor.
- Tanı amaçlı büyük çizim çağrısını geçici olarak devre dışı bırakan
  ayrı deneyde V0.45.0.1 Chromium 222,53 → 49,4 ms, WebKit 69,9 → 40 ms.
  Bu kontrol FPS sonuçlarına dahil edilmedi. Yalnızca kapalı mobilya
  parçalarının arka yüzleri eleniyor. Alt yüzün yönü ve çok dar kulp
  pahındaki ters köşeler düzeltildi. Elenen yüzler geometri ve seçim
  verisinde kalır. Adayda tek ve çift taraflı karşılaştırma Chromium
  115,46 / 176,58 ms, WebKit 64,3 / 53 ms. Aynı tek taraflı işlemin
  tekrarı 142,25 ve 42,7 ms. WebKit'te tek başına bu değişikliğin
  kare süresi avantajı kesinleşmedi.
- GPU timer uzantısı yok. Saat farkı GPU, kompozitör ve zamanlama
  etkilerini birlikte içerir. JS heap Chromium'da örneklenir, GC durakları
  ayrı ölçülmedi. CPU kotası iki çekirdek. Tarayıcılar aynı anda koşmadı.
  100 nesnede tek mobilya çağrısı olduğundan instancing ve yeni uzamsal
  indeks uygulanmadı. Referans kadrajında tüm mobilyalar görünür.
- Saydamlık sıralaması yalnız oda bileşenleri için. Duvar ve seçim
  katmanı davranışı korundu. Kesişen saydam yüzlerin merkez derinliğine
  göre sıralanması yaklaşık kalır. Fiziksel cihazlar NOT RUN.
## WebKit dönüşümlü ek kontrol · ortalama FPS
|Mod|Adet|Referans|Aday|
|---|---|---|---|
|full|0|20.91|25.03|
|full|10|20.57|22.38|
|full|25|18.39|22.49|
|full|50|13.93|19.68|
|full|100|11.93|13.22|
|cut|0|24.99|23.79|
|cut|10|21.88|27.10|
|cut|25|19.07|25.56|
|cut|50|17.75|16.57|
|cut|100|10.25|15.08|
|glass|0|19.26|29.16|
|glass|10|18.53|28.42|
|glass|25|16.72|23.43|
|glass|50|20.11|13.60|
|glass|100|13.22|14.95|

Üç yeni sayfa çifti, sıra AB/BA/AB. İlk WebKit tam mod kaybı tekrarlanmadı.
50 parça şeffaf modda düşüş açık izleme konusu. 100 Chromium tam medyan
6,10 → 6,09 FPS. Hedefler boş sahnede bile sağlanamadı. Tekrarlanabilir
uygulama kaynaklı büyük gerileme veya kaynak sızıntısı belirlenmediği için
modüler geliştirmeye devam edildi. FPS kabulü verilmedi.
