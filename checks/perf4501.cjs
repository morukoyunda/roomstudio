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
 for(const baseline of [true,false]){
 root=baseline?process.argv[3]:'.';
 const p=await b.newPage({serviceWorkers:'block',isMobile:true,hasTouch:true,viewport:{width:393,height:852}});
 await p.goto('http://127.0.0.1:'+server.address().port+'/');
 await p.tap('#introSkip');await p.tap('#welcomeNew');await p.tap('#wizardNext');
 for(const id of ['roomW','roomD'])await p.fill('#'+id,'2500');
 await p.tap('#wizardNext');await p.tap('#wizardNext');
 for(const n of [0,10,25,50,100]){
 const row=await p.evaluate(async({n,baseline})=>{
   const frame=()=>new Promise(r=>requestAnimationFrame(r));
   const orig=gl.drawArrays.bind(gl);
   let calls=0,vertices=0,tris=0;
   gl.drawArrays=(mode,start,count)=>{calls++;vertices+=count;if(mode===gl.TRIANGLES)tris+=count/3;orig(mode,start,count)};
   releaseFurniture();
   const begin=performance.now();
   const pieces=Array.from({length:n},(_,i)=>({...Furniture.create([...Furniture.families.keys()][i%6]),x:125+250*(i%10),y:125+250*Math.floor(i/10)}));
   if(n)state={...state,schemaVersion:5,interior:{pieces,undo:[],redo:[]}};
   for(const a of pieces)FurnishView.triangles(a);
   const build=performance.now()-begin;
   let update=null;
   if(n){
     const t=performance.now();
     for(let i=0;i<10;i++){pieces[0].params.width+=.5;FurnishView.triangles(pieces[0])}
     update=(performance.now()-t)/10;
   }
   if(!baseline){presentation.walls='full';selectPiece(null)}
   renderScene();await frame();await frame();
   const start=performance.now();
   for(let i=0;i<20;i++){calls=vertices=tris=0;angle+=.025;renderScene();await frame()}
   const ms=(performance.now()-start)/20;
   gl.drawArrays=orig;
   const result={n,ms,fps:1000/ms,build,update,calls,vertices,tris,heap:performance.memory?.usedJSHeapSize??null,bytes:new Blob([projectFile(state)]).size};
   if(!baseline){
     for(const mode of ['glass','cut','selected']){
       presentation.walls=mode==='selected'?'full':mode;
       if(mode==='selected'&&n)selectPiece(pieces[0].id);
       renderScene();await frame();
       const t=performance.now();
       for(let j=0;j<20;j++){angle+=.025;renderScene();await frame()}
       result[mode]=(performance.now()-t)/20;
     }
     showView('plan');
     for(const mode of ['none','basic','detail']){
       presentation.dimensions=mode;
       const t=performance.now();
       for(let j=0;j<20;j++)drawTopPlan(boxes());
       result[mode]=(performance.now()-t)/20;
     }
     showView('3d');
     const ref=sceneBuffer;releaseFurniture();
     result.released=!FurnishView.world.size&&!Furniture.cache.size&&(!ref||!gl.isBuffer(ref));
   }
   return result;
 },{n,baseline});
 console.log(JSON.stringify({engine,version:baseline?'45':'45.0.1',...row}));
 assert.ok(row.calls>=3&&row.tris>0&&(baseline||row.released));
 }
 await p.close();
 }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
