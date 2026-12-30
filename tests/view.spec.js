const {test,expect}=require('./server');
async function model(app){
  await app.tap('#welcomeNew');await app.tap('#wizardNext');
  await app.fill('#roomD','300');await app.fill('#roomW','400');
  await app.tap('#wizardNext');await app.tap('#wizardNext');
}
test('4501 furniture never cuts walls and selection follows pose',async({app})=>{
  await model(app);
  expect(await app.locator('#wallMode').inputValue()).toBe('full');
  const r=await app.evaluate(()=>{
    renderScene();
    const groups=JSON.stringify(sceneReport.groups),same=()=>JSON.stringify(sceneReport.groups)===groups;
    const a={...Furniture.create('table'),x:125,y:160};
    changePiece(null,a);selectPiece(a.id);renderScene();
    const first=sceneReport.strip,stable=same();
    const b={...a,x:190,angle:90,z:40,params:{...a.params,width:140.5}};
    changePiece(a,b);selectPiece(b.id);renderScene();
    const moved=sceneReport.strip;
    selectPiece(null);renderScene();
    const cleared=sceneReport.strip.length;
    changePiece(b,null);renderScene();
    return {stable:stable&&same(),first,moved,cleared};
  });
  expect(r.stable).toBe(true);expect(r.first).toHaveLength(24);
  expect(r.first.every(v=>v[2]===.28)).toBeTruthy();
  expect(r.moved[0][2]).toBeCloseTo(39.85);expect(Math.abs(r.moved[0][1]-160)).toBeCloseTo(70.25);
  expect(r.moved).toHaveLength(24);expect(r.cleared).toBe(0);
});
test('4501 camera sweep full cut glass with linked solids',async({app})=>{
  test.setTimeout(90000);await model(app);
  await app.selectOption('#wallMode','cut');expect(await app.evaluate(()=>presentation.walls)).toBe('cut');
  await app.selectOption('#wallMode','glass');expect(await app.evaluate(()=>presentation.walls)).toBe('glass');
  const errors=await app.evaluate(()=>{
    const errors=[],dimensions=[400,300,260,10,120,100];
    for(const type of ['rect','l','u','angled','partition']){
      const shape=['l','u'].includes(type)?type:'rect',s=roomSpec(shape,...dimensions);
      const poly=type==='angled'?[[0,0],[400,0],[360,300],[0,300]]:s.poly;
      const graph=['angled','partition'].includes(type)?wallGraph(poly):null;
      if(type==='partition')graph.elements.push(newFeature('door',graph.walls[0].id,90,260),newFeature('window',graph.walls[1].id,150,260),newFeature('partition',graph.walls[2].id,130,260));
      state={...(graph?graphModel(s,poly,graph):roomModel(s)),sketch:{shape,poly,graph,dimensions}};
      const saved=JSON.stringify(state),count=roomSolids(boxes(),state.sketch).length;
      for(const mode of ['full','cut','glass']){
        presentation.walls=mode;
        let hidden=0;
        for(let j=0;j<16;j++){
          angle=j*Math.PI/8;renderScene();
          const {groups,depths}=sceneReport,seen=new Map();
          if(!count||count!==groups.length||!gl.getParameter(gl.DEPTH_WRITEMASK)||gl.isEnabled(gl.CULL_FACE)||!gl.isEnabled(gl.DEPTH_TEST))errors.push('GL '+type);
          for(const {id,opacity:o,faces,edges} of groups){
            if(seen.has(id)&&seen.get(id)!==o)errors.push('orphan '+id);
            seen.set(id,o);
            if(!o)hidden++;
            if(o?(!faces||edges!==12):(faces||edges))errors.push('edges '+id);
            if(mode==='full'&&o!==1)errors.push('full '+id);
            if(mode==='glass'&&!id.startsWith('XY')&&o!==.27)errors.push('glass '+id);
          }
          if(mode==='glass'&&(!depths.length||depths.some((d,i)=>i&&d>depths[i-1])))errors.push('depth');
        }
        if(mode==='cut'&&!hidden)errors.push('cut '+type);
        if(JSON.stringify(state)!==saved||gl.getError()!==gl.NO_ERROR)errors.push('state '+type);
      }
    }
    return errors.slice(0,8);
  });
  expect(errors).toEqual([]);
});
test('4501 polygon and partition quantities including openings',async({app})=>{
  const m=await app.evaluate(()=>{
    const dimensions=[400,300,260,10,120,100],spec=shape=>roomSpec(shape,...dimensions).poly;
    const poly=spec('rect'),graph=wallGraph(poly),measure=()=>roomMetrics({poly,graph,dimensions},7);
    const areas=[spec('l'),spec('u'),[[0,0],[400,0],[360,300],[0,300]]].map(poly=>roomMetrics({poly,dimensions}).floor);
    const bare=measure(),p=newFeature('partition',graph.walls[2].id,150,260);
    graph.elements.push(newFeature('door',graph.walls[0].id,90,260),newFeature('window',graph.walls[1].id,150,260),p);
    const full=measure();p.height=100;const half=measure();p.height=260;
    graph.elements.push(newFeature('door',p.id,75,260));
    return {bare,areas,full,half,pass:measure()};
  });
  expect(m.areas).toEqual([10.8,10.8,11.4]);
  expect(m.bare).toMatchObject({perimeter:14,floor:12,walls:36.4,volume:31.2,furniture:7});
  expect(m.full).toMatchObject({doors:1,windows:1,partitions:1,ceiling:11.85,floor:11.85,volume:30.81});
  expect(m.full.walls).toBeCloseTo(36.4+7.8-1.89-1.44,8);
  expect(m.half).toMatchObject({ceiling:12,volume:31.05});
  expect(m.pass.walls).toBeCloseTo(m.full.walls-3.78,8);expect(m.pass.floor).toBeCloseTo(11.94,8);
  expect(m.pass.volume).toBeCloseTo(30.999,8);
});
test('4501 dimension levels zoom orientation and live info',async({app})=>{
  test.setTimeout(60000);await model(app);await app.tap('#viewPlan');
  await expect(app.locator('#infoToggle')).toContainText('12 m²');
  await app.tap('#infoToggle');await expect(app.locator('#infoRows')).toContainText('14 m');await app.tap('#infoToggle');
  for(const [width,height] of [[393,852],[852,393],[768,1024],[1024,768],[568,320]]){
    await app.setViewportSize({width,height});
    for(const mode of ['none','basic','detail']){
      await app.selectOption('#dimensionMode',mode);
      const labels=await app.evaluate(()=>{drawTopPlan(boxes());return planReport.labels});
      expect(labels.map(l=>l.value).sort()).toEqual((mode==='none'?['12 m²']:['12 m²','400','300',...(mode==='detail'?['t 10']:[])]).sort());
      for(const [i,a] of labels.entries())for(const b of labels.slice(i+1))
        expect(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y).toBeTruthy();
    }
  }
  await app.tap('#planZoom');expect(await app.evaluate(()=>presentation.zoom)).toBeGreaterThan(1);
  await app.evaluate(()=>{const s=roomSpec('rect',500,300,260,10,120,100);state={...roomModel(s),sketch:{poly:s.poly,dimensions:[500,300,260,10,120,100],shape:'rect'}};drawTopPlan(boxes())});
  await expect(app.locator('#infoToggle')).toContainText('15 m²');
});
test('4501 offline presentation does not change project',async({app,site})=>{
  await model(app);await app.evaluate(()=>writes);
  const saved=await app.evaluate(()=>JSON.stringify(state));
  await app.selectOption('#wallMode','glass');await app.tap('#viewPlan');await app.selectOption('#dimensionMode','detail');
  expect(await app.evaluate(()=>JSON.stringify(state))).toBe(saved);
  await app.waitForFunction(()=>navigator.serviceWorker.controller);await site.disconnect();await app.reload();await app.tap('#welcomeContinue');
  await expect(app.locator('#wallMode')).toHaveValue('full');await app.tap('#viewPlan');
  await expect(app.locator('#infoToggle')).toContainText('12 m²');
});
test('4501 render batches stay bounded with up to 100 pieces',async({app})=>{
  await model(app);
  const batches=await app.evaluate(()=>{
    const result=[],draw=gl.drawArrays.bind(gl);
    let calls=0;
    gl.drawArrays=(...args)=>{calls++;draw(...args)};
    try{
      for(const n of [0,10,25,50,100]){
        const pieces=Array.from({length:n},(_,i)=>({...Furniture.create('chair'),x:25+50*(i%10),y:25+50*Math.floor(i/10)}));
        state={...state,interior:{pieces,undo:[],redo:[]}};
        for(const mode of ['full','cut','glass']){
          presentation.walls=mode;renderScene();
          const cache=pieces.map(p=>FurnishView.triangles(p));
          calls=0;angle+=.1;renderScene();
          result.push([calls,cache.every((v,i)=>v===FurnishView.triangles(pieces[i]))]);
        }
      }
    }finally{gl.drawArrays=draw}
    return result;
  });
  for(const [count,stable] of batches){expect(stable).toBeTruthy();expect(count).toBeGreaterThan(2);expect(count).toBeLessThanOrEqual(6)}
});
