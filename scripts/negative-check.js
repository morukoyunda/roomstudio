// Exercise the same gate on copies. Never rewrite Playwright output.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const check = require('./release-check');
const [engine, exit] = process.argv.slice(2);
const original = JSON.parse(fs.readFileSync('test-results/results.json'));
delete process.env.GITHUB_STEP_SUMMARY;
for (const status of ['failed','skipped','empty']) {
  const copy = structuredClone(original);
  const first = copy.suites.flatMap(s => s.specs).find(s => s.title.startsWith('B01 '));
  assert(first);
  if (status === 'empty') copy.suites = [];
  else first.tests[0].results[0].status = status;
  assert.throws(() => check(copy,engine,Number(exit)),status==='empty' ? /Missing:/ : /Blocking: .*B01/);
  console.log('Negative control blocked:',status);
}
