const {test,expect}=require('./server');

test('4512 backups stay in navigation across views and rotation',async({app})=>{
  test.setTimeout(60000);
  await app.evaluate(()=>localStorage.setItem(BACKUP_PREFIX+'testcopy',JSON.stringify(state)));
  await app.reload();
  const status=app.locator('#storageStatus'),menu=app.locator('#projectMenuPanel');
  async function unobstructed(){
    await expect(status).toBeHidden();
    await expect(app.getByText('Kurtarma kopyaları',{exact:true})).toBeHidden();
    await expect(app.locator('#storageDialog')).toBeHidden();
  }
  await unobstructed();
  await app.tap('#welcomeNew');
  for(let i=0;i<3;i++){
    await unobstructed();
    await app.tap('#wizardNext');
  }
  const copies=menu.getByRole('button',{name:'Kurtarma kopyaları'});
  for(const [width,height] of [[393,852],[852,393],[768,1024],[1024,768],[568,320]]){
    await app.setViewportSize({width,height});
    await unobstructed();
    await app.tap('#projectMenu');
    await expect(copies).toBeVisible();
    await copies.scrollIntoViewIfNeeded();
    await expect(copies).toBeInViewport({ratio:0.95});
    expect((await copies.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await copies.tap();
    await expect(menu).toBeHidden();
    await expect(app.locator('#backupList')).toContainText('testcopy');
    await app.tap('#storageDialog form button');
    await unobstructed();
  }
  await app.tap('#viewPlan');
  await unobstructed();
  await app.evaluate(()=>warnSave('Alan dolu. Projeni indir.'));
  await expect(status).toBeVisible();
  await status.tap();
  await expect(app.locator('#storageMessage')).toContainText('Alan dolu');
  await app.tap('#storageDialog form button');
  await app.evaluate(()=>{state.roomType='kitchen';draw();return writes});
  await unobstructed();
  expect(await app.evaluate(()=>backupKeys().some(k=>k.endsWith('testcopy')))).toBe(true);
});
