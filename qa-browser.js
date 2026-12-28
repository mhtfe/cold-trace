'use strict';
// Browser regression tests run in an isolated copy with in-memory storage.
function check(value,label){if(!value)throw Error(label)}
function selectFreshGun(){
 switchGun(0);fireWait=changing=reloading=0;ammo[0][0]=weapons[0].mag
}
function testObjective(){
 const n=objective();
 if(!mini&&special.i===0&&phase===0)score.elapsed=7;
 if(!mini&&special.i===0&&phase===2){
  player.x=n.x;player.z=n.z+9;player.y=0;player.yaw=0;player.pitch=-.1;
  selectFreshGun();movement(0);aiming=true;shoot();aiming=false;
  check(phase===3,'opening roadblock shot');return
 }
 player.x=n.x;player.z=n.z+.75;player.y=n.y||0;
 if(daughter)daughter.position.set(n.x,0,n.z);
 keys.KeyE=true;
 if(special.clinic)score.elapsed=12;
 for(let j=0;j<68&&mode==='play'&&n===nodes[phase];j++)objectives(.05);
 if(mode==='inspect'){
 if($('dial')){
 $('dial').value=special.i===49&&phase===nodes.length-1?11:mission.type==='H'?88+mission.ch:180;
 $('dial').oninput();$('panel').querySelector('.actions .primary').click()
 }else $('panel').querySelectorAll('.actions button')[1].click()
 }
 check(phase>0&&!n.o.visible,'goal stalled '+special.i+'/'+phase);
 if(movie)finishScene()
}
// Drive the opening with keyboard and mouse events on a separate in-memory profile.
function testOpening(){
const firstSlot=settings.slot,difficulty=settings.difficulty;
settings.slot=2;save=fresh();navigation();
settings.difficulty=0;
settings.quality=0;
function assertWalk(ok,reason){if(!ok)throw new Error(reason+' '+JSON.stringify([player.x,player.z,phase,mode,player.hp]))}
document.querySelector('#nav button').click();
document.querySelector('#panel .primary').click();
function advance(count){
 for(let f=0;f<count&&mode==='play';f++){seconds+=.033; tick(.033)}
}
function keyEvent(code,down){window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))}
function turnTo(x,z){
 const desired=Math.atan2(player.x-x,player.z-z);
 window.dispatchEvent(new MouseEvent('mousemove',{buttons:4,movementX:Math.round((player.yaw-desired)/(.00025+settings.sensitivity*.000038))}));
}
function goTo(x,z){
 turnTo(x,z);
 keyEvent('ShiftLeft',true);keyEvent('KeyW',true);
 for(let f=0;f<450&&mode==='play'&&!movie&&dist(player,{x,z})>.39;f++)advance(1);
 keyEvent('KeyW',false);keyEvent('ShiftLeft',false);
 assertWalk(dist(player,{x,z})<1||movie||mode==='complete','blocked walking toward '+x+' '+z)
}
advance(214);
assertWalk(!movie,'intro');
window.dispatchEvent(new MouseEvent('mousedown',{button:2}));advance(27);
window.dispatchEvent(new MouseEvent('mouseup',{button:2}));
assertWalk(special.flags.plate&&save.side.includes(0),'moving van plate');
goTo(26,26);advance(43);
goTo(26,8);advance(40);
assertWalk(phase===1,'recorder');
goTo(26,12);goTo(37,12);goTo(37,0);
assertWalk(movie?.index===18,'witness');
advance(210);
goTo(37,-10);goTo(28,-10);turnTo(28,-18);
window.dispatchEvent(new MouseEvent('mousemove',{buttons:4,movementY:55}));
window.dispatchEvent(new MouseEvent('mousedown',{button:2}));advance(7);
// A roaming guard can step in front of the tank. Keep aiming at the tank
// and compensate for recoil with the mouse until the road is open.
window.dispatchEvent(new MouseEvent('mousedown',{button:0}));
for(let f=0;f<54&&phase===2&&mode==='play';f++){
 const offset=(player.pitch+.12)/((.00025+settings.vertical*.000038)*settings.aimScale*.01);
 window.dispatchEvent(new MouseEvent('mousemove',{buttons:4,movementY:Math.round(offset)}));
 advance(1)
}
window.dispatchEvent(new MouseEvent('mouseup',{button:0}));
window.dispatchEvent(new MouseEvent('mouseup',{button:2}));
assertWalk(phase===3,'roadblock');
goTo(25,-30);advance(5);
assertWalk(mode==='complete'&&save.best===1,'exit');
check(scenes.length===20,'cinematic count');
for(let i=0;i<scenes.length;i++){
 startScene(i);
 check(movie.index===i&&$('movieText').textContent.includes(scenes[i][3]),'first caption '+i);
 playScene(3.5);
 check($('movieText').textContent.includes(scenes[i][5]),'second caption '+i);
 playScene(3.5);check(!movie,'return from scene '+i)
}
home();settings.slot=firstSlot;save=loadSlot(firstSlot);settings.difficulty=difficulty;navigation()
}
function testGraphics(){
 const previousQuality=settings.quality;
 challengeMenu();
 check($('arenas').children.length===5,'five arenas');
 $('arenas').children[1].click();
 check(challengeMap===58,'checkpoint selection');
 challengeStart('siege');
 check(special.forest&&special.trees.length>90&&special.treeBatches.length>4,'forest batches');
 check(ground.material.normalMap&&ground.material.map.repeat.x===28,'textured trail');
 const first=JSON.stringify(solids),counts=[];
 const skinBefore=save.skins[3];save.skins[3]=2;coatWeapon(3);
 let visibleCoats=0;
 guns[3].userData.shell.traverse(o=>{if(o.userData.coating&&o.material===finishes[2])visibleCoats++});
 check(visibleCoats>0,'interactive weapon finishes');
 save.skins[3]=skinBefore;coatWeapon(3);
 for(const q of [0,1,2]){
  settings.quality=q;resize();movement(.016);updateDistrict();displayWorld(.016);atmosphere(.016,1);
  check(special.district.rooms.every(r=>!(r.shell.visible&&r.distant.visible)),'single building LOD');
  check(!precip.visible&&sun.castShadow===(q>0)&&special.shafts.visible===(q>0),'forest weather and shadows '+q);
  check(first===JSON.stringify(solids),'detail level changed collision');
  counts.push(special.treeBatches.reduce((n,b)=>n+(b.layer===1?b.o.count:0),0));
  switchGun(q===1?3:0);changing=0;movement(.016);
  draw();
  const context=renderer.getContext();
  check(!context.isContextLost()&&context.getError()===context.NO_ERROR,'WebGL forest '+q);
  check(renderer.info.programs.every(p=>p.diagnostics?.runnable!==false),'shader compilation')
 }
 check(counts[0]<counts[1]&&counts[1]<counts[2],'vegetation LOD '+counts);
 switchGun(3);changing=0;aiming=true;movement(.05);
 check(!rig.visible&&!$('scope').hidden,'scope overlay');
 aiming=false;movement(.05);check(rig.visible&&$('scope').hidden,'scope release');
 home();settings.quality=previousQuality;
 for(const index of [2,31,66,25]){
  challengeMap=index;challengeStart('rush');movement(.016);displayWorld(.016);atmosphere(.016,1);
  check(!special.forest&&nodes.length===5&&precip.visible===(index!==31&&index!==25),'challenge weather '+index);
  if(index===25){
   check(special.golden&&special.boulevard&&special.fires.length===2&&special.banners.length===2,'sunlit boulevard');
   let last=player;
   for(const node of nodes){checkRoute(last,node,'boulevard race');last=node}
   settings.quality=1;resize();tick(.02);atmosphere(.02,.2);draw();
   check(renderer.info.programs.every(p=>p.diagnostics?.runnable!==false),'avenue shaders');
   check(!$('radar').hidden,'radar visible');settings.quality=previousQuality
  }
  check(ground.material.normalMap&&ground.material.map!==snow.map,'separate terrain maps '+index);
  home()
 }
 challengeMap=25;challengeStart('siege');tick(.016);
 check(guards.length===3&&guards.every(g=>!blocked(g.x,g.z,.4)),'avenue deployment');
 check($('target').classList.contains('pursuit')&&!$('target').textContent,'clear sight on survival');
 home();challengeMap=58;
 return counts
}
function checkRoute(from,to,label){
 const path=pathTo(from,to);
 check(path.length>0&&dist(path[0],to)<1.17,label+' '+JSON.stringify([from.x,from.z,to.x,to.z]))
}
function testAll(){
 settings.quality=0;settings.voices=0;
 check(faStory.length===18&&faStory.every(x=>x.length===12),'story rows');
 for(const [ch,c] of campaign.entries())for(const w of [c[0],c[1],c[4],...c[5].split('|'),...c.slice(6).map(x=>x.split('|')[1]),archives[ch]])check(persian.has(w),'translation '+w);
 for(let n=0;n<2;n++){
  setLanguage();
  check($('nav').children.length===7&&$('nav').querySelector('.primary'),'single-player menu')
 }
 testOpening();
 check(!save.started,'opening profile isolation');
 document.querySelector('#nav button').click();
 document.querySelector('#panel .primary').click();
 check(mode==='play','start');
 initSound=()=>{};audio?.suspend();audio=null;
 const key=(key,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:key}));
 check(movie&&movie.index===0,'intro cutscene');tick(3.6);draw();
 check($('movieText').textContent.includes('ضبط'),'intro subtitle');key('Space',true);key('Space',false);
 check(!movie&&save.history.includes('lena-call'),'intro skip');settings.movies=0;
 window.dispatchEvent(new MouseEvent('mousemove',{buttons:4,movementX:10,movementY:-4}));
 check(player.yaw!==0&&player.pitch!==0,'mouse rotation');
 window.dispatchEvent(new MouseEvent('mousedown',{button:2}));check(aiming,'aim');
 window.dispatchEvent(new MouseEvent('mouseup',{button:2}));check(!aiming,'release aim');
 key('KeyW',true);tick(.05);key('KeyW',false);check(player.z<26,'movement');
 key('KeyX',true);movement(.05);key('KeyX',false);check(lean>0,'lean');
 check(weapons.length===20,'armory');
 for(let i=0;i<weapons.length;i++){
 switchGun(i);fireWait=changing=0;shoot();check(ammo[i][0]===weapons[i].mag-1,'shot '+i);
 reload();movement(4);check(ammo[i][0]===weapons[i].mag,'reload '+i)
 }
 selectFreshGun();
 const guard=guards[0];guard.x=player.x+1;guard.z=player.z;guard.y=0;wound(guard,300);
 check(!guard.carried.visible&&guard.loot&&guard.carried.userData.weaponId===guard.weapon&&guard.loot.children[0].userData.weaponId===guard.weapon,'weapon on ground');key('KeyT',true);key('KeyT',false);
 check(save.owned.includes(guard.weapon)&&guard.collected&&selected===guard.weapon,'weapon pickup');
 check(valid(save)&&save.cp.guards[0].collected,'saved drop');selectFreshGun();
 key('KeyQ',true);preview();check(grenadeGuide.visible,'arc');
 settings.grenadeArc=0;preview();check(!grenadeGuide.visible,'hide arc');settings.grenadeArc=1;key('KeyQ',false);
 key('KeyO',true);key('KeyO',false);check(settings.metrics===1,'metric toggle');key('KeyO',true);key('KeyO',false);
 for(let i=0;i<40;i++)updateFX(.05);check(smoke.length>0,'smoke');
 key('KeyG',true);key('KeyG',false);for(let i=0;i<40;i++)updateFX(.05);check(!bombs.length,'grenade');
 if(archive){player.x=archive.x;player.z=archive.z;updateArchive();check(save.files.length===1,'pickup')}
 testObjective();checkpoint();check(valid(save)&&save.cp,'checkpoint');
 const oldAmmo=ammo[0][0];harm(9999);check(mode==='failed','failure');
 $('panel').querySelector('.primary').click();check(phase===1&&ammo[0][0]===oldAmmo,'retry');
 check(save.history.includes('lena-call'),'call logged');
 pause();journal();check(document.querySelector('.entrySide'),'optional objective in journal');radioHistory();check($('panel').textContent.includes(tr('Dad. Count backwards.')),'call text');home();
 const before=localStorage.getItem(keyOf(settings.slot));
 viewWeapon=8;practice('range');
 check(selected===8&&special.targets.length===5&&mini==='range','armory range');
 finishPractice();check(mode==='home'&&!mini,'range exit');
 const originalKit=save.kit;
 for(const reward of ['armor','ordnance']){
  save.kit=reward;practice('reward');tick(.05);
  check(mini==='reward'&&kit===reward,'campaign kit');
  if(reward==='armor')check(player.shield===50,'armor bonus');
  else{
   check(player.frag===6&&player.fog===6,'extra grenades');
   throwBomb(false);tick(.05);check(player.frag===5,'use reward')
  }
  finishPractice();check(!mini&&!$('modal').hidden,'return to briefing');home()
 }
 save.kit=originalKit;viewWeapon=0;
 check(localStorage.getItem(keyOf(settings.slot))===before,'practice overwrite');
 const vegetationCounts=testGraphics();
 challengeStart('rush');
 check(special.forest&&nodes.length===5&&message===L('Race through five gates','از پنج حلقه عبور کن'),'checkpoint race briefing');
 let startGate=player;
 for(const n of nodes){
  const path=pathTo(startGate,n);
  check(path.length&&dist(n,path[0])<1.1,'forest race route');startGate=n
 }
 for(const n of nodes){player.x=n.x;player.z=n.z;challengeTick(.05)}
 check(mode==='complete'&&phase===5,'challenge race');
 home();challengeStart('siege');
 for(let j=0;j<5;j++){
  check(guards.some(g=>!g.dead),'wave spawn '+j);guards.forEach(g=>g.dead=true);challengeTick(5.1)
 }
 check(mode==='complete'&&special.wave===5,'survival');home();
 check(localStorage.getItem(keyOf(settings.slot))===before,'challenge overwrite');
 const legacy=JSON.parse(before);
 delete legacy.layout;delete legacy.owned;delete legacy.skins;delete legacy.primary;
 legacy.mods=legacy.mods.slice(0,5);legacy.cp.ammo=legacy.cp.ammo.slice(0,5);
 legacy.cp.selected=0;
 check(valid(legacy),'legacy import');
 const migrated=upgradeProfile(legacy);
 check(valid(migrated)&&migrated.cp===null&&migrated.index===legacy.index&&migrated.best===legacy.best&&migrated.mods.length===20,'legacy migration');
 const corrupted=JSON.parse(before);corrupted.index=103;check(!valid(corrupted),'invalid save');
 const backup=get(keyOf(0)+'.backup');check(valid(backup),'backup');
 localStorage.setItem(keyOf(0),'broken');check(loadSlot(0).best===backup.best&&restoreSlot,'restore');
 localStorage.setItem(keyOf(0),before);check(!loadSlot(1).started,'profile overlap');
 start(1);
 player.x=1.62;player.z=10;player.y=0;guards.forEach(g=>g.dead=true);
 enemies(.4);check(special.exposure>0&&$('detect').textContent.includes(L('CAMERA','دوربین')),'camera detection');
 powerSwitch();enemies(.1);check(!special.cameraLed.visible&&special.exposure===0,'disable camera');
 player.x=-6;player.z=10;player.y=0;keys.KeyW=true;
 for(let k=0;k<35;k++)movement(.04);
 check(player.y>3&&player.z<2,'hotel stairs '+player.y+' '+player.z);keys={};
 player.x=8;player.z=3.65;player.y=0;key('Space',true);key('Space',false);
 for(let j=0;j<35;j++)movement(.05);
 check(player.y>3&&player.z<3,'ladder');
 key('Tab',true);key('KeyM',true);key('KeyM',false);check(mapLevel===0,'floor change');
 key('Tab',false);
 player.x=0;player.z=0;player.y=0;settings.quality=1;movement(.05);displayWorld(.05);draw();check(!precip.visible,'indoor rain');settings.quality=0;
 start(35);player.x=-12;player.z=14;keys.KeyW=true;
 for(let j=0;j<32;j++)movement(.04);
 check(player.y>2.3&&dist(player,nodes[0])<1,'dock platform '+player.y);keys={};
 score.elapsed=6;missionTick(.05);check(special.room.position.y>5,'crane up');
 score.elapsed=12;missionTick(.05);check(special.room.position.y<.1,'crane down');
 start(85);commandLena('KeyB');check(special.cmd==='wait','wait command');
 commandLena('KeyN');check(special.cmd==='cover','cover command');
 checkpoint();start(85,true);check(special.cmd==='cover'&&special.safe,'companion command saved');
 commandLena('KeyB');check(special.cmd==='follow','follow command');
 start(88);player.x=10;player.z=16;daughter.position.set(10,0,17);keys.KeyE=true;
 for(let k=0;k<34;k++)objectives(.05);
 check(special.gateBlock.h===0&&!phase,'raising gate');
 keys.KeyE=false;objectives(.05);objectives(.05);check(special.gateBlock.h>0&&!phase,'release gate');
 keys.KeyE=true;for(let k=0;k<160&&!phase;k++)objectives(.05);
 check(phase===1&&daughter.position.z<12.76&&special.gateBlock.h===0,'gate cooperation '+daughter.position.toArray());
 player.x=-15;player.z=-2;player.y=0;keys.KeyW=true;daughter.position.set(-15,0,-1);daughter.position.repath=0;
 for(let j=0;j<32;j++){movement(.04);companion(.04)}
 keys={};for(let k=0;k<100;k++)companion(.04);
 check(player.y>2.3&&daughter.position.y>2.3&&dist(daughter.position,nodes[1])<3,'companion stairs '+player.y+' '+daughter.position.toArray());
 pause();options(3);check(!!$('optsubtitle'),'subtitle control');options(1);fileMixer();check(!!$('audioList'),'media library');
 controls();captureKey='KeyW';bind('KeyS');check(captureKey==='KeyW','reject duplicate');bind('KeyU');check(actionFor('KeyU')==='KeyW','mapped control');settings.bindings={};home();
 const layouts=new Set(),testedRooms=new Set(),alignments=new Set();
 let segments=0,previousEnd,highRoutes=0,dividedStreets=0,connections=0;
 check(itinerary.length===90&&new Set(itinerary.map(k=>k.names[0])).size===90,'distinct places');
 check(itinerary.every(k=>k.names.length===2&&k.names[1]&&k.lane.length===6),'all route names');
 start(7);checkpoint();delete save.cp.courseRevision;start(7,true);
 check(!special.course&&special.legacy,'v3.3 checkpoint layout');
 checkpoint();check(save.cp.courseRevision===0,'v3.3 layout retained');
 // Complete a real handoff and verify the selected weapon and saved entry.
 start(2);switchGun(3);phase=nodes.length;moveDeparture(1);
 Object.assign(player,special.district.exit);const edgeX=player.x;
 keys.ShiftLeft=keys.KeyW=true;score.elapsed=13;
 for(let j=0;j<6&&special.i===2;j++)objectives(.05);
 check(mode==='play'&&special.i===3&&player.x===edgeX&&player.z===66,'direct transfer');
 check(selected===3&&keys.ShiftLeft&&keys.KeyW&&save.index===3&&save.records[2]<=13&&valid(save)&&save.cp?.selected===3,'transfer checkpoint');
 const entryZ=player.z;movement(.045);check(player.z<entryZ,'movement through transfer');keys={};
 for(let i=0;i<90;i++){
 start(i);
 const layout=special.district;
 check(special.forest===(i>=57&&i<=59),'woodland approach '+i);
 if(i===58||i===66){
  checkpoint();
  const cp=JSON.parse(JSON.stringify(save.cp));
  const [a,b]=special.trees;
  Object.assign(cp.p,{x:a.x,z:a.z});Object.assign(cp.guards[0],{x:b.x,z:b.z});
  restore(cp);
  check(!blocked(player.x,player.z,.36)&&!blocked(guards[0].x,guards[0].z,.36),'trunk recovery '+i);
  restore(save.cp)
 }
 layouts.add(JSON.stringify(layout.rooms.map(r=>[r.x,r.z,r.width,r.depth,r.type])));
 check(layout.rooms.length===8,'room count '+i);
 const street=special.course;
 if(street){
  if(previousEnd!==undefined)check(player.x===previousEnd,'linked city boundary '+i);
  check(!blocked(player.x,player.z,.4)&&player.z===66&&layout.exit.z===-66,'valid entry '+i);
  check(street.barrier.solid.h>0,'gate initially closed '+i);
  alignments.add(street.xs.join(','));
  if(connectedExit()){check([0,2,3].includes(mission.step)&&!storySets.includes(i+1),'reserved reward transition');connections++}
  if(street.island)dividedStreets++;
  const entry={...player};
  Object.assign(player,street.lift);
  const ahead=serviceExit();
  check(!ahead||!blocked(ahead.x,ahead.z,.4)&&ahead.z>objective().z,'forward lift '+i);
  Object.assign(player,entry);
  if(special.deck){
   highRoutes++;
   const {x,z}=special.deck;
   const atStart={...player};
   checkRoute(player,{x,z:z+7.61},'stair approach '+i);
   Object.assign(player,{x,z:z+7.61,y:0,yaw:0});
   keys.KeyW=true;
   for(let j=0;j<29;j++)movement(.04);
   keys.KeyW=false;
   check(player.y>2.35&&Math.abs(player.z-z)<1.86,'walk up raised relay '+i);
   Object.assign(player,atStart);movement(0)
  }
  let origin=player;
  const goals=nodes.slice();
  if(mission.type==='K')goals.push(guards.find(g=>g.boss));
  for(const n of goals){
   check(n.z<origin.z,'backtracking '+i);checkRoute(origin,n,'street '+i);origin=n;segments++
  }
  for(const spot of [street.lift,street.landing,street.cache,street.extra]){
   check(!blocked(spot.x,spot.z,.39),'optional path '+i);
   checkRoute(player,spot,'service route '+i)
  }
  checkRoute(origin,layout.exit,'exit '+i);segments++;
  previousEnd=layout.exit.x
 }else previousEnd=undefined;
 for(const room of layout.rooms){
  const pos={x:room.x,z:room.z+room.depth/2+1.5};
  const path=pathTo(pos,room);
  if(street)checkRoute(street.start,room,'from spawn to room '+i+'/'+room.index);
  check(path.length&&dist(path[0],room)<1,'doorway '+i+' '+room.index);
  if(!testedRooms.has(room.type)){
   const desk={x:room.station.x+1.6,z:room.station.z};
   check(!blocked(desk.x,desk.z)&&pathTo(room,desk).length,'desk access '+room.type);
   player.x=desk.x;player.z=desk.z;
   key('KeyY',true);key('KeyY',false);
   check(special.flags['room'+room.index]&&save.cp.flags['room'+room.index],'station '+room.type);
   testedRooms.add(room.type)
  }
 }
 check(!blocked(layout.exit.x,layout.exit.z,.55),'blocked exit '+i);
 for(const n of nodes)check(!blocked(n.x,n.z,.36,n.y||0)||i===0&&n.id===2,'blocked target '+i+' '+n.id);
 const count=nodes.length;
 for(let a=0;a<count;a++){testObjective();checkpoint();check(valid(save),'save '+i)}
 if(hold>0)for(let k=0;k<520;k++)objectives(.05);
 if(mission.type==='B'){player.x=0;player.z=26;for(let j=0;j<68;j++)updateFX(.05)}
 guards.forEach(g=>{g.dead=true;g.down=1});
 if(street){moveDeparture(1);check(!street.barrier.solid.h,'gate unlocked '+i)}
 player.x=layout.exit.x;player.z=layout.exit.z;player.y=0;
 if(daughter)daughter.position.set(player.x,0,player.z);
 keys.KeyE=true;
 for(let k=0;k<380&&mode==='play';k++)objectives(.05);
 check(mode==='complete'&&save.index===Math.min(89,i+1),'stage '+i+' '+phase+' '+mode+' '+$('prompt').textContent)
 }
 check(alignments.size===84,'street shapes '+alignments.size);
 check(highRoutes>9&&dividedStreets>6&&connections>=40,'course variations '+[highRoutes,dividedStreets,connections]);
 check(testedRooms.size===7,'station coverage');check(layouts.size===90,'distinct layouts');check(save.best===90,'credits');
 home();draw();return {campaign:save.best,throughRoutes:alignments.size,segments,highRoutes,dividedStreets,connections,vegetationCounts,maps:layouts.size,rooms:layouts.size*8,stationTypes:testedRooms.size,weapons:weapons.length,checks:'opening by input, migration, entry, movie, locale, motion, loot, race, survival, grenade, smoke, pickup, death, reload, backup, profiles, single-player menus, range, campaign kits, history, mouse, stairs, ladder, crane, indoor rain, gate, companion, controls, mixer UI, all goals, finale'}
}
function endurance(hours=3){
 settings.voices=0;settings.difficulty=0;settings.quality=0;settings.movies=0;
 let maxPool=0,maxSmoke=0,frames=0;
 const readings=[];
 const stages=[0,2,32,58,65,87];
 for(let pass=0;pass<hours*6;pass++){
 start(stages[pass%stages.length]);audio?.suspend();audio=null;initSound=()=>{};
 for(let j=0;j<12000;j++){
 if(j%180===0){
 keys={};keys[['KeyW','KeyD','KeyS','KeyA'][Math.floor(j/180)%4]]=true;player.yaw+=.15;player.fog=3;throwBomb(true)
 }
 if(j%360===60){player.frag=3;throwBomb(false)}
 if(j%40===0){fireWait=0;shoot()}
 if(j%500===0){checkpoint();check(valid(save)&&storageOK,'storage at '+frames)}
 player.hp=100;tick(.05);frames++;seconds+=.05;
 if(j%3000===0){atmosphere(.05,seconds);draw()}
 maxPool=Math.max(maxPool,particles.length+fxFree.length+casePool.length+lightPool.length+tracerPool.length);maxSmoke=Math.max(maxSmoke,smoke.length);
 check(fxFree.length<=100&&casePool.length<=24&&lightPool.length<=8&&tracerPool.length<=32,'object pools');
 check(mode==='play'&&Number.isFinite(player.x)&&particles.length<420,'runaway '+frames);
 if(daughter)check(dist(daughter.position,player)<31,'lost companion')
 }
 readings.push([frames,performance.memory?.usedJSHeapSize||0,renderer.info.memory.geometries,renderer.info.memory.textures])
 }
 return {simulatedHours:frames/72000,frames,maxPool,maxSmoke,readings}
}

// Optional real-time diagnostics, isolated from campaign saves.
function liveTest(panel,schedule,duration=10800){
 settings.quality=1;settings.difficulty=0;settings.voices=0;settings.volume=8;
 const begin=document.createElement('button');
 begin.className='primary';begin.textContent='Start real-time test • '+duration+' seconds';
 panel.replaceChildren(begin,'\nKeep this tab visible. Effects play at low volume. Esc ends the run.');
 begin.onclick=()=>{
 const output=document.createElement('pre');
 panel.style.cssText='position:fixed;inset:auto 2vw 2vh auto;font:12px monospace;background:#091821db;padding:12px;max-width:95vw;z-index:90;white-space:pre-wrap';
 panel.replaceChildren(output);
 const samples=[],events=[],stages=[0,1,35,49,85,88,89];
 let t=0,last,frames=0,from=0,nextSample=60,sector=-1,lag=0,stopped=false,frameMax=0;
 lockMouse=()=>{};
 function sample(){
 checkpoint();check(valid(save)&&storageOK&&valid(get(keyOf(settings.slot))),'checkpoint invalid');
 samples.push({seconds:Math.round(t),operation:special.i+1,fps:+(frames/Math.max(.001,t-from)).toFixed(2),worstFrameMs:Math.round(frameMax),
 heap:performance.memory?.usedJSHeapSize??null,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,
 audio:audio?.state||'unavailable',companionDelay:lag,saveOK:storageOK});
 from=t;frames=0;frameMax=lag=0
 }
 function finish(status){
 if(stopped)return;stopped=true;
 audio?.suspend();stopSpeech();
 const data=JSON.stringify({status,seconds:t,events,samples},null,2);
 const link=document.createElement('a');link.style.color='#ffba75';link.download='Cold-Trace-live.json';link.textContent='Save diagnostics';
 link.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));
 panel.replaceChildren(status+' • '+Math.round(t)+' s • '+samples.length+' samples\n',link)
 }
 function step(now){
 if(stopped)return;
 try{
 if(document.hidden||mode==='paused'){finish('INTERRUPTED');return}
 const ms=last===undefined?0:now-last;last=now;t+=ms/1000;frames++;frameMax=Math.max(frameMax,ms);
 if(Math.floor(t/600)!==sector){
 sector=Math.floor(t/600);start(stages[sector%stages.length]);output.textContent='Running…'
 }
 const dt=Math.min(.066,ms*.001);seconds+=dt;
 keys={};keys[['KeyW','KeyD','KeyS','KeyA'][Math.floor(t/8)%4]]=true;player.yaw+=dt*.04;player.hp=100;
 if(Math.floor(t/12)>Math.floor((t-ms/1000)/12)){player.fog=3;throwBomb(true)}
 if(Math.floor(t/17)>Math.floor((t-ms/1000)/17)){player.frag=3;throwBomb(false)}
 shooting=t%3<.45;tick(dt);atmosphere(dt,seconds);draw();perf(now);
 check(mode==='play'&&Number.isFinite(player.x),'unexpected game state');
 if(daughter)lag=Math.max(lag,special.stuck);
 if(t>=nextSample||t>=duration){sample();nextSample+=60}
 output.textContent=Math.floor(t)+' / '+duration+' s  •  '+Math.round(fps)+' FPS  •  '+samples.length+' samples';
 if(t>=duration)finish('COMPLETE');else schedule(step)
 }catch(e){finish('FAILED '+e.message)}
 }
 initSound();if(audio)audio.onstatechange=()=>events.push([t,audio.state]);
 window.addEventListener('keydown',e=>{if(e.code==='Escape')finish('STOPPED')});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finish('INTERRUPTED')});
 schedule(step)
 }
}
