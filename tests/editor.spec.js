const { test, expect } = require('./server');

async function stage(page, number) {
  await page.tap('#welcomeNew');
  for (let i = 1; i < number; i++) await page.tap('#wizardNext');
}

test('B01 açılış', async ({ page, site }) => {
  await page.goto(site.url);
  await expect(page).toHaveTitle('RoomStudio');
  await expect(page.locator('#introSkip')).toBeVisible();
});

test('B02 tanıtımı atlama tercihi', async ({ app }) => {
  await app.reload();
  await expect(app.locator('#intro')).toBeHidden();
  await expect(app.locator('#welcomeNew')).toBeVisible();
});

for (const [id, width, height] of [['B03', 375, 667], ['B04', 667, 375]]) {
  test(id + ' dört aşama ' + width + 'x' + height, async ({ app }) => {
    await app.setViewportSize({ width, height });
    await stage(app, 1);
    const next = app.locator('#wizardNext');
    for (let i = 1; i <= 4; i++) {
      expect(await app.evaluate(() => wizardPage)).toBe(i);
      await expect(next).toBeInViewport({ ratio: 1 });
      await next.tap();
    }
    await expect(app.locator('#appWorkspace')).toBeVisible();
  });
}

test('B05 sıfır genişlik engellenir', async ({ app }) => {
  await stage(app, 2);
  await app.fill('#roomW', '0');
  await expect(app.locator('#wizardNext')).toBeDisabled();
  await expect(app.locator('#wizardError')).not.toBeEmpty();
});

test('B06 ölçü düzeltildiğinde devam', async ({ app }) => {
  await stage(app, 2);
  await app.fill('#roomW', '-1');
  await expect(app.locator('#wizardNext')).toBeDisabled();
  await app.fill('#roomW', '410');
  await app.tap('#wizardNext');
  expect(await app.evaluate(() => editPoly[1][0])).toBe(410);
});

test('B07 dört duvar ve zemin', async ({ app }) => {
  await app.setViewportSize({ width: 412, height: 915 });
  await stage(app, 5);
  expect(await app.evaluate(() => [state.XZ.length + state.YZ.length, state.XY.length])).toEqual([4, 1]);
});

test('B08 köşe ekle, geri al, yinele', async ({ app }) => {
  await stage(app, 3);
  const polygon = () => app.evaluate(() => editPoly);
  const initial = await polygon();
  await app.evaluate(() => { editPick = { kind: 'edge', i: 0 }; insertPoint(); });
  const changed = await polygon();
  expect(changed).toHaveLength(5);
  await app.tap('#editUndo');
  await expect.poll(polygon).toEqual(initial);
  await app.tap('#editRedo');
  await expect.poll(polygon).toEqual(changed);
});

test('B09 köşe sürükleme ve geri alma', async ({ app, browserName }) => {
  await stage(app, 3);
  const initial = await app.evaluate(() => editPoly);
  const corner = app.locator('#wizardPreview [data-corner="0"]');
  await expect(corner).toBeVisible();
  const rect = await corner.boundingBox();
  const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
  if (browserName === 'chromium') {
    const session = await app.context().newCDPSession(app);
    for (const [type, touchPoints] of [
      ['touchStart', [{ x, y }]], ['touchMove', [{ x: x + 30, y: y + 30 }]], ['touchEnd', []],
    ]) await session.send('Input.dispatchTouchEvent', { type, touchPoints });
  } else {
    await app.mouse.move(x, y);
    await app.mouse.down();
    await app.mouse.move(x + 30, y + 30, { steps: 5 });
    await app.mouse.up();
  }
  await expect.poll(() => app.evaluate(() => editHistory.length)).toBe(1);
  const moved = await app.evaluate(() => editPoly);
  expect(moved[0]).not.toEqual(initial[0]);
  expect(moved.slice(1)).toEqual(initial.slice(1));
  await app.tap('#editUndo');
  await expect.poll(() => app.evaluate(() => editPoly)).toEqual(initial);
});

test('B10 WebGL yoksa 2D plan', async ({ page, site }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      return type === 'webgl' ? null : original.call(this, type, ...args);
    };
  });
  await page.goto(site.url);
  await page.tap('#introSkip');
  await stage(page, 5);
  expect(await page.evaluate(() => [currentView, boxes().length])).toEqual(['plan', 5]);
});

test('Snap yakalama, tutma ve bırakma', async ({ app }) => {
  await stage(app, 3);
  expect(await app.evaluate(() => {
    const snap = (x, previous) => orthogonalCandidate(editPoly, 0, x, 80, 2, previous);
    const first = snap(5);
    return [first, snap(8, first.axes), snap(8.1, first.axes), snap(6)].map(s => s.p[0]);
  })).toEqual([0, 0, 8.1, 6]);
});

test('RS-017 onarım metni seçenek sayısına uyar', async ({ app }) => {
  await stage(app, 3);
  await app.evaluate(() => {
    editPoly = roomPolygon('l', 400, 300, 120, 100);
    editPick = { kind: 'edge', i: 1 };
    deleteSelection();
  });
  await expect(app.locator('#repairOptions button')).toHaveCount(3);
  await expect(app.locator('#repairDialog .hint')).not.toContainText('İki geçerli seçenek');
});
