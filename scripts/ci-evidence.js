// Keep a compact result on the check even when artifact downloads are unavailable.
const report = require('../test-results/results.json');
const cases = require('../tests/release-cases.json');
const {expected,unexpected,skipped,flaky} = report.stats;
console.log('::notice::'+JSON.stringify({expected,unexpected,skipped,flaky}));
for (const suite of report.suites) {
  for (const spec of suite.specs.filter(s=>!s.ok)) {
    const key = suite.file+' / '+spec.title;
    const error = spec.tests[0]?.results[0]?.error;
    const detail = String(error?.message || 'No result').replace(/\x1b\[[0-9;]*m/g,'')
      .replace(/[\r\n]+/g,' ').slice(0,350);
    console.log('::warning::'+(cases[key]+' '+key+' '+detail).replace(/%/g,'%25'));
  }
}
