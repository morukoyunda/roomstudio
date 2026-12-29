const { test, expect } = require("./server");
const next = (page) => page.tap("#wizardNext");

test("V43 sekiz oda türü ve serbest eşya seçimi", async ({ app }) => {
  await app.tap("#welcomeNew");
  const names = [
    "Salon",
    "Oturma odası",
    "Yatak odası",
    "Mutfak",
    "Çalışma odası",
    "Banyo",
    "Yemek odası",
    "Serbest tasarım",
  ];
  await expect(app.locator("#roomTypes button span")).toHaveText(names);
  await expect(app.locator("#roomTypes svg")).toHaveCount(8);
  for (const name of names) {
    await app.getByRole("button", { name, exact: true }).tap();
    await expect(app.locator("#roomTypes [aria-pressed=true]")).toHaveText(
      name,
    );
  }
  await app.tap("[data-room=bathroom]");
  await next(app);
  await app.tap("#shapeL");
  await app.fill("#roomW", "465");
  await app.tap("#wizardBack");
  await expect(app.locator("[data-room=bathroom]")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await next(app);
  await expect(app.locator("#roomW")).toHaveValue("465");
  await expect(app.locator("#shapeL")).toHaveAttribute("aria-pressed", "true");
  await next(app);
  expect(await app.evaluate(() => editPoly.length)).toBe(6);
  await next(app);
  await app.tap("input[value=bed]");
  await next(app);
  await app.evaluate(() => writes);
  await app.reload();
  expect(await app.evaluate(() => [state.roomType, state.items])).toEqual([
    "bathroom",
    ["bed"],
  ]);
});

test("V43 taslak, geçmiş ve liste çevrimdışı korunur", async ({
  app,
  site,
}) => {
  await app.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await app.waitForFunction(() => !!navigator.serviceWorker.controller);
  await site.disconnect();
  await app.reload();
  await app.tap("#welcomeNew");
  await app.tap("[data-room=study]");
  await next(app);
  await next(app);
  const draft = await app.evaluate(() => {
    commitSketch([
      [0, 0],
      [400, 0.5],
      [400, 500],
      [0, 500],
    ]);
    return [editPoly, editHistory];
  });
  await next(app);
  for (const id of [
    "wizardPreviewWrap",
    "wizardShapes",
    "roomEditor",
    "appWorkspace",
  ])
    await expect(app.locator("#" + id)).toBeHidden();
  await app.tap("input[value=table]");
  await app.getByRole("button", { name: "Odayı düzenle" }).tap();
  expect(await app.evaluate(() => [editPoly, editHistory])).toEqual(draft);
  await app.tap("#editUndo");
  expect(await app.evaluate(() => editPoly[1][1])).toBe(0);
  await app.tap("#editRedo");
  await next(app);
  await expect(app.locator("input[value=table]")).toBeChecked();
  await next(app);
  const model = await app.evaluate(async () => {
    await writes;
    return state;
  });
  expect(model.XY.some((w) => w.height === 0.5)).toBe(true);
  expect(model.roomType).toBe("study");
  expect(model.items).toEqual(["table"]);
  await app.reload();
  expect(await app.evaluate(() => state)).toEqual(model);
  expect(
    await app.evaluate(() => projectState(JSON.parse(projectFile(state)))),
  ).toEqual(model);
});

test("V43 v1 içe aktarım ve desteklenmeyen geometri koruması", async ({
  app,
}) => {
  const file = await app.evaluate(() => {
    const planes = editedRoomModel({
      poly: [
        [0, 0],
        [400, 0.5],
        [400, 300],
        [0, 300],
      ],
      H: 280,
      T: 10,
    });
    return { schemaVersion: 1, unit: "cm", planes };
  });
  const load = (data) =>
    app.setInputFiles("#file", {
      name: "old.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(data)),
    });
  await load(file);
  await expect.poll(() => app.evaluate(() => state)).toEqual(file.planes);
  const original = await app.evaluate(async () => {
    await writes;
    return localStorage.getItem(PROJECT_KEY);
  });
  const bad = structuredClone(file);
  bad.planes.XY[0].unsupportedBoundary = [0, 1];
  const dialog = app.waitForEvent("dialog");
  const importing = load(bad);
  const warning = await dialog;
  expect(warning.message()).toContain("Geçersiz proje");
  await warning.accept();
  await importing;
  expect(await app.evaluate(() => state)).toEqual(file.planes);
  expect(await app.evaluate(() => localStorage.getItem(PROJECT_KEY))).toBe(
    original,
  );
});
