const vm=require('vm'),fs=require('fs'),ctx=vm.createContext({crypto,structuredClone,console,assert:require('assert/strict')});
for(const name of ['geometry','parametric','furniture','kitchen','layout','joinery'])
 vm.runInContext(fs.readFileSync(name+'.js','utf8'),ctx);
vm.runInContext(`
const s={dimensions:[400,300,260,10],poly:roomPolygon('rect',400,300)};
let list=[];
function add(key){
 const opt=Joinery.snap(Furniture.create(key),s,list,true);
 assert(opt,key);list=Joinery.update(list,null,opt.item,s,{join:opt.id});
 return list.at(-1);
}
add('corner');add('baseUnit');add('baseUnit');add('sink');
Joinery.validate(list);
assert(list.every(i=>i.group===list[0].group&&i.group));
const a=list.at(-1);
assert.throws(()=>Joinery.update(list,a,{...a,x:a.x+10},s));
list=Joinery.update(list,a,a,s,{unlink:true});
assert(!list.at(-1).group);Joinery.validate(list);
console.log('Connected modules OK');
`,ctx);
vm.runInContext(`
const base=Furniture.create('baseUnit'),corner=Furniture.create('corner');
const start={...corner,x:45,y:255};
const second=Joinery.align(start,base,1);
const third=Joinery.align(start,Furniture.create('baseUnit'),0);
assert.equal(Joinery.joint(start,second),1);
assert.equal(Joinery.joint(start,third),0);
const unit=(family,params={})=>{const x=Furniture.create(family);Object.assign(x.params,params);return x};
const end=Joinery.align(second,unit('corner',{right:1}),1);
const leg=Joinery.align(end,unit('baseUnit'),1);
const u=[start,second,third,end,leg];
const layout=floorLayout(s,u);
for(const x of u)assert.equal(layout.issue(x),'',x.family);
const sink=unit('sink');
const top=Furniture.parts(sink).filter(p=>p.name==='Tezgâh');
assert.equal(top.reduce((sum,p)=>sum+p.w*p.d,0),80*62-48*36);
assert(top.every(p=>p.x+p.w<=-24||p.x>=24||p.y+p.d<=-22||p.y>=14));
const island=unit('island');
assert.equal(Furniture.bounds(island).top,90);
const raised={...unit('upperUnit'),x:180,y:200};
assert.equal(floorLayout(s,[{...base,x:180,y:200}]).issue(raised),'');
assert(floorLayout(s,[{...base,x:180,y:200}]).issue({...raised,z:60}));
console.log('L/U, basin cutout, island, vertical separation OK');
`,ctx);
