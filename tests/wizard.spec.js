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
  await expect(app.locator("#roomTypes .roomArt")).toHaveCount(8);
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
  await app.tap("#propertiesTool");
  await expect(app.locator("input[value=bed]")).toHaveCount(0);
  await app.tap("#allItems");
  await app.tap("input[value=bed]");
  await app.tap("#closeItems");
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
    "createTool",
    "deleteTool",
    "menuFloor",
    "moveTool",
    "rotateTool",
    "objectProperties",
  ])
    await expect(app.locator("#" + id)).toBeHidden();
  await expect(app.locator("#appWorkspace")).toBeVisible();
  await app.tap("#propertiesTool");
  await app.tap("input[value=table]");
  await app.tap("#closeItems");
  await app.getByRole("button", { name: "Odayı tekrar düzenle" }).tap();
  expect(await app.evaluate(() => [editPoly, editHistory])).toEqual(draft);
  await app.tap("#editUndo");
  expect(await app.evaluate(() => editPoly[1][1])).toBe(0);
  await app.tap("#editRedo");
  await next(app);
  await app.tap("#propertiesTool");
  await expect(app.locator("input[value=table]")).toBeChecked();
  await app.tap("#closeItems");
  const model = await app.evaluate(async () => {
    await writes;
    return state;
  });
  expect(model.XY.some((w) => w.height === 0.5)).toBe(true);
  expect(model.roomType).toBe("study");
  expect(model.items).toEqual(["table"]);
  await app.reload();
  expect(await app.evaluate(() => state)).toEqual(model);
  await app.tap("#welcomeContinue");
  await app.tap("#returnRoom");
  expect(await app.evaluate(() => [editPoly, editHistory])).toEqual(draft);
  await next(app);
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

test("R02 çevrimdışı sekiz farklı illüstrasyon", async ({ app, site }) => {
  await app.waitForFunction(() => !!navigator.serviceWorker.controller);
  await site.disconnect();
  await app.reload();
  await app.tap("#welcomeNew");
  const offsets = await app.evaluate(async () => {
    const img = new Image();
    img.src = "./rooms.webp";
    await img.decode();
    return [...document.querySelectorAll(".roomArt")].map((el) => {
      const style = getComputedStyle(el);
      if (!style.backgroundImage.includes("rooms.webp") || el.clientWidth < 60)
        throw Error("Görsel yüklenmedi");
      return style.backgroundPosition;
    });
  });
  expect(new Set(offsets).size).toBe(8);
});

test("R03 girinti korunur, otomatik sığdırma ve araçlar", async ({ app }) => {
  await app.tap("#welcomeNew");
  await next(app);
  await next(app);
  await expect(app.locator("#sketchFit,#editColumn")).toHaveCount(0);
  const before = await app.evaluate(() => editPoly);
  await app.evaluate(() => {
    editPick = { kind: "edge", i: 0 };
    renderEditor();
  });
  await app.tap("#sketchTools");
  await app.tap("#editRecess");
  await app.tap("#editApply");
  const after = await app.evaluate(() => editPoly);
  expect(after.length).toBe(before.length + 4);
  expect(
    await app.evaluate(() => polyArea(editPoly) < polyArea(editBase)),
  ).toBe(true);
  await app.tap("#editUndo");
  expect(await app.evaluate(() => editPoly)).toEqual(before);
  await app.tap("#editRedo");
  expect(await app.evaluate(() => editPoly)).toEqual(after);
});

test("R04 v2 oda, öneriler, tüm liste ve v3 JSON geçmişi", async ({ app }) => {
  const legacy = await app.evaluate(() => ({
    schemaVersion: 2,
    unit: "cm",
    roomType: "kitchen",
    items: ["bed", "table"],
    planes: roomModel(roomSpec("u", 500, 400, 280, 10, 120, 100)),
  }));
  const load = (data) =>
    app.setInputFiles("#file", {
      name: "room.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(data)),
    });
  await load(legacy);
  await expect(app.locator("#returnRoom")).toBeVisible();
  await app.tap("#propertiesTool");
  await expect(app.locator("#chosen")).toContainText("Yatak");
  await expect(app.locator("input[value=table]")).toBeChecked();
  await app.tap("#allItems");
  await expect(app.locator("#itemChoices input")).toHaveCount(8);
  await expect(app.locator("input[value=bed]")).toBeChecked();
  await app.tap("input[value=lamp]");
  await app.tap("#closeItems");
  await app.evaluate(() => writes);
  const raw = await app.evaluate(() => storedRaw);
  await app.tap("#returnRoom");
  expect(
    await app.evaluate(() => [wizardPage, wizardShape, editPoly.length]),
  ).toEqual([3, "u", 8]);
  await app.evaluate(() => {
    editPick = { kind: "edge", i: 0 };
    insertPoint();
  });
  await app.tap("#editUndo");
  await next(app);
  await app.evaluate(() => writes);
  expect(
    await app.evaluate(() =>
      backupKeys().some((k) => localStorage.getItem(k) === storedRaw),
    ),
  ).toBe(false);
  expect(
    await app.evaluate(
      (raw) => backupKeys().some((k) => localStorage.getItem(k) === raw),
      raw,
    ),
  ).toBe(true);
  const file = await app.evaluate(() => JSON.parse(projectFile(state)));
  expect(file.planes).toEqual(legacy.planes);
  expect(file.schemaVersion).toBe(3);
  expect(file.items).toEqual(["bed", "table", "lamp"]);
  expect(file.sketch.redo).toHaveLength(1);
  app.once("dialog", (d) => d.accept());
  await load(file);
  await app.tap("#returnRoom");
  await app.tap("#editRedo");
  expect(await app.evaluate(() => editPoly.length)).toBe(9);
  await next(app);
  expect(await app.evaluate(() => state.items)).toEqual(file.items);
});

test("R04 kayıt ile eşleşmeyen plan reddedilir", async ({ app }) => {
  await app.tap("#welcomeNew");
  await next(app);
  await next(app);
  await next(app);
  await app.evaluate(() => writes);
  const before = await app.evaluate(() => storedRaw);
  await expect(
    app.evaluate(() => {
      const f = JSON.parse(projectFile(state));
      f.sketch.poly[1][0] += 10;
      return projectState(f);
    }),
  ).rejects.toThrow(/eşleşmiyor/);
  expect(await app.evaluate(() => localStorage.getItem(PROJECT_KEY))).toBe(
    before,
  );
});
