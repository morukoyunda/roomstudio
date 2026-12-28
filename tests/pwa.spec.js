const { test, expect } = require('./server');

async function controlled(page) {
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
}

test('B14 çevrimdışı açılış ve sihirbaz', async ({ app, context }) => {
  await controlled(app);
  await context.setOffline(true);
  await app.reload();
  await app.tap('#welcomeNew');
  await expect(app.locator('#wizardNext')).toBeVisible();
});

async function upgrade(page, site, editing) {
  site.previous();
  // V0.39 reloads on the first controllerchange as well as on upgrades.
  await page.goto(site.url);
  await expect.poll(async () => page.evaluate(() =>
    !!navigator.serviceWorker.controller && performance.getEntriesByType('navigation')[0].type === 'reload'
  ).catch(() => false)).toBe(true);
  expect(await page.evaluate(() => caches.keys())).toEqual(['roomstudio-v39']);
  await page.tap('#introSkip');
  const model = await page.evaluate(() => { $('example').click(); return state; });
  expect(model.XZ).toHaveLength(2);
  if (editing) {
    await page.tap('#welcomeNew');
    await page.tap('#wizardNext');
    await page.fill('#roomW', '432');
  }
  site.current();
  await page.evaluate(() => navigator.serviceWorker.ready.then(r => r.update()).then(() => true));
  await expect.poll(async () => page.evaluate(async () =>
    (await caches.keys()).includes('roomstudio-v40') && typeof signalUpdate === 'function'
  ).catch(() => false), { timeout: 10000 }).toBe(true);
  return model;
}

test('B15 V0.39 → V0.40 çevrimdışı model', async ({ page, site, context }) => {
  const before = await upgrade(page, site, false);
  await context.setOffline(true);
  await page.reload();
  expect(await page.evaluate(() => state)).toEqual(before);
  expect(await page.evaluate(() => caches.keys())).toEqual(['roomstudio-v40']);
});

test('B16 RS-012 V0.39 → V0.40 açık sihirbazı korur', async ({ page, site }) => {
  await upgrade(page, site, true);
  await expect(page.locator('#wizard')).toBeVisible();
  await expect(page.locator('#roomW')).toHaveValue('432');
});

test('B19 RS-004 SVG navigasyonundan sonra çevrimdışı başlangıç', async ({ app, site, context }) => {
  await controlled(app);
  await app.goto(site.url + 'icon.svg');
  await expect(app.locator('svg')).toHaveCount(1);
  await context.setOffline(true);
  await app.goto(site.url);
  await expect(app.locator('#welcomeNew')).toBeVisible();
});
