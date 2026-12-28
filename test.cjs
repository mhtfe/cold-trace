const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(f+'.js','utf8');
for(const f of ['weapons','art','campaign','arsenal','districts','materials','equipment','woodland','outpost','journey','avenue','crossings','landscape','portraits','story','action','challenge','world','game','combat','locale','effects','gear','controls','profiles','missions','qa-browser'])new vm.Script(read(f),{filename:f+'.js'});
const data=read('campaign'),combat=read('combat'),game=read('game');
const districts=read('districts'),journey=read('journey'),art=read('art');
const roads=[art.slice(art.indexOf('function random'),art.indexOf('const rng=')),districts.slice(0,districts.indexOf('function roomAt')),journey.slice(0,journey.indexOf('function travelCard'))].join('\n');
const movement=combat.slice(combat.indexOf('function intersect'),combat.indexOf('function spawnGuard'));
const logic=game.slice(game.indexOf('const rules='),game.indexOf('function endMission'));
const source=[read('vendor/three.min'),read('weapons'),data,movement,logic,`
const V=(...a)=>new THREE.Vector3(...a),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
assert.equal(THREE.REVISION,'170');
let solids=[],smoke=[],nodes,guards=[],phase,mission,hold=0;
assert.equal(campaign.length,18);
assert.equal(archives.length,18);
let routes=0,coords=0,layouts=new Set(),types=new Set();
for(let ch=0;ch<18;ch++)for(let step=0;step<5;step++){
 mission=route(ch,step);
 const m=mission;
 assert.equal(m.rows.length,9);assert.ok(m.goal&&m.line.includes('|')&&rules[m.type]);
 solids=[];nodes=waypoints(m);layouts.add(m.rows.join(''));types.add(m.type);
 for(let j=0;j<9;j++){
  assert.equal(m.rows[j].length,9);
  for(let i=0;i<9;i++){
   const a=m.rows[j][i],dims={'#':[4.45,4.2,4.1],c:[2.88,1.54,1.34],T:[2.33,4.5,2]}[a];
   if(dims)solids.push({x:i*5-20,z:j*5-20,w:dims[0]/2,d:dims[1]/2,h:dims[2]})
  }
 }
 assert.ok(nodes.length);
 let pos={x:0,z:26};
 for(phase=0;phase<=nodes.length;phase++){
  const n=objective();
  assert.ok(!blocked(n.x,n.z),'blocked target '+ch+'/'+step);
  const path=pathTo(pos,n);
  assert.ok(path.length&&dist(n,path[0])<1.1,'no route '+ch+'/'+step+' '+phase);
  let walker={...pos};
  for(let t=0;t<1200&&dist(walker,n)>2;t++)follow(walker,n,4,1/30);
  assert.ok(dist(walker,n)<=2,'stuck follower '+ch+'/'+step+' '+phase);
  coords++;pos=n
 }
 routes++
}
solids=[{x:0,z:0,w:1,d:1,h:1.34}];
assert.equal(openLine(V(0,1,-3),V(0,1,3)),false);
assert.equal(openLine(V(0,1.6,-3),V(0,1.6,3)),true);
smoke=[{x:0,z:0,radius:3}];
assert.equal(openLine(V(0,1.6,-3),V(0,1.6,3),true),false);
assert.equal(openLine(V(0,1.6,-3),V(0,1.6,3),false),true);
// Compare the spatial index with a complete wall scan near cell borders,
// over low cover, across roofs and when a door changes state.
solids=[
 {x:-8.1,z:-8.01,w:.18,d:4,h:3},
 {x:4,z:0,w:1,d:2,h:1.28},
 {x:7.99,z:4,w:9,d:5,h:5,bottom:3.88,roof:true}
];
let sample=0;
for(const h of [3,0]){
 solids[0].h=h;
 for(let i=0;i<320;i++){
  const o=V(Math.sin(i)*17,1.65,Math.cos(i*.32)*15);
  const dir=V(Math.sin(i*.89),(i%7-3)*.17,Math.cos(i*.89)).normalize();
  const maxLen=[.4,2.1,4,4.01,70,220][i%6];
  let nearest=dir.y<0?Math.min(maxLen,-o.y/dir.y):maxLen;
  for(const b of solids)if(b.h>0)nearest=Math.min(nearest,intersect(o,dir,b.x,b.z,b.w,b.d,b.bottom||0,b.h));
  assert.equal(rayWalls(o,dir,maxLen),nearest);
  const radius=[.36,1.1,4,4.5][i%4];
  assert.equal(blocked(o.x,o.z,radius),solids.some(b=>!b.roof&&b.h>0&&Math.abs(o.x-b.x)<b.w+radius&&Math.abs(o.z-b.z)<b.d+radius));
  sample++
 }
}
assert.equal(blocked(-8.1,-8.01),false);
solids.push({x:-8.1,z:-8.01,w:.5,d:1,h:2.5});
assert.equal(blocked(-8.1,-8.01),true);
assert.equal(weapons.length,20);
console.log('PASS',routes,'legacy operations,',layouts.size,'layouts,',types.size,'mission types,',coords,'reachable base points, movement, cover, smoke and',sample,'collision comparisons');
{
${roads}
const mix=(a,b,t)=>a+(b-a)*t,player={},special={},mini='';
const shapes=new Set(),places=new Set(),layouts=new Set();
let last;
assert.equal(itinerary.length,90);
for(let id=0;id<90;id++){
 const m=route(Math.floor(id/5),id%5),plan=districtPlan(m);
 const row=itinerary[id];
 assert.match(row.lane,/^[0-8]{6}$/);
 assert.ok(row.names[0]&&row.names[1]&&row.kind);
 places.add(row.names.join('~'));
 if(storySets.includes(id))last=null;
 else{
  const path=coursePlan(m,plan);
  if(last)assert.equal(path.start.x,last.x);
  assert.equal(path.start.z,66);
  assert.equal(plan.exit.z,-66);
  assert.equal(waypoints(m).length,path.points.length);
  shapes.add(path.xs.join(','));
  let prev=path.start;
  for(const node of [...path.points,...(m.type==='K'?[path.boss]:[]),plan.exit]){
   assert.ok(Number.isFinite(node.x)&&Math.abs(node.x)<64&&node.z<prev.z,'forward objective '+id);
   prev=node
  }
  for(const point of path.reserved)assert.ok(Number.isFinite(point.x)&&Number.isFinite(point.z));
  const clone=coursePlan(m,districtPlan(m));
  assert.deepEqual(clone.xs,path.xs);
  assert.deepEqual(clone.points,path.points);
  last=plan.exit;
 }
 layouts.add(JSON.stringify(plan.rooms))
}
assert.equal(shapes.size,84);assert.equal(places.size,90);assert.equal(layouts.size,90);
console.log('PASS',places.size,'named locations,',layouts.size,'current layouts,',shapes.size,'distinct routes and',storySets.length,'dedicated story sets');
}
`].join('\n');
try{vm.runInNewContext(source,{assert,console},{timeout:90000})}catch(e){console.error(e.message,e.stack.split('\n').slice(-9).join('\n'));process.exitCode=1}
