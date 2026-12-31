const F=require('../furniture.js'),assert=require('node:assert/strict');
require('../kitchen.js');
for(const n of [10,25,50,100]){
 const items=[],undo=[],group=crypto.randomUUID();
 for(let j=0;j<n;j++){
   const before=items.slice();
   const a={...F.create('baseUnit'),x:30+60*j,y:30};
   if(j){
     const b=items[j-1];items[j-1]={...b,group,links:[...b.links,a.id]};
     a.group=group;a.links=[b.id];
   }
   items.push(a);undo.push({before,after:items.slice()});
 }
 const layer={pieces:items,undo:undo.slice(-60),redo:[]};
 const pretty=JSON.stringify(layer,null,2),compact=JSON.stringify(layer);
 assert.deepEqual(JSON.parse(compact),JSON.parse(pretty));
 console.log(n,Buffer.byteLength(JSON.stringify(items)),Buffer.byteLength(pretty),Buffer.byteLength(compact));
}
