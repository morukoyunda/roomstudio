const F=require('../furniture.js'),V=require('../furniture-view.js'),assert=require('node:assert/strict');
require('../families.js');
for(const key of F.families.keys()){
 const a=F.create(key),mesh=V.triangles(a);
 assert.ok(mesh.length%18===0&&mesh.every(Number.isFinite));
 assert.ok(V.icon(a).includes('polygon'));
 assert.equal(mesh,V.triangles(a));
 a.x+=.5;assert.notEqual(mesh,V.triangles(a));
 console.log(key,mesh.length/18,'triangles');
}
V.release([]);assert.equal(V.world.size+F.cache.size,0);
