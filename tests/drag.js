const { expect } = require('./server');

async function dragAndUndo(app, browserName, steps) {
  await app.tap('#welcomeNew');
  await app.tap('#wizardNext');
  await app.tap('#wizardNext');
  const initial = await app.evaluate(() => editPoly);
  const corner = app.locator('#wizardPreview [data-corner="0"]');
  await expect(corner).toBeVisible();
  const rect = await corner.boundingBox();
  const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
  if (browserName === 'chromium') {
    const session = await app.context().newCDPSession(app);
    const send = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints });
    await send('touchStart', [{ x, y }]);
    for (let step = 1; step <= steps; step++) {
      // Pace only intermediate samples (~25 Hz) instead of using CDP transport
      // speed. B09 still sends a single move. Never delay Undo after touchEnd.
      if (step > 1) await app.waitForTimeout(40);
      const delta = 30 * step / steps;
      await send('touchMove', [{ x: x + delta, y: y + delta }]);
    }
    await send('touchEnd', []);
  } else {
    await app.mouse.move(x, y);
    await app.mouse.down();
    await app.mouse.move(x + 30, y + 30, { steps: steps === 1 ? 5 : 18 });
    await app.mouse.up();
  }
  await expect.poll(() => app.evaluate(() => editHistory.length)).toBe(1);
  const moved = await app.evaluate(() => editPoly);
  expect(moved[0]).not.toEqual(initial[0]);
  expect(moved.slice(1)).toEqual(initial.slice(1));
  await app.tap('#editUndo');
  await expect.poll(() => app.evaluate(() => editPoly), {
    message: 'Undo did not restore the dragged polygon',
  }).toEqual(initial);
  await app.tap("#editRedo");
  await expect.poll(() => app.evaluate(() => editPoly)).toEqual(moved);
}

module.exports = { dragAndUndo };
