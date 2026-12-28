// Chromium control for B09. Keep the original one-move case in editor.spec.js.
const { test } = require('./server');
const { dragAndUndo } = require('./drag');

test('Birden fazla dokunma hareketi sonrası hemen Geri Al', async ({ app, browserName }) => {
  await dragAndUndo(app, browserName, 6);
});
