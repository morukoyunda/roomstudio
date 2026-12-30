const F=require('../furniture.js'),assert=require('node:assert/strict');
require('../families.js');
assert.equal(F.families.size,6);
for(const [key,def] of F.families){
 for(const variant of ['standard',...Object.keys(def.variants)]){
  const item=F.create(key,variant),parts=F.parts(item);
  for(const [axis,ext,name] of [['x','w','width'],['y','d','depth'],['z','h','height']]){
    const dim=Math.max(...parts.map(p=>p[axis]+p[ext]))-Math.min(...parts.map(p=>p[axis]));
    assert.ok(Math.abs(dim-item.params[name])<1e-7,key+name);
  }
  item.params.width+=.5;
  const changed=F.parts(item);
  assert.notEqual(parts,changed);
  if(key==='table')assert.deepEqual(changed.filter(p=>p.name==='Ayak').map(p=>p.w),[5,5,5,5]);
  if(key==='bookcase'){item.params.shelves=7;assert.equal(F.parts(item).filter(p=>p.name==='Raf').length,9)}
  item.params.depth=.5;assert.throws(()=>F.parts(item));
 }
}
console.log('families OK');
