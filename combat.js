'use strict';
let mode='home',mission,player,solids,barrels,supplies,nodes,guards,daughter,particles,smoke,bombs,phase,hold,progress,noiseTime;
let seconds=0,keys={},shooting=false,aiming=false,hurt=0,flash=0,hit=0,kick=0,walk=0,fireWait=0,changing=0;
let message='',messageTime=0,voiceTime=0,selected=0,reloading=0,ammo=[],activated=false,alerted=false,kit='none',score;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),eye=()=>V(player.x+Math.cos(player.yaw)*lean,player.y+player.height,player.z-Math.sin(player.yaw)*lean);
const gunScene=new T.Scene(),gunCam=new T.PerspectiveCamera(57,innerWidth/innerHeight,.01,5);
const rig=group(gunScene),guns=weapons.map((w,i)=>shapeWeapon(rig,i,true));
const gunLight=new T.DirectionalLight(0xffcf9a,2.1);gunLight.position.set(-2,4,0);
const gunRim=new T.DirectionalLight(0xffe6bc,3.8),gunBounce=new T.HemisphereLight(0xdbecff,0xac8460,1.96);
gunRim.position.set(-2,1,-2);gunLight.position.set(-2,3,1);
gunScene.add(gunLight,gunRim,gunBounce);
const muzzle=glow(rig,0,0,-.7,.76,0xffbb58,1.8);
const patrolShadow=new T.MeshBasicMaterial({map:glowMap,color:0x0d1010,transparent:true,opacity:.81,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
let flashlight;
function resetActor(){
 player={x:0,z:26,y:0,vy:0,height:1.67,yaw:0,pitch:0,hp:100,stamina:100,med:2,frag:3,fog:3,shield:kit==='armor'?50:0};
 if(kit==='ordnance'){player.frag+=3;player.fog+=3}
 solids=[];barrels=[];supplies=[];nodes=[];guards=[];particles=[];smoke=[];bombs=[];daughter=null;
 phase=hold=progress=noiseTime=hurt=flash=hit=kick=walk=fireWait=changing=reloading=voiceTime=messageTime=0;
 alerted=activated=aiming=shooting=false;keys={};ammo=weapons.map(w=>[w.mag,w.res]);selected=kit==='shadow'?1:mini?0:save.primary;
 score={kills:0,head:0,shots:0,hits:0,elapsed:0};
 if(flashlight){camera.remove(flashlight,flashlight.target);flashlight.dispose()}
 flashlight=new T.SpotLight(0xe4f6ff,44,26,.42,.76,1.45);flashlight.position.set(.13,-.1,-.12);flashlight.target.position.set(0,0,-9);
 flashlight.visible=false;camera.add(flashlight,flashlight.target)
}
let audio,master,hiss;
function initSound(){
 if(!window.AudioContext)return;
 if(audio){audio.resume();return}
 audio=new AudioContext();master=audio.createGain();master.gain.value=settings.volume*.01;master.connect(audio.destination);
 hiss=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);const data=hiss.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 const env=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
 env.buffer=hiss;env.loop=true;filter.type='lowpass';filter.frequency.value=680;ambienceVolume=gain;gain.gain.value=settings.ambient*.0011;
 env.connect(filter).connect(gain).connect(master);env.start()
}
function sound(freq,dur,vol,noise=false,end=0,delay=0,origin=null,channel='effects'){
 if(!audio)return;
 const t=audio.currentTime+delay,source=noise?audio.createBufferSource():audio.createOscillator(),gain=audio.createGain();
 if(noise){
 const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=freq;source.buffer=hiss;source.connect(f).connect(gain)
 }else{source.type='triangle';source.frequency.value=freq;if(end)source.frequency.exponentialRampToValueAtTime(end,t+dur);source.connect(gain)}
 vol*=settings[channel]/100*(settings.low&&channel==='effects'?.56:1)*(voiceTime>0&&channel!=='effects'?.45:1);if(vol<.0001)return;gain.gain.setValueAtTime(vol,t);gain.gain.exponentialRampToValueAtTime(.0001,t+dur);spatial(gain,origin);source.start(t);source.stop(t+dur)
}
function report(id,v=1,pos=null){
 const sup=id===1;
 sound(sup?2000:6700,.15,sup?.22*v:.92*v,true,0,0,pos);sound(sup?490:157,.23,.55*v,false,sup?150:31,0,pos);
 sound(690,id===2?.8:.46,.51*v,true,0,.026);sound(4300,.14,.12*v,true,0,.11)
}
function tell(msg,t=2){message=msg;messageTime=t}
// Segment against an axis-aligned box, including low cover and shooting over it.
function intersect(o,d,x,z,w,depth,bottom,top){
 let lo=0,hi=1000;
 for(let axis=0;axis<3;axis++){
 const value=axis===0?o.x:axis===1?o.z:o.y,dir=axis===0?d.x:axis===1?d.z:d.y;
 const min=axis===0?x-w:axis===1?z-depth:bottom,max=axis===0?x+w:axis===1?z+depth:top;
 if(Math.abs(dir)<.00001){if(value<min||value>max)return Infinity;continue}
 let t=(min-value)/dir,u=(max-value)/dir;
 lo=Math.max(lo,Math.min(t,u));hi=Math.min(hi,Math.max(t,u));if(lo>hi)return Infinity
 }
 return lo
}
// Each 8 m cell also indexes walls within 4 m of its edges. Keep references
// so raising a gate or clearing the truck immediately changes collisions.
let collisionSource,collisionCount,collisionCells;
const emptyCell=[];
function nearbySolids(x,z){
 if(collisionSource!==solids||collisionCount!==solids.length){
  collisionSource=solids;collisionCount=solids.length;collisionCells=new Map();
  for(const b of solids){
   for(let i=Math.floor((b.x-b.w-4)/8);i<=Math.floor((b.x+b.w+4)/8);i++)
   for(let j=Math.floor((b.z-b.d-4)/8);j<=Math.floor((b.z+b.d+4)/8);j++){
    const key=i+1024*j;
    if(!collisionCells.has(key))collisionCells.set(key,[]);
    collisionCells.get(key).push(b)
   }
  }
 }
 return collisionCells.get(Math.floor(x/8)+1024*Math.floor(z/8))||emptyCell
}
function rayWalls(o,d,maxLen=220){
 let len=d.y<0?Math.min(maxLen,-o.y/d.y):maxLen;
 const tx=o.x+d.x*len,tz=o.z+d.z*len;
 const x0=Math.min(o.x,tx),x1=Math.max(o.x,tx),z0=Math.min(o.z,tz),z1=Math.max(o.z,tz);
 const candidates=len<=4?nearbySolids(o.x,o.z):solids;
 for(const b of candidates){
  if(b.h<=0||b.x+b.w<x0||b.x-b.w>x1||b.z+b.d<z0||b.z-b.d>z1)continue;
  len=Math.min(len,intersect(o,d,b.x,b.z,b.w,b.d,b.bottom||0,b.h))
 }
 return len
}
function openLine(a,b,checkSmoke=false){
 const dir=b.clone().sub(a),len=dir.length();dir.normalize();
 if(rayWalls(a,dir,len)<len-.03)return false;
 if(checkSmoke)for(const cloud of smoke){
 let v=V(cloud.x,1.52,cloud.z).sub(a);const nearest=a.clone().addScaledVector(dir,clamp(v.dot(dir),0,len));
 if(nearest.distanceTo(V(cloud.x,1.52,cloud.z))<cloud.radius&&openLine(nearest,V(cloud.x,1.52,cloud.z)))return false
 }
 return true
}
function blocked(x,z,r=.34,y=0){
 const district=typeof special!=='undefined'&&special.district;
 if(Math.abs(x)>(district?64:22.4)||Math.abs(z)>(district?76:28.7))return true;
 for(const b of r<=4?nearbySolids(x,z):solids)if(!b.roof&&y<b.h&&Math.abs(x-b.x)<b.w+r&&Math.abs(z-b.z)<b.d+r)return true;
 return false
}
function move(a,dx,dz){
 if(!blocked(a.x+dx,a.z,.36,a.y||0))a.x+=dx;
 if(!blocked(a.x,a.z+dz,.36,a.y||0))a.z+=dz
}
// Breadth-first routes around occluders, recalculated only when a pursuer loses the line.
function pathTo(a,b){
 const width=131,depth=155;
 const encode=(x,z)=>Math.round(x)+65+(Math.round(z)+77)*width;
 const decode=i=>({x:i%width-65,z:Math.floor(i/width)-77});
 const start=encode(a.x,a.z),goal=encode(b.x,b.z);
 const came=new Int32Array(width*depth),queue=new Int32Array(width*depth);
 const world=typeof special!=='undefined'&&special.district;
 // Cache only static floor occupancy. A gate transition invalidates it.
 const state=world?[special.barrier?.h,special.gateBlock?.h,special.blockade?.h].join('/'):null;
 if(world&&world.navState!==state){
  world.navState=state;world.nav=new Int8Array(width*depth)
 }
 let best=start,cost=Infinity,tail=1;
 queue[0]=start;came[start]=-1;
 for(let j=0;j<tail;j++){
  const i=queue[j],pos=decode(i),v=dist(pos,b);
  if(v<cost){best=i;cost=v}
  if(i===goal||v<.87)break;
  for(const off of [1,-1,width,-width]){
   const next=i+off;
   if(came[next])continue;
   const {x,z}=decode(next);
   if(world){
    if(!world.nav[next])world.nav[next]=blocked(x,z,.49)?-1:1;
    if(world.nav[next]<0)continue
   }else if(blocked(x,z,.49))continue;
   came[next]=i;queue[tail++]=next
  }
 }
 const path=[];
 while(best!==start){path.push(decode(best));best=came[best]}
 return path
}
function follow(a,b,v,dt){
 const deck=typeof special!=='undefined'&&special.deck;
 if(deck){
 const dz=a.z-deck.z,dx=deck.x-a.x,up=(b.y||0)>2,above=a.y>2.05;
 if(Math.abs(dx)<1.36&&dz>=2&&dz<=7.5&&(up||a.y>0)){
 const heading=up?pi:0;
 move(a,clamp(dx,-1,1)*dt,Math.cos(heading)*v*dt);a.y=surfaceHeight(a.x,a.z,a.y);a.repath=0;return heading
 }
 if(up&&!above)b={x:deck.x,z:deck.z+7.15};
 else if(!up&&above)b={x:deck.x,z:deck.z+2.5}
 }
 if(typeof special!=='undefined'&&special.hotel&&a.root){
 const seekingRoof=(b.y||0)>2,above=a.y>3.1;
 if(seekingRoof&&!above&&a.z<9.5&&Math.abs(a.x+6)>1.3)b={x:-6,z:10};
 else if(seekingRoof&&!above&&a.z>=3)b={x:-6,z:2};
 else if(!seekingRoof&&above)b={x:-6,z:4};
 if(Math.abs(a.x+6)<1.55&&a.z>=3&&a.z<=10){
 const heading=seekingRoof?pi:0;
 move(a,clamp(-6-a.x,-.8,.8)*dt,Math.cos(heading)*v*dt);a.y=surfaceHeight(a.x,a.z,a.y);return heading
 }
 }
 a.repath=(a.repath||0)-dt;
 if(a.repath<=0){
 a.repath=.72+Math.random()*.32;a.path=pathTo(a,b)
 }
 const path=a.path||[];
 while(path.length&&dist(a,path.at(-1))<.32)path.pop();
 const point=path.at(-1)||b,angle=Math.atan2(point.x-a.x,point.z-a.z);
 move(a,Math.sin(angle)*v*dt,Math.cos(angle)*v*dt);return angle
}
function spawnGuard(x,z,boss){
 const model=soldier(stage,false,boss),g={...model,x,z,y:0,boss,baseX:x,baseZ:z,hp:boss?(mission.ch===16?620:320):100,
 facing:Math.random()*pi*2,detect:0,search:0,next:1,walk:0,step:Math.random()*6,dead:false};
 g.proxy=group(g.root);ball(g.proxy,0,1.2,0,.32,.43,.19,cloth);ball(g.proxy,0,1.69,0,.164,.21,.17,ink);g.proxy.visible=false;
 for(const sign of [-1,1])between(g.proxy,V(sign*.26,1.39,0),V(sign*.125,1.26,-.27),.089,cloth);
 box(g.proxy,.069,1.329,-.403,.093,.119,.637,ink);
 g.shadow=face(stage,x,.018,z,1.12,.85,patrolShadow);g.shadow.rotation.x=-pi/2;
 g.root.position.set(x,0,z);g.root.rotation.y=g.facing+pi;patrolWeapon(g,boss?18:5+((special.i*7+guards.length*11)%15));guards.push(g);return g
}
function noiseAt(x,z,range){
 for(const g of guards)if(!g.dead&&dist(g,{x,z})<range){if(!g.search&&g.detect<.12&&voiceTime<=0&&dist(g,{x,z})<10)radio('Guard|Check the noise!');g.search=6;g.cause='sound';g.last=searchPoint(g,x,z);g.detect=Math.max(.56,g.detect)}
}
const tracerPool=[],casePool=[],lightPool=[];
function takeEffect(pool,create){
 const item=pool.pop()||create();fx.add(item);item.visible=true;return item
}
function tracer(a,b,col,life=.075,r=.012){
 const m=takeEffect(tracerPool,()=>new T.Mesh(cylinder,lit(col))),delta=b.clone().sub(a);
 m.material=lit(col);m.position.copy(a).lerp(b,.5);m.scale.set(r,delta.length(),r);
 m.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());
 particles.push({m,t:life,pool:tracerPool,limit:32})
}
function ejectCase(){
 const m=takeEffect(casePool,()=>new T.Mesh(cylinder,material(0xae8041)));
 const vel=V(1.37,.7,.27).applyQuaternion(camera.quaternion);
 m.position.copy(V(.17,-.11,-.39).applyMatrix4(camera.matrixWorld));m.scale.set(.006,.032,.006);
 particles.push({m,t:.52,v:vel,pool:casePool,limit:24})
}
function spark(point,n=4,col=0xffb255){
 for(let i=0;i<Math.max(1,Math.round(n*resolution));i++){
 let m=pooledParticle(point,col,.027,.046,.09);m.userData.reusable=true;m.rotation.set(rng()*3,rng()*4,0);
 particles.push({m,v:V(rng()-.5,rng()*.86,rng()-.5).multiplyScalar(8),t:rng()*.25+.16})
 }}
function harm(n,source){
 lastDamage=source?{x:source.x,z:source.z}:null;
 if(mode!=='play')return;
 let d=n*[.52,1,1.55][settings.difficulty],a=Math.min(player.shield,d);
 player.shield-=a;player.hp=Math.max(0,player.hp-d+a);hurt=1;noiseTime=6;sound(290,.37,.38,true);
 if(player.hp<=0)endMission(false)
}
function wound(g,d,head=false,silent=false){
 if(g.dead)return;
 g.hp-=d;hit=.17;
 if(g.hp<=0){
 g.dead=true;dropWeapon(g);score.kills++;if(head)score.head++;g.down=0;
 sound(head?1250:830,.12,.18,false,520);
 if(head)tell('HEADSHOT',.8);
 if(g.boss)tell('COMMANDER DOWN')
 }else{g.detect=1;g.search=8;g.last={x:player.x,z:player.z}}
 if(!silent)noiseAt(g.x,g.z,6)
}
function blast(x,y,z){
 const point=V(x,y,z);
 if(!mini&&phase<nodes.length&&dist(nodes[phase],point)<4.4&&(mission.type==='B'||special.i===0&&phase===2)){
  special.blastEntry=true;finishNode();special.blastEntry=false
 }
 explosionTail(point);noiseAt(x,z,43);sound(82,.95,.94,false,21,0,point);sound(1070,1.65,1.3,true,0,0,point);spark(point,28);
 if(!settings.low){
 const light=takeEffect(lightPool,()=>new T.PointLight(0xff6a24,102,13));light.intensity=102;light.position.copy(point);
 particles.push({m:light,t:.35,light:true,pool:lightPool,limit:8})
 }
 for(let i=0;i<(settings.low?2:13);i++){
 const m=glow(fx,x+rng()*2-1,y+rng()*2,z+rng()*2-1,4+rng()*5,i%2?0xff5511:0xffcb65,1.9);
 particles.push({m,t:.27+rng()*.47,v:V(0,3,0),fade:true})
 }
 for(const g of guards){
 const d=dist(g,{x,z});if(!g.dead&&d<8.5&&openLine(point,V(g.x,1+g.y,g.z)))wound(g,Math.max(0,260-d*31))
 }
 const pd=dist(player,{x,z});if(pd<7&&openLine(point,eye()))harm(92*(1-pd/7),point);
 for(const b of barrels)if(b.alive&&dist(b,{x,z})<5.5)burst(b)
}
function burst(b){b.alive=false;b.o.visible=false;blast(b.x,.9,b.z)}
function throwBomb(fog){
 const key=fog?'fog':'frag';if(!player[key]||changing>0)return;
 player[key]--;changing=.45;sound(2400,.18,.27,true);
 const v=camera.getWorldDirection(V()).multiplyScalar(15);v.y+=4;
 const m=cyl(fx,0,0,0,.095,.25,fog?0xafd9de:0x4c5d3d);m.position.copy(eye());
 bombs.push({m,v,fog,t:1.75})
}
function updateFX(dt){
 for(let b of bombs){
 b.t-=dt;const v=b.v,p=b.m.position;v.y-=13*dt;b.m.rotation.z+=dt*8;
 if(blocked(p.x+dt*v.x,p.z,.12,p.y))v.x*=-.45;
 if(blocked(p.x,p.z+dt*v.z,.12,p.y))v.z*=-.45;
 const h=solids.find(o=>(!o.roof||p.y>=o.h)&&Math.abs(p.x-o.x)<o.w&&Math.abs(p.z-o.z)<o.d)?.h||0;
 p.addScaledVector(v,dt);
 if(p.y<h+.13){p.y=h+.13;v.y=Math.abs(v.y)*.39;v.x*=.76;v.z*=.76}
 if(b.t<=0){
 b.m.removeFromParent();
 if(!b.fog)blast(p.x,p.y+.27,p.z);
 else{
 const g=group(fx,p.x,0,p.z);sound(3400,1.96,.68,true);
 for(let j=0;j<30;j++){
 const mat=new T.SpriteMaterial({map:glowMap,color:0xb1bec4,depthWrite:false,transparent:true});
 const o=new T.Sprite(mat);o.position.set(rng()*5-2.5,rng()*3.5,rng()*5-2.5);o.scale.setScalar(10);g.add(o)
 }
 smoke.push({x:p.x,z:p.z,g,t:13,radius:0})
 }
 }}
 bombs=bombs.filter(b=>b.t>0);
 for(let s of smoke){
 s.t-=dt;s.radius=4.2*clamp(Math.min((13-s.t)*1.6,s.t),0,1);smokeMotion(s,dt);
 if(s.t<=0){s.g.children.forEach(o=>o.material.dispose());s.g.removeFromParent()}
 }
 smoke=smoke.filter(s=>s.t>0);
 for(let e of particles){
 e.t-=dt;if(e.v){e.m.position.addScaledVector(e.v,dt);if(!e.fade&&!e.dust)e.v.y-=dt*12}
 if(e.pool===casePool)e.m.rotation.set(e.t*18,e.t*31,0);
 if(e.fade)e.m.material.opacity=Math.max(0,e.t*3);
 if(e.dust)e.m.material.opacity=Math.max(0,Math.min(.43,e.t*.32));if(e.light)e.m.intensity=Math.max(0,e.t*360);
 if(e.t<=0){e.m.removeFromParent();if(e.fade||e.dust)e.m.material.dispose();if(e.m.userData.reusable&&fxFree.length<100)fxFree.push(e.m);if(e.pool&&e.pool.length<e.limit)e.pool.push(e.m)}
 }
 particles=particles.filter(e=>e.t>0)
}
function switchGun(i){
 if(i===selected)return;
 guns[selected].userData.mag.position.y=-.107;reloading=0;selected=i;changing=.23;fireWait=.18;sound(2900,.28,.26,true)
}
function reload(){
 const w=weapons[selected],a=ammo[selected];if(reloading||a[0]>=w.mag||!a[1])return;
 reloading=w.reload;sound(4100,.25,.25,true);sound(1800,.3,.28,true,0,w.reload*.7)
}
function shoot(){
 if(fireWait>0||changing>0||reloading>0||vault||holding)return;
 if(wallNear){tell(L('MUZZLE BLOCKED','جلوی لوله بسته است'),.45);return}
 const w=weapons[selected],a=ammo[selected];
 if(a[0]<=0){if(a[1])reload();else tell('EMPTY  /  CHANGE WEAPON');return}
 const oldHits=score.hits;a[0]--;score.shots++;fireWait=w.delay;report(w.noise<12?1:w.kind);flash=.067;kick+=w.kind===2?.79:.34;
 if(selected===17){special.burst=(special.burst||0)+1;if(special.burst===3){fireWait=.34;special.burst=0}}
 const origin=eye(),dir=camera.getWorldDirection(V());
 if(!settings.low)ejectCase();
 noiseAt(player.x,player.z,w.noise);
 const spread=w.spread*(aiming&&w.kind!==2?0:1)*(player.height<1.38?.72:1);
 for(let k=0;k<(w.kind===2?9:1);k++){
 const d=dir.clone().add(V(rng()-.5,rng()-.5,rng()-.5).multiplyScalar(spread*2)).normalize();
 let len=rayWalls(origin,d),enemy,barrel,node,head=false;
 for(let g of guards){
 if(g.dead)continue;
 const f=g.boss?1.13:1;
 const body=intersect(origin,d,g.x,g.z,.34*f,.267*f,g.y,g.y+1.55*f),cranium=intersect(origin,d,g.x,g.z,.162*f,.18*f,g.y+1.55*f,g.y+1.92*f);
 if(Math.min(body,cranium)<len){len=Math.min(body,cranium);enemy=g;head=cranium<body}
 }
 for(let b of barrels)if(b.alive){
 let t=intersect(origin,d,b.x,b.z,.38,.38,0,1.11);
 if(t<len){len=t;barrel=b}
 }
 const target=hitObjective(origin,d,len);
 if(target){len=target.hit;node=target}
 if(hitRange(origin,d,len))continue;
 const at=origin.clone().addScaledVector(d,len);
 if(k===0&&w.noise>10)tracer(origin.clone().addScaledVector(d,.62).add(V(0,-.105,0)),at,0xffd898,.041,.009);
 if(node){score.hits++;clearAt(node.index)}else if(barrel){score.hits++;burst(barrel)}
 else if(enemy){score.hits++;wound(enemy,w.damage*(head?2.45:1),head,w.noise<12)}
 else if(len<65)spark(at,w.kind===2?1:4)
 }
 score.hits=Math.min(oldHits+1,score.hits);
 player.pitch=clamp(player.pitch+(aiming?.006:.012)*(w.kind===2?3:1),-1.42,1.42)
}

function enemies(dt){
 let high=0,count=0,cause='';
 for(const g of guards){
 if(g.dead){
 g.down=Math.min(1,g.down+dt*2.9);
 g.root.rotation.x=-g.down*1.52;g.root.position.y=g.y+g.down*.19;continue
 }
 if(g.runner&&!phase){runnerMotion(g,dt);continue}
 const dx=player.x-g.x,dz=player.z-g.z,d=Math.hypot(dx,dz),angle=Math.atan2(dx,dz);
 const role=weapons[g.weapon].kind;
 const front=Math.cos(angle-g.facing),vision=(player.height>1.3?role===3?39:28:16)*(kit==='shadow'?.78:1)*(flashlight.visible?1.5:special.flags.dark?.51:indoor(player)?.71:1);
 const view=V(g.x,g.y+(g.boss?1.86:1.62),g.z);
 const canSee=(d<2.1||d<vision&&(front>.42||g.detect>=1))&&openLine(view,eye(),true);
 g.next-=dt;g.search-=dt;
 if(canSee){
 if(g.detect<.12&&g.search<=0){g.next=Math.max(g.next,1.38);if(voiceTime<=0)radio('Guard|Who is there?')}
 g.cause=flashlight.visible?'light':'sight';
 g.detect=Math.min(1,g.detect+dt*(d<6?2.45:1.08)*(player.height>1.32?1:.64));
 if(g.detect>=1){g.last=searchPoint(g,player.x,player.z);g.search=7}
 if(role===3&&g.next<.65&&g.detect>.68&&g.next>0&&d>8&&score.elapsed>(special.nextLaser||0)){
  special.nextLaser=score.elapsed+.14;
  tracer(view,eye().add(V(0,-.17,0)),0xff4930,.14,.006);
  caption(L('Long-range sight','نشانه‌گیر دوربرد'),g)
 }
 }else g.detect=Math.max(0,g.detect-dt*.42);
 let walking=false;
 if(g.detect>=1&&canSee){
 if(!alerted){sound(653,.4,.15,false,296);alerted=true}
 count++;g.facing=angle;
 if((g.hp<100||g.next<.5)&&score.elapsed>(g.coverTime||0)){g.cover=coverPoint(g);g.coverTime=score.elapsed+4}
 if(g.cover&&score.elapsed<g.coverTime-1&&dist(g,g.cover)>.7){follow(g,g.cover,3.8,dt);walking=true}
 else if(d>(role===2?5:role===3?24:14)){
  const pace=role===2?3.8:1.9;
  move(g,Math.sin(angle)*dt*pace,Math.cos(angle)*dt*pace);walking=true
 }
 if(g.next<=0){
 g.next=(g.boss?.55:[.88,.8,1.34,2.1,.71][role])+rng()*.46;
 const shot=eye(),chance=clamp(.82-d*.023,.24,.82)*(player.running?.61:1);
 const damage=role===2?clamp(23-d,5,21):[10,8,11,21,9][role];
 if(rng()<chance)harm((g.boss?17:damage)+rng()*3,g);
 else shot.add(V((rng()-.5)*4,1.4,0));
 tracer(view,shot,0xff983e,.086);report(role,.56,g);
 if(mode!=='play')return
 }
 }else if(g.search>0&&g.last){
 if(g.cover&&score.elapsed<g.coverTime-1){g.facing=follow(g,g.cover,3.4,dt);walking=true}
 else if(dist(g,g.last)>1){g.facing=follow(g,g.last,2.38,dt);walking=true}
 else g.facing+=dt*1.65
 }else if(canSee)g.facing=angle;
 else{
 g.step+=dt*.64;
 const x=g.baseX+Math.cos(g.step)*2.11,z=g.baseZ+Math.sin(g.step)*1.83;
 g.facing=Math.atan2(x-g.x,z-g.z);move(g,clamp(x-g.x,-1,1)*dt,clamp(z-g.z,-1,1)*dt);walking=true
 }
 g.y=surfaceHeight(g.x,g.z,g.y);
 g.root.position.set(g.x,g.y,g.z);g.root.rotation.y=g.facing+pi;
 if(walking)g.walk+=dt*7;
 g.legs[0].rotation.x=walking?Math.sin(g.walk)*.36:.1;g.legs[1].rotation.x=-g.legs[0].rotation.x;
 const lift=walking?Math.abs(Math.sin(g.walk))*.033:Math.cos(seconds*2.7+g.step)*.005;
 g.body.position.y=lift;g.carried.position.y=1.356+lift;
 g.body.rotation.z=walking?Math.cos(g.walk)*.036:0;
 g.carried.rotation.x=g.detect>=1?.016:-.18;
 if(g.detect>high){high=g.detect;cause=g.cause}
 }
 if(special.watch&&!special.flags.dark){
 const d=dist(special.watch,player),dir=missionCameraDirection();
 const a=Math.atan2(player.x-special.watch.x,player.z-special.watch.z);
 const visible=d<15&&Math.cos(a-dir)>.87&&openLine(special.watch,eye(),true);
 special.exposure=clamp(special.exposure+dt*(visible?.58:-.95),0,1);
 if(special.exposure>=1&&!special.flags.cameraAlert){
 special.flags.cameraAlert=true;alerted=true;noiseAt(player.x,player.z,36);
 tell(L('Camera alert • patrols searching','هشدار دوربین • گشت‌ها در جست‌وجو هستند'))
 }
 if(special.exposure>high||visible&&special.exposure===1){high=special.exposure;cause='camera'}
 }else special.exposure=0;
 const reason=cause==='camera'?L('CAMERA','دوربین'):cause==='sound'?L('NOISE','صدا'):cause==='light'?L('LIGHT','نور'):L('SIGHT','دید مستقیم');
 $('detect').textContent=count?L('ENGAGED ','درگیری ')+digits(count)+' • '+reason:high>.05?reason+' '+digits(Math.round(high*100))+'%':''
}
function searchPoint(g,x,z){
 const a=guards.indexOf(g)*2.399;
 const t={x:x+2.25*Math.sin(a),z:z+2.25*Math.cos(a)};
 return {...(blocked(t.x,t.z)?{x,z}:t),y:player.y}
}
function coverPoint(g){
 const spots=solids.filter(o=>!o.roof&&o.h>=1.55&&dist(g,o)<10).flatMap(o=>[-1,1].flatMap(a=>[{x:o.x+a*(o.w+.68),z:o.z},{x:o.x,z:o.z+a*(o.d+.68)}]));
 return spots.filter(t=>!blocked(t.x,t.z)&&!openLine(eye(),V(t.x,1.3,t.z))&&!guards.some(o=>o!==g&&o.cover&&dist(t,o.cover)<1)).sort((a,b)=>dist(g,a)-dist(g,b))[0]
}
function takeDown(){
 const g=guards.find(g=>!g.dead&&!g.boss&&dist(g,player)<2.05&&g.detect<1&&openLine(eye(),V(g.x,1,g.z)));
 if(!g)return false;
 wound(g,150,false,true);tell('SILENT TAKEDOWN');return true
}
function movement(dt){
 let p=player;const held=k=>keys[k]?1:0;
 if(keys.ArrowLeft||keys.ArrowRight)p.yaw+=dt*1.82*(held('ArrowLeft')-held('ArrowRight'));
 p.pitch=clamp(p.pitch+dt*(held('ArrowUp')-held('ArrowDown')),-1.42,1.42);
 const x=held('KeyD')-held('KeyA'),z=held('KeyS')-held('KeyW'),n=Math.hypot(x,z),crouch=keys.KeyC;
 p.height=mix(p.height,crouch?1.12:1.67,Math.min(1,dt*14));
 p.running=n&&!crouch&&!aiming&&keys.ShiftLeft&&p.stamina>0;
 p.stamina=clamp(p.stamina+dt*(p.running?-11:keys.ShiftLeft&&n?0:12),0,100);
 p.vy-=dt*18;p.y+=p.vy*dt;
 const floorY=surfaceHeight(p.x,p.z,p.y);
 if(p.y<=floorY+.04&&p.vy<=0){p.y=floorY;p.vy=0}
 if(indoor(p)&&p.y+p.height>3.18){p.y=3.18-p.height;p.vy=0}
 const speed=crouch?2.86:p.running?10.7:aiming?3.72:6.23;
 if(vault)climb(dt);
 else if(special.slide>0&&!special.ride){
  const momentum=(4+special.slide*14)*dt;
  move(p,-Math.sin(special.slideYaw)*momentum,-Math.cos(special.slideYaw)*momentum);
  p.height=mix(p.height,.88,Math.min(1,dt*19));
  special.slide-=dt
 }
 else if(n&&!special.ride){
 const delta=speed*dt/n/(1+weapons[selected].weight*.095);
 move(p,(Math.cos(p.yaw)*x+Math.sin(p.yaw)*z)*delta,(Math.cos(p.yaw)*z-Math.sin(p.yaw)*x)*delta);
 const old=walk;walk+=speed*dt*2.27;
 if(p.vy===0&&Math.floor(old/pi)!==Math.floor(walk/pi)){
 footstep(crouch)
 }}
 if(noiseTime<=0&&p.hp<52)p.hp=Math.min(52,p.hp+dt*4);
 const bob=n&&p.y===0?Math.sin(walk)*.028*settings.bob/100*(settings.low?.1:1):0;
 let shift=(held('KeyX')-held('KeyZ'))*.43;
 if(blocked(p.x+Math.cos(p.yaw)*shift,p.z-Math.sin(p.yaw)*shift,.19,p.y))shift=0;
 lean=mix(lean,shift,Math.min(1,dt*15));
 if(blocked(p.x+Math.cos(p.yaw)*lean,p.z-Math.sin(p.yaw)*lean,.14,p.y))lean=0;
 camera.position.copy(eye());camera.position.y+=bob;
 camera.rotation.set(p.pitch+(settings.low?0:(hurt*.00011*settings.shake+(special.shock||0)*settings.blastShake*.00034)*Math.sin(seconds*76)),p.yaw,-lean*.18,'YXZ');
 special.shock=Math.max(0,(special.shock||0)-dt);camera.fov=mix(camera.fov,aiming?weapons[selected].zoom:settings.fov+(p.running&&!settings.low?.056*settings.zoomRun:0),Math.min(1,dt*14/(1+weapons[selected].weight*.28)));
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 for(const o of supplies)if(o.o.visible&&dist(o,p)<1.9){
 o.o.visible=false;
 for(let i=0;i<weapons.length;i++)ammo[i][1]=weapons[i].res;
 p.med=Math.min(4,p.med+1);p.frag++;p.fog++;sound(630,.29,.12,false,1140);tell('RESUPPLIED   /   AMMO + MED + GRENADES')
 }
 const a=ammo[selected],w=weapons[selected];
 if(reloading>0){
 reloading=Math.max(0,reloading-dt);
 if(!reloading){const add=Math.min(Math.max(0,w.mag-a[0]),a[1]);a[0]+=add;a[1]-=add}
 }
 fireWait-=dt;changing=Math.max(0,changing-dt);flash=Math.max(0,flash-dt);kick*=Math.exp(-dt*13);
 const muzzleLength=.29-guns[selected].userData.tip+(mod(selected,3)?.18:0);
 wallNear=rayWalls(eye(),camera.getWorldDirection(V()),muzzleLength)<muzzleLength;
 if(shooting)shoot();
 guns.forEach((g,i)=>g.visible=i===selected);
 muzzle.visible=flash>0&&w.noise>10&&!settings.low&&!mod(selected,3);muzzle.position.z=guns[selected].userData.tip;
 rig.visible=!(w.kind===3&&aiming);
 const u=reloading?1-reloading/w.reload:0,reloadSwing=Math.sin(pi*u),lower=reloadSwing*[.14,.08,.07,.155,.095][w.kind]+changing*.73+(wallNear?.16:0);animateHands(u);
 const readyY=w.kind===3?-.196:w.kind===1?-.182:w.kind===0?-.203:-.212;
 rig.position.set(aiming?0:.209+Math.sin(walk*.5)*.009,(aiming?w.kind===1||w.kind===2?-.106:w.kind===0?-.141:-.126:readyY)-lower+bob*.64,-.442+kick*.1);
 rig.rotation.set(kick*.0013*settings.shake-reloadSwing*[.49,.33,.15,.61,.41][w.kind]+(aiming?0:.082)-(wallNear?.56:0),aiming?0:.109,reloadSwing*[.65,-.34,.73,.45,-.58][w.kind]);
 $('scope').hidden=!(aiming&&w.kind===3);$('cross').className=aiming?'aim':''
}
function footstep(crouch){
 const p=player,wood=p.z>15.5&&p.z<18.5&&Math.abs(p.x)>14&&mission.region===0;
 const kind=wood?0:mission.region===1?1:mission.region===2?2:3;
 sound([501,1600,320,875][kind],.2,crouch?.042:.21,true);
 if(kind===1||kind===0)sound(kind===1?765:380,.145,.05,false,232);
 const r=[6,9,3,5][kind]*(p.running?1.75:crouch?.19:1);noiseAt(p.x,p.z,r);
 for(const g of guards)if(!g.dead&&dist(p,g)<8&&g.walk>0){sound(505,.22,.21,true,0,.145,g);caption(L('Footsteps','صدای قدم'),g);break}
}

