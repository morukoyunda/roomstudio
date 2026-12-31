const F=require('../furniture.js'),V=require('../furniture-view.js'),assert=require('node:assert/strict');
require('../families.js');
require('../kitchen.js');
for(const key of F.families.keys()){
 const a=F.create(key),parts=F.parts(a),faces=V.surfaces(a);
 let j=0;
 for(const p of parts){
   const center=[p.x+p.w/2,p.y+p.d/2,p.z+p.h/2];
   const count=p.r?18:6;
   for(const {points} of faces.slice(j,j+count)){
     const diff=q=>q.map((x,i)=>x-points[0][i]);
     const [x,y,z]=diff(points[1]),[u,v,w]=diff(points[2]);
     const normal=[y*w-z*v,z*u-x*w,x*v-y*u];
     assert(diff(center).reduce((s,n,i)=>s+n*normal[i],0)<=1e-7,JSON.stringify({key,p,points,normal}));
   }
   j+=count;
 }
 assert.equal(j,faces.length);
}
console.log('Outward winding OK');
