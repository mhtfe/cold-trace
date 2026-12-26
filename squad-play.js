'use strict';
function buildSquadArena(p){
 const map=special.district;
 solids=map.walls;
 const zone=map.index;
 for(const b of solids){
  const {kind,x,z,w,d,h,bottom}=b;
  if(kind==='cargo'){
   for(let j=0;j<h;j+=3)container(group(p,0,j,0),x,z,w*2,3,d*2,j||x<0?red:steel);
   continue
  }
  if(kind==='truck'){truck(p,x,z);continue}
  if(kind==='crate'){
   box(p,x,h/2,z,w*2,h,d*2,0x765d46);
   for(const s of [-1,1]){
    box(p,x+s*w*.74,h/2,z,.085,h+.035,d*2+.06,gunmetal);
    box(p,x,h*.76,z+s*(d+.01),.74,.19,.021,0xd19340)
   }
   continue
  }
  const mat=kind==='edge'?wall:kind==='roof'?steel:masonry([0,2,4][zone]);
  box(p,x,(h+bottom)/2,z,2*w,h-bottom,2*d,mat);
  box(p,x,h+.07,z,2*w+.2,.14,2*d+.2,zone===2?snow:gunmetal);
  if(kind==='edge'){
   const across=w>d;
   for(let t=-24;t<=24;t+=8){
    const mx=across?t:x,mz=across?z:t;
    box(p,mx,2.38,mz,across?.52:2.24,4.76,across?2.24:.52,steel);
    cyl(p,mx,4.94,mz,.09,.43,lit(0xf38948));glow(p,mx,5,mz,2.1,0xff8840,.67)
   }
  }else if(kind==='brick'&&w>2&&d>1.3){
   for(const s of [-1,1]){
    const front=group(p,x,0,z+s*d);front.rotation.y=s>0?0:pi;
    shopWindow(front,0,1.82,.05,Math.min(w*1.6,4.1),Math.floor(x+z));
    label(front,zone===2?'RIDGE  /  04':'VARDEN  /  09',0,3.37,.11,3.7,.67,'#fff4d6','#69392b')
   }
  }
 }
 for(const hut of map.roofs){
  box(p,hut.x,.035,hut.z,10,.07,10,0x484539);
  for(const s of [-1,1]){
   const door=group(p,hut.x,0,hut.z+5.23*s);door.rotation.y=s>0?0:pi;
   label(door,zone===2?'MED  /  21':'NINTH',0,3.42,0,3.56,.84,'#ffecb3','#943f27');
   box(door,0,3,0,3.4,.085,.35,lit(0xe4c984));glow(door,0,2.96,0,3.6,0xffcb77,.6)
  }
  box(p,hut.x,3.8,hut.z,1.79,.09,.51,lit(0xfbd181));
  glow(p,hut.x,3.71,hut.z,4.3,0xffb769,.94)
 }
 for(const side of [-1,1]){
  for(const z of [-29,-3,26])streetLamp(p,side*29.84,z,-side);
  for(let i=0;i<8;i++){
   const x=(i-3.5)*9;
   if(zone===0)box(p,x,6.6,side*46,8.7,12+(i%3)*6,8,windowsMat(i%3));
   if(zone===1)container(p,x,side*43,8.5,4,4,i%2?steel:red);
   if(zone===2)mesh(p,firShape(i%3),treeFinish,x,0,side*(40+i%2*4),10,10+i%4,10)
  }
 }
 for(const [x,z] of map.gates){
  for(const s of [-1,1])box(p,x+s*1.23,.035,z,.185,.032,2.64,0xa7834d);
  box(p,x,.034,z,2.51,.031,.13,0xa7834d)
 }
 box(p,0,.042,17.5,7,.034,.14,lit(0x58ab99));
 label(p,'SQUAD   /   04',0,3.25,35.88,7,1.1,'#a5e3d3','#153137').rotation.y=pi
}
function squadBegin(){
 const r=squad.room;
 squad.last=null;squad.first=true;squad.resuming=false;squad.waiting=0;squad.mark=null;squad.hudHash='';
 squad.actors.clear();squad.grenades.clear();
 $('teamTags').replaceChildren();$('squadHud').replaceChildren();
 $('squadHud').hidden=$('teamTags').hidden=false;
 for(const id of ['detect','tip','prompt','hint','caption','notice','radio'])$(id).textContent='';
 captionTime=0;
 mini='squad';kitReturn=null;
 start([2,31,66][r.map]);
 const i=r.members.findIndex(p=>p.id===squad.id);
 [player.x,player.z]=special.district.starts[i];selected=r.members[i].gun;
 player.fog=2;movement(0);hud()
}
function squadInput(action='move'){
 if(mini!=='squad'||squad.first||squad.room?.phase!=='play'||!player.hp)return;
 const {x,z,y,yaw,pitch,height}=player;
 squadSend({type:'input',round:squad.room.round,x,z,y,yaw,pitch,height,lean,gun:selected,aim:!!aiming,
  use:mode==='play'&&!!keys.KeyE,action})
}
function squadMember(id){return squad.room.members.find(p=>p.id===id)}
function squadColor(id){return squadColors[squad.room.members.findIndex(m=>m.id===id)]||'#91f8df'}
function squadUnit(data,ally){
 const key=(ally?'p':'g')+data.id;
 let a=squad.actors.get(key);
 if(!a){
  a={...soldier(stage,false,!!data.boss),ally,dead:false,step:0};
  a.root.position.set(data.x,data.y||0,data.z);
  if(ally){
   const member=squadMember(data.id);
   const shade=finishes[member?.outfit]||cloth;
   a.body.traverse(o=>{if(o.material===material(0x465059))o.material=shade});
   const color=squadColor(data.id);
   for(const side of [-1,1])cyl(a.body,side*.313,1.286,-.037,.11,.09,lit(parseInt(color.slice(1),16)));
   a.tag=document.createElement('span');a.tag.className='netTag';a.tag.style.color=color;
   $('teamTags').append(a.tag)
  }
  squad.actors.set(key,a)
 }
 if(a.weapon!==data.gun&&Number.isInteger(data.gun)&&weapons[data.gun])patrolWeapon(a,data.gun);
 a.data=data;a.present=true;
 if(ally){
  const member=squadMember(data.id);a.root.visible=!!member?.online;
  a.tag.textContent=(data.hp?'◆ ':'✚ ')+(member?.name||'')+'  '+digits(data.hp);
  a.tag.style.color=data.hp?squadColor(data.id):'#ffb274'
 }
}
function squadEvents(events){
 for(const e of events){
  if(e.type==='shot'){
   const o=V(e.from.x,e.from.y,e.from.z),end=V(e.to.x,e.to.y,e.to.z);
   const local=e.id===squad.id;
   if(!local&&dist(player,o)<45)report(weapons[e.gun]?.kind||0,.46,o);
   if(!settings.low){
    if(local)o.lerp(end,.018).add(V(.06,-.136,0));
    tracer(o,end,e.id?0xb7eaff:0xff9f58,.074,.009);
    if(dist(player,end)<27)spark(end,2)
   }
  }else if(e.type==='hit'&&e.id===squad.id){
   hit=.16;score.hits++;
   if(e.kill){tell(L('Enemy down','دشمن از پا درآمد'),.8);sound(1030,.11,.12,false,660)}
  }else if(e.type==='hurt'&&e.id===squad.id){
   lastDamage=e.from;hurt=1;sound(290,.37,.38,true)
  }else if(e.type==='mark'){
   squad.mark={...e.at,t:5};sound(884,.19,.16,false,1207);
   tell(L('Team marker','نشان تیم'),1.1)
  }else if(e.type==='blast')blast(e.at.x,e.at.y,e.at.z);
  else if(e.type==='revive'){
   if(settings.toggleUse&&e.by===squad.id)keys.KeyE=false;
   tell(L('Teammate revived','هم‌تیمی احیا شد'));sound(460,.34,.2,false,865)
  }else if(e.type==='supply'){
   reloading=0;ammo=weapons.map(w=>[w.mag,w.res]);tell(L('Squad resupplied','تیم دوباره تجهیز شد'))
  }
 }
}
function squadFrame(m){
 const self=m.players.find(p=>p.id===squad.id);
 if(!self)return;
 if(squad.first){
  player.x=self.x;player.z=self.z;player.y=self.y;player.yaw=self.yaw;
  squad.first=false
 }
 if(self.hp<=0&&player.hp>0){
  keys={};holding='';aiming=shooting=false;reloading=0;special.slide=0;vault=null;lean=0
 }
 player.hp=self.hp;player.med=self.med;player.frag=self.frag;player.fog=self.fog;score.kills=self.kills;
 for(const a of squad.actors.values())a.present=false;
 for(const p of m.players)if(p.id!==squad.id)squadUnit(p,true);
 for(const g of m.enemies)squadUnit(g,false);
 for(const [key,a] of squad.actors)if(!a.present){
  a.root.removeFromParent();a.tag?.remove();a.root.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
  squad.actors.delete(key)
 }
 for(const [id,b] of squad.grenades)if(!m.bombs.some(q=>q.id===id)){
  b.m.removeFromParent();squad.grenades.delete(id)
 }
 for(const data of m.bombs){
  if(!squad.grenades.has(data.id)){
   const obj=cyl(fx,0,0,0,.095,.25,data.fog?0xafd9de:0x4c5d3d);
   squad.grenades.set(data.id,{m:obj,online:true,fog:data.fog})
  }
  const b=squad.grenades.get(data.id);
  b.m.position.set(data.x,data.y,data.z);b.t=data.t;b.m.rotation.z=data.t*9
 }
 bombs=Array.from(squad.grenades.values());
 for(const s of smoke)if(!m.clouds.some(b=>b.id===s.id)){
  s.t=0;s.g.children.forEach(o=>o.material.dispose());s.g.removeFromParent()
 }
 smoke=smoke.filter(s=>s.t>0);
 for(const cloud of m.clouds){
  let s=smoke.find(c=>c.id===cloud.id);
  if(!s){
   const g=group(fx,cloud.x,0,cloud.z);
   s={...cloud,g,radius:0};smoke.push(s);
   if(mode==='play')sound(3400,1.96,.68,true);
   for(let j=0;j<30;j++){
    const o=new T.Sprite(new T.SpriteMaterial({map:glowMap,color:0xb1bec4,depthWrite:false,transparent:true}));
    o.position.set(rng()*5-2.5,rng()*3.5,rng()*5-2.5);o.scale.setScalar(10);g.add(o)
   }
  }
  s.t=cloud.t
 }
 if(mode==='play')squadEvents(m.events);
 else if(m.events.some(e=>e.type==='supply')){ammo=weapons.map(w=>[w.mag,w.res]);reloading=0}
 squad.last=m
}
function squadTick(dt){
 if(!player.hp){
  camera.position.y=player.y+.63;rig.visible=false;$('scope').hidden=true
 }
 squad.waiting-=dt;
 if(squad.waiting<=0){squadInput();squad.waiting=.055}
 if(squad.mark&&(squad.mark.t-=dt)<=0)squad.mark=null;
 const alpha=1-Math.exp(-dt*17);
 for(const a of squad.actors.values()){
  const d=a.data,pos=a.root.position,down=!d.hp;
  const walking=dist(pos,d)>.035&&!down;
  pos.x=mix(pos.x,d.x,alpha);pos.z=mix(pos.z,d.z,alpha);
  pos.y=mix(pos.y,(d.y||0)+(down?.22:0),alpha);
  const yaw=a.ally?d.yaw:d.yaw+pi;
  a.root.rotation.y+=Math.atan2(Math.sin(yaw-a.root.rotation.y),Math.cos(yaw-a.root.rotation.y))*alpha;
  a.root.rotation.x=mix(a.root.rotation.x,down?-1.5:0,alpha);
  a.body.scale.y=a.ally&&!down?clamp(d.height/1.67,.66,1):1;
  if(a.carried)a.carried.visible=!down;
  if(walking)a.step+=dt*10;
  a.legs[0].rotation.x=walking?Math.sin(a.step)*.47:0;a.legs[1].rotation.x=-a.legs[0].rotation.x;
  if(a.tag){
   const v=pos.clone().add(V(0,down?.87:2.19,0)).project(camera);
   a.tag.hidden=!a.root.visible||v.z>1||v.z< -1||Math.abs(v.x)>.98||Math.abs(v.y)>.96;
   a.tag.style.left=(50+50*v.x)+'%';a.tag.style.top=(50-50*v.y)+'%'
  }
 }
}
function squadHud(){
 const r=squad.room,m=squad.last;
 $('target').hidden=true;
 $('mission').textContent=L('Co-op · ','گروهی · ')+squadNames()[r.map]+'   /   '+L('Wave ','موج ')+digits(m?.wave||0)+' / '+digits(5);
 $('detect').textContent=m?(m.wait>0?L('Next wave in ','آغاز موج تا ')+digits(Math.ceil(m.wait)):L('Hostiles · ','دشمنان · ')+digits(m.enemies.length)):'';
 $('hint').innerHTML=tag('KeyB')+L(' Team marker   ',' نشان تیم  ')+tag('KeyE')+L(' Revive   ',' احیا  ')+tag('Tab')+L(' Map',' نقشه');
 $('side').textContent='';$('tip').textContent='';$('prompt').textContent='';
 if(!m)return;
 const me=m.players.find(p=>p.id===squad.id);
 const injured=m.players.filter(p=>p.id!==me.id&&!p.hp&&squadMember(p.id)?.online).sort((a,b)=>dist(player,a)-dist(player,b))[0];
 if(!player.hp){
  $('prompt').textContent=L('Down · wait for a teammate','زمین خوردی · منتظر کمک هم‌تیمی بمان')+(me.help?' '+digits(Math.round(me.help*50))+'%':'');
 }else if(injured&&dist(injured,player)<3){
  $('prompt').textContent='['+keyText('KeyE')+'] '+L('Revive ','احیای ')+squadMember(injured.id).name+' '+digits(Math.round(injured.help*50))+'%'
 }else if(!locked)$('prompt').textContent=L('Click to control the camera','برای کنترل دوربین کلیک کن');
 const mark=injured||squad.mark;
 if(mark){
  const v=V(mark.x,(mark.y||0)+1.4,mark.z).project(camera);
  const t=$('target');t.hidden=false;t.dataset.symbol=injured?'✚':'◆';
  t.style.left=clamp(50+v.x*(v.z>1?-50:50),6,94)+'%';t.style.top=clamp(50-v.y*50,18,79)+'%';
  t.textContent=(v.z>1?L('Turn ','برگرد '):'')+digits(Math.ceil(dist(mark,player)))+L(' m',' متر')
 }
 const state=r.members.map(p=>{
  const data=m.players.find(q=>q.id===p.id);
  return [p.id,p.name,p.online?data?.hp||0:-1,data?.kills||0]
 });
 const hash=JSON.stringify([state,squad.ms,r.host]);
 if(hash===squad.hudHash)return;
 squad.hudHash=hash;
 const block=$('squadHud');block.replaceChildren();block.dir=fa()?'rtl':'ltr';
 const small=document.createElement('small');small.textContent=r.code+'  ·  '+(squad.ms?squad.ms+' ms':'ONLINE');block.append(small);
 for(const [id,name,hp,kills] of state){
  const row=document.createElement('div'),nick=document.createElement('bdi'),stat=document.createElement('span');
  nick.textContent=(id===r.host?'★ ':'')+name;row.style.color=squadColor(id);
  stat.textContent=hp<0?'…':(hp?'♥ '+digits(hp):'✚')+'   ·   '+digits(kills);
  row.append(nick,stat);block.append(row)
 }
}
function squadMapIcons(ctx,scale,dot){
 if(!squad.last)return;
 for(const p of squad.last.players)if(p.id!==squad.id&&squadMember(p.id)?.online)dot(p,p.hp?squadColor(p.id):'#ffb274',8);
 for(const g of squad.last.enemies)if(dist(g,player)<23||squad.last.enemies.length<=2)dot(g,'#ff8574');
 if(squad.mark)dot(squad.mark,'#ffb152',9)
}
