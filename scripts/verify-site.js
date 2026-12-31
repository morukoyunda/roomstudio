const fs = require('node:fs');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');

const assets = ['index.html','geometry.js','furniture.js','families.js','kitchen.js','joinery.js','unit-tools.js','furniture-view.js','layout.js','interior.js','visualization.js','technical.js','parametric.js','features.js','theme.css','rooms.webp','wizard.js','project.js','storage.js','history-buttons.js','manifest.webmanifest','icon.svg','roomstudio-hero-v36.webp',
  ...[180,192,512].map(n => 'roomstudio-icon-v6-' + n + '.png')];
const files = [...assets, 'sw.js'].sort();
const dir = process.argv[2];
assert(dir, 'Specify a staging directory');
const commit = execFileSync('git', ['rev-parse','HEAD'], {encoding:'utf8'}).trim();
assert.equal(commit, process.env.GITHUB_SHA || commit);
if (process.argv[3] === '--stage') {
  fs.mkdirSync(dir);
  for (const file of files) fs.writeFileSync(dir+'/'+file, execFileSync('git',['show',commit+':'+file]));
}
assert.deepEqual(fs.readdirSync(dir).sort(), files);
const read = file => fs.readFileSync(dir+'/'+file);
const html = read('index.html').toString();
const worker = read('sw.js').toString();
const version = html.match(/<span class="version">(\d+(?:\.\d+)*)<\/span>/)?.[1];
assert.equal(version,'45.1.2','Unexpected release candidate');
assert.equal(worker.match(/const CACHE = 'roomstudio-v(\d+(?:\.\d+)*)'/)?.[1],version);
const digests = JSON.parse(worker.match(/const DIGESTS = (\{[^}]*\});/)[1]);
assert.deepEqual(Object.keys(digests).sort(), assets.sort());
for (const file of files) {
  assert(fs.lstatSync(dir+'/'+file).isFile());
  const body = read(file);
  assert(body.equals(execFileSync('git',['show',commit+':'+file])),file+' differs from commit');
  if (file !== 'sw.js') assert.equal(createHash('sha256').update(body).digest('hex'),digests[file],file);
}
console.log('Verified',commit,'V0.'+version,files.length,'files');
