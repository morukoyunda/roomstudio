const { test, expect } = require('./server');

async function reachable(button, bottom) {
  await expect(button).toBeInViewport({ ratio: 1 });
  await expect.poll(() => button.evaluate((el, limit) => {
    const r = el.getBoundingClientRect();
    return r.bottom <= limit && [0.15, 0.5, 0.85].every(f =>
      el.contains(document.elementFromPoint(r.left + f*r.width, r.top + r.height/2)));
  }, bottom)).toBe(true);
}

async function fitted(page) {
  const svg = page.locator('#wizardPreview');
  await expect.poll(() => svg.evaluate(el => {
    const box = el.getBoundingClientRect(), view = el.viewBox.baseVal;
    const path = el.querySelector('path').getBoundingClientRect();
    const scale = Math.min((box.width-60)/410, (box.height-58)/500);
    return scale > 0 && Math.abs(view.width-box.width)<1 && Math.abs(view.height-box.height)<1 &&
      Math.abs(path.width-410*scale)<4 && Math.abs(path.height-500*scale)<4 &&
      Math.abs(path.x+path.width/2-box.x-box.width/2)<2 &&
      Math.abs(path.y+path.height/2-box.y-box.height/2)<2;
  })).toBe(true);
  // Scroll the body, then check actual painted points including the four
  // extremes. WebKit can report zero intersection for a nested SVG path.
  await svg.evaluate(el => el.scrollIntoView({ block: 'center' }));
  await expect.poll(() => svg.evaluate(el => {
    const r = el.querySelector('path').getBoundingClientRect();
    for (const x of [r.left+1, r.x+r.width/2, r.right-1]) {
      for (const y of [r.top+1, r.y+r.height/2, r.bottom-1]) {
        if (!el.contains(document.elementFromPoint(x,y))) {
          return JSON.stringify({x,y,rect:r.toJSON(),hit:document.elementFromPoint(x,y)?.id});
        }
      }
    }
    return 'visible';
  })).toBe('visible');
}

for (const [width,height] of [[320,568],[393,852],[768,1024]]) {
  test('D03 dönüş ve dokunma '+width+'x'+height, async ({ app }, info) => {
    test.setTimeout(60000);
    const errors = [];
    app.on('pageerror', error => errors.push(error.message));
    await app.setViewportSize({ width, height });
    await app.tap('#welcomeNew');
    const next = app.locator('#wizardNext');
    for (let step=1; step<=4; step++) {
      if (step===2) {
        await app.tap('#roomW');
        await app.fill('#roomW','410');
        // Visual viewport contraction only, no OS keyboard in Playwright.
        await app.evaluate(() => {
          Object.defineProperty(visualViewport,'height',{configurable:true,value:300});
          visualViewport.dispatchEvent(new Event('resize'));
        });
        await reachable(next,300);
        await app.evaluate(() => {
          delete visualViewport.height;
          visualViewport.dispatchEvent(new Event('resize'));
        });
        await app.locator('#roomW').blur();
      }
      for (const [w,h] of [[height,width],[width,height]]) {
        await app.setViewportSize({width:w,height:h});
        await app.evaluate(() => window.dispatchEvent(new Event('orientationchange')));
        await reachable(step===4?app.locator('#propertiesTool'):next,h);
        if (step>1) {
          await reachable(app.locator(step===4?'#returnRoom':'#wizardBack'),h);
          if (step < 4) await fitted(app);
          else {
            await expect(app.locator('#wizardPreviewWrap')).toBeHidden();
            await app.tap('#propertiesTool');
            await reachable(app.locator('#closeItems'),h);
            await reachable(app.locator('#allItems'),h);
            await expect(app.locator('#itemChoices')).toBeVisible();
            await app.tap('#closeItems');
            await expect(app.locator('#returnRoom')).toHaveText('Odayı tekrar düzenle');
          }
          await expect(app.locator('#roomW')).toHaveValue('410');
        }
        await info.attach(step+'-'+w+'x'+h,{body:await app.screenshot(),contentType:'image/png'});
        await reachable(step===4?app.locator('#propertiesTool'):next,h);
      }
      if (step===3) {
        const original = await app.evaluate(() => editPoly);
        // Horizontal SVG paths have zero layout height despite a touchable stroke.
        // Rotation can replace all SVG children between remote element lookup
        // and boundingBox(). Resolve the live node and measure in one JS task.
        const edge = await app.evaluate(() => {
          const el=document.querySelector('#wizardPreview [data-edge="0"]');
          const r=el.getBoundingClientRect();
          return {x:r.x+r.width/2,y:r.y+r.height/2,width:r.width,
            hit:el===document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)};
        });
        expect(edge.width).toBeGreaterThan(0);
        expect(edge.hit).toBe(true);
        await app.touchscreen.tap(edge.x,edge.y);
        await app.tap('#pointInsert');
        const changed = await app.evaluate(() => editPoly);
        expect(changed).toHaveLength(5);
        await app.setViewportSize({width:height,height:width});
        await app.tap('#editUndo');
        expect(await app.evaluate(() => editPoly)).toEqual(original);
        await app.setViewportSize({width,height});
        await app.tap('#editRedo');
        expect(await app.evaluate(() => editPoly)).toEqual(changed);
        await app.tap('#editUndo');
      }
      if(step<4) await next.tap();
    }
    await expect(app.locator('#appWorkspace')).toBeVisible();
    await app.tap('#viewPlan');
    expect(await app.evaluate(() => [currentView,boxes().length])).toEqual(['plan',5]);
    await app.tap("#view3d");
    expect(await app.evaluate(() => currentView === (prog ? "3d" : "plan"))).toBe(true);
    const model = await app.evaluate(async () => { await writes; return state; });
    await app.reload();
    expect(await app.evaluate(() => state)).toEqual(model);
    expect(errors).toEqual([]);
  });
}
