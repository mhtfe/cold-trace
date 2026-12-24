const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(f+'.js','utf8');
for(const f of ['art','campaign','world','game','combat','locale','effects','gear','controls','profiles','missions','qa-browser'])new vm.Script(read(f),{filename:f+'.js'});
const data=read('campaign'),combat=read('combat'),game=read('game');
const movement=combat.slice(combat.indexOf('function intersect'),combat.indexOf('function spawnGuard'));
const logic=game.slice(game.indexOf('const rules='),game.indexOf('function endMission'));
const source=[read('vendor/three.min'),data,movement,logic,`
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
assert.equal(weapons.length,5);
console.log('PASS',routes,'operations,',layouts.size,'layouts,',types.size,'mission types,',coords,'reachable points, movement, cover and smoke');
`].join('\n');
try{vm.runInNewContext(source,{assert,console},{timeout:90000})}catch(e){console.error(e.message,e.stack.split('\n').slice(-9).join('\n'));process.exitCode=1}
