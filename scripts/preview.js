// Generate a new directory from an already verified release package.
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
const [source,out] = process.argv.slice(2);
execFileSync(process.execPath,[require.resolve('./verify-site'),source]);
fs.cpSync(source,out,{recursive:true,force:false,errorOnExist:true});
function transform(file,fn) {
  const path = out+'/'+file;
  fs.writeFileSync(path,fn(fs.readFileSync(path,'utf8')));
}
for (const file of ['storage.js','index.html']) {
  transform(file, s => s.replace(/roomstudio\.(project|saves|intro|discover)/g,'rsPreview4501.$1')
    .replace('<title>RoomStudio</title>','<title>RoomStudio TEST 45.0.1</title>')
    .replace('class="version">45.0.1','class="version">TEST 45.0.1')
    .replaceAll('roomstudio.json','roomstudio-preview-45.0.1.json'));
}
transform('manifest.webmanifest',s => JSON.stringify({...JSON.parse(s),
  name:'RoomStudio TEST 45.0.1', short_name:'RS TEST 45.0.1', id:'./'},null,2)+'\n');
transform('sw.js',s => {
  const worker = s.replace('roomstudio-v45.0.1','rsPreview4501-shell-v45.0.1')
    .replace(/    \/\/ Retain the previous[\s\S]*?caches.delete\(name\)\)\);/, '');
  if (worker.includes('caches.delete') || !worker.includes('rsPreview4501-shell-v45.0.1'))
    throw Error('Unsafe preview worker');
  return worker;
});
execFileSync(process.execPath,[require.resolve('./cache-digests')],{cwd:out});
