const { test, expect } = require('./server');
const { readFile } = require('node:fs/promises');

async function example(page) {
  const model = await page.evaluate(() => { $('example').click(); return state; });
  await page.evaluate(() => writes);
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
  expect(JSON.parse(await readFile(await file.path(), 'utf8'))).toEqual({ schemaVersion: 2, roomType: null, items: [], unit: 'cm', planes: before });
  app.once("dialog", dialog => dialog.accept());
  await app.evaluate(() => { $("clear").click(); });
  expect(await app.evaluate(() => boxes().length)).toBe(0);
  await app.setInputFiles("#file",{name:"roundtrip.json",mimeType:"application/json",buffer:await readFile(await file.path())});
  await expect.poll(() => app.evaluate(() => state)).toEqual(before);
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
  await app.evaluate(() => writes);
  const stored = () => app.evaluate(() => JSON.parse(localStorage.getItem('roomstudio.project')));
  const latest = await stored();
  expect(latest).toEqual({ YZ: [], XZ: [], XY: [] });
  await other.evaluate(() => draw());
  expect(await stored()).toEqual(latest);
});

async function download(app, selector) {
  const file = app.waitForEvent('download');
  await app.click(selector);
  return readFile(await (await file).path(), 'utf8');
}

test('RS-001 bilinmeyen alanlar korunur, kurtarma onay ve yedek gerektirir', async ({ app }) => {
  const raw = '{"XZ":[],"YZ":[],"XY":[],"future":42}';
  await app.evaluate(value => localStorage.setItem(PROJECT_KEY, value), raw);
  await app.reload();
  const model = await example(app);
  await app.click('#storageStatus');
  expect(await download(app, '#originalDownload')).toBe(raw);
  expect(await app.evaluate(() => localStorage.getItem(PROJECT_KEY))).toBe(raw);
  app.once('dialog', dialog => dialog.accept());
  await app.click('#recoverModel');
  await expect(app.locator('#storageDialog')).toBeHidden();
  expect(await app.evaluate(() => localStorage.getItem(backupKeys()[0]))).toBe(raw);
  await app.reload();
  expect(await app.evaluate(() => state)).toEqual(model);
});

test('RS-002 eşzamanlı yazarlar iki tasarımı da korur', async ({ app, context, site }) => {
  const other = await context.newPage();
  await other.goto(site.url);
  // Hold the actual origin lock until both tabs have edited the same baseline.
  await app.evaluate(() => new Promise(ready => {
    navigator.locks.request(PROJECT_KEY, () => new Promise(release => {
      window.unlockTest = release;
      ready();
    }));
  }));
  await Promise.all([app, other].map((tab, i) => tab.evaluate(length => {
    state.XZ.push({ ...def('XZ', 0), length });
    draw();
  }, 310 + i)));
  expect(await app.evaluate(() => localStorage.getItem(PROJECT_KEY))).toBeNull();
  await app.evaluate(() => window.unlockTest());
  await Promise.all([app, other].map(tab => tab.evaluate(() => writes)));
  // Chromium replicates localStorage between renderer processes asynchronously.
  await expect.poll(() => app.evaluate(() => [
    JSON.parse(localStorage.getItem(PROJECT_KEY))?.XZ[0].length,
    ...backupKeys().map(k => JSON.parse(localStorage.getItem(k)).planes.XZ[0].length),
  ].sort())).toEqual([310, 311]);
  const conflict = await app.evaluate(() => !!backupKey) ? app : other;
  await expect(conflict.locator('#storageStatus')).toContainText('Çakışma');
});

test('RS-014 salt çizim kaydetmez', async ({ app }) => {
  await example(app);
  const count = await app.evaluate(async () => {
    let n = 0;
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (key === PROJECT_KEY) n++;
      return set.call(this, key, value);
    };
    draw();
    draw();
    await writes;
    return n;
  });
  expect(count).toBe(0);
});

for (const error of ['QuotaExceededError', 'SecurityError']) {
  test('RS-003 uyarı ve JSON kurtarma ' + error, async ({ page, site }) => {
    await page.addInitScript(name => {
      if (name === 'SecurityError') {
        Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('', name); } });
      } else {
        const set = Storage.prototype.setItem;
        Storage.prototype.setItem = function(key, value) {
          if (key === 'roomstudio.project') throw new DOMException('', name);
          return set.call(this, key, value);
        };
      }
    }, error);
    await page.goto(site.url);
    await page.tap('#introSkip');
    const model = await example(page);
    await expect(page.locator('#storageStatus')).toContainText(
      error === 'SecurityError' ? 'erişilemiyor' : 'Alan dolu');
    await page.click('#storageStatus');
    expect(JSON.parse(await download(page, '#modelDownload'))).toEqual({ schemaVersion: 2, roomType: null, items: [], unit: 'cm', planes: model });
  });
}

test('RS-001 bozuk kayıt varken yeni oda ve kurtarma erişilebilir', async ({ app }) => {
  await app.evaluate(() => localStorage.setItem(PROJECT_KEY, '{broken'));
  await app.reload();
  await app.tap('#welcomeNew');
  await expect(app.locator('#storageStatus')).toBeHidden();
  for (let i = 0; i < 4; i++) await app.tap('#wizardNext');
  await app.tap('#storageStatus');
  expect(JSON.parse(await download(app, '#modelDownload')).planes.XY).toHaveLength(1);
  expect(await download(app, '#originalDownload')).toBe('{broken');
  expect(await app.evaluate(() => localStorage.getItem(PROJECT_KEY))).toBe('{broken');
});

test('Şema geçişi özgün veriyi korur', async ({ app }) => {
  const raw = JSON.stringify({YZ:[], XZ:[{offset:0,start:0,base:0,length:300,height:280,thickness:10}], XY:[]});
  await app.evaluate(raw => localStorage.setItem(PROJECT_KEY,raw), raw);
  await app.reload();
  expect(await app.evaluate(() => localStorage.getItem(PROJECT_KEY))).toBe(raw);
  await app.evaluate(async () => {state.XZ[0].length=301;draw();await writes});
  expect(await app.evaluate(() => localStorage.getItem(backupKeys()[0]))).toBe(raw);
  await app.reload();
  expect(await app.evaluate(() => state.XZ[0].length)).toBe(301);
  for (const extra of [{schemaVersion:2},{room:{}},{schemaVersion:null}]) {
    await expect(app.evaluate(extra => migrateProject({unit:'cm',planes:state,...extra}),extra)).rejects.toThrow();
  }
});

test('Yarım cm zemin JSON ve yerel kayıt', async ({ app }) => {
  const areas = await app.evaluate(async () => {
    const poly = [[0,0],[400,0.5],[400,300],[0,299.5]];
    state = editedRoomModel({poly,H:280,T:10});
    draw();
    await writes;
    return [state, migrateProject(JSON.parse(projectFile(state))).planes, readLocal(localStorage.getItem(PROJECT_KEY))]
      .map(model => model.XY.reduce((a,w)=>a+w.length*w.height*polyArea(w.footprint),0));
  });
  for (const area of areas) expect(area).toBeCloseTo(119800,6);
});
