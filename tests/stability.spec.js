const {test,expect}=require('./server');
async function kitchen(app,openings=false){
  await app.tap('#welcomeNew');await app.tap('[data-room=kitchen]');await app.tap('#wizardNext');
  await app.fill('#roomD','300');if(openings)await app.fill('#roomH','260');await app.tap('#wizardNext');
  if(openings)for(const [tool,x,y] of [['door',0,150],['window',180,300]]){
    await app.tap('#'+tool+'Tool');
    const xy=await app.evaluate(([x,y])=>{
      const {ox,oy,cx,cy,k}=editScreen;
      const p=new DOMPoint(ox+(x-cx)*k,oy-(y-cy)*k).matrixTransform(sketchSvg.getScreenCTM());
      return [p.x,p.y];
    },[x,y]);
    await app.touchscreen.tap(...xy);
  }
  await app.tap('#wizardNext');
}
async function series(app,keys){
  await app.tap('#propertiesTool');await app.tap('#serialAdd');
  for(const key of keys){
    await app.tap('[data-add='+key+']');
    await expect(app.locator('#itemsPanel')).toBeVisible();
  }
}
test('4511 persistent restart without origin',async({playwright,browserName,site},info)=>{
  test.setTimeout(90000);
  const dir=info.outputPath('profile');
  const open=()=>playwright[browserName].launchPersistentContext(dir,{
    headless:true,viewport:{width:393,height:852},isMobile:true,hasTouch:true
  });
  const snapshot=p=>p.evaluate(()=>({project:JSON.parse(projectFile(state)),worktops:pieces().map(a=>Furniture.parts(a).filter(t=>t.name==='Tezgâh'))}));
  let expected;
  const first=await open();
  try{
    const p=first.pages()[0]||await first.newPage();
    await p.goto(site.url);await p.check('#introNever');await p.tap('#introSkip');
    await kitchen(p);await series(p,['baseUnit','sink','baseUnit']);await p.tap('#closeItems');
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await p.evaluate(()=>writes);
    expected=await snapshot(p);expect(expected.project.interior.pieces).toHaveLength(3);
    expect(expected.project.interior.pieces[1].links).toHaveLength(2);
    expect(expected.worktops[1]).toHaveLength(4);
    // Verify the controlled response, including recovery on disk-backed WebKit.
    expect(await p.evaluate(async()=> (await fetch('./index.html')).text())).toEqual(require('fs').readFileSync('index.html','utf8'));
    await p.close();
  }finally{await first.close()}
  await site.disconnect();
  const second=await open();
  try{
    // WebKit's protocol offline switch aborts navigation before the SW
    // runs. The fixture closes the only origin and verifies ECONNREFUSED.
    if(browserName!=='webkit')await second.setOffline(true);
    const p=second.pages()[0]||await second.newPage();
    await p.goto(site.url);await p.tap('#welcomeContinue');
    expect(await snapshot(p)).toEqual(expected);
  }finally{await second.close()}
});
test('4511 series UX with measurements and reload',async({app,site,browserName})=>{
  test.setTimeout(120000);
  let count=0,dialogs=0;const start=Date.now();
  app.on('dialog',d=>{dialogs++;d.dismiss()});
  const tap=async s=>{await app.tap(s);count++};
  const fill=async(s,v)=>{await app.fill(s,v);count++};
  await kitchen(app,true);count+=11;
  await tap('#propertiesTool');await tap('#serialAdd');
  const keys=['corner','baseUnit','baseUnit','baseUnit','sink','tower','upperUnit','upperUnit'];
  for(const [i,key] of keys.entries()){
    await tap('[data-add='+key+']');
    expect(await app.evaluate(()=>pieces().length)).toBe(i+1);
  }
  await fill('#seriesZ','146');
  await app.locator('#placedList button').filter({hasText:'Alt dolap'}).first().tap();count++;
  await fill('#piece-x','270');await fill('#piece-y','40');await fill('#piece-width','61');
  await tap('#pieceClose');await tap('#viewPlan');await tap('#view3d');await tap('#projectMenu');
  const [dl]=await Promise.all([app.waitForEvent('download'),tap('#menuSave')]);
  const file=JSON.parse(await require('node:fs/promises').readFile(await dl.path(),'utf8'));
  await app.evaluate(()=>writes);await app.waitForFunction(()=>navigator.serviceWorker.controller);
  await site.disconnect();await app.reload();await tap('#welcomeContinue');
  expect(await app.evaluate(()=>JSON.parse(projectFile(state)))).toEqual(file);
  const measured=await app.evaluate(()=>{
    Joinery.validate(pieces());
    const linked=pieces().filter(a=>a.group&&a.family!=='upperUnit');
    const m=roomMetrics(state.sketch,8);
    const group=UnitTools.metrics(linked,state.sketch);
    return [m.height,m.floor,m.doors,m.windows,linked.length,new Set(linked.map(a=>a.group)).size,
      linked.find(a=>a.family==='corner').y,linked.some(a=>a.params.width===61),
      pieces().filter(a=>a.z===146).length,group.levels,group.area,pieces().every(a=>!floorLayout(roomSketch(),pieces()).issue(a))];
  });
  expect(measured.slice(0,10)).toEqual([260,12,1,1,5,1,55,true,2,[90]]);
  expect(measured[10]).toBeCloseTo((90*62+62*28+(181+80)*62-48*36)/1e4,7);
  expect(measured[11]).toBe(true);
  expect(count).toBeLessThanOrEqual(32);expect(dialogs).toBe(0);
  console.log('UX4511',browserName,count,Date.now()-start,'ms');
});
test('4511 repeated furniture and valid copy',async({app})=>{
  await app.tap('#welcomeNew');await app.tap('[data-room=bedroom]');
  for(let i=0;i<3;i++)await app.tap('#wizardNext');
  await series(app,['chair','chair','table']);await app.tap('#closeItems');
  await app.fill('#piece-width','105.5');await app.tap('#pieceCopy');
  const a=await app.evaluate(()=>pieces());
  expect(new Set(a.map(p=>p.id)).size).toBe(4);
  expect(a[2].params).toEqual(a[3].params);expect(a[2].materials).toEqual(a[3].materials);
  expect(await app.evaluate(()=>floorLayout(roomSketch(),pieces()).issue(currentPiece()))).toBe('');
});
test('4511 independent placement active chain and snap radius',async({app})=>{
  await kitchen(app);await series(app,['baseUnit','baseUnit']);
  await expect(app.locator('#catalogNote')).toContainText('uç');
  await app.tap('#autoJoin');await app.tap('[data-add=baseUnit]');
  expect(await app.evaluate(()=>pieces().at(-1).group)).toBeNull();
  await app.tap('#autoJoin');await app.tap('[data-add=baseUnit]');
  const list=await app.evaluate(()=>pieces());
  expect(list[3].links).toContain(list[2].id);
  await app.tap('[data-add=upperUnit]');await app.tap('#closeItems');
  expect(await app.evaluate(()=>currentPiece().anchor.target)).toBe(list[0].anchor.target);
  expect(await app.evaluate(()=>currentPiece().z)).toBe(145);
  const distances=await app.evaluate(()=>{
    const a={...Furniture.create('baseUnit'),x:150,y:260,angle:0};
    const b={...Furniture.create('baseUnit'),x:90,y:270};
    return [6,14,22].map(radius=>!!Joinery.snap(a,roomSketch(),[b],false,{radius})?.id);
  });
  expect(distances).toEqual([false,true,true]);
});
test('4511 group selection color delete history and reload',async({app})=>{
  test.setTimeout(90000);await kitchen(app);await series(app,['baseUnit','sink','baseUnit']);
  await app.tap('#closeItems');await app.tap('#pieceDetails summary');
  await app.tap('#paintUnit summary');
  await app.tap('[aria-label="Petrol"]');
  const colors=()=>app.evaluate(()=>pieces().map(p=>p.materials));
  expect((await colors()).filter(m=>m.linen==='#416f68')).toHaveLength(1);
  await app.tap('#scopeGroup');await app.tap('#runTitle');
  await expect(app.locator('#runStats')).toContainText('200 cm');
  await app.tap('[aria-label="Terracotta"]');
  await app.selectOption('#colorTarget','top');await app.tap('[aria-label="Antrasit"]');
  const painted=await colors();
  expect(painted.every(m=>m.linen==='#bb7450'&&m.oak==='#394346')).toBe(true);
  await app.tap('#pieceUndo');expect(await colors()).not.toEqual(painted);
  await app.tap('#pieceRedo');expect(await colors()).toEqual(painted);
  await app.evaluate(()=>writes);await app.reload();await app.tap('#welcomeContinue');
  expect(await colors()).toEqual(painted);
  await app.tap('#propertiesTool');await app.locator('#placedList button').first().tap();
  await app.tap('#pieceDetails summary');await app.tap('#scopeGroup');await app.tap('#deleteRun');
  expect(await colors()).toEqual([]);
  await app.tap('#pieceUndo');expect(await colors()).toEqual(painted);
  await app.tap('#pieceRedo');expect(await colors()).toEqual([]);
});
test('4511 L U measures rotation bounds and group motion',async({app})=>{
  await kitchen(app);
  const result=await app.evaluate(()=>{
    const s=roomSketch(),unit=k=>Furniture.create(k);
    const a={...unit('corner'),x:45,y:255},b=Joinery.align(a,unit('sink'),1),c=Joinery.align(a,unit('baseUnit'),0);
    const right=unit('corner');right.params.right=1;
    const end=Joinery.align(b,right,1),leg=Joinery.align(end,unit('baseUnit'),1);
    const L=UnitTools.metrics([a,b,c],s),U=UnitTools.metrics([a,b,c,end,leg],s);
    const x={...unit('baseUnit'),x:150,y:120},y=Joinery.align(x,unit('baseUnit'),1);
    const linked=Joinery.update([x],null,y,s,{join:x.id});
    const moved=Joinery.update(linked,linked[0],{...linked[0],angle:90,x:160},s,{group:true});
    let rejected=false;
    try{Joinery.update(moved,moved[0],{...moved[0],y:301},s,{group:true})}catch{rejected=true}
    return [L,U,moved.map(p=>[p.x,p.y,p.angle]),rejected,UnitTools.union([[0,3,0,4],[2,5,0,4]])];
  });
  expect(result[0].base).toBe(320);expect(result[0].area).toBeCloseTo((90*62+28*62+140*62-1728)/10000,7);
  expect(result[0].walls).toEqual([0,0,170,150]);
  expect(result[1].base).toBe(560);
  expect(result[1].area).toBeCloseTo((2*118*62+200*62-1728)/10000,7);
  expect(result.slice(2)).toEqual([[[160,180,90],[160,120,90]],true,20]);
});
test('4511 static buffers idle rendering and color reuse',async({app})=>{
  await kitchen(app);
  const result=await app.evaluate(async()=>{
    const list=Array.from({length:10},(_,i)=>({...Furniture.create('chair'),x:40+i*25,y:125}));
    state={...state,schemaVersion:5,interior:{pieces:list,undo:[],redo:[]}};
    const frame=()=>new Promise(r=>requestAnimationFrame(r));
    renderScene();await frame();await frame();
    let calls=0,bytes=0,uploads=0;
    for(const [name,track] of [['drawArrays',()=>calls++],['bufferData',()=>bytes++],['bufferSubData',()=>uploads++]]){
      const orig=gl[name].bind(gl);gl[name]=(...args)=>{track();return orig(...args)};
    }
    await frame();await frame();await frame();
    const idle=calls;angle+=.1;renderScene();
    const cameraBytes=bytes,clean=uploads;
    const a=list[0],mesh=FurnishView.triangles(a),faces=FurnishView.surfaces(a);
    changePiece(a,{...a,materials:{...a.materials,wood:'#416f68',oak:'#416f68',fabric:'#416f68'}});
    const edited=pieces().at(-1),colored=FurnishView.triangles(edited);
    const reused=faces===FurnishView.surfaces(edited),slots=[...fixedBatches.values()];releaseBatches();releaseFurniture();
    return [idle,cameraBytes,clean,uploads,reused,mesh.every((n,i)=>i%6>=3||n===colored[i]),
      slots.length,slots.every(s=>!gl.isBuffer(s.buffer)),sceneBuffer===null];
  });
  expect(result).toEqual([0,0,0,1,true,true,3,true,true]);
});
test('4511 mobile layout and drag preview',async({app})=>{
  test.setTimeout(90000);await kitchen(app);
  await series(app,['baseUnit']);
  for(const [width,height] of [[393,852],[852,393],[768,1024],[1024,768]]){
    await app.setViewportSize({width,height});
    for(const sel of ['#serialAdd','#autoJoin','#closeItems','[data-add=baseUnit]']){
      const el=app.locator(sel);
      await el.scrollIntoViewIfNeeded();
      const r=await el.boundingBox();
      expect(Math.min(r.height,r.width)).toBeGreaterThanOrEqual(44);
      expect(r.x).toBeGreaterThanOrEqual(0);expect(r.x+r.width).toBeLessThanOrEqual(width+1);
    }
  }
  await app.tap('#closeItems');await app.tap('#pieceClose');await app.tap('#viewPlan');
  const [start,end]=await app.evaluate(()=>{
    const a={...Furniture.create('baseUnit'),x:210,y:110,angle:180};
    changeKitchen(null,a);drawTopPlan(boxes());
    const r=$('planImage').getBoundingClientRect(),m=planMap,k=Math.min(r.width/m.w,r.height/m.h);
    return [[210,110],[pieces()[0].x+62,35]].map(([x,y])=>[r.left+r.width/2+(m.x+x*m.k-m.w/2)*k,r.top+r.height/2+(m.y-y*m.k-m.h/2)*k]);
  });
  await app.mouse.move(...start);await app.mouse.down();await app.mouse.move(...end,{steps:4});
  await expect(app.locator('#pieceAlert')).toContainText('Bağlamak');
  await app.mouse.up();
  expect(await app.evaluate(()=>pieces().every(i=>i.group&&i.links.length===1))).toBe(true);
});
test('4511 adapt only during slow high density camera movement',async({browser,site})=>{
  const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:393,height:852},deviceScaleFactor:2});
  try{
    await p.goto(site.url);await p.tap('#introSkip');await kitchen(p);
    const w=await p.evaluate(()=>{renderScene();return iso.width});
    await p.evaluate(()=>{for(let i=0;i<4;i++){orbitTime=performance.now()-40;orbitFrame()}renderScene()});
    expect(await p.evaluate(()=>iso.width)).toBeLessThan(w);
    await p.waitForFunction(w=>iso.width===w,w);
    expect(await p.evaluate(()=>orbitScale)).toBe(1);
  }finally{await p.close()}
});
