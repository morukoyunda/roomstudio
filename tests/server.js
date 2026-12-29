const { test: base, expect } = require('@playwright/test');
const { createServer, get } = require('node:http');
const { readFileSync } = require('node:fs');
const { execFileSync } = require('node:child_process');

const old = '50604d6a6bd5c4e0212770ca02215c0ae2d80392';
const v40 = 'ec00d969fdc8a9caaa37185479577c58df80e64f';
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', svg: 'image/svg+xml',
  png: 'image/png', webmanifest: 'application/manifest+json', webp: 'image/webp' };

// Unique origin per test. Upgrade only changes the files served, never the checkout.
const test = base.extend({
  site: async ({}, use) => {
    let legacy, fault;
    const server = createServer((req, res) => {
      const path = req.url.split('?')[0];
      const file = path === '/roomstudio/' ? 'index.html' : path.slice('/roomstudio/'.length);
      if (!path.startsWith('/roomstudio/') ||
          !/^(wizard\.js|geometry\.js|project\.js|storage\.js|history-buttons\.js|index\.html|sw\.js|manifest\.webmanifest|icon\.svg|roomstudio-[\w-]+\.(png|webp))$/.test(file)) {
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
          const revision = version === 42 ? "f26f61545ac6c7da34842f19466b326e8c92db44" : version === 39 ? old : version === 41 ? "63fea1d0a2c1fcfdbe533fd64c73d91752b36184" : v40;
          legacy = Object.fromEntries((version === 42 ? ["index.html","sw.js","geometry.js","history-buttons.js","storage.js","project.js"] : ["index.html","sw.js"]).map(file =>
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
