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
 const confirmRun=process.argv[4]==='confirm'; const candidate=process.argv[5]||'.',pilot=process.argv[4]==='pilot';
 for(let run=1;run<=(pilot?1:3);run++)for(const source of pilot?[process.argv[3]]:run===2?[candidate,process.argv[3]]:[process.argv[3],candidate]){
 root=source;
 for(const dpr of pilot?[1,2]:[1]){
 const p=await b.newPage({serviceWorkers:'block',isMobile:true,hasTouch:true,deviceScaleFactor:dpr,viewport:{width:393,height:852}});
 await p.goto('http://127.0.0.1:'+server.address().port+'/');
 await p.tap('#introSkip');await p.tap('#welcomeNew');await p.tap('#wizardNext');
 for(const id of ['roomW','roomD'])await p.fill('#'+id,'2500');
 await p.tap('#wizardNext');await p.tap('#wizardNext');
 const meta=await p.evaluate(()=>{
   const ext=gl.getExtension('WEBGL_debug_renderer_info');
   return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
     gpuTimer:!!gl.getExtension('EXT_disjoint_timer_query'),dpr:devicePixelRatio};
 });
 for(const n of confirmRun?[-1,0,10,25]:pilot?[-1,0,25]:[-1,0,10,25,50,100]){
   const data=await p.evaluate(async({n,pilot,confirmRun})=>{
     const frame=()=>new Promise(r=>requestAnimationFrame(r)),now=()=>performance.now();
     releaseFurniture();
     const items=Array.from({length:Math.max(n,0)},(_,i)=>({...Furniture.create([...Furniture.families.keys()][i%6]),x:125+250*(i%10),y:125+250*Math.floor(i/10)}));
     state={...state,schemaVersion:5,interior:{pieces:items,undo:[],redo:[]}};
     let calls=0,bytes=0,uploads=0,triangles=0;
     const draw=gl.drawArrays.bind(gl),data=gl.bufferData.bind(gl),sub=gl.bufferSubData.bind(gl);
     gl.drawArrays=(m,s,c)=>{calls++;if(m===gl.TRIANGLES)triangles+=c/3;draw(m,s,c)};
     gl.bufferData=(t,v,u)=>{bytes+=v.byteLength??v;data(t,v,u)};
     gl.bufferSubData=(...args)=>{uploads++;sub(...args)};
     const rows=[];
     for(const mode of n<0?['blank']:pilot||confirmRun?['full']:['full','cut','glass']){
       presentation.walls=mode;angle=-.9;elevation=.58;
       function render(j){
         angle=-.9+j*.025;
         if(n<0){gl.clearColor(.9,.86,.82+(j%2)*.01,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}
         else renderScene();
       }
       const t=now();do{render(0);await frame()}while(now()-t<400);
       const times=[],cpu=[];let last=now();
       for(let i=0;i<20;i++){
         calls=bytes=uploads=triangles=0;
         const a=now();render(i);cpu.push(now()-a);await frame();
         const end=now();times.push(end-last);last=end;
       }
       rows.push({mode,times,cpu,bytes,uploads,calls,triangles,width:iso.width,height:iso.height,heap:performance.memory?.usedJSHeapSize??null});
     }
     gl.clearColor(0,0,0,0);calls=0;await frame();await frame();await frame();
     const idle=calls;
     let dirty=null;
     if(pilot&&n>0){
       uploads=0;const a=items[0];
       changePiece(a,{...a,x:a.x+.5});
       dirty=uploads;
     }
     gl.drawArrays=draw;gl.bufferData=data;gl.bufferSubData=sub;
     return {rows,idle,dirty};
   },{n,pilot,confirmRun});
   let touch=null;
   if(n>=0){
     await p.evaluate(()=>{window.latency=null;iso.addEventListener('pointerdown',()=>{const t=performance.now();requestAnimationFrame(()=>window.latency=performance.now()-t)},{once:true,capture:true})});
     const box=await p.locator('#iso').boundingBox();
     await p.touchscreen.tap(box.x+box.width*.14,box.y+box.height*.3);
     await p.waitForFunction(()=>window.latency!==null);
     touch=await p.evaluate(()=>window.latency);
   }
   for(const row of data.rows)console.log(JSON.stringify({engine,version:b.version(),headless:true,run,candidate:source!==process.argv[3],n,...meta,...row,idle:data.idle,dirty:data.dirty,touch}));
 }
 await p.close();
 }
 }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
