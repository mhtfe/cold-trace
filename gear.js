'use strict';
let viewWeapon=0,displayGun,displayYaw=0,gearDrag=false,gearFrom=0;
const originalWeapons=weapons.map(w=>({...w}));
const installations=guns.map((g,id)=>{
 const scope=group(g,0,.112,-.087),mag=group(g,0,-.213,-.09),grip=group(g,0,-.118,-.272),can=group(g,0,0,g.userData.tip-.065);
 for(let a of [-1,1])box(scope,a*.047,.019,0,.012,.075,.048,0x765844);
 box(scope,0,.061,0,.107,.013,.046,0x765844);
 box(mag,0,0,0,.081,.099,.12,0x4c4232);
 cyl(grip,0,0,0,.033,.146,nylon);
 cyl(can,0,0,0,.037,.19,ink).rotation.x=pi/2;
 return [scope,mag,grip,can]
});
function compatible(i,j){i=weapons[i].kind;return ![[3,0],[2,1],[1,2],[1,3],[2,3]].some(a=>i===a[0]&&j===a[1])}
function mod(i,j){return mini!=='squad'&&compatible(i,j)&&!!(save.mods[i]&(1<<j))}
function configure(){
 weapons.forEach((w,i)=>{
 const b=originalWeapons[i];Object.assign(w,b);
 installations[i].forEach((obj,j)=>obj.visible=mod(i,j));
 if(mod(i,0)){w.zoom*=.8;w.spread*=.86}
 if(mod(i,1)){w.mag+=Math.ceil(b.mag*.38);w.reload+=.38}
 if(mod(i,2))w.spread*=.72;
 if(mod(i,3))w.damage*=.91;
 w.weight=installations[i].reduce((v,o,j)=>v+(o.visible?[.22,.47,.39,.31][j]:0),0);
 w.noise=[1,10,15].includes(i)?4:mod(i,3)?10:w.kind===3?47:32;
 coatWeapon(i)
 })
}
const labScene=new T.Scene(),labCam=new T.PerspectiveCamera(36,2,.01,6);
labScene.background=new T.Color(0x101b23);
labScene.add(new T.HemisphereLight(0xc9e6ff,0xd18d67,3));
const labLamp=new T.DirectionalLight(0xffe6ce,3.8);labLamp.position.set(1,2,2);labScene.add(labLamp);
function workbench(){
 configure();
 const i=viewWeapon,w=weapons[i];
 if(displayGun){displayGun.traverse(o=>{if(o.isInstancedMesh)o.dispose()});displayGun.removeFromParent()}
 displayGun=group(labScene,0,0,w.kind===1?-.86:-1.12);const copy=guns[i].clone();copy.visible=true;copy.position.set(0,.028,.13);copy.userData={};displayGun.add(copy);
 const stats=L('Extra weight','وزن اضافه')+' '+digits(w.weight.toFixed(2))+' kg · '+L('Dispersion','پراکندگی')+' '+digits((w.spread*1000).toFixed(1))+' · '+L('Noise','صدا')+' '+digits(w.noise)+' m · '+L('Zoom','بزرگ‌نمایی')+' '+digits((76/w.zoom).toFixed(1))+'× · '+L('Reload','خشاب')+' '+digits(w.mag)+' / '+digits(w.reload.toFixed(2))+' s';
 const aimMs=Math.round(1000*Math.log(10)*(1+w.weight*.28)/14);
 panel(L('WORKBENCH','میز تجهیزات'),weaponName(i),'<div id="wardrobe"></div><canvas id="bench" width="840" height="286"></canvas><div class="meta">'+L('Drag to rotate','برای چرخاندن بکش')+' • '+stats+' • '+L('Aim time ≈ ','زمان تقریبی نشانه‌گیری ')+digits(aimMs)+' ms</div><div id="parts"></div>',[
 button('◀',()=>{viewWeapon=(i+weapons.length-1)%weapons.length;workbench()}),button('▶',()=>{viewWeapon=(i+1)%weapons.length;workbench()}),
 button(L('Test in range','امتحان در میدان'),()=>practice('range'),true),button(L('Done','تأیید'),closePanel)]);
 mountArmory();
 const cv=$('bench');
 function renderWeapon(){
 displayGun.rotation.set(.22,pi/2+displayYaw-.22,-.065);
 const sz=renderer.getSize(new T.Vector2());labCam.aspect=cv.width/cv.height;labCam.updateProjectionMatrix();
 renderer.setSize(cv.width,cv.height,false);renderer.render(labScene,labCam);
 cv.getContext('2d').drawImage(renderer.domElement,0,0,cv.width,cv.height);
 renderer.setSize(sz.x,sz.y,false);draw()
 }
 cv.onpointerdown=e=>{gearDrag=true;gearFrom=e.clientX;cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=e=>{if(gearDrag){displayYaw+=(e.clientX-gearFrom)*.012;gearFrom=e.clientX;renderWeapon()}};
 cv.onlostpointercapture=()=>gearDrag=false;
 pairs('Optic · tighter zoom~اپتیک · بزرگ‌نمایی بیشتر|Extended mag · slower reload~خشاب بزرگ · تعویض کندتر|Grip · tighter grouping~دسته · پراکندگی کمتر|Suppressor · damage −9%~صداخفه‌کن · ۹٪ آسیب کمتر').forEach((label,j)=>{
 const b=button((mod(i,j)?'✓ ':'+ ')+label,()=>{save.mods[i]^=1<<j;commit();workbench()});b.disabled=!compatible(i,j);$('parts').append(b)
 });renderWeapon()
}
function practice(name){
 mini=name;start(0,false);
 if(name==='range')switchGun(viewWeapon)
}
function finishPractice(){
 const demo=mini==='demo';
 mode='complete';release();stopSpeech();
 if(demo&&phase<nodes.length){home();return}
 if(demo){
 const take=t=>{kitReturn=t;practice('reward')};
 panel(L('CLASS DEMO','نمایش کلاسی'),L('Choose and test','انتخاب و آزمایش'),'<p>'+L('Try your reward in the range. Story progress stays intact.','پاداش را در میدان آزمایش کن. داستان اصلی تغییر نمی‌کند.')+'</p>',[button(L('Armor +50','زره ۵۰+'),()=>take('armor'),true),button(L('Extra grenades','نارنجک اضافه'),()=>take('ordnance')),button(L('Exit','خروج'),home)],home)
 }else if(mini==='reward'&&kitReturn===null){
 mini='';brief(save.index)
 }else home()
}
const handModels=[];
for(const s of [-1,1]){
 const hand=group(rig);handModels.push(hand);
 ball(hand,0,0,0,.068,.071,.089,armor);
 for(let k=0;k<4;k++){
 const digit=group(hand,-s*.018,.028,-.057+k*.034);
 ball(digit,0,0,0,.058,.021,.022,nylon);
 ball(digit,-s*.042,.018,0,.021,.043,.019,ink)
 }
 ball(hand,s*.032,.038,-.049,.029,.054,.027,cloth).rotation.z=s*.74;
 const sleeve=between(rig,V(),V(0,1,0),.074,cloth);
 hand.userData.sleeve=sleeve
}
function animateHands(u){
 const w=weapons[selected],kind=w.kind,swing=Math.sin(u*pi);
 const mag=guns[selected].userData.mag;
 const dip=Math.pow(swing,2);
 mag.position.y=-.107-(kind===2?0:dip*[.19,.162,0,.228,.16][kind]);
 mag.position.z=(kind===1?.064:-.09)+(kind===2?.114*Math.sin(u*pi*4):0);
 mag.rotation.x=kind===4?dip*.9:0;
 handModels.forEach((hand,i)=>{
 const sign=i===0?-1:1;
 const grip=i===0?-.24:.07;
 hand.position.set(.051*sign,-.071,grip);
 if(i===0){
 const z=[-.084,.063,-.27,-.095,-.084][kind];
 hand.position.z=mix(grip,z,Math.min(1,swing*2.7));
 hand.position.y+=mag.position.y+.107-dip*.058;
 hand.position.x-=kind===4?.09*dip:0;
 if(kind===2)hand.position.z+=.08*Math.sin(u*pi*4);
 if(mod(selected,2))hand.position.y-=.036;
 if(holding||changing>0)hand.position.y+=.12;
 if(keys.KeyE)hand.position.z-=.18
 }
 hand.rotation.x=i===0?-.46*dip:-kick*.1;
 for(let j=1;j<5;j++)hand.children[j].rotation.z=sign*(.45+(j===1&&shooting?.56:0)-.5*swing);
 const sleeve=hand.userData.sleeve,start=V(sign*.248,-.29,.34),delta=hand.position.clone().sub(start);
 sleeve.position.copy(start.lerp(hand.position,.5));sleeve.scale.y=delta.length();sleeve.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize())
 })
}
function hitRange(o,d,len){
 if(!mini)return false;
 for(const t of special.targets){
 const hit=intersect(o,d,t.position.x,t.position.z,.76,.13,.78,2.32);
 if(hit<len){t.rotation.x=-.8;score.hits++;sound(1244,.3,.2,false,622);return true}
 }
 return false
}
