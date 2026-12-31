// Refresh integrity metadata after changing the static shell. No runtime build.
const { readFileSync, writeFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
const files = ['index.html','geometry.js','furniture.js','families.js','kitchen.js','joinery.js','unit-tools.js','furniture-view.js','layout.js','interior.js','visualization.js','technical.js','parametric.js','features.js','theme.css','rooms.webp','wizard.js','project.js','storage.js','history-buttons.js', 'manifest.webmanifest', 'icon.svg', 'roomstudio-hero-v36.webp',
  ...[180, 192, 512].map(size => 'roomstudio-icon-v6-' + size + '.png')];
const digests = Object.fromEntries(files.map(file =>
  [file, createHash('sha256').update(readFileSync(file)).digest('hex')]));
const sw = readFileSync('sw.js', 'utf8');
const block = /const DIGESTS = \{[^}]*\};/;
if (!block.test(sw)) throw Error('sw.js integrity block missing');
writeFileSync('sw.js', sw.replace(block, 'const DIGESTS = ' + JSON.stringify(digests, null, 2) + ';'));
