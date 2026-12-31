const { test, expect } = require('./server');

async function offline(site, context) {
  // Stop the origin for both engines. WebKit's protocol offline switch
  // aborted navigation internally even with an active controlling worker.
  await site.disconnect();
  if (context.browser().browserType().name() === 'chromium') await context.setOffline(true);
}

async function controlled(page) {
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
}

test('B14 çevrimdışı açılış ve sihirbaz', async ({ app, context, site }) => {
  await controlled(app);
  await offline(site, context);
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
  site.previous(40);
  await page.evaluate(() => navigator.serviceWorker.ready.then(r => r.update()).then(() => true));
  await expect.poll(async () => page.evaluate(async () =>
    (await caches.keys()).includes('roomstudio-v40') && typeof signalUpdate === 'function'
  ).catch(() => false), { timeout: 10000 }).toBe(true);
  return model;
}

test('B15 V0.39 → V0.40 çevrimdışı model', async ({ page, site, context }) => {
  const before = await upgrade(page, site, false);
  await offline(site, context);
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
  await offline(site, context);
  await app.goto(site.url);
  await expect(app.locator('#welcomeNew')).toBeVisible();
});

async function openPrevious(page, site, version = 40) {
  site.previous(version);
  await page.goto(site.url);
  await controlled(page);
  await expect(page.locator('.version')).toHaveText(String(version));
  await page.check('#introNever');
  await page.tap('#introSkip');
  const model = await page.evaluate(() => { $('example').click(); return state; });
  expect(model.XZ).toHaveLength(2);
  expect(await page.evaluate(() => caches.keys())).toEqual(['roomstudio-v'+version]);
  return model;
}

async function installCandidate(page) {
  return page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    const result = new Promise(resolve => {
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        worker.addEventListener('statechange', () => {
          if (['activated', 'redundant'].includes(worker.state)) resolve(worker.state);
        });
      }, { once: true });
    });
    await registration.update();
    return result;
  });
}

for (const version of [40,41,42,43,'43.1','43.2',44,45,'45.0.1','45.1','45.1.1']) test(`RS-012 V0.${version} → V0.45.1.2 Sketch, geçmiş, model ve çevrimdışı güncelleme`, async ({ page, site, context }) => {
  const model = await openPrevious(page, site, version);
  await page.tap('#welcomeNew');
  await page.tap('#wizardNext');
  await page.fill('#roomW', '432');
  await page.tap('#wizardNext');
  const draft = await page.evaluate(() => {
    editPick = { kind: 'edge', i: 0 };
    insertPoint();
    return editPoly;
  });
  expect(draft).toHaveLength(5);
  site.current();
  expect(await installCandidate(page)).toBe('activated');
  await expect(page.locator('#wizard')).toBeVisible();
  await expect(page.locator('#updateNotice')).toBeHidden();
  expect(await page.evaluate(() => [wizardPage, editPoly, editHistory.length])).toEqual([3, draft, 1]);
  await expect(page.locator('.version')).toHaveText(String(version));
  await page.tap('#wizardCancel');
  await expect(page.locator('#updateNotice')).toBeVisible();
  await offline(site, context);
  await page.tap('#updateApply');
  await expect(page.locator('.version')).toHaveText("45.1.2");
  expect(await page.evaluate(() => state)).toEqual(model);
  expect(await page.evaluate(() => caches.keys())).toContain('roomstudio-v45.1.2');
});

for (const fault of ['missing', 'mixed']) {
  test('RS-012 kurulum reddi sonrası çalışan V0.40 korunur ' + fault, async ({ page, site, context }) => {
    const model = await openPrevious(page, site);
    site.current(fault);
    expect(await installCandidate(page)).toBe('redundant');
    expect(await page.evaluate(() => caches.keys())).toEqual(['roomstudio-v40']);
    await offline(site, context);
    await page.reload();
    await expect(page.locator('.version')).toHaveText('40');
    expect(await page.evaluate(() => state)).toEqual(model);
    await page.tap('#welcomeNew');
    await expect(page.locator('#wizardNext')).toBeVisible();
  });
}

test('RS-004 manifest ve ilgisiz gezinmeler HTML kaydını değiştirmez', async ({ app, site, context }) => {
  await controlled(app);
  const cachedHTML = () => app.evaluate(async () => {
    const cache = await caches.open('roomstudio-v45.1.2');
    return (await cache.match('./index.html')).text();
  });
  const original = await cachedHTML();
  const tab = await context.newPage();
  await tab.goto(site.url + 'manifest.webmanifest');
  await tab.goto(site.url + 'roomstudio-icon-v6-192.png');
  expect(await cachedHTML()).toBe(original);
  await offline(site, context);
  await app.goto(site.url + 'index.html?source=test');
  await app.tap('#welcomeNew');
  await expect(app.locator('#wizardNext')).toBeVisible();
});
