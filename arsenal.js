'use strict';
// A single weapon ID follows each firearm from the patrol to the ground to the player's inventory.
const newNamesEN=['Submachine gun','Precision','Double barrel','Revolver','Battle rifle','Machine pistol','Belt fed','Compact','Scout','Auto shotgun','Suppressed','Light support','Burst rifle','Heavy precision','Drum shotgun'];
const newNamesFA=['مسلسل سبک','تک‌تیرانداز','دولول','شش‌تیر','تفنگ رزمی','تپانچهٔ خودکار','تیربار سنگین','مسلسل کوتاه','دوربرد سبک','ساچمه‌ای خودکار','صداخفه‌کن','پشتیبان سبک','سه‌تیر','دوربرد سنگین','ساچمه‌ای خشاب‌گرد'];
const paintSchemes=[
 ['Carbon','کربن','#2a3036','#171b20','#525e65'],
 ['Tiger','ببر','#b36626','#291d17','#e1b076'],
 ['Ice shelf','یخچال','#dedfd5','#647581','#90b1b8'],
 ['Nightfall','شفق','#172138','#3d5499','#40d4d7'],
 ['Foliage','جنگلی','#4c5a35','#202d22','#a09756'],
 ['Oxide','اکسید','#862521','#1c191c','#d3854a']
];
const finishes=paintSchemes.map((colors,i)=>{
 const rng=random(249+i);
 const canvas=paint(512,256,(ctx,w,h)=>{
  ctx.fillStyle=colors[2];ctx.fillRect(0,0,w,h);
  for(let j=0;j<175;j++){
   ctx.fillStyle=colors[3+(j%2)];ctx.globalAlpha=i===0?.08:.72;
   const x=rng()*w,y=rng()*h;
   ctx.beginPath();ctx.moveTo(x,y);
   for(let p=0;p<9;p++)ctx.lineTo(x+rng()*42-p*7,y+p*11-rng()*21);
   ctx.closePath();ctx.fill()
  }
  ctx.globalAlpha=1;
  for(let j=0;j<420;j++){
   ctx.fillStyle=j%3?'#0000001f':'#e9f4ff34';
   ctx.fillRect(rng()*w,rng()*h,2+rng()*46,.7)
  }
  ctx.strokeStyle='#e2d4b8aa';ctx.lineWidth=1.5;ctx.strokeRect(1,1,w-2,h-2);
  noise(ctx,w,h,34)
 });
 const map=tex(canvas);
 return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.024,roughness:.48,metalness:.39})
});
function shapeWeapon(parent,i,firstPerson=false){
 const w=weapons[i],k=w.kind;
 const gun=rifle(parent,k,firstPerson);
 const shell=group(gun);
 const short=k===1,front=gun.userData.tip;
 const length=short?.224:Math.abs(front)-.14;
 const skinPart=(x,y,z,width,height,depth)=>{
  const part=box(shell,x,y,z,width,height,depth,finishes[0]);
  part.userData.coating=true;
  return part
 };
 skinPart(0,.014,-length/2+.088,.092,.094,length);
 if(!short)skinPart(0,.005,.235,.078,.115,.22);
 for(const side of [-1,1]){
  const edgeX=side*.048;
  for(let j=0;j<Math.ceil(length*22);j++){
   const hole=box(shell,edgeX,.022,.051-j*.043,.004,.021,.022,0x0c1116);
   hole.rotation.x=-.48
  }
  for(const z of [-.088,.08]){
   cyl(shell,side*.052,-.015,z,.009,.009,0x908679).rotation.z=pi/2;
   box(shell,side*.057,-.015,z,.001,.002,.013,ink).rotation.x=.67
  }
 }
 if([5,12,16].includes(i)){
  skinPart(0,-.116,-.252,.057,.168,.068).rotation.x=.29;
  for(let j=0;j<6;j++)box(shell,0,-.08-j*.018,-.255-j*.005,.061,.006,.071,ink)
 }
 if([7,14,19].includes(i)){
  const tube=cyl(shell,0,-.042,front+.16,.025,.365,gunmetal);tube.rotation.x=pi/2;
  for(let j=0;j<4;j++)cyl(shell,.062,.025,.01-j*.039,.016,.083,0xc58435)
 }
 if([8,11,19].includes(i)){
  const drum=cyl(shell,0,i===8?-.004:-.135,-.06,i===8?.064:.116,.16,0x584b3e);
  drum.rotation.x=i===8?pi/2:0
 }
 if(k===3||i===9||i===17){
  for(const sign of [-1,1])between(shell,V(0,-.03,front+.29),V(.1*sign,-.093,front+.094),.012,edge);
  const collar=cyl(shell,0,0,front+.037,.044,.094,0x635f55);collar.rotation.x=pi/2
 }
 if(i===15||i===12||i===10){
  cyl(shell,0,0,front-.05,.035,.23,ink).rotation.x=pi/2;
  gun.userData.tip-=.16
 }
 if(!firstPerson&&(i===13||i===6))skinPart(0,.133,-.054,.102,.107,.18);
 if(i===18)box(shell,0,0,front,.118,.082,.135,ink);
 if(i===11)for(let j=0;j<9;j++)cyl(shell,-.084,-.027*j,-.027,.013,.105,0xb49662).rotation.x=pi/2;
 if(i===0||i===9||i===15)skinPart(0,-.135,-.102,.081,.177,.09).rotation.x=.15;
 if(!short){
  label(shell,w.code,0,.001,.441,.067,.028,'#c7c7b9','#282c2d');
  for(let j=0;j<5;j++)box(shell,0,.062,.158+j*.029,.08,.008,.011,edge)
 }
 if(firstPerson){
  bake(shell);
  shell.traverse(o=>{if(o.material===finishes[0])o.userData.coating=true})
 }
 gun.userData.shell=shell;
 return gun
}
function coatWeapon(i){
 const chosen=finishes[save.skins[i]]||finishes[0];
 guns[i].userData.shell.traverse(o=>{if(o.userData.coating)o.material=chosen})
}
function cycleWeapon(dir){
 const list=mini?weapons.map((_,i)=>i):save.owned;
 const current=list.indexOf(selected);
 switchGun(list[(current+dir+list.length)%list.length])
}
// Bake a single static model per weapon. The hand-held and dropped copies
// share the player's base geometry, without any of the player's attachments.
const patrolModels=new Map();
function patrolWeapon(g,id){
 g.weapon=id;
 if(!patrolModels.has(id)){
  const model=shapeWeapon(new T.Group(),id);
  model.userData={weaponId:id};
  model.traverse(part=>{if(part.userData.coating)part.material=finishes[id%finishes.length]});
  bake(model);model.removeFromParent();patrolModels.set(id,model)
 }
 if(g.carried?.userData.weaponId!==id){
  g.carried?.removeFromParent();
  const gun=g.carried=patrolModels.get(id).clone();
  gun.position.set(.103,1.356,-.355);gun.rotation.x=.02;g.root.add(gun)
 }
 g.carried.visible=!g.dead
}
function dropWeapon(g){
 if(g.loot||g.collected)return;
 g.carried.visible=false;
 const loot=group(stage,g.x,g.y+.18,g.z);
 const obj=g.carried.clone();obj.position.set(0,0,0);obj.rotation.set(0,.28,pi/2);
 obj.visible=true;loot.add(obj);loot.rotation.y=g.facing;
 const aura=glow(loot,0,.05,0,1.8,0x69e3ff,.5);
 g.loot=loot;g.aura=aura
}
function nearestLoot(){
 let best=null,range=2.85;
 for(const g of guards){
  if(!g.loot||g.collected||Math.abs(player.y-g.y)>1.24)continue;
  const d=dist(g,player);
  g.aura.visible=d<25;g.aura.material.opacity=.6+Math.sin(seconds*4)*.26;
  if(d<range&&openLine(eye(),V(g.x,g.y+.41,g.z))){range=d;best=g}
 }
 return best
}
function grabWeapon(){
 const g=nearestLoot();if(!g)return;
 const i=g.weapon,w=weapons[i];
 g.collected=true;g.loot.visible=false;
 const found=!mini&&!save.owned.includes(i);
 if(found)save.owned.push(i);
 ammo[i][0]=w.mag;
 ammo[i][1]=Math.min(w.res,ammo[i][1]+w.mag*2);
 reloading=0;switchGun(i);
 tell((found?L('Unlocked • ','باز شد • '):L('Resupplied • ','مهمات دریافت شد • '))+weaponName(i),2.6);
 if(!mini)checkpoint()
}
function dressWard(){
 const fabric=settings.outfit===0?cloth:finishes[settings.outfit];
 for(const hand of handModels){
  hand.userData.sleeve.material=settings.outfit===0?gloveWeave:fabric;
  hand.children[0].material=settings.outfit===0?gloveLeather:fabric
 }
 if(hero)hero.body.traverse(o=>{
  if(o.material===cloth||o.userData.wardFabric){
   o.userData.wardFabric=true;o.material=fabric
  }
 })
}
function mountArmory(){
 const panel=document.querySelector('#wardrobe');
 const pick=document.createElement('select');
 for(let i=0;i<weapons.length;i++)pick.add(new Option((save.owned.includes(i)?'✓ ':'◇ ')+weaponName(i),String(i)));
 pick.value=String(viewWeapon);
 pick.onchange=()=>{viewWeapon=+pick.value;workbench()};
 const skin=document.createElement('select');
 paintSchemes.forEach(([en,fa],id)=>skin.add(new Option(L(en,fa),String(id))));
 skin.value=String(save.skins[viewWeapon]||0);
 skin.onchange=()=>{save.skins[viewWeapon]=+skin.value;commit();workbench()};
 const set=button(save.primary===viewWeapon?L('Equipped','مجهز'):L('Equip','انتخاب'),()=>{save.primary=viewWeapon;commit();workbench()});
 if(!save.owned.includes(viewWeapon)){set.disabled=true;set.textContent=L('Loot to unlock','از دشمن بردار')}
 pick.title=L('Weapon','سلاح');skin.title=L('Weapon finish','طرح سلاح');
 const outfit=document.createElement('select');
 for(let i=0;i<paintSchemes.length;i++){
  const [en,fa]=paintSchemes[i];
  outfit.add(new Option(L('Suit • ','لباس • ')+L(en,fa),String(i)))
 }
 outfit.value=String(settings.outfit);
 outfit.onchange=()=>{settings.outfit=+outfit.value;persist();dressWard()};
 panel.append(pick,skin,outfit,set)
}
