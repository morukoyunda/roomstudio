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
async function add(app,key){
  await app.tap('#propertiesTool');await app.tap('[data-add='+key+']');
  await expect(app.locator('#itemsPanel')).toBeHidden();
}
test('451 reference kitchen with connected L and offline reopen',async({app,site,browserName})=>{
  test.setTimeout(120000);
  const start=Date.now();
  let dialogs=0;app.on('dialog',d=>{dialogs++;d.dismiss()});
  await kitchen(app,true);
  for(const key of ['corner','baseUnit','baseUnit','baseUnit','sink','tower','upperUnit','upperUnit'])await add(app,key);
  await app.fill('#piece-z','146');
  await app.tap('#propertiesTool');
  await app.locator('#placedList button').filter({hasText:'Alt dolap'}).first().tap();
  await app.tap('#pieceDetails summary');
  await app.tap('#unitTop');
  await app.fill('#piece-x','270');
  await app.fill('#piece-y','40');
  await app.fill('#piece-width','61');
  await app.tap('#pieceClose');await app.tap('#viewPlan');await app.tap('#view3d');
  const assertScene=async()=>{
    const result=await app.evaluate(()=>{
      const all=pieces(),linked=all.filter(a=>a.group&&a.family!=='upperUnit');
      Joinery.validate(all);
      const m=roomMetrics(state.sketch,all.length);
      return [all.length,linked.length,new Set(linked.map(a=>a.group)).size,
        linked.some(a=>a.params.width===61),all.some(a=>a.z===146),
        m.doors,m.windows,m.floor,m.height,linked.find(a=>a.family==='corner')?.y,all.map(a=>floorLayout(roomSketch(),all).issue(a)).filter(Boolean)];
    });
    expect(result).toEqual([8,5,1,true,true,1,1,12,260,55,[]]);
  };
  await assertScene();
  await app.tap('#projectMenu');
  const [dl]=await Promise.all([app.waitForEvent('download'),app.tap('#menuSave')]);
  const saved=JSON.parse(await require('node:fs/promises').readFile(await dl.path(),'utf8'));
  expect(saved.schemaVersion).toBe(6);
  expect(await app.evaluate(s=>JSON.parse(projectFile(projectState(s))),saved)).toEqual(saved);
  await app.evaluate(()=>writes);await app.waitForFunction(()=>navigator.serviceWorker.controller);
  await site.disconnect();await app.reload();await app.tap('#welcomeContinue');
  await assertScene();expect(await app.evaluate(()=>JSON.parse(projectFile(state)))).toEqual(saved);
  expect(dialogs).toBe(0);
  console.log('UX451',browserName,Date.now()-start,'ms');
});
test('451 upper separation counter cutout and U joints',async({app})=>{
  const actual=await app.evaluate(()=>{
    const s={dimensions:[400,300,260,10],poly:roomPolygon('rect',400,300)};
    const a={...Furniture.create('corner'),x:45,y:255};
    const b=Joinery.align(a,Furniture.create('baseUnit'),1),c=Joinery.align(a,Furniture.create('baseUnit'),0);
    const right=Furniture.create('corner');right.params.right=1;
    const end=Joinery.align(b,right,1),leg=Joinery.align(end,Furniture.create('baseUnit'),1);
    const u=[a,b,c,end,leg],layout=floorLayout(s,u);
    const unit=Furniture.create('sink'),slabs=Furniture.parts(unit).filter(p=>p.name==='Tezgâh');
    const upper={...Furniture.create('upperUnit'),x:b.x,y:b.y};
    const island={...Furniture.create('island'),x:250,y:100};
    const parallel=[{...b,y:30,angle:180},b];
    const graph=s.graph=wallGraph(s.poly);
    graph.elements.push(newFeature('door',graph.walls[0].id,120,260));
    return [u.map(i=>layout.issue(i)),layout.issue(upper),!!layout.issue({...upper,z:50}),
      !!layout.issue({...upper,z:200}),Furniture.bounds(island).top,
      slabs.reduce((n,p)=>n+p.w*p.d,0),slabs.every(p=>p.x+p.w<=-24||p.x>=24||p.y+p.d<=-22||p.y>=14),
      floorLayout({...s,graph:null},parallel).issue(parallel[0]),
      !!floorLayout(s,[]).issue(parallel[0]),Kitchen.volumes(a).length,
      Kitchen.keys.map(k=>{const p=Furniture.create(k);return [p.params.width,p.params.depth,p.params.height,p.z]})];
  });
  expect(actual).toEqual([['','','','',''],'',true,true,90,3232,true,'',true,4,
    [[60,60,86,0],[60,35,70,145],[60,60,210,0],[90,90,86,0],[80,60,86,0],[120,80,90,0]]]);
});
test('451 kitchen edit undo copy detach rotation and room return',async({app})=>{
  test.setTimeout(90000);await kitchen(app);
  await add(app,'baseUnit');await add(app,'baseUnit');
  const layer=()=>app.evaluate(()=>pieces());
  const original=await layer();expect(original[0].links).toEqual([original[1].id]);
  await app.tap('#pieceDetails summary');await app.tap('#unitDetach');
  expect((await layer()).every(p=>!p.group)).toBe(true);
  await app.tap('#pieceUndo');expect(await layer()).toEqual(original);
  await app.tap('#pieceRedo');expect((await layer()).every(p=>!p.group)).toBe(true);
  await add(app,'island');await app.tap('#pieceCopy');expect(await layer()).toHaveLength(4);
  await app.tap('#pieceRemove');expect(await layer()).toHaveLength(3);
  await app.tap('#viewPlan');const prior=await layer();
  for(const [width,height] of [[393,852],[852,393],[768,1024],[1024,768]]){
    await app.setViewportSize({width,height});
    for(const mode of ['basic','none','detail'])await app.selectOption('#dimensionMode',mode);
    expect(await app.evaluate(()=>document.body.scrollWidth<=innerWidth)).toBeTruthy();
  }
  await app.tap('#view3d');
  for(const mode of ['glass','cut','full'])await app.selectOption('#wallMode',mode);
  await app.tap('#returnRoom');await app.tap('#wizardNext');
  expect(await layer()).toEqual(prior);
});
test('451 blocked resize and graph integrity',async({app})=>{
  await kitchen(app);
  await add(app,'corner');await add(app,'baseUnit');
  const result=await app.evaluate(()=>{
    const saved=projectFile(state),a=pieces()[1];
    let blocked=false,bad=false;
    try{changeKitchen(a,{...a,params:{...a.params,width:80}})}catch(e){blocked=/duvar/.test(e.message)}
    const malformed=JSON.parse(saved);malformed.interior.pieces[0].links.push(a.id);
    try{projectState(malformed)}catch{bad=true}
    const s=structuredClone(roomSketch());s.poly=s.poly.map(([x,y])=>[x,y-20]);
    return [blocked,bad,projectFile(state)===saved,!!Joinery.wallIssue(a,s)];
  });
  expect(result).toEqual([true,true,true,true]);
  await app.tap('#returnRoom');await app.tap('#wizardNext');
  expect(await app.evaluate(()=>pieces().every(p=>p.links.length===1))).toBeTruthy();
});
test('451 kitchen wall snap and drawer configurations',async({app})=>{
  await kitchen(app);
  const result=await app.evaluate(()=>{
    const s=roomSketch(),a=Furniture.create('baseUnit');
    const near=Joinery.snap({...a,x:180,y:266},s,[]);
    const b=Joinery.snap({...Furniture.create('baseUnit'),x:241,y:270},s,[near.item]);
    const list=Joinery.update([near.item],null,b.item,s,{join:b.id});
    const p=Furniture.create('baseUnit');
    p.params.doors=0;p.params.drawers=3;
    const drawers=Furniture.parts(p).filter(v=>v.name==='Çekmece').length;
    p.params.drawers=0;
    let invalid=false;try{Furniture.parts(p)}catch{invalid=true}
    const sink=Furniture.create('sink');sink.params.bowlX=2;
    let beyond=false;try{Furniture.parts(sink)}catch{beyond=true}
    const graph=s.graph=wallGraph(s.poly);
    graph.elements.push(newFeature('window',graph.walls[2].id,220,260));
    const tall={...Furniture.create('tower'),x:180,y:270};
    return [near.item.y,b.item.x,list[1].group===list[0].group,drawers,invalid,beyond,!!floorLayout(s,[]).issue(tall)];
  });
  expect(result).toEqual([270,240,true,3,true,true,true]);
});
