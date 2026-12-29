const fs = require('node:fs');
const assert = require('node:assert/strict');
const cases = require('../tests/release-cases.json');

function check(report, engine, exit) {
  assert(['chromium','webkit'].includes(engine));
  assert.deepEqual(report.errors, []);
  const remaining = new Set(Object.keys(cases));
  assert.equal(remaining.size,38);
  const rows = [];
  for (const suite of report.suites) {
    assert(!suite.suites?.length, 'Unclassified nested suite');
    for (const spec of suite.specs) {
      const key = suite.file+' / '+spec.title;
      assert(remaining.delete(key), 'Duplicate or unknown '+key);
      assert.equal(spec.tests.length,1,key);
      const t = spec.tests[0];
      assert.equal(t.projectName,engine,key);
      assert.equal(t.expectedStatus,'passed',key);
      assert.equal(t.results.length,1,key);
      const result = t.results[0];
      const category = cases[key];
      assert(['required','known','historical'].includes(category));
      if (category !== 'required' && result.status === 'failed') {
        const signature = {
          B09: /Undo did not restore the dragged polygon/,
          B16: /locator\('#wizard'\)[\s\S]*Received: hidden/,
          B22: /Geometri parçası 1 cm sınırının altında/,
        }[spec.title.slice(0,3)];
        assert(signature && signature.test(result.error?.stack), 'New failure in '+key);
      }
      rows.push({key, category, status:result.status});
    }
  }
  assert.equal(remaining.size,0,'Missing: '+[...remaining].join(', '));
  assert.equal(rows.filter(r=>r.category==='required').length,35);
  assert.equal(report.stats.skipped,0);
  assert.equal(report.stats.flaky,0);
  assert.equal(report.stats.expected+report.stats.unexpected,38);
  const failures = rows.filter(r=>r.status!=='passed');
  const blocking = failures.filter(r=>r.category==='required'||r.status!=='failed');
  const summary = ['### '+engine+' — '+(38-failures.length)+'/38',
    ...rows.filter(r=>r.category!=='required'||r.status!=='passed')
      .map(r=>'- '+r.category+' · '+r.status+' · '+r.key),
    'B22 / RS-008: V0.42 açık geometri kusuru. B09: fiziksel kabul gerekli.'].join('\n')+'\n';
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary);
  assert.equal(blocking.length,0,'Blocking: '+blocking.map(r=>r.key).join(', '));
  assert.equal(exit,failures.length?1:0,'Unexpected runner exit');
}
if (require.main===module) {
  const [engine,exit] = process.argv.slice(2);
  check(JSON.parse(fs.readFileSync('test-results/results.json')),engine,Number(exit));
}
module.exports = check;
