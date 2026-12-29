const { test, expect } = require('./server');

test('B20 analitik alan, sınır ve iki zemin üretim yolu', async ({ app }) => {
  const areas = await app.evaluate(() => ['rect', 'l', 'u'].map(shape => {
    const s = roomSpec(shape, 400, 300, 280, 10, 120, 100);
    return [s.area, polyArea(s.poly), ...[false, true].map(edited =>
      roomModel({ ...s, edited }).XY.reduce((sum, w) =>
        sum + w.length * w.height * (w.footprint ? polyArea(w.footprint) : 1), 0))];
  }));
  areas.forEach((row, i) => row.forEach(area => expect(area).toBeCloseTo(i ? 108000 : 120000, 6)));
});

test('B21 pozitif alanlı kesişen sınır reddedilir', async ({ app }) => {
  await expect(app.evaluate(() => validatePoly([[0,0],[400,300],[0,300],[300,0]])))
    .rejects.toThrow(/Duvarlar kesişiyor/);
});

test('B22 RS-008 yarım cm seviye farkında alan korunur', async ({ app }) => {
  const area = await app.evaluate(() => {
    const poly = validatePoly([[0,0],[400,0.5],[400,300],[0,300]]);
    return editedRoomModel({ poly, H: 280, T: 10 }).XY.reduce((sum, w) =>
      sum + w.length * w.height * polyArea(w.footprint), 0);
  });
  expect(area).toBeCloseTo(119900, 6);
});
