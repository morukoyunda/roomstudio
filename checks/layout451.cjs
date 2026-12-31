const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const ctx=vm.createContext({crypto,performance,assert,console});
for(const file of ['geometry','parametric','furniture','families','layout'])
 vm.runInContext(fs.readFileSync((process.argv[2]||'.')+'/'+file+'.js','utf8'),ctx);
vm.runInContext(`
const list=Array.from({length:100},(_,i)=>({...Furniture.create('chair'),x:125+i%10*250,y:125+Math.floor(i/10)*250}));
const sketch={dimensions:[2500,2500,260,10],poly:roomPolygon('rect',2500,2500)};
const run=()=>{const l=floorLayout(sketch,list);for(const i of list)assert.equal(l.issue(i),'')};
for(let i=0;i<4;i++)run();
const start=performance.now();
for(let i=0;i<20;i++)run();
console.log('ms per 100', (performance.now()-start)/20);
const layout=floorLayout(sketch,list);
assert(layout.issue({...list[0],id:'other',angle:45}));
assert.equal(layout.issue({...list[0],id:'other',z:120}),'');
`,ctx);
