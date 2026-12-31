const { test: base, expect } = require('@playwright/test');
const { createServer, get } = require('node:http');
const { readFileSync } = require('node:fs');
const { execFileSync } = require('node:child_process');

const old = '50604d6a6bd5c4e0212770ca02215c0ae2d80392';
const v40 = 'ec00d969fdc8a9caaa37185479577c58df80e64f';
const types = { css:'text/css', html: 'text/html; charset=utf-8', js: 'text/javascript', svg: 'image/svg+xml',
  png: 'image/png', webmanifest: 'application/manifest+json', webp: 'image/webp' };

// Unique origin per test. Upgrade only changes the files served, never the checkout.
const test = base.extend({
  site: async ({}, use) => {
    let legacy, fault;
    const server = createServer((req, res) => {
      const path = req.url.split('?')[0];
      const file = path === '/roomstudio/' ? 'index.html' : path.slice('/roomstudio/'.length);
      if (!path.startsWith('/roomstudio/') ||
          !/^(furniture\.js|families\.js|kitchen\.js|joinery\.js|unit-tools\.js|furniture-view\.js|layout\.js|visualization\.js|technical\.js|interior\.js|features\.js|parametric\.js|rooms\.webp|theme\.css|wizard\.js|geometry\.js|project\.js|storage\.js|history-buttons\.js|index\.html|sw\.js|manifest\.webmanifest|icon\.svg|roomstudio-[\w-]+\.(png|webp))$/.test(file)) {
        return res.writeHead(404).end();
      }
      if (fault === 'missing' && file === 'icon.svg') return res.writeHead(503).end();
      const body = fault === 'mixed' && file === 'index.html'
        ? execFileSync('git', ['show', v40 + ':index.html'])
        : legacy?.[file] ?? readFileSync(require('node:path').join(process.env.ROOMSTUDIO_SITE || '.', file));
      res.writeHead(200, { 'Content-Type': types[file.split('.').pop()], 'Cache-Control': 'no-store' });
      res.end(body);
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const url = 'http://127.0.0.1:' + server.address().port + '/roomstudio/';
    try {
      await use({
        url,
        async disconnect() {
          const closed = new Promise(resolve => server.close(resolve));
          server.closeAllConnections();
          await closed;
          // An independent client must be unable to obtain the document.
          const code = await new Promise((resolve, reject) => {
            get(url, { agent: false }, res => {
              res.resume();
              reject(Error('Test origin still reachable'));
            }).once('error', error => resolve(error.code));
          });
          expect(code).toBe('ECONNREFUSED');
        },
        previous(version = 39) {
          const revision = version==='45.1.1'?'53fcf7c024d4342860847d04035270ad5a38fff6':version==='45.1'?'c579e1874f657e1e17b36a96c91433a53f1791ed':version==='45.0.1'?'b09602d89c6be598b7247520df4c490153e1bfbb':version===45?"bbd11d59d13d43973219e1889414d808625ad6a4":version===44?'32b439ef0d24bb8e07d3f8733af2cb21af5c16ca':version==='43.2'?'f88536b27efa2967d962f08081d504231df24a75':version === '43.1' ? '113b10fa7f58a7f543a7883120b75ff074b1290f' : version === 43 ? "17b35d0cf8320bedb64ca5f3e36ce0249dd6626d" : version === 42 ? "f26f61545ac6c7da34842f19466b326e8c92db44" : version === 39 ? old : version === 41 ? "63fea1d0a2c1fcfdbe533fd64c73d91752b36184" : v40;
          legacy = Object.fromEntries((version==='45.1.1'||version===45||version==='45.0.1'||version==='45.1'?[...(version==='45.1.1'?['unit-tools.js']:[]),...(['45.1.1','45.1'].includes(version)?['kitchen.js','joinery.js']:[]),...(version===45?[]:['technical.js','visualization.js']),'index.html','sw.js','geometry.js','parametric.js','features.js','history-buttons.js','storage.js','project.js','wizard.js','manifest.webmanifest','theme.css','rooms.webp','furniture.js','families.js','furniture-view.js','layout.js','interior.js']:version===44?['index.html','sw.js','geometry.js','parametric.js','features.js','history-buttons.js','storage.js','project.js','wizard.js','manifest.webmanifest','theme.css','rooms.webp']:['43.1','43.2'].includes(version) ? ['index.html','sw.js','geometry.js','history-buttons.js','storage.js','project.js','wizard.js','manifest.webmanifest','theme.css','rooms.webp'] : version === 43 ? ["index.html","sw.js","geometry.js","history-buttons.js","storage.js","project.js","wizard.js","manifest.webmanifest"] : version === 42 ? ["index.html","sw.js","geometry.js","history-buttons.js","storage.js","project.js","manifest.webmanifest"] : ["index.html","sw.js","manifest.webmanifest"]).map(file =>
            [file, execFileSync('git', ['show', revision + ':' + file])]));
        },
        current(simulate) { legacy = undefined; fault = simulate; },
      });
    } finally {
      if (server.listening) {
        server.close();
        server.closeAllConnections();
      }
    }
  },
  app: async ({ page, site }, use) => {
    await page.goto(site.url);
    await page.check('#introNever');
    await page.tap('#introSkip');
    await expect(page.locator('#intro')).toBeHidden();
    await use(page);
  },
});
module.exports = { test, expect };
