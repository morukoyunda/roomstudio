const { test: base, expect } = require('@playwright/test');
const { createServer } = require('node:http');
const { readFileSync } = require('node:fs');
const { execFileSync } = require('node:child_process');

const old = '50604d6a6bd5c4e0212770ca02215c0ae2d80392';
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', svg: 'image/svg+xml',
  png: 'image/png', webmanifest: 'application/manifest+json', webp: 'image/webp' };

// Unique origin per test. Upgrade only changes the files served, never the checkout.
const test = base.extend({
  site: async ({}, use) => {
    let legacy;
    const server = createServer((req, res) => {
      const path = req.url.split('?')[0];
      const file = path === '/roomstudio/' ? 'index.html' : path.slice('/roomstudio/'.length);
      if (!path.startsWith('/roomstudio/') ||
          !/^(index\.html|sw\.js|manifest\.webmanifest|icon\.svg|roomstudio-[\w-]+\.(png|webp))$/.test(file)) {
        return res.writeHead(404).end();
      }
      const body = legacy?.[file] ?? readFileSync(file);
      res.writeHead(200, { 'Content-Type': types[file.split('.').pop()], 'Cache-Control': 'no-store' });
      res.end(body);
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    try {
      await use({
        url: 'http://127.0.0.1:' + server.address().port + '/roomstudio/',
        previous() {
          legacy = Object.fromEntries(['index.html', 'sw.js'].map(file =>
            [file, execFileSync('git', ['show', old + ':' + file])]));
        },
        current() { legacy = undefined; },
      });
    } finally {
      server.close();
      server.closeAllConnections();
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
