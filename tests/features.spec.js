const {test,expect}=require('./server');
async function point(app,x,y){
  return app.evaluate(([x,y])=>{
    const {ox,oy,cx,cy,k}=editScreen;
    const p=new DOMPoint(ox+(x-cx)*k,oy-(y-cy)*k).matrixTransform(sketchSvg.getScreenCTM());
    return [p.x,p.y];
  },[x,y]);
}
const place=async(app,x,y)=>app.touchscreen.tap(...await point(app,x,y));
async function drag(app,x,y,u,v){
  await app.mouse.move(...await point(app,x,y));
  await app.mouse.down();
  await app.mouse.move(...await point(app,u,v),{steps:5});
  await app.mouse.up();
}
async function start(app){
  await app.tap('#welcomeNew');
  await app.tap('[data-room=living]');
  await app.tap('#wizardNext');
  await app.fill('#roomD','300');
  await app.fill('#roomH','260');
  await app.tap('#wizardNext');
}
const elements=app=>app.evaluate(()=>editGraph?.elements||[]);
test('V44 UX 120 s',async({app,browserName})=>{
  await app.setViewportSize({width:393,height:852});
  let dialogs=0;
  app.on('dialog',d=>{dialogs++;d.dismiss()});
  app.on('pageerror',err=>console.log(err.message));
  const t=Date.now();
  await start(app);
  await place(app,200,300);
  for(const id of ['sketchTools','editRecess','editApply'])await app.tap('#'+id);
  expect(await app.evaluate(()=>editPoly.length)).toBe(8);
  await app.tap('#doorTool');await place(app,95,0);
  await app.tap('#windowTool');await place(app,400,150);
  await app.tap('#partitionTool');await drag(app,0,180,130,180);
  const before=await elements(app);
  expect(before.map(e=>e.kind)).toEqual(['door','window','partition']);
  expect(before[2].length).toBeCloseTo(130,-1);
  await app.tap('#wizardNext');
  await expect(app.locator('#iso')).toBeVisible();
  console.log('UX44',browserName,Date.now()-t,'ms', '15 gestures + 2 fields',dialogs,'dialogs');
  expect(dialogs).toBe(0);
  const roles=await app.evaluate(()=>roomSolids(boxes(),state.sketch).map(o=>o.role));
  for(const r of ['leaf','frame','glass','lintel','sill'])expect(roles).toContain(r);
  await app.tap('#viewPlan');
  expect(await app.evaluate(()=>decodeURIComponent($("planImage").src).match(/data-feature=/g))).toHaveLength(3);
  await app.tap('#returnRoom');
  expect(await elements(app)).toEqual(before);
  await app.tap('#editUndo');expect(await elements(app)).toHaveLength(2);
  await app.tap('#editRedo');expect(await elements(app)).toEqual(before);
});

for(const kind of ['door','window','partition'])test('V44 edit '+kind,async({app})=>{
  await start(app);
  await app.tap('#'+kind+'Tool');await place(app,160,0);
  const [e]=await elements(app);
  expect(e.height).toBe(kind==='partition'?260:kind==='door'?210:120);
  if(kind==='partition'){
    expect(e.length).toBe(150);
    await drag(app,160,150,160,115);
    expect((await elements(app))[0].length).toBeCloseTo(115,-1);
  }
  await drag(app,160,0,210,0);
  expect((await elements(app))[0].offset).toBeCloseTo(210,-1);
  await place(app,210,0);
  const values={offset:200.5,height:100.5,...(kind==='partition'?{thickness:12.5,length:135.5}:{width:105.5}),...(kind==='window'?{sill:82.5}:{})};
  for(const [name,v] of Object.entries(values))await app.fill('#measure-'+name,String(v));
  if(kind==='door'){
    await app.selectOption('#measure-hinge','right');
    await app.selectOption('#measure-swing','out');
    Object.assign(values,{hinge:'right',swing:'out'});
  }
  await app.tap('#paramApply');
  expect((await elements(app))[0]).toMatchObject({...values,id:e.id});
  await app.tap('#sketchDelete');
  expect(await elements(app)).toHaveLength(0);
  await app.tap('#editUndo');
  expect((await elements(app))[0]).toMatchObject(values);
  await app.tap('#editRedo');
  expect(await elements(app)).toHaveLength(0);
});

test('V44 geometry',async({app})=>{
  await start(app);
  const result=await app.evaluate(()=>{
    const spec=readBaseSpec(),q=[[0,0],[400,50],[400,300],[0,300]],g=wallGraph(q);
    const add=(kind,x)=>g.elements.push(newFeature(kind,g.walls[0].id,x,260));
    add('partition',80.5);add('partition',310);
    const before=structuredClone(q),s=graphModel(spec,q,g),f=wallFrame(q,0);
    const zone=featureZone(featureFrame(q,g,g.elements[0]),g.elements[0],10);
    const area=s.XY.reduce((a,w)=>a+polyArea(w.footprint)*w.length*w.height,0);
    const reject=fn=>{try{fn();return false}catch{return true}};
    const invalid=[{length:500},{offset:310},{height:-1},{thickness:0},{wall:'missing'},{offset:2},{height:NaN}].map(p=>{
      const copy=structuredClone(g);Object.assign(copy.elements[0],p);
      return reject(()=>graphModel(spec,q,copy));
    });
    return [s.XZ.length,dotRoom(f.u,sub2(zone[2],zone[1])),area-polyArea(before),JSON.stringify(q)===JSON.stringify(before),invalid];
  });
  expect(result[0]).toBe(6);
  expect(result[1]).toBeCloseTo(0,8);
  expect(result[2]).toBeCloseTo(0,8);
  expect(result[3]).toBe(true);
  expect(result[4]).toEqual(Array(7).fill(true));
});

test('V44 wall and openings',async({app})=>{
  await start(app);
  await app.tap('#doorTool');await place(app,90,0);
  await app.tap('#windowTool');await place(app,270,0);
  const before=await elements(app);
  await place(app,175,0);await app.tap('#sketchTools');
  await app.fill('#measure-length','260');
  await expect(app.locator('#paramApply')).toBeDisabled();
  expect(await elements(app)).toEqual(before);
  await app.fill('#measure-length','430.5');
  await app.fill('#measure-thickness','12.5');
  await app.fill('#measure-height','250.5');
  await app.tap('#paramApply');
  expect(await elements(app)).toEqual(before);
  expect(await app.evaluate(()=>editPoly[1])).toEqual([430.5,0]);
  await app.tap('#wizardNext');
  const checks=await app.evaluate(()=>{
    const s=roomSolids(boxes(),state.sketch).filter(o=>o.i===0&&o.p==='XZ');
    const hit=(x,z)=>s.filter(o=>o.lo[0]<x&&o.hi[0]>x&&o.lo[2]<z&&o.hi[2]>z).map(o=>o.role);
    return [hit(90,110),hit(270,150),hit(270,60),hit(90,230),hit(180,140),state.XZ[0].height,state.XZ[0].thickness];
  });
  expect(checks).toEqual([[],['glass'],['sill'],['lintel'],['wall'],250.5,12.5]);
});

test('V44 offline JSON',async({app,site})=>{
  await start(app);
  await app.tap('#wizardNext');await app.evaluate(()=>writes);
  const old=await app.evaluate(()=>storedRaw);
  await app.tap('#returnRoom');
  for(const [kind,x] of [['door',70],['window',200],['partition',340]]){
    await app.tap('#'+kind+'Tool');await place(app,x,0);
  }
  await app.tap('#wizardNext');await app.evaluate(()=>writes);
  const file=await app.evaluate(()=>JSON.parse(projectFile(state)));
  expect(file.schemaVersion).toBe(4);
  expect(file.sketch.graph.elements).toHaveLength(3);
  expect(await app.evaluate(raw=>backupKeys().some(k=>localStorage.getItem(k)===raw),old)).toBe(true);
  expect(await app.evaluate(f=>JSON.parse(projectFile(projectState(f))),file)).toEqual(file);
  expect(await app.evaluate(f=>{f.sketch.graph.elements[0].wall='missing';try{projectState(f);return false}catch{return true}},file)).toBe(true);
  await app.waitForFunction(()=>navigator.serviceWorker.controller);
  await site.disconnect();await app.reload();
  expect(await app.evaluate(()=>JSON.parse(projectFile(state)))).toEqual(file);
  await app.tap('#welcomeContinue');await app.tap('#returnRoom');
  expect(await elements(app)).toEqual(file.sketch.graph.elements);
  for(const [width,height] of [[320,568],[568,320],[768,1024],[1024,768]]){
    await app.setViewportSize({width,height});
    for(const b of await app.locator('#featureBar button').all()){
      await expect(b).toBeInViewport({ratio:1});
      const box=await b.boundingBox();
      expect(Math.min(box.width,box.height)).toBeGreaterThanOrEqual(44);
    }
  }
});
