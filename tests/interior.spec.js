const {test,expect}=require('./server');
async function room(app){
  await app.tap('#welcomeNew');await app.tap('[data-room=bedroom]');
  await app.tap('#wizardNext');await app.fill('#roomD','300');await app.tap('#wizardNext');
}
async function at(app,x,y){
  const coords=await app.evaluate(([x,y])=>{
    const {ox,oy,cx,cy,k}=editScreen;
    const p=new DOMPoint(ox+(x-cx)*k,oy-(y-cy)*k).matrixTransform(sketchSvg.getScreenCTM());
    return [p.x,p.y];
  },[x,y]);
  await app.touchscreen.tap(...coords);
}
test('V45 partition openings',async({app})=>{
  await room(app);
  await app.tap('#partitionTool');await at(app,210,0);
  await app.tap('#sketchTools');await app.fill('#measure-length','270');await app.tap('#paramApply');
  await app.tap('#doorTool');await at(app,210,65);
  await app.tap('#windowTool');await at(app,210,190);
  expect(await app.evaluate(()=>editGraph.elements.map(e=>e.wall===editGraph.elements[0].id))).toEqual([false,true,true]);
  await app.tap('#editUndo');await app.tap('#editRedo');
  const valid=await app.evaluate(()=>{
    const check=fn=>{const copy=structuredClone(editGraph);fn(copy.elements);try{graphModel(readBaseSpec(),editPoly,copy);return true}catch{return false}};
    return [check(a=>a[0].height=130),check(a=>a[2].offset=100),check(a=>a[0].offset=180)];
  });
  expect(valid).toEqual([false,false,true]);
  await app.tap('#wizardNext');
  expect(await app.evaluate(()=>{
    const copy=projectState(JSON.parse(projectFile(state)));
    const parts=roomSolids(boxes(),copy.sketch).filter(o=>o.i===4&&o.p==='XZ');
    return [65,190].map(y=>parts.filter(o=>o.lo[1]<y&&o.hi[1]>y&&o.lo[2]<150&&o.hi[2]>150).map(o=>o.role));
  })).toEqual([[],['glass']]);
});
test('V45 quick add',async({app})=>{
  await room(app);await app.tap('#wizardNext');
  await app.tap('#propertiesTool');
  await app.tap('[data-add=bed]');
  expect(await app.evaluate(()=>pieces().map(p=>p.family))).toEqual(['bed']);
  await app.tap('#propertiesTool');await app.tap('#allItems');
  await expect(app.locator('#furnishList svg')).toHaveCount(6);
});
async function addItem(app,key){
  await app.tap('#propertiesTool');
  if(!await app.locator('[data-add='+key+']').count())await app.tap('#allItems');
  await app.tap('[data-add='+key+']');
}
async function screen(app,key){
  return app.evaluate(key=>{
    const i=pieces().find(i=>i.family===key);
    if(currentView==='3d'){
      const [x,y]=projectWorld([i.x,i.y,i.z+(key==='bed'?52:i.params.height)],camera);
      return [x+camera.rect.left,y+camera.rect.top];
    }
    const m=planMap,r=$('planImage').getBoundingClientRect(),k=Math.min(r.width/m.w,r.height/m.h);
    return [r.left+r.width/2+(m.x+i.x*m.k-m.w/2)*k,r.top+r.height/2+(m.y-i.y*m.k-m.h/2)*k];
  },key);
}
test('V45 edit and pick',async({app})=>{
  app.on('pageerror',e=>console.log(e.message));
  await room(app);await app.tap('#wizardNext');await addItem(app,'table');
  await app.fill('#piece-width','115.5');
  await app.tap('#pieceRotate');
  await app.tap('#pieceCopy');expect(await app.evaluate(()=>pieces().length)).toBe(2);
  await app.tap('#pieceRemove');await app.tap('#pieceUndo');expect(await app.evaluate(()=>pieces().length)).toBe(2);
  await app.tap('#pieceRedo');expect(await app.evaluate(()=>pieces().length)).toBe(1);
  for(const view of ['view3d','viewPlan']){
    await app.tap('#'+view);
    await app.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    await app.touchscreen.tap(...await screen(app,'table'));
    await expect(app.locator('#piece-width')).toHaveValue('115.5');
    await app.tap('#pieceClose');
  }
  const [x,y]=await screen(app,'table'),old=await app.evaluate(()=>pieces()[0].x);
  await app.mouse.move(x,y);await app.mouse.down();await app.mouse.move(x+30,y);await app.mouse.up();
  expect(await app.evaluate(()=>pieces()[0].x)).toBeGreaterThan(old);
});

test('V45 volume checks',async({app})=>{
  const results=await app.evaluate(()=>{
    const poly=[[0,0],[400,0],[400,300],[0,300]],graph=wallGraph(poly);
    graph.elements.push({...newFeature('partition',graph.walls[0].id,210,260),height:95});
    const table={...Furniture.create('table'),x:80,y:100};
    const L=floorLayout({poly,graph,dimensions:[400,300,260]},[table]);
    const chair={...Furniture.create('chair'),y:100};
    return [[-5,0],[210,0],[80,0],[80,75],[210,95],[360,0]].map(([x,z])=>L.issue({...chair,x,z}));
  });
  expect(results).toEqual(['Dış duvar sınırı aşıldı.','Bölme duvarıyla çakışıyor.','Başka bir mobilyayla çakışıyor.','','','']);
});

test('V45 keep placement',async({app})=>{
  await room(app);await app.tap('#wizardNext');await addItem(app,'bed');
  const layer=await app.evaluate(()=>state.interior);
  await app.tap('#returnRoom');
  await app.tap('#partitionTool');await at(app,85,0);
  await app.tap('#wizardNext');
  expect(await app.evaluate(()=>state.interior)).toEqual(layer);
  await expect(app.locator('#pieceAlert')).toContainText('Bölme');
  await app.tap('#propertiesTool');await app.tap('#placedList button');
  await expect(app.locator('#piece-width')).toHaveValue('140');
});

test('V45 JSON offline',async({app,site})=>{
  await room(app);await app.tap('#wizardNext');
  await app.tap('#propertiesTool');await app.tap('input[value=bed]');await app.tap('#closeItems');
  expect(await app.evaluate(()=>pieces())).toEqual([]);
  await app.evaluate(()=>writes);
  const old=await app.evaluate(()=>storedRaw);
  await addItem(app,'bed');await app.fill('#piece-width','150.5');await app.tap('#pieceUndo');
  await app.evaluate(()=>writes);
  const saved=await app.evaluate(()=>JSON.parse(projectFile(state)));
  expect(saved.schemaVersion).toBe(5);
  expect(saved.items).toEqual(['bed']);
  expect(await app.evaluate(raw=>backupKeys().some(k=>localStorage.getItem(k)===raw),old)).toBe(true);
  expect(await app.evaluate(d=>{d.interior.pieces[0].params.base=-1;try{projectState(d);return false}catch{return true}},saved)).toBe(true);
  await app.waitForFunction(()=>navigator.serviceWorker.controller);
  await site.disconnect();await app.reload();
  expect(await app.evaluate(()=>JSON.parse(projectFile(state)))).toEqual(saved);
  await app.tap('#welcomeContinue');await app.tap('#pieceRedo');
  expect(await app.evaluate(()=>pieces()[0].params.width)).toBe(150.5);
  app.once('dialog',d=>d.accept());
  await app.setInputFiles('#file',{name:'oda.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
  await expect.poll(()=>app.evaluate(()=>JSON.parse(projectFile(state)))).toEqual(saved);
});
async function stable(app){
  await app.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
}
test('V45 reference scenario',async({app,browserName})=>{
  test.setTimeout(60000);
  await app.setViewportSize({width:393,height:852});
  let dialogs=0;
  app.on('dialog',d=>{dialogs++;d.dismiss()});
  const start=Date.now();
  await room(app);
  await app.tap('#doorTool');await at(app,90,0);
  await app.tap('#windowTool');await at(app,400,140);
  await app.tap('#wizardNext');
  for(const kind of ['bed','wardrobe','table','chair']){
    await app.tap('#propertiesTool');await app.tap('[data-add='+kind+']');
  }
  await app.tap('#pieceClose');await stable(app);
  await app.touchscreen.tap(...await screen(app,'bed'));
  await expect(app.locator('#pieceName')).toContainText('Yatak');
  await app.fill('#piece-width','130.5');
  await app.tap('#pieceClose');await stable(app);
  const [x,y]=await screen(app,'table');
  const [u,v]=await app.evaluate(()=>{
    const p=projectWorld([320,165,75],camera);
    return [p[0]+camera.rect.left,p[1]+camera.rect.top];
  });
  const angleBefore=await app.evaluate(()=>angle);
  if(browserName==='chromium'){
    const c=await app.context().newCDPSession(app);
    for(const [type,touchPoints] of [['touchStart',[{x,y}]],['touchMove',[{x:u,y:v}]],['touchEnd',[]]])
      await c.send('Input.dispatchTouchEvent',{type,touchPoints});
  }else{
    await app.mouse.move(x,y);await app.mouse.down();await app.mouse.move(u,v,{steps:4});await app.mouse.up();
  }
  await expect(app.locator('#pieceName')).toContainText('Masa');
  await app.tap('#pieceRotate');
  console.log('room positions',await app.evaluate(()=>pieces().map(i=>[i.family,i.x,i.y,i.angle])));
  expect(await app.evaluate(()=>angle)).toBe(angleBefore);
  await app.tap('#projectMenu');
  const [dl]=await Promise.all([app.waitForEvent('download'),app.tap('#menuSave')]);
  const saved=JSON.parse(await require('node:fs/promises').readFile(await dl.path(),'utf8'));
  expect(saved.interior.pieces).toHaveLength(4);
  const table=saved.interior.pieces.find(i=>i.family==='table');
  expect(table.angle).toBe(90);expect(table.y).toBeGreaterThan(60);
  expect(saved.interior.pieces.find(i=>i.family==='bed').params.width).toBe(130.5);
  await app.evaluate(()=>writes);
  await app.reload();await app.tap('#welcomeContinue');
  expect(await app.evaluate(()=>JSON.parse(projectFile(state)))).toEqual(saved);
  expect(dialogs).toBe(0);
  console.log('UX45',browserName,Date.now()-start,'ms');
});

test('V45 families and resources',async({app})=>{
  await room(app);await app.tap('#wizardNext');
  const result=await app.evaluate(()=>{
    const all=[...Furniture.families.keys()].map(k=>Furniture.create(k));
    const shapes=all.map(i=>{
      const a=FurnishView.triangles(i),b=FurnishView.triangles(i);
      const original=Furniture.parts(i);
      const copy=structuredClone(i);copy.params.width+=.5;
      const next=Furniture.parts(copy);
      const mesh=FurnishView.triangles(copy);
      return a===b&&a!==mesh&&mesh.every(Number.isFinite)&&original!==next&&
        next.filter(x=>x.name==='Ayak').every(x=>x.w===original.find(y=>y.name==='Ayak').w);
    });
    const list=Array.from({length:100},(_,i)=>({...all[i%6],id:crypto.randomUUID(),x:100+i,y:150}));
    state={...state,interior:{pieces:list,undo:[],redo:[]},schemaVersion:5};
    renderScene();
    const buffer=sceneBuffer,used=gl.isBuffer(buffer),count=FurnishView.world.size;
    releaseFurniture();
    return [shapes,used,count,gl.isBuffer(buffer),Furniture.cache.size,FurnishView.world.size];
  });
  expect(result).toEqual([Array(12).fill(true),true,100,false,0,0]);
});
test('V45 rotation and variants',async({app})=>{
  await room(app);await app.tap('#wizardNext');await addItem(app,'sofa');
  for(const [width,height] of [[320,568],[568,320],[393,852],[852,393],[768,1024],[1024,768]]){
    await app.setViewportSize({width,height});
    await stable(app);
    for(const id of ['pieceClose','pieceRotate','pieceCopy','pieceRemove','propertiesTool','returnRoom']){
      const button=app.locator('#'+id),b=await button.boundingBox();
      expect(Math.min(b.width,b.height),id).toBeGreaterThanOrEqual(44);
      await expect(button).toBeInViewport({ratio:1});
    }
    expect(await app.evaluate(()=>document.body.scrollWidth<=innerWidth)).toBe(true);
  }
  await app.tap('#pieceDetails summary');
  await app.selectOption('#piece-variant','single');
  expect(await app.evaluate(()=>pieces()[0].params.seats)).toBe(1);
  await app.fill('#piece-seats','4');
  await expect(app.locator('#pieceAlert')).not.toBeEmpty();
  expect(await app.evaluate(()=>pieces()[0].params.seats)).toBe(1);
});
