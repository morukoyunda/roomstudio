const { test, expect } = require('./server');
const { readFile } = require('node:fs/promises');

async function example(page) {
  const model = await page.evaluate(() => { $('example').click(); return state; });
  expect(model.XZ).toHaveLength(2);
  return model;
}

test('B11 yenileme sonrasında kayıt', async ({ app }) => {
  const before = await example(app);
  await app.reload();
  expect(await app.evaluate(() => state)).toEqual(before);
});

test('B12 cm JSON indirme', async ({ app }) => {
  const before = await example(app);
  const download = app.waitForEvent('download');
  await app.evaluate(() => $('save').click());
  const file = await download;
  expect(file.suggestedFilename()).toBe('roomstudio.json');
  expect(JSON.parse(await readFile(await file.path(), 'utf8'))).toEqual({ unit: 'cm', planes: before });
});

test('B13 eski JSON açılı ve bağlantılı duvarları korur', async ({ app }) => {
  const wall = { start: 30, base: 5, offset: 10, length: 250, height: 280,
    thickness: 10, rotation: 36.87, fixed: false, snap: null };
  const planes = { XZ: [wall], YZ: [{ ...wall, rotation: 0, snap: { p: 'XZ', i: 0, end: 1 } }], XY: [] };
  await app.setInputFiles('#file', {
    name: 'legacy.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ unit: 'cm', planes })),
  });
  await expect(app.locator('#appWorkspace')).toBeVisible();
  expect(await app.evaluate(() => state)).toEqual(planes);
});

test('B17 RS-001 bozuk kayıt korunur', async ({ app }) => {
  await app.evaluate(() => localStorage.setItem('roomstudio.project', '{bad'));
  await app.reload();
  expect(await app.evaluate(() => localStorage.getItem('roomstudio.project'))).toBe('{bad');
});

test('B18 RS-002 eski sekme güncel kaydı ezemez', async ({ app, context, site }) => {
  const before = await example(app);
  const other = await context.newPage();
  await other.goto(site.url);
  expect(await other.evaluate(() => state)).toEqual(before);
  app.once('dialog', dialog => dialog.accept());
  await app.evaluate(() => $('clear').click());
  const stored = () => app.evaluate(() => JSON.parse(localStorage.getItem('roomstudio.project')));
  const latest = await stored();
  expect(latest).toEqual({ YZ: [], XZ: [], XY: [] });
  await other.evaluate(() => draw());
  expect(await stored()).toEqual(latest);
});
