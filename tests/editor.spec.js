const { dragAndUndo } = require('./drag');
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
      if(i===4){
        await expect(app.locator('#propertiesTool')).toBeInViewport({ratio:1});
        await app.tap('#propertiesTool');
        await expect(app.locator('#itemsPanel')).toBeVisible();
        await app.tap('#closeItems');
        continue;
      }
      if (i === 2 && id === 'B03') {
        const plan = app.locator('#wizardPreview path').first();
        for (const size of [{ width: height, height: width }, { width, height }]) {
          await app.setViewportSize(size);
          await expect.poll(() => app.locator("#wizardPreview").evaluate(svg =>
            Math.abs(svg.viewBox.baseVal.width - svg.getBoundingClientRect().width))).toBeLessThan(1);
          // Rotation replaces the SVG path between locator resolution and layout.
          // A detached path must fail this sample, never satisfy the size check.
          await expect.poll(async () => (await plan.boundingBox())?.height ?? 0).toBeGreaterThan(size.height * 0.16);
          await expect(next).toBeInViewport({ ratio: 1 });
        }
        // Simulate an inconsistent iOS offset after returning to portrait.
        await app.evaluate(() => {
          Object.defineProperty(visualViewport, 'offsetTop', { configurable: true, value: 96 });
          visualViewport.dispatchEvent(new Event('scroll'));
        });
        for (const button of [app.locator('#wizardBack'), next]) {
          await expect(button).toBeInViewport({ ratio: 1 });
          await button.tap({ trial: true });
        }
        await app.evaluate(() => {
          delete visualViewport.offsetTop;
          visualViewport.dispatchEvent(new Event('scroll'));
        });
      }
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
  await stage(app, 4);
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
  await dragAndUndo(app, browserName, 1);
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
  await stage(page, 4);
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
  await expect(app.locator('#repairDialog .hint')).toContainText('3 geçerli seçenek');
});
