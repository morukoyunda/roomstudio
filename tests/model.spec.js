const {test,expect}=require('./server');

test.beforeEach(async ({app})=>{
  await app.tap('#welcomeNew');
  await app.tap('[data-room=living]');
  for(let i=0;i<3;i++) await app.tap('#wizardNext');
});

test('Model 01 layout and camera',async ({app,browserName})=>{
  const gl=await app.evaluate(()=>!!prog);
  console.log(browserName,'WebGL',gl);
  if(browserName==='chromium') expect(gl).toBe(true);
  for(const [width,height] of [[393,852],[852,393],[768,1024],[1024,768],[320,568],[568,320]]){
    await app.setViewportSize({width,height});
    const viewport=app.locator('.viewport');
    const box=await viewport.boundingBox();
    expect(box.height).toBeGreaterThan(height*.6);
    for(const id of ['projectMenu','view3d','viewPlan','resetView','expand','returnRoom','propertiesTool']){
      const b=await app.locator('#'+id).boundingBox();
      expect(Math.min(b.width,b.height),id).toBeGreaterThanOrEqual(44);
      expect(Math.min(b.x,b.y,width-b.x-b.width,height-b.y-b.height),id).toBeGreaterThanOrEqual(0);
      if(['returnRoom','propertiesTool'].includes(id)) expect(b.y).toBeGreaterThanOrEqual(box.y+box.height);
    }
    await app.tap('#expand');
    expect((await viewport.boundingBox()).height).toBeGreaterThan(box.height);
    await app.tap('#expand');
    await app.tap('#viewPlan');
    await expect(app.locator('#planImage')).toBeVisible();
    if(gl){
      await app.tap('#view3d');
      await expect(app.locator('#iso')).toBeVisible();
      await app.evaluate(()=>{angle=1; elevation=.3; zoom=2; panX=12; panY=5; redraw()});
      await app.tap('#resetView');
      expect(await app.evaluate(()=>[angle,elevation,zoom,panX,panY])).toEqual([-.8,.58,1,0,0]);
    }else await expect(app.locator('#viewPlan')).toHaveAttribute('aria-pressed','true');
  }
});

test('Model 01 project menu',async ({app})=>{
  await app.setViewportSize({width:568,height:320});
  const menu=()=>app.tap('#projectMenu');
  await menu();
  for(const id of ['menuSave','menuLoad','workspaceHome','workspaceDiscover']){
    const item=app.locator('#'+id);
    await expect(item).toBeInViewport({ratio:1});
    expect((await item.boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
  await app.keyboard.press('Escape');
  await expect(app.locator('#projectMenuPanel')).toBeHidden();
  await menu();
  await app.tap('#workspaceDiscover');
  await expect(app.locator('#discover')).toBeVisible();
  await app.tap('#guideClose');
  await menu();
  await Promise.all([app.waitForEvent('download'),app.tap('#menuSave')]);
  await menu();
  await Promise.all([app.waitForEvent('filechooser'),app.tap('#menuLoad')]);
  await menu();
  await app.tap('#workspaceHome');
  await expect(app.locator('#welcomeContinue')).toBeVisible();
});
