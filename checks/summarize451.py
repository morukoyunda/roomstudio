"""Generate Markdown from the JSONL files written by perf451.cjs."""
import json,statistics,sys,pathlib
root=pathlib.Path(sys.argv[1])
print("""# TEST 45.1 · Tarayıcı profili

393 × 852 CSS px, 2500 × 2500 cm. Her satır üç ayrı sayfa açılışı,
her koşuda 20 kamera karesi. Referanslarla aynı konum ve aile sırası.
V0.45 yalnız otomatik duvar seçimini destekler. Diğerlerinde full tam,
cut kesit, glass şeffaf. Ortalama FPS koşu ortalamalarının ortalaması.
P95 üç koşudaki kare süresi yüzdeliklerinin ortalaması. Çağrı ve geometri
son kare, süreler ms, bellek JS heap MiB. Dokunma aynı sahnede son modda
pointerdown ile sonraki animasyon geri çağrısı arasıdır. Dokunmatik ekranın
fiziksel gecikmesini ölçmez. GPU zamanlayıcısı olmadan JS komut süresi
ile kare süresi farkı sadece GPU maliyeti olarak yorumlanamaz.
""")
for version in sys.argv[2:]:
 for browser in ['chromium','webkit']:
  rows=list(map(json.loads,(root/('rs'+version+'-'+browser)).read_text().splitlines()))
  print('##',version,browser)
  print('|Mod|Adet|FPS ort.|FPS med.|Kare|P95|JS|Çağrı|Vertex|Üçgen|MiB|Üretim|Değişim|Dokunma|')
  print('|---'*14+'|')
  for key in sorted(set((r['mode'],r['n']) for r in rows)):
   group=[r for r in rows if (r['mode'],r['n'])==key]
   assert len(group)==3 and {r['run'] for r in group}=={1,2,3}
   def avg(k):return statistics.mean(r[k] for r in group)
   values=[*key,avg('fps'),statistics.median(r['fps'] for r in group),*[avg(k) for k in ['ms','p95','cpu','calls','vertices','tris']],avg('heap')/1048576 if group[0]['heap'] else '—',avg('build'),avg('update') if key[1] else '—',avg('touch')]
   print('|'+ '|'.join(f'{x:.2f}' if isinstance(x,float) else str(x) for x in values)+'|')
  print()
