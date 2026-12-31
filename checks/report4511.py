"""Usage: python3 checks/report4511.py /tmp >docs/PERF4511.md"""
from statistics import mean,median,pstdev
from pathlib import Path
import json,sys
root=Path(sys.argv[1])
print("""# 45.1.1 · Eşleştirilmiş çizim ölçümleri

Linux x86_64, iki CPU kotası, Playwright 1.60.0, headless. Aynı süreçte
sırayla AB, BA, AB. A c579e18, B WP02 çizim değişikliklerinin dondurulmuş
kopyasıdır. Sonraki panel ve renk işlevleri bu karşılaştırmaya girmez.
Her sürüm ve tur yeni tarayıcı bağlamı. 393 × 852 CSS px, DPR 1. Aynı 2500 ×
2500 cm oda, aynı altı aile ve aralıklar. Her modda 400 ms veya daha uzun
ısınma, sabit yükseklik açısı 0,58, yörünge açısı −0,9 + i × 0,025 radyan.
Kare başına bir requestAnimationFrame. 20 kare × 3 bağımsız bağlam.
Blank aynı tuvalde yalnızca WebGL renk ve derinlik temizler. Yalnız ortam
tavanını örnekler. 0 boş RoomStudio odasıdır. Doğrudan renderScene çağrısı
kullanılır, geçici hareket çözünürlüğü bu koşuları etkilemez.

Süreler 60 kare üzerinden ms. P95 en yakın üst sıra. FPS 1000 / ortalama
kare süresi. CV üç koşunun ortalama sürelerinin bağıl standart sapması.
Δ FPS göreli değişim. JS komut verme süresi GPU süresini ölçmez. Dokunma
son görünümde pointerdown'dan ilk animasyon geri çağrısına kadar geçen
süredir. JS heap yaklaşık MiB. GPU zamanlayıcısı, ayrı CPU-profili, GC
durakları ve fiziksel iPhone/iPad ölçümü yoktur. /dev/dri mevcut değil.
WebKit'in bildirdiği Apple GPU etiketi donanım hızlandırması kanıtı değildir.
""")
for engine in ['chromium','webkit']:
 rows=list(map(json.loads,(root/('pair4511-'+engine)).read_text().splitlines()))
 first=rows[0]
 print('##',engine,first['version'],first['renderer'])
 print('Canvas',first['width'],'×',first['height'])
 print('|Mod|Adet|Sürüm|Ort.|Med.|P95|FPS|Δ FPS %|CV %|JS|Dokunma|MiB|Çağrı|Üçgen|Yükleme B|')
 print('|---'*15+'|')
 for mode,n in sorted(set((r['mode'],r['n']) for r in rows)):
  for candidate in [False,True]:
   g=[r for r in rows if (r['mode'],r['n'],r['candidate'])==(mode,n,candidate)]
   assert sorted(r['run'] for r in g)==[1,2,3]
   times=sum((r['times'] for r in g),[])
   assert len(times)==60
   fps=1000/mean(times)
   if not candidate:base=fps
   def avg(k):return mean(r[k] for r in g)
   data=[mode,n if n>=0 else '—','B' if candidate else 'A',mean(times),median(times),sorted(times)[56],fps,(fps/base-1)*100 if candidate else '—',100*pstdev(mean(r['times']) for r in g)/mean(times),mean(mean(r['cpu']) for r in g),avg('touch') if n>=0 else '—',avg('heap')/1048576 if g[0]['heap'] else '—',avg('calls'),avg('triangles'),avg('bytes')]
   print('|'+ '|'.join(f'{x:.2f}' if isinstance(x,float) else str(x) for x in data)+'|')
 print()
 print('Boşta üç karede azami çağrı',max(r['idle'] for r in rows),'ve sabit kamera yörüngesinde azami mobilya yüklemesi',max(r['uploads'] for r in rows))
 print()
print("""## Tanı koşuları

Birer DPR denemesi, karar verdiren FPS serisinden ayrıdır. 25 nesne,
Chromium referans DPR 1 → 2 ile 57,6 → 153,7 ms, WebKit 45,9 → 71,7 ms.
Hareket halinde art arda üç yavaş kamera olayı (24–180 ms) ve DPR > 1,5
durumunda çizim boyutu %85'e iner. Son olaydan 190 ms sonra tam çözünürlük
geri gelir. Geometri, CSS koordinatları, plan ve seçim ışınları değişmez.
Her iki tarayıcıda 25 nesneden ilki taşındığında bufferSubData 25 → 1.
Tam görünümde sabit oda yüklemesi 14352 → 0 bayt/kare. Saydam yüzler
görüşe göre sıralandığı için dinamik tampon kullanır. Yüz merkezi
sıralamasının kesişimlerdeki yaklaşık davranışı korunur.
""")
if (root/'confirm4511-webkit').exists():
 print("""## Son paketle normal kullanım tekrarı

Aynı yöntemle tam görünümde yeni üç tur. A c579e18, B seri ekleme ve
renkleri içeren sürüm. İlk tablo ile karşılaştırırken boş WebGL
kontrolündeki değişkenliği de dikkate alın.
""")
 for engine in ['chromium','webkit']:
  rows=list(map(json.loads,(root/('confirm4511-'+engine)).read_text().splitlines()))
  print('###',engine)
  print('|Adet|Sürüm|Ort. ms|Med. ms|P95 ms|FPS|Δ FPS %|CV %|')
  print('|---'*8+'|')
  for n in [-1,0,10,25]:
   for b in [False,True]:
    group=[r for r in rows if r['n']==n and r['candidate']==b]
    assert sorted(r['run'] for r in group)==[1,2,3]
    t=sum((r['times'] for r in group),[])
    assert len(t)==60
    fps=1000/mean(t)
    if not b:ref=fps
    print('|'+ '|'.join(f'{x:.2f}' if isinstance(x,float) else str(x) for x in [n if n>=0 else 'WebGL','B' if b else 'A',mean(t),median(t),sorted(t)[56],fps,(fps/ref-1)*100 if b else '—',100*pstdev(mean(r['times']) for r in group)/mean(t)])+'|')
  print()
