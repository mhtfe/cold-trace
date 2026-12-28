'use strict';
const pad=n=>String(n).padStart(2,'0');
const keyOf=i=>'coldtrace.'+(i===0?'story':'story'+i);
const safeJson=s=>{try{return JSON.parse(s)}catch{return null}};
function get(k){try{return safeJson(localStorage.getItem(k))}catch{return null}}
const settings={lang:1,volume:52,quality:1,difficulty:1,sensitivity:48,fov:76,voices:1,slot:0,bindings:{},speech:90,music:36,ambient:58,effects:80,bob:70,shake:65,zoomRun:70,blastShake:54,low:0,colors:0,subtitle:18,subBg:78,subTime:100,speakers:1,captions:1,vertical:48,invert:0,aimScale:55,scopeScale:24,adaptive:1,metrics:0,toggleRun:0,toggleCrouch:0,toggleADS:0,toggleUse:0,toggleMap:0,...get('coldtrace.options')};
function persist(){try{localStorage.setItem('coldtrace.options',JSON.stringify(settings))}catch{storageOK=false}}
const fresh=()=>({version:2,started:false,index:0,best:0,time:0,kills:0,kit:'none',files:[],side:[],layout:3,mods:weapons.map(()=>0),skins:weapons.map(()=>0),owned:[0,1,2,3,4],primary:0,tools:[],records:{},taught:{},history:[],cp:null,date:0});
let storageOK=true,mini='',restoreSlot=false,save=loadSlot(settings.slot),saveLabel=0;
function valid(s){
 const int=(v,m)=>Number.isInteger(v)&&v>=0&&v<=m;
 const point=a=>a&&Number.isFinite(a.x)&&Number.isFinite(a.z)&&Math.abs(a.x)<=65&&Math.abs(a.z)<=77;
 const list=(a,m)=>Array.isArray(a)&&a.length<=m&&a.every(v=>int(v,m-1));
 if(!s||![undefined,2].includes(s.version)||!int(s.index,89)||!int(s.best,90)||typeof s.started!=='boolean'||!list(s.files||[],18)||!list(s.side||[],18)||!['none','armor','shadow','ordnance'].includes(s.kit)||!int(s.kills,1e9)||!int(s.time,1e10))return false;
 if(s.version===2&&(!Array.isArray(s.files)||!Array.isArray(s.side)||!Array.isArray(s.mods)||!Array.isArray(s.tools)||!s.records||typeof s.records!=='object'||!s.taught||typeof s.taught!=='object'))return false;
 if(s.mods&&(!Array.isArray(s.mods)||![5,weapons.length].includes(s.mods.length)||!s.mods.every(m=>int(m,15))))return false;
 if(s.layout!==undefined&&s.layout!==3)return false;
 if(s.layout===3&&(!Array.isArray(s.skins)||s.skins.length!==weapons.length||!s.skins.every(k=>int(k,5))||
  !list(s.owned,weapons.length)||![0,1,2,3,4,s.primary].every(i=>s.owned.includes(i))||new Set(s.owned).size!==s.owned.length))return false;
 if(s.tools&&(!Array.isArray(s.tools)||!s.tools.every(t=>['decoder','pass'].includes(t))))return false;
 if(s.date!==undefined&&!int(s.date,1e14))return false;
 if(s.records&&Object.values(s.records).some(n=>!int(n,1e7)))return false;
 if(s.history!==undefined&&(!Array.isArray(s.history)||s.history.length>12||!s.history.every(id=>typeof id==='string'&&/^[a-z0-9-]{1,36}$/.test(id))))return false;
 const c=s.cp;if(!c)return true;
 if(c.courseRevision!==undefined&&!int(c.courseRevision,1))return false;
 const count=waypoints(route(Math.floor(s.index/5),s.index%5)).length;
 if(c.order&&(!Array.isArray(c.order)||c.order.length!==count||new Set(c.order).size!==count||!c.order.every(i=>int(i,count-1))))return false;
 if(!point(c.p)||!int(c.phase,count)||!int(c.selected,s.layout===3?weapons.length-1:4)||!Array.isArray(c.guards)||c.guards.length>80||!Array.isArray(c.ammo)||c.ammo.length!==(s.layout===3?weapons.length:5)||!c.ammo.every(a=>Array.isArray(a)&&a.length===2&&a.every(n=>int(n,2000))))return false;
 const numeric=(o,keys)=>keys.every(k=>Number.isFinite(o[k])&&Math.abs(o[k])<1e7);
 if(!numeric(c.p,['hp','shield','yaw','pitch','frag','fog','height','stamina','med','y'])||c.p.hp<=0||c.p.hp>100||!numeric(c,['alarm','hold'])||!c.score||!numeric(c.score,['elapsed','kills','shots','hits','head']))return false;
 if(!numeric(c.p,['vy'])||c.p.y<0||c.p.y>6||c.p.height<.85||c.p.height>2||c.friend&&!numeric(c.friend,['y']))return false;
 if(c.command!==undefined&&(!['follow','wait','cover'].includes(c.command)||c.command==='cover'&&!point(c.safe)))return false;
 if(s.layout===3&&(!s.owned.includes(c.selected)||!c.guards.every(g=>g&&int(g.weapon,weapons.length-1)&&typeof g.collected==='boolean')))return false;
 if(!c.guards.every(g=>point(g)&&numeric(g,['hp','facing','baseX','baseZ','y'])&&typeof g.dead==='boolean'&&typeof g.boss==='boolean')||!Array.isArray(c.barrels)||!Array.isArray(c.boxes)||c.friend&&!point(c.friend))return false;
 return !c.flags||Object.values(c.flags).every(x=>typeof x==='boolean')
}
function upgradeProfile(data){
 const defaults=fresh();
 if(!data)return defaults;
 const next={...defaults,...data,version:2,layout:3};
 if(data.layout!==3){
  next.cp=null;
  next.mods=defaults.mods.map((_,i)=>data.mods?.[i]||0);
  next.owned=defaults.owned;next.primary=0;next.skins=defaults.skins
 }
 return next
}
function loadSlot(slot){
 const id=keyOf(slot),a=get(id),b=get(id+'.backup');
 restoreSlot=!valid(a)&&valid(b);
 return upgradeProfile(valid(a)?a:restoreSlot?b:null)
}
function commit(){
 if(mini)return;
 save.date=Date.now();const k=keyOf(settings.slot);
 try{
 const prev=localStorage.getItem(k);
 if(valid(safeJson(prev)))localStorage.setItem(k+'.backup',prev);
 const data=JSON.stringify(save);
 if(!valid(save))throw Error('invalid state');restoreSlot=false;
 localStorage.setItem(k,data);storageOK=localStorage.getItem(k)===data
 }catch{storageOK=false}
 saveLabel=3.5
}
function checkpoint(){
 if(mini||!['play','paused'].includes(mode)||player.hp<=0||vault||special.ride||special.crossing)return;
 const p={...player,vy:0};delete p.path;
 save.cp={p,phase,courseRevision:special.legacy?0:1,order:nodes.map(n=>n.id),selected,ammo:ammo.map(a=>[...a]),hold,alarm:alarmTime,score:{...score},alerted,
 guards:guards.map(({x,z,y=0,baseX,baseZ,hp,dead,boss,facing,weapon,collected=false})=>({x,z,y,baseX,baseZ,hp,dead,boss,facing,weapon,collected})),
 barrels:barrels.map(o=>o.alive),boxes:supplies.map(o=>o.o.visible),
 friend:daughter?{x:daughter.position.x,y:daughter.position.y,z:daughter.position.z}:null,flags:{...special.flags},command:special.cmd,safe:special.safe};
 commit()
}
function restore(c){
 if(!c)return;
 for(const key of Object.keys(player))if(typeof c.p[key]==='number')player[key]=c.p[key];phase=c.phase;selected=c.selected;ammo=c.ammo.map(a=>[...a]);score={...c.score};hold=c.hold;activated=hold>0;alarmTime=c.alarm;alerted=c.alerted;
 if(c.order)nodes=c.order.map(i=>nodes[i]);
 nodes.forEach((n,i)=>n.o.visible=i>=phase);
 if(special.blockade&&phase>=3)special.blockade.h=0;
 c.guards.forEach((data,i)=>{
 const g=guards[i]||spawnGuard(data.x,data.z,data.boss);
 for(const k of ['x','z','y','baseX','baseZ','hp','dead','boss','facing'])g[k]=data[k];g.root.position.set(g.x,g.y,g.z);g.down=data.dead?1:0;
 g.collected=data.collected;patrolWeapon(g,data.weapon);if(g.dead)dropWeapon(g)
 });
 barrels.forEach((b,i)=>b.alive=b.o.visible=c.barrels[i]!==false);
 supplies.forEach((o,i)=>o.o.visible=c.boxes[i]!==false);
 if(c.friend&&daughter)daughter.position.set(c.friend.x,c.friend.y||0,c.friend.z);
 if(c.friend&&daughter&&c.command){special.cmd=c.command;if(c.command==='cover')special.safe={x:c.safe.x,z:c.safe.z}}
 Object.assign(special.flags,c.flags||{});syncFlags();
 if(special.trees)for(const actor of [player,...guards])clearRestoredTrunk(actor)
}
function saveTime(s){return s.date?new Date(s.date).toLocaleString(fa()?'fa-IR':'en-GB'):L('Empty','خالی')}
function saveStatus(){return !storageOK?L('Storage blocked • session only','ذخیره مسدود است • فقط همین جلسه'):mini?L('Practice • progress isolated','تمرین • جدا از داستان'):L('Saved ','ذخیره شد ')+saveTime(save)}
function exportProfile(){
 const url=URL.createObjectURL(new Blob([JSON.stringify({game:'ColdTrace',version:2,profile:save},null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='ColdTrace-'+(settings.slot+1)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
function importProfile(){
 const pick=document.createElement('input');pick.type='file';pick.accept='.json';
 pick.onchange=async()=>{
 try{
 const f=pick.files[0];if(!f||f.size>300000)throw Error();
 const data=JSON.parse(await f.text(),(k,x)=>['__proto__','prototype','constructor'].includes(k)?undefined:x);
 if(data.game!=='ColdTrace'||data.version!==2||data.profile?.version!==2||!valid(data.profile))throw Error();
 askReplace(data.profile)
 }catch{$('warning').textContent=L('Invalid or incompatible save','فایل خراب یا ناسازگار است')}
 };pick.click()
}
function askReplace(data){
 panel(L('PROFILE','پرونده')+' '+digits(settings.slot+1),L('Restore this save?','این ذخیره بازیابی شود؟'),'<p>'+saveTime(data)+' • '+digits(data.best)+'/90</p>',[
 button(L('Restore','بازیابی'),()=>{save=upgradeProfile(data);commit();home()},true),button(L('Cancel','انصراف'),profiles)],profiles)
}
function profiles(){
 const bs=[0,1,2].map(i=>{
 const current=get(keyOf(i)),prev=get(keyOf(i)+'.backup'),s=valid(current)?current:valid(prev)?prev:fresh();
 return button((i===settings.slot?'✓ ':'')+L('Profile ','پروندهٔ ')+digits(i+1)+' · '+digits(s.best)+'/90 <span>'+saveTime(s)+'</span>',()=>{
 settings.slot=i;persist();save=loadSlot(i);home()
 })
 });
 const backup=get(keyOf(settings.slot)+'.backup');
 panel(L('LOCAL SAVES','ذخیره‌های محلی'),L('Profiles','پرونده‌ها'),'<div class="list" id="slots"></div><p id="warning">'+L('Import and export apply to the selected profile.','دریافت و بازیابی برای پروندهٔ انتخاب‌شده انجام می‌شود.')+'</p>',
 [button(L('Export','دریافت فایل'),exportProfile),button(L('Import','بارگذاری فایل'),importProfile),...(valid(backup)?[button(L('Restore backup','بازیابی پشتیبان'),()=>askReplace(backup))]:[]),button(L('Back','بازگشت'),closePanel)]);
 $('slots').append(...bs)
}
