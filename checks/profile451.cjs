const {chromium,webkit}=require('playwright'),fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict');
const engine=process.argv[2]||'chromium';
let root;
const server=http.createServer((req,res)=>{
 const name=req.url==='/'?'index.html':req.url.slice(1);
 if(!/^[\w.-]+$/.test(name)||!fs.existsSync(root+'/'+name))return res.writeHead(404).end();
 res.setHeader('Content-Type',({js:'text/javascript',html:'text/html',webmanifest:'application/manifest+json',svg:'image/svg+xml',png:'image/png',webp:'image/webp',css:'text/css'})[name.split('.').pop()]);
 res.end(fs.readFileSync(root+'/'+name));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await ({chromium,webkit})[engine].launch(engine==='chromium'?{args:['--enable-precise-memory-info','--enable-unsafe-swiftshader']}:{});
 try{
 root=process.argv[3];
 const p=await b.newPage({serviceWorkers:'block',isMobile:true,hasTouch:true,viewport:{width:393,height:852}});
 await p.goto('http://127.0.0.1:'+server.address().port+'/');
 await p.tap('#introSkip');await p.tap('#welcomeNew');await p.tap('#wizardNext');
 for(const id of ['roomW','roomD'])await p.fill('#'+id,'2500');
 await p.tap('#wizardNext');await p.tap('#wizardNext');
 console.log(await p.evaluate(async()=>{
  const now=()=>performance.now(),frame=()=>new Promise(r=>requestAnimationFrame(r));
  const list=Array.from({length:100},(_,i)=>({...Furniture.create([...Furniture.families.keys()][i%6]),x:125+250*(i%10),y:125+250*Math.floor(i/10)}));
  state={...state,interior:{pieces:list,undo:[],redo:[]}};
  renderScene();await frame();
  function bench(f,n){const t=now();for(let i=0;i<n;i++)f();return (now()-t)/n}
  const layout=floorLayout(roomSketch(),list);
  const result={scene:bench(furnitureScene,200),collision:bench(()=>list.forEach(p=>layout.issue(p)),5),
   timer:!!gl.getExtension('EXT_disjoint_timer_query'),heap:performance.memory?.usedJSHeapSize};
  const enable=gl.enable.bind(gl),draw=gl.drawArrays.bind(gl);
  for(const mode of ['normal','twoSided','noSubmit','normalRepeat']){
    gl.enable=x=>{if(mode!=='twoSided'||x!==gl.CULL_FACE)enable(x)};
    gl.drawArrays=(m,s,n)=>{if(mode!=='noSubmit'||n<1000)draw(m,s,n)};
    renderScene();await frame();await frame();
    const t=now();for(let i=0;i<20;i++){angle=-.9+i*.025;renderScene();await frame()}
    result[mode]=(now()-t)/20;
  }
  return result;
 }));
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
