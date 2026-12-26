'use strict';
const weapons=require('./weapons.js');
const squadMap=require('./squad-map.js');
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const round=n=>Math.round(n*100)/100;
const point=(x,y,z)=>({x,y,z});
const eye=p=>point(p.x+(p.lean||0)*Math.cos(p.yaw),p.y+p.height,p.z-(p.lean||0)*Math.sin(p.yaw));
function direction(p){
 return point(-Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),-Math.cos(p.yaw)*Math.cos(p.pitch))
}
function advance(o,d,t){return point(o.x+d.x*t,o.y+d.y*t,o.z+d.z*t)}
function intersects(o,d,b,limit){
 let l=0,h=limit;
 for(const a of ['x','z','y']){
  const mn=a==='y'?b.bottom:b[a]-(a==='x'?b.w:b.d);
  const mx=a==='y'?b.h:b[a]+(a==='x'?b.w:b.d);
  if(Math.abs(d[a])<1e-8){
   if(o[a]<mn||o[a]>mx)return Infinity
  }else{
   const t=(mn-o[a])/d[a],u=(mx-o[a])/d[a];
   l=Math.max(l,Math.min(t,u));h=Math.min(h,Math.max(t,u));
   if(l>h)return Infinity
  }
 }
 return l
}
function blocked(map,x,z,r=.36,y=0){
 return Math.abs(x)>30-r||Math.abs(z)>36-r||map.walls.some(b=>!b.roof&&b.h>y&&Math.abs(x-b.x)<b.w+r&&Math.abs(z-b.z)<b.d+r)
}
function trace(map,o,d,limit=105){
 let len=d.y<0?Math.min(limit,-o.y/d.y):limit;
 for(const b of map.walls)len=Math.min(len,intersects(o,d,b,len));
 return len
}
function visible(map,a,b,clouds=[]){
 const d=point(b.x-a.x,b.y-a.y,b.z-a.z);
 if(trace(map,a,d,1)<.999)return false;
 for(const c of clouds){
  const t=clamp(((c.x-a.x)*d.x+(c.z-a.z)*d.z)/(d.x*d.x+d.z*d.z||1),0,1);
  if(distance(advance(a,d,t),c)<4.2)return false
 }
 return true
}
// One flood fill per moving target cell. All patrols use the same flow field.
const width=63, size=width*75, offsets=[1,-1,width,-width];
const cell=(x,z)=>Math.round(x)+31+(Math.round(z)+37)*width;
const coord=i=>({x:i%width-31,z:Math.floor(i/width)-37});
function navMesh(map){
 const clear=new Uint8Array(size);
 for(let i=0;i<size;i++){
  const {x,z}=coord(i);
  clear[i]=blocked(map,x,z,.42)?0:1
 }
 return clear
}
function flow(clear,target){
 let start=cell(target.x,target.z);
 if(!clear[start]){
  let best=Infinity;
  for(let i=0;i<size;i++)if(clear[i]){
   const d=distance(target,coord(i));
   if(d<best){best=d;start=i}
  }
 }
 if(target.flow?.[start]===start)return target.flow;
 const field=target.flow||new Int16Array(size),q=new Int16Array(size);
 field.fill(0);field[start]=start;q[0]=start;
 let count=1;
 for(let i=0;i<count;i++)for(const off of offsets){
  const n=q[i]+off;
  if(clear[n]&&!field[n]){field[n]=q[i];q[count++]=n}
 }
 target.flow=field;
 return field
}
function reset(p,[x,z]){
 Object.assign(p,{x,z,y:0,yaw:0,pitch:0,height:1.67,lean:0,credit:2,hp:100,med:2,frag:3,fog:2,
  kills:0,revives:0,help:0,use:false,lastInput:0,shot:0,nextBomb:0,nextPing:0,invulnerable:0,
  burst:0,flow:null,mag:weapons.map(w=>w.mag),reload:null})
}
class SquadMatch{
 constructor(index,members,random=Math.random){
  this.map=squadMap(index);this.clear=navMesh(this.map);this.members=members;this.random=random;
  this.time=0;this.next=6;this.wave=0;this.npc=[];this.events=[];this.bombs=[];this.clouds=[];
  this.serial=0;this.result=null;
  members.forEach((p,i)=>reset(p,this.map.starts[i]))
 }
 event(type,data){this.events.push({type,...data})}
 pose(p,m){
  if(![m.x,m.z,m.y,m.yaw,m.pitch,m.height,m.lean].every(Number.isFinite)||
     !Number.isInteger(m.gun)||!weapons[m.gun]||Math.abs(m.yaw)>1e6)return false;
  p.yaw=m.yaw;p.pitch=clamp(m.pitch,-1.42,1.42);
  if(p.gun!==m.gun){p.gun=m.gun;p.reload=null;p.burst=0}
  p.height=clamp(m.height,.88,1.67);p.lean=clamp(m.lean,-.43,.43);
  p.use=m.use===true;p.lastInput=this.time;
  const d=distance(p,m),y=clamp(m.y,0,1.88);
  if(d>p.credit+.01)return false;
  const steps=Math.max(1,Math.ceil(d/.22));
  for(let i=1;i<=steps;i++){
   const t=i/steps,x=p.x+(m.x-p.x)*t,z=p.z+(m.z-p.z)*t;
   if(blocked(this.map,x,z,.325,y))return false
  }
  p.credit=Math.max(0,p.credit-d);p.x=m.x;p.z=m.z;p.y=y;
  const e=eye(p);
  if(blocked(this.map,e.x,e.z,.11,p.y))p.lean=0;
  return true
 }
 input(p,m){
  if(!p.hp||!p.connected||this.result)return;
  if(!this.pose(p,m))return {type:'correct',x:p.x,z:p.z,y:p.y};
  const w=weapons[p.gun];
  if(m.action==='shot')this.fire(p,m.aim===true);
  if(m.action==='reload'&&!p.reload&&p.mag[p.gun]<w.mag)p.reload=this.time+w.reload;
  if(m.action==='med'&&p.hp<100&&p.med){p.med--;p.hp=Math.min(100,p.hp+64)}
  if(m.action==='ping'&&this.time>=p.nextPing){
   p.nextPing=this.time+1;const a=eye(p),d=direction(p);
   const t=trace(this.map,a,d,33);
   this.event('mark',{id:p.id,at:advance(a,d,Math.max(0,t-.16))})
  }
  if((m.action==='frag'||m.action==='fog')&&this.time>=p.nextBomb&&p[m.action]>0){
   p[m.action]--;p.nextBomb=this.time+.4;
   const d=direction(p);
   this.bombs.push({...eye(p),id:++this.serial,owner:p,t:1.75,v:point(d.x*15,d.y*15+4,d.z*15),fog:m.action==='fog'})
  }
 }
 hit(p,g,amount){
  if(g.hp<=0)return;
  g.hp=Math.max(0,g.hp-amount);
  if(!g.hp)p.kills++;
  this.event('hit',{id:p.id,target:g.id,kill:!g.hp})
 }
 fire(p,aim){
  const w=weapons[p.gun];
  if(p.reload&&p.reload<=this.time+.06){p.mag[p.gun]=w.mag;p.reload=null}
  if(p.shot>this.time+.035||p.reload||!p.mag[p.gun])return;
  p.mag[p.gun]--;
  p.shot=Math.max(this.time,p.shot)+w.delay;
  if(p.gun===17&&++p.burst===3){p.shot=this.time+.34;p.burst=0}
  const a=eye(p),d=direction(p),spread=w.spread*(aim&&w.kind!==2?0:1);
  const jitter=()=>spread*(this.random()*2-1);
  for(let j=0;j<(w.kind===2?9:1);j++){
   const dir=point(d.x+jitter(),d.y+jitter(),d.z+jitter());
   let len=trace(this.map,a,dir),victim=null,head=false;
   for(const g of this.npc)if(g.hp>0){
    const f=g.boss?1.13:1;
    const body=intersects(a,dir,{x:g.x,z:g.z,w:.39*f,d:.36*f,bottom:0,h:1.56*f},len);
    const skull=intersects(a,dir,{x:g.x,z:g.z,w:.21*f,d:.2*f,bottom:1.56*f,h:1.94*f},len);
    if(Math.min(body,skull)<len){len=Math.min(body,skull);victim=g;head=skull<body}
   }
   if(victim)this.hit(p,victim,Math.round(w.damage*(head?2.45:1)));
   if(!j)this.event('shot',{id:p.id,gun:p.gun,from:a,to:advance(a,dir,len)})
  }
 }
 explosives(dt){
  for(const b of this.bombs){
   b.t-=dt;b.v.y-=13*dt;
   if(blocked(this.map,b.x+dt*b.v.x,b.z,.12,b.y))b.v.x*=-.45;
   if(blocked(this.map,b.x,b.z+dt*b.v.z,.12,b.y))b.v.z*=-.45;
   const ledge=this.map.walls.find(o=>(!o.roof||b.y>=o.h)&&Math.abs(b.x-o.x)<o.w&&Math.abs(b.z-o.z)<o.d);
   b.x+=b.v.x*dt;b.z+=b.v.z*dt;b.y+=b.v.y*dt;
   const floor=(ledge?.h||0)+.13;
   if(b.y<floor){b.y=floor;b.v.y=Math.abs(b.v.y)*.39;b.v.x*=.76;b.v.z*=.76}
   if(b.t>0)continue;
   if(b.fog){this.clouds.push({id:b.id,x:b.x,z:b.z,t:13});continue}
   const at=point(b.x,b.y+.27,b.z);
   this.event('blast',{at});
   for(const g of this.npc){
    const d=distance(g,b);
    if(d<8.3&&visible(this.map,at,point(g.x,1,g.z)))this.hit(b.owner,g,Math.round(260-d*31))
   }
  }
  this.bombs=this.bombs.filter(b=>b.t>0);
  this.clouds=this.clouds.filter(b=>(b.t-=dt)>0)
 }
 launch(){
  this.wave++;this.next=0;
  const gates=this.map.gates;
  const count=2+this.members.length+this.wave;
  for(let j=0;j<count;j++){
   const sorted=gates.map(([x,z],i)=>{
    const d=Math.min(...this.members.filter(p=>p.connected).map(p=>distance({x,z},p)));
    return {x,z,weight:Math.min(d,19)+this.random()*6-this.npc.filter(g=>distance(g,{x,z})<5).length*12}
   }).sort((a,b)=>b.weight-a.weight);
   const {x,z}=sorted[0],boss=this.wave===5&&j===0;
   this.npc.push({id:++this.serial,x:x+(this.random()-.5)*1.5,z:z+(this.random()-.5)*1.5,
    boss,hp:boss?300+this.members.length*68:74+this.wave*5,yaw:0,gun:boss?11:5+(this.serial*7)%15,
    fire:this.time+1.6+j*.11,speed:2.6+this.wave*.18+this.random()*.55})
  }
 }
 enemy(g,alive,dt){
  const nearest=alive.slice().sort((a,b)=>distance(g,a)-distance(g,b));
  const from=point(g.x,g.boss?1.86:1.58,g.z);
  const sight=nearest.find(p=>distance(g,p)<31&&visible(this.map,from,eye(p),this.clouds));
  const target=sight||nearest[0],r=distance(g,target);
  let step=target;
  if(!sight||r>12){
   const field=flow(this.clear,target),i=cell(g.x,g.z),n=field[i];
   if(n&&n!==i)step=coord(n);
   const len=distance(g,step)||1,speed=Math.min(len,g.speed*dt);
   const x=g.x+(step.x-g.x)*speed/len,z=g.z+(step.z-g.z)*speed/len;
   if(!blocked(this.map,x,g.z,.28))g.x=x;
   if(!blocked(this.map,g.x,z,.28))g.z=z
  }
  const face=sight?target:step;
  g.yaw=Math.atan2(face.x-g.x,face.z-g.z);
  if(!sight||this.time<g.fire)return;
  g.fire=this.time+(g.boss?.79:1.28+this.random()*.68);
  const to=eye(target);
  if(this.time>=target.invulnerable&&this.random()<clamp(.88-r*.022,.27,.87)){
   target.hp=Math.max(0,target.hp-(g.boss?14:6+this.wave));
   this.event('hurt',{id:target.id,from});
   if(!target.hp){target.use=false;target.reload=null}
  }else to.y+=1.2;
  this.event('shot',{id:0,from,to,gun:g.gun})
 }
 tick(dt=.05){
  if(this.result)return;
  const online=this.members.filter(p=>p.connected);
  if(!online.length)return;
  this.time+=dt;
  const alive=online.filter(p=>p.hp>0);
  if(!alive.length){this.result='lost';return}
  for(const p of online){
   p.credit=Math.min(3.6,p.credit+dt*13);
   if(p.reload&&p.reload<=this.time){p.mag[p.gun]=weapons[p.gun].mag;p.reload=null}
   if(p.hp)continue;
   const helper=alive.find(a=>a.use&&this.time-a.lastInput<.45&&distance(a,p)<3&&visible(this.map,eye(a),point(p.x,.92,p.z)));
   p.help=helper?p.help+dt:0;
   if(p.help>=2){
    p.hp=62;p.invulnerable=this.time+3;p.help=0;helper.revives++;
    this.event('revive',{id:p.id,by:helper.id})
   }
  }
  this.explosives(dt);
  this.npc=this.npc.filter(g=>g.hp>0);
  if(this.next){
   if(this.time>=this.next)this.launch()
  }else if(!this.npc.length){
   if(this.wave===5){this.result='won';return}
   this.next=this.time+5;
   for(const p of this.members){
    p.hp=Math.min(100,p.hp+38);p.frag=Math.min(3,p.frag+1);p.fog=Math.min(2,p.fog+1);
    p.help=0;p.mag=weapons.map(w=>w.mag);p.reload=null
   }
   this.event('supply',{})
  }
  for(const g of this.npc){
   const live=alive.filter(p=>p.hp>0);
   if(live.length)this.enemy(g,live,dt)
  }
  if(online.every(p=>!p.hp))this.result='lost'
 }
 snapshot(){
  const players=this.members.map(p=>({id:p.id,x:round(p.x),z:round(p.z),y:round(p.y),height:round(p.height),
   yaw:round(p.yaw),gun:p.gun,hp:p.hp,help:round(p.help),med:p.med,frag:p.frag,fog:p.fog,kills:p.kills,revives:p.revives}));
  const enemies=this.npc.map(g=>({id:g.id,x:round(g.x),z:round(g.z),yaw:round(g.yaw),gun:g.gun,hp:g.hp,boss:g.boss}));
  const bombs=this.bombs.map(b=>({id:b.id,x:round(b.x),z:round(b.z),y:round(b.y),t:round(b.t),fog:b.fog}));
  return {type:'frame',time:round(this.time),wave:this.wave,wait:round(Math.max(0,this.next-this.time)),players,enemies,bombs,
   clouds:this.clouds.map(c=>({...c,t:round(c.t)})),events:this.events.splice(0)}
 }
}
module.exports={SquadMatch,blocked,trace,visible,flow,cell};
