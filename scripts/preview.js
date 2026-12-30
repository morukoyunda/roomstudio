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
  transform(file, s => s.replace(/roomstudio\.(project|saves|intro|discover)/g,'rsPreview45.$1')
    .replace('<title>RoomStudio</title>','<title>RoomStudio TEST 45</title>')
    .replace('class="version">45','class="version">TEST 45')
    .replaceAll('roomstudio.json','roomstudio-preview-45.json'));
}
transform('manifest.webmanifest',s => JSON.stringify({...JSON.parse(s),
  name:'RoomStudio TEST 45', short_name:'RS TEST 45', id:'./'},null,2)+'\n');
transform('sw.js',s => {
  const worker = s.replace('roomstudio-v45','rsPreview45-shell-v45')
    .replace(/    \/\/ Retain the previous[\s\S]*?caches.delete\(name\)\)\);/, '');
  if (worker.includes('caches.delete') || !worker.includes('rsPreview45-shell-v45'))
    throw Error('Unsafe preview worker');
  return worker;
});
execFileSync(process.execPath,[require.resolve('./cache-digests')],{cwd:out});
