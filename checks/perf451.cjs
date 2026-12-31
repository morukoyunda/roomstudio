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
 for(let run=1;run<=3;run++)for(const source of process.argv[4]==='paired'?(run%2?[process.argv[3],'.']:['.',process.argv[3]]):[process.argv[3]]){
 root=source;
 const kitchen=process.argv[4]==='kitchen';
 const p=await b.newPage({serviceWorkers:'block',isMobile:true,hasTouch:true,viewport:{width:393,height:852}});
 await p.goto('http://127.0.0.1:'+server.address().port+'/');
 await p.tap('#introSkip');await p.tap('#welcomeNew');await p.tap('#wizardNext');
 for(const id of ['roomW','roomD'])await p.fill('#'+id,'2500');
 await p.tap('#wizardNext');await p.tap('#wizardNext');
 for(const n of kitchen?[10,25,50,100]:[0,10,25,50,100]){
 const rows=await p.evaluate(async({n,kitchen})=>{
   const frame=()=>new Promise(r=>requestAnimationFrame(r)),now=()=>performance.now();
   releaseFurniture();
   const start=now(),keys=[...Furniture.families.keys()];
   const items=Array.from({length:n},(_,i)=>({...Furniture.create(keys[kitchen?(n===100?i%12:6+i%6):i%6]),x:125+250*(i%10),y:125+250*Math.floor(i/10)}));
   state={...state,schemaVersion:5,interior:{pieces:items,undo:[],redo:[]}};
   items.forEach(FurnishView.triangles);
   const build=now()-start,t=now();
   if(n)for(let j=0;j<10;j++)FurnishView.triangles({...items[0],params:{...items[0].params,width:items[0].params.width+j*.5}});
   const update=(now()-t)/10,rows=[];
   const draw=gl.drawArrays.bind(gl),sub=gl.bufferSubData.bind(gl);
   let calls,vertices,tris,uploads;
   gl.bufferSubData=(...args)=>{uploads++;sub(...args)};
   gl.drawArrays=(m,s,c)=>{calls++;vertices+=c;if(m===gl.TRIANGLES)tris+=c/3;draw(m,s,c)};
   for(const mode of typeof presentation==='undefined'?['auto']:['full','cut','glass']){
     if(mode!=='auto')presentation.walls=mode;
     angle=-.9;renderScene();await frame();await frame();
     const times=[];let cpu=0,prev=now();
     for(let j=0;j<20;j++){
       calls=vertices=tris=uploads=0;angle+=.025;
       const a=now();renderScene();cpu+=now()-a;await frame();
       times.push(now()-prev);prev=now();
     }
     const ms=times.reduce((a,b)=>a+b)/20;
     const a=now();for(let j=0;j<25;j++)furnitureScene();
     const scene=(now()-a)/25;
     const x=now();floorLayout(roomSketch(),items);const layout=now()-x;
     rows.push({mode,build,update,ms,fps:1000/ms,p95:times.sort((a,b)=>a-b)[18],cpu:cpu/20,scene,layout,calls,vertices,tris,uploads,heap:performance.memory?.usedJSHeapSize??null});
   }
   gl.drawArrays=draw;gl.bufferSubData=sub;
   const ref=sceneBuffer;releaseFurniture();
   if(FurnishView.world.size||Furniture.cache.size||(ref&&gl.isBuffer(ref)))throw Error('release');
   return rows;
 },{n,kitchen});
 await p.evaluate(()=>{iso.addEventListener('pointerdown',()=>{const t=performance.now();requestAnimationFrame(()=>window.latency=performance.now()-t)},{capture:true,once:true});window.latency=null});
 const box=await p.locator('#iso').boundingBox();
 await p.touchscreen.tap(box.x+box.width*.15,box.y+box.height*.25);
 await p.waitForFunction(()=>window.latency!==null);
 const touch=await p.evaluate(()=>window.latency);
 for(const row of rows)console.log(JSON.stringify({engine,source,run,n,touch,...row}));
 }
 await p.close();
 }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
