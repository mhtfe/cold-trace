'use strict';
let special={},vault=null,lean=0,grenadeGuide,wallNear=false,lastDamage=null;
const sideEN=['Photograph the getaway plate','Restore the tram clock','Find the payroll stamp','Play Finch’s message','Mark the ninth flat','Collect Ross’s letter','Find the red cassette','Recover the boy’s drawing','Match the boat number','Photograph the toll receipt','Save the news log','Check the truck log','Return the rescue beacon','Find the original paint','Scan all thirty signatures','Signal the valley','Read Lena’s notebook','Validate two tickets'];
const sideFA='ثبت پلاک وانت|راه‌اندازی ساعت تراموا|پیدا کردن مهر حقوق|پخش پیام فینچ|علامت‌گذاری خانهٔ نهم|یافتن نامهٔ راس|پیدا کردن ضبط قرمز|بازیابی نقاشی پسر|تطبیق شمارهٔ قایق|ثبت رسید عوارض|نگهداری گزارش خبر|بررسی دفتر کامیون|بازیابی چراغ امداد|یافتن رنگ اصلی|ثبت سی امضا|علامت دادن به دره|خواندن دفتر لنا|ثبت دو بلیت'.split('|');
const sideName=()=>L(sideEN[mission.ch],sideFA[mission.ch]);
const indoor=p=>!!roomAt(p)||special.hotel&&Math.abs(p.x)<10&&p.z>=-8&&p.z<4&&(p.y||0)<3;
const surfaceHeight=(x,z,y=0)=>{
 const deck=special.deck;
 if(deck){
 const offset=Math.abs(x-deck.x),dz=z-deck.z;
 if(offset<=1.38&&dz>=2&&dz<=7.5)return Math.min(2.4,(7.5-dz)*.48);
 if(offset<=2.25&&dz>=-2.1&&dz<2.6&&y>2.05)return 2.4
 }
 if(!special.hotel)return 0;
 if(Math.abs(x+6)<1.55&&z>=3&&z<=10)return Math.min(3.4,3.4*(10-z)/6.36);
 return y>=3.02&&Math.abs(x)<=10&&z>=-8&&z<=3.17?3.4:0
};
function planScene(legacy=false){
 const i=mission.ch*5+mission.step;
 special={i,hotel:i===1&&!mini,clinic:i===35&&!mini,final:i===89&&!mini,flags:{},timer:0,ride:0,cmd:'follow',stuck:0,regroup:0,targets:[],wait:0,track:0};
 special.forest=i>=57&&i<=59;
 if(isChallenge()&&special.forest){
  mission.rows=['.p..c..#.','..T...p..','.c....#..','...o.c...','.#.p...T.','..c..o..p','...T..c..','.p.....+.','.+.#.....'];
  mission.area=L('Pine checkpoint','ایست بازرسی جنگلی')
 }
 if(!mini||isChallenge())special.district=districtPlan(mission);
 special.legacy=legacy;
 if(!legacy&&((!mini&&!storySets.includes(i))||(isChallenge()&&i===25))){
  coursePlan(mission,special.district);
  special.boulevard=itinerary[i].kind==='v';
  special.golden=isChallenge()&&i===25;
  if(special.boulevard)player.pitch=.091;
  if(special.golden)mission.area=L('Milad Boulevard','بلوار میلاد')
 }
 if(i===35||i===88)special.deck=i===35?{x:-12,z:6}:{x:-15,z:-10};
 if(mini&&!isChallenge()||special.hotel||special.clinic){
 mission.rows=Array(9).fill('.........');
 if(!mini)mission.rows=['.p..c..p.','...c.o...','p.......p','.........','.........','.........','p.......p','..c...c..','.........'];
 }
 special.opening=i===0&&!mini;
 vault=null;lean=0;lastDamage=null;holding='';mapLevel=null;pin=null;wallNear=false;
}
function actorRoutePoints(){
 if(special.hotel)return [{x:4,z:0},{x:2,z:-3,y:3.4}];
 if(special.clinic)return [{...special.deck,y:2.4},{x:0,z:-5}];
 if(special.i===88)return [{x:10,z:15},{...special.deck,y:2.4}];
 if(mini==='rush')return raceCourse();
 if(mini)return [];
 return special.course?.points||districtRoute(mission,special.district)
}
function decorateMission(){
 const s=special,p=group(stage),m=mission;
 if(s.opening){
 openingDressing(p);getawayVan(s);
 s.phone=group(camera,.21,-.19,-.46);box(s.phone,0,0,0,.164,.292,.021,ink);
 label(s.phone,'LENA',0,.08,.012,.143,.05,'#c2fff5','#182c35');
 s.wave=[];
 for(let i=0;i<20;i++)s.wave.push(box(s.phone,(i-9.5)*.006,0,.013,.003,.012+rng()*.06,.002,lit(0x56e1ce)));
 label(s.phone,'REC  •  01',0,-.091,.012,.111,.028,'#ffb088','#142733');
 between(s.phone,V(.255,-.38,.22),V(.096,-.102,-.05),.074,cloth);
 ball(s.phone,.076,-.084,-.042,.073,.092,.057,armor);
 for(let i=0;i<4;i++){
 ball(s.phone,.084,.013-i*.032,-.005,.025,.018,.036,nylon);
 ball(s.phone,.073,.011-i*.032,.017,.024,.016,.018,armor)
 }
 s.thumb=ball(s.phone,.026,-.09,.025,.019,.052,.016,nylon);
 s.phone.rotation.y=-.22;
 s.phone.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}})
 }
 if(s.hotel)buildHotel(p);
 if(s.deck)buildDeck(p,s.deck);
 if(s.i===88){
 s.gate=group(stage,10,0,13.4);
 for(const x of [-1.64,1.64])box(p,10+x,1.68,13.4,.22,3.36,.5,gunmetal);
 box(p,10,3.18,13.4,3.5,.4,.7,edge);
 box(s.gate,0,1.48,0,3.15,2.96,.28,steel);
 for(let j=0;j<7;j++)box(s.gate,0,.2+j*.4,.15,3.12,.06,.04,edge);
 label(s.gate,'POWER   /   04',0,2.16,.19,2.45,.46,'#ffded1','#913626');
 s.gateBlock={x:10,z:13.4,w:1.55,d:.16,h:2.97};solids.push(s.gateBlock);
 box(p,11,1.16,11.5,.68,.98,.46,steel);label(p,'ON',11,1.26,11.74,.56,.27,'#86f5b5')
 }
 if(s.clinic){
 box(p,0,.02,0,28,.04,24,steel);
 for(let x of [-10,10]){
 cyl(p,x,7,-4,.42,14,0xb35a23);
 between(p,V(x,12,-4),V(0,14,-4),.178,ink)
 }
 box(p,0,14,-4,23,.56,.63,0xd3872a);
 s.room=group(stage,0,0,-5);
 const ocean=new T.MeshStandardMaterial({color:0x1e5266,roughness:.21,metalness:.44});
 for(let x of [-16,16])box(p,x,.015,0,4,.036,24,ocean);
 for(let z of [-11,11])for(let x of [-13,13])cyl(p,x,.48,z,.17,1,ink);
 for(let x of [-2.7,2.7]){
 box(s.room,x,1.5,0,.16,3,4,0xe4e1ce);
 cyl(s.room,x,7,0,.048,8,ink)
 }
 box(s.room,0,1.5,-1.92,5.4,3,.18,steel);box(s.room,0,3,0,5.6,.18,4,wall);
 box(s.room,-1.65,.53,0,1.46,1,2.1,0x94b3aa);box(s.room,-1.65,1.1,-.7,1.24,.2,.6,0xe1e7de);
 label(s.room,'+  12',0,2.72,2,3,.6,'#eb3726','#faf1de');
 for(let i=0;i<3;i++){const patient=lena(s.room,i*.78-.3,.5,'patient');patient.rotation.y=pi;patient.scale.setScalar(.85)}
 }
 if(s.final){
 s.cabin=group(stage,0,0,-26);
 box(s.cabin,0,-.09,0,5,.18,4.6,steel);box(s.cabin,0,3,0,5,.16,4.6,0xc45c26);
 for(let x of [-2.35,2.35])for(let z of [-2.2,2.2])box(s.cabin,x,1.5,z,.1,3,.1,ink);
 for(let z of [-2.19,2.19])box(s.cabin,0,.49,z,4.8,.85,.11,0x913626);
 box(s.cabin,0,3.54,0,.19,1.08,.22,gunmetal);
 }
 if(!mini&&!save.side.includes(m.ch)){
 const pos={...special.course?.extra};if(!s.course)Object.assign(pos,{x:m.ch%2?19:-19,z:-24});
 s.side=pos;pos.obj=group(stage,pos.x,0,pos.z);
 box(pos.obj,0,.6,0,.84,1.2,.67,0x354240);
 label(pos.obj,['RK 17','09:00','PAY','FINCH','09','ROSS','REC','+','17','11s','NEWS','LOG','SOS','BLUE','30','LIGHT','LENA','2x'][m.ch],0,1.25,.36,1.14,.47,'#ffe9ac','#654326');
 glow(pos.obj,0,1.6,0,2.1,0xfada57)
 }
 if(mini==='range'||mini==='reward'){
 for(let j=0;j<5;j++){
 const o=group(stage,(j-2)*4,0,15-j*7);cyl(o,1===j?0:0,.7,0,.058,1.4,edge);
 for(let k=0;k<4;k++)cyl(o,0,1.55,k*.022,.8-k*.19,.027,k%2?lit(0xe14a23):0xf6ede4).rotation.x=pi/2;
 label(o,11+7*j+' M',0,2.63,0,1.4,.43);s.targets.push(o)
 }
 if(mini==='reward')spawnGuard(14,8,false);
 }
 // Intermittent cover and distinct materials at the edge of every district.
 if(!s.forest&&!s.course)for(let x of [-18,18]){
 box(p,x,.036,17,7,.055,3,m.region===1?steel:0x664c39);
 if(m.region===0)for(let k=0;k<5;k++)box(p,x-3+k*1.5,.071,17,.018,.01,3,ink)
 }
 if(save.tools.includes('pass')&&!mini){
 s.shortcut=s.course?.lift||{x:19,z:22};const {x,z}=s.shortcut;box(p,x,1.34,z,2.7,2.68,.22,steel);label(p,'SERVICE',x,2.2,z+.16,2.5,.51)
 }
 bake(p);trajectory()
}
function buildDeck(p,{x,z}){
 // Elevated console and the straight access stair share a single walkable surface.
 box(p,x,2.29,z,4.5,.22,4.2,steel);
 solids.push({x,z,w:2.25,d:2.1,bottom:2.18,h:2.4,roof:true});
 for(let a of [-1,1]){
 for(let b of [-1,1])box(p,x+2.12*a,1.1,z+1.97*b,.17,2.2,.17,gunmetal);
 box(p,x+2.14*a,3.18,z,.09,.11,4.1,0xda8322);
 for(let t=-2;t<=2;t+=2)box(p,x+2.14*a,2.81,z+t,.075,.85,.075,edge);
 between(p,V(x+1.35*a,3.07,z+2.5),V(x+1.35*a,.67,z+7.5),.05,0xf19525)
 }
 for(let step=0;step<12;step++)box(p,x,(step+.5)*.2,z+7.5-(step+.5)*5/12,2.72,.2,5/12+.03,steel);
 box(p,x,2.29,z+2.32,2.72,.22,.52,steel);
 label(p,'UP  ↑',x,.43,z+6.85,1.46,.32,'#ffe488','#172732')
}
function missionCameraDirection(){
 const angle=.76*Math.sin(score.elapsed*.75);
 special.cameraHead.rotation.y=angle;
 return angle
}
function buildHotel(p){
 const s=special;
 function wallAt(x,z,w,d,h=3.25,col=wall){
 box(p,x,h/2,z,w,h,d,col);addObstacle(x,z,w,d,h)
 }
 box(p,0,3.31,-2.5,20,.18,11,wall);
 solids.push({x:0,z:-2.5,w:10,d:5.5,h:3.4,bottom:3.22,roof:true});
 for(let a of [-1,1]){
 wallAt(a*5.9,3,8.2,.26);wallAt(a*10,-2.5,.24,11);
 for(let j=0;j<3;j++)box(p,a*(3+j*2.35),1.75,3.16,1.8,1.45,.07,0x2a414b)
 }
 wallAt(0,-8,20,.28);wallAt(-3,-5,.18,5);wallAt(2,1.5,.16,2.8);
 wallAt(4,-2,4,.21,1.2,nylon);wallAt(-7,-6,4,1,.94,steel);
 for(let k=0;k<3;k++)label(p,'CAM 0'+(k+1),3+k*1.4,1.7,-2,1.32,.81,'#78fddd','#143037');
 label(p,'HOTEL  •  VARDEN',0,3.86,3.06,9.5,1.14,'#ffc98d','#642420');
 label(p,'LOBBY',0,2.82,3.21,3.1,.48);
 label(p,'KITCHEN',-6,2.5,-7.8,4,.7);
 for(let i=0;i<17;i++)box(p,-6,(i+.5)*.2,10-(i+.5)*6.36/17,3,.2,6.36/17+.01,0x535f68);
 box(p,-6,3.31,3.32,3,.18,.65,0x535f68);
 for(let x of [7.6,8.5])cyl(p,x,1.93,3.43,.052,3.86,0xe8a346);
 for(let k=0;k<12;k++)box(p,8.05,k*.31,3.43,1,.044,.08,0xb88439);
 s.door=box(stage,0,1.35,3,3.6,2.7,.24,steel);s.barrier={x:0,z:3,w:1.75,d:.14,h:2.7};solids.push(s.barrier);
 const desk=group(p,-1.62,0,-3.18);
 box(desk,0,.53,0,2,.98,.85,0x52382a);box(desk,0,1.06,0,2.19,.084,1,0xd7b67a);
 label(desk,'RECEPTION',0,.68,.44,1.8,.41);addObstacle(-1.62,-3.18,2,.88,1.13);
 for(let j=0;j<4;j++){cyl(p,-8+j*.62,1.02,-6,.245,.16,gunmetal);cyl(p,-8+j*.62,1.1,-6,.06,.12,edge)}
 for(let x of [-5,5])for(let z of [-5,1])box(p,x,3.13,z,2.5,.05,.22,lit(0xfde5b4));
 s.card=group(stage,-12,1,7);box(s.card,0,0,0,.49,.32,.04,lit(0xffcb50));glow(s.card,0,0,0,2,0xffbb33);
 s.watch=V(1.62,2.77,3.54);s.exposure=0;
 s.cameraHead=group(stage,s.watch.x,s.watch.y,s.watch.z);
 box(s.cameraHead,0,0,0,.36,.25,.58,edge);box(s.cameraHead,0,0,.3,.3,.21,.03,ink);
 cyl(s.cameraHead,0,0,.35,.078,.12,nylon).rotation.x=pi/2;
 s.cameraLed=glow(s.cameraHead,0,.05,.43,.48,0xff3d22,1.3);
 s.power=new T.PointLight(0xffbf89,18,11);s.power.position.set(1,2.7,-1);stage.add(s.power);
 spawnGuard(-12,7,false);spawnGuard(4,-3,false);
 const roofGuard=spawnGuard(-1,-5,false);roofGuard.y=3.4
}
function syncFlags(){
 if(special.gate){
 special.gate.position.y=phase>0?2.97:Math.min(1,progress*3)*2.97;
 special.gateBlock.h=special.gate.position.y>2.15?0:2.97
 }
 if(special.hotel){
 special.door.visible=!special.flags.open;special.barrier.h=special.flags.open?0:2.7;
 special.card.visible=!special.flags.key;special.power.intensity=special.flags.dark?0:18;
 special.cameraLed.visible=!special.flags.dark
 }
}
function powerSwitch(){
 special.flags.dark=!special.flags.dark;syncFlags();
 tell(special.flags.dark?L('POWER DOWN','برق قطع شد'):L('POWER ON','برق وصل شد'));
 if(special.hotel&&dist(player,{x:0,z:3})<5){special.flags.open=true;syncFlags()}
}
function tryVault(){
 if(vault)return true;
 const p=player;
 if(special.hotel&&dist(p,{x:8,z:3.5})<1.88){vault={t:0,x:8,z:p.y>2?4.6:2,y:p.y>2?0:3.4,from:V(p.x,p.y,p.z),ladder:true};return true}
 const dx=-Math.sin(p.yaw),dz=-Math.cos(p.yaw);
 const b=solids.find(o=>o.h>0&&o.h<1.5&&Math.abs(p.x+dx-o.x)<o.w+.36&&Math.abs(p.z+dz-o.z)<o.d+.36);
 if(!b)return false;
 for(let d=1.6;d<=4.55;d+=.22){
 const x=p.x+dx*d,z=p.z+dz*d;
 if(!blocked(x,z,.39)&&!solids.some(o=>o!==b&&o.h>0&&!o.roof&&intersect(V(p.x,1,p.z),V(dx,0,dz),o.x,o.z,o.w+.35,o.d+.35,0,o.h)<d)){
 vault={x,z,y:0,t:0,from:V(p.x,p.y,p.z)};return true
 }}
 return true
}
function climb(dt){
 if(!vault)return;
 const v=vault,t=Math.min(1,v.t+=dt*(v.ladder?.65:1.55));
 player.x=mix(v.from.x,v.x,t);player.z=mix(v.from.z,v.z,t);player.vy=0;
 player.y=mix(v.from.y,v.y,t)+Math.sin(pi*t)*(v.ladder?.22:1.82);
 if(t>=1)vault=null
}

function commandLena(k){
 const s=special;if(!daughter||mission.type!=='E')return;
 if(k==='KeyB')s.cmd=s.cmd==='follow'?'wait':'follow';
 else{
 const spots=solids.filter(o=>o.h>=1&&!o.roof).flatMap(o=>[-1,1].map(a=>({x:o.x,z:o.z+a*(o.d+1)}))).filter(t=>!blocked(t.x,t.z)&&dist(t,player)<12);
 s.safe=spots.sort((a,b)=>dist(a,player)-dist(b,player))[0]||{x:player.x,z:player.z};
 s.cmd='cover'
 }
 tell(({follow:L('Follow','لنا همراه می‌آید'),wait:L('Wait here','لنا منتظر می‌ماند'),cover:L('To cover','لنا به پناه می‌رود')})[s.cmd])
}
function companion(dt){
 const s=special,p=daughter.position;if(s.ride)return;
 const crossing=s.gate&&!phase&&progress>.32;
 const target=crossing?{x:10,z:11.5}:s.cmd==='cover'?s.safe:player,d=dist(p,target);
 if(crossing&&!s.crossing){p.repath=0;s.cmd='follow'}
 s.crossing=!!crossing;
 if(s.cmd!=='wait'&&(d>(crossing||s.cmd==='cover'?.65:1.55)||Math.abs((target.y||0)-p.y)>1.1)){
 const before=p.clone();daughter.rotation.y=follow(p,target,4.4,dt)+pi;
 s.stuck=p.distanceTo(before)<dt*.37?s.stuck+dt:0;
 p.y=surfaceHeight(p.x,p.z,p.y);
 animateCivilian(daughter,seconds);
 if(s.stuck>1){p.repath=0;s.regroup+=dt;$('tip').textContent=L('Rerouting Lena • stay close','مسیریابی دوباره برای لنا • نزدیک بمان') }
 if(s.stuck>1||dist(player,p)>29){
 s.meet=[-1,1,0].flatMap(a=>[-1,1].map(b=>({x:player.x+a,z:player.z+b}))).find(t=>!blocked(t.x,t.z)&&Math.abs(surfaceHeight(t.x,t.z,player.y)-player.y)<.45)||{x:player.x,z:player.z};
 if(s.regroup>3||dist(player,p)>29){
 p.set(s.meet.x,surfaceHeight(s.meet.x,s.meet.z,player.y),s.meet.z);p.repath=0;s.stuck=s.regroup=0;s.cmd='follow';s.meet=null;tell(L('Lena regrouped','لنا دوباره همراهت شد'))
 }
 }else{s.meet=null;s.regroup=0}
 }
 if(s.gate&&!phase&&!crossing&&p.z<13.75&&Math.abs(p.x-10)<1.9){p.z=14.1;p.repath=0}
 if(!s.flags.heard&&d<4&&score.elapsed>3){
 s.flags.heard=true;
 radio('Lena|'+(nodes[0].x<0?'I hear a working generator on the west side.':'The live generator is east of us.'))
 }
}
function beginRide(){
 special.ride=0.01;keys={};shooting=false;daughter.position.set(1,0,-26);player.x=0;player.z=-25.5;player.yaw=pi;player.pitch=0;
 radio('Lena|Cover me. I can release the brake.')
}
function ride(dt){
 const s=special;
 const threats=guards.filter(g=>!g.dead&&dist(g,player)<12);
 if(s.ride<4&&threats.some(g=>openLine(eye(),V(g.x,g.y+1.5,g.z)))){$('prompt').textContent=L('Protect Lena while she releases the brake','تا آزاد شدن ترمز از لنا محافظت کن');return}
 if(s.ride<4) $('prompt').textContent=L('Lena releasing brake','لنا ترمز را آزاد می‌کند')+' '+digits(Math.floor(s.ride*25))+'%';
 else $('prompt').textContent=L('Crossing the valley','گذر از دره');
 s.ride+=dt;const t=clamp((s.ride-4)/13,0,1);
 s.cabin.position.set(0,12*t,-26+52*t);
 player.x=0;player.z=s.cabin.position.z+.9;player.y=s.cabin.position.y;player.vy=0;
 daughter.position.set(1,player.y,s.cabin.position.z);daughter.rotation.y=pi;
 if(t===1){s.ride=0;endMission(true)}
}
function teach(){
 const steps=[['walk','KeyW','Move','حرکت'],['look','','Move mouse to look','با ماوس اطراف را ببین'],['aim','Mouse2','Aim','نشانه‌گیری'],['use','KeyE','Use the marked device','تعامل با هدف علامت‌دار']];
 const t=mini?special.flags:save.taught;
 if(dist(player,{x:0,z:26})>1)t.walk=true;
 if(Math.abs(player.yaw)>.2)t.look=true;
 if(aiming)t.aim=true;if(phase)t.use=true;
 const step=steps.find(([k])=>!t[k]&&(k!=='use'||!autoAction(objective())));
 $('hint').innerHTML=step&&mission.ch===0?(step[1]?tag(step[1]):'')+' '+L(step[2],step[3]):mission.type==='E'?tag('KeyB')+L(' Follow / Wait   ',' همراهی / توقف  ')+tag('KeyN')+L(' Cover',' پناه')+' • '+({follow:L('Following','همراه'),wait:L('Waiting','منتظر'),cover:L('Taking cover','پناه‌گیری')})[special.cmd]:''
}
function missionTick(dt){
 const s=special,t=score.elapsed;
 s.timer+=dt;moveDeparture(dt);
 $('tip').textContent='';
 if(s.opening){
 s.thumb.rotation.z=.67+Math.sin(7*t)*.21;s.wave.forEach((v,i)=>v.scale.y=.006+.056*Math.abs(Math.sin(t*7+i*.42)));chaseVan(t);
 s.phone.visible=t<4&&!aiming&&!shooting;s.phone.position.y=-.13-Math.max(0,t-3)*.65-Math.max(0,.54-t)*.63;rig.visible=rig.visible&&!s.phone.visible;
 if(!mini&&s.van.visible&&s.side&&aiming&&dist(player,s.van.position)<27){
  const ray=camera.getWorldDirection(V()),pos=s.van.position;
  const toVan=V(pos.x,1.16,pos.z).sub(eye()).normalize();
  if(ray.dot(toVan)>.973&&openLine(eye(),V(pos.x,1.16,pos.z))){s.flags.plate=true;completeSide()}
 }
 if(t>3.7&&t<12&&!phase&&t>s.track){
 s.track=t+2.6;const n=nodes[0];for(let a of [589,884,1178])sound(a,1.9,.26,false,a*.999,0,n);
 caption(L('Tram bell','زنگ تراموا'),n)
 }
 }
 if(s.hotel){
 if(dist(player,{x:-12,z:7})<1.6&&!s.flags.key){
 s.flags.key=true;syncFlags();tell(L('Door card found','کارت هتل پیدا شد'))
 }
 if(dist(player,{x:0,z:3})<4&&!s.flags.open){
 if(s.flags.key||save.tools.includes('pass')){s.flags.open=true;syncFlags()}
 else $('tip').innerHTML=tag('KeyL')+L(' Cut lobby power • or find west key',' قطع برق لابی یا گرفتن کارت از غرب')
 }
 if(dist(player,{x:8,z:4})<2.6)$('tip').innerHTML=tag('Space')+L(' Ladder',' نردبان');
 }
 if(s.gate)syncFlags();
 if(s.deck&&Math.abs(player.x-s.deck.x)<5&&Math.abs(player.z-s.deck.z)<10&&player.y<2)$('tip').textContent=L('Stairs on south side','پله‌ها در ضلع جنوبی سکو هستند');
 if(s.clinic){
 s.room.position.y=s.flags.docked?0:3*(1-Math.cos(t*pi/6));if(s.flags.docked)s.room.children.filter(o=>o.userData.limbs).forEach((o,j)=>{o.position.x+=dt*1.35;o.position.z+=dt*(2.1+j*.31);animateCivilian(o,t);o.visible=o.position.z<19});
 if(phase===1)$('tip').textContent=L('Crane cycle • dock in ','چرخهٔ جرثقیل • رسیدن به سکو ')+digits(Math.ceil(12-t%12))+L('s',' ثانیه')
 }
 if(s.shortcut&&dist(s.shortcut,player)<2.34&&player.z>18){
 $('tip').innerHTML=tag('KeyE')+L(' Service lift to north',' آسانسور خدماتی به شمال');
 if(keys.KeyE){
  keys.KeyE=false;
  const exit=serviceExit();
  if(exit){player.x=exit.x??player.x;player.z=exit.z;player.y=player.vy=0}
  else tell(L('Reach the nearby objective first','اول به هدف نزدیک برس'))
 }
 }
 if(s.side&&dist(s.side,player)<2.5&&keys.KeyE){keys.KeyE=false;inspectSide()}
 if(mini==='range'||mini==='reward'){
 s.targets.forEach((g,i)=>{if(i%2)g.position.x=(i-2)*4+Math.sin(t*1.46+i)*2.6;g.rotation.x=mix(g.rotation.x,0,dt*4)});
 player.hp=100;
 if(mini==='range'){player.frag=3;player.fog=3}
 }
 updateDistrict();teach()
}
function inspectSide(){
 const ch=mission.ch,detail=tr(archives[ch]);
 const puzzle=[1,4,8,11,14,17].includes(ch);
 const id=([17,9,30,4,9,6,9,12,17,11,11,60,3,2,30,3,17,2])[ch];
 mode='inspect';release();
 const win=()=>{resume();completeSide();radio('Archive|'+archives[ch])};
 const page='<p>'+detail+'</p><p id="choice">'+(puzzle?L('Select the number connected to the clue.','عدد مرتبط با سرنخ را پیدا کن.'):'')+'</p>';
 const numbers=[id,id+3,Math.max(1,id-1)];
 numbers.unshift(...numbers.splice(ch%3));
 const options=puzzle?numbers.map(n=>button(digits(n),()=>n===id?win():$('choice').textContent=L('Check the number at the scene.','عدد روی دستگاه یا در مدرک را بررسی کن.'))):[button(sideName(),win,true)];
 panel(L('OPTIONAL EVIDENCE','مدرک فرعی'),sideName(),page,[...options,button(L('Back','بازگشت'),resume)],resume)
}
function completeSide(){
 if(mini||save.side.includes(mission.ch))return;
 save.side.push(mission.ch);player.shield+=20;commit();
 if(special.side)special.side.obj.visible=false;special.side=null;
 tell(L('Optional complete • +20 armor','هدف فرعی کامل شد • ۲۰ زره'))
}
function interact(){
 const s=special,i=s.i;
 progress=0;keys.KeyE=false;
 if(s.clinic&&phase===1&&s.room.position.y>1.3){tell(L('Wait for the room to descend','منتظر پایین آمدن اتاق بمان'));return}
 if(s.clinic&&phase===1)s.flags.docked=true;
 if(i===49&&phase===nodes.length-1)return inspectEvidence('tape');
 if(!mini&&i!==0&&mission.type==='I'&&phase===1)return inspectEvidence('file');
 if(!mini&&mission.type==='H'&&phase===0)return inspectEvidence('radio');
 if(phase===0&&mission.type==='S'&&!s.hotel&&!s.clinic&&!save.tools.includes('pass')&&!s.flags.key)return inspectEvidence('key');
 finishNode(true)
}
function inspectEvidence(type){
 mode='inspect';release();
 const tape=type==='tape',file=type==='file',key=type==='key';
 const labelText=tape?L('Eleven missing seconds','یازده ثانیهٔ گمشده'):key?L('Identify the matching key','کلید هم‌شماره را بردار'):file?L('Turn the document over','مدرک را بچرخان'):L('Tune the receiver','گیرنده را تنظیم کن');
 const target=tape?11:file?180:88+mission.ch;
 const close=()=>{resume();progress=0};
 const win=()=>{close();if(key)special.flags.key=true;if(tape){playTape(11);radio('Ward|Those are school buses. I can hear the children.')}finishNode(true)};
 const bs=key?[12,17,23].map(n=>button('RK '+n,()=>n===17?win():$('clueHint').textContent=L('Wrong key. Try again.','کلید اشتباه است. دوباره امتحان کن.'))):[];
 const confirm=button(L('Confirm','تأیید'),win,true);confirm.disabled=true;
 panel(L('SIGNAL LAB','بررسی مدرک'),labelText,'<div id="evidence"></div><p id="clueHint"></p>'+(key?'':'<input id="dial" style="width:100%" dir="ltr" type="range" min="0" max="'+(file?360:tape?22:120)+'" value="0">'),[...(key?bs:[confirm]),button(L('Back','بازگشت'),close)],close);
 if(key){$('evidence').textContent='LOCK  RK 17';return}
 if(tape){
 const replay=button(L('Listen to both channels','شنیدن دو کانال'),()=>playTape(+$('dial').value));
 $('panel').querySelector('.actions').prepend(replay)
 }
 const dial=$('dial'),wave=()=>Array.from({length:42},(_,j)=>'<i style="height:'+(8+Math.sin(j*.72)**2*28)+'px"></i>').join('');
 const tune=()=>{
 const v=+dial.value,ok=Math.abs(target-v)<(file?12:1);confirm.disabled=!ok;
 $('evidence').innerHTML=file?'<span style="display:inline-block;transform:rotate('+(v-180)+'deg)">'+(ok?'RK 17  •  FILE 03':'RK 17')+'</span>':tape?'<div>'+wave()+'</div><div style="transform:translateX('+((v-11)*4)+'px)">'+wave()+'</div>':v+' MHz';
 $('clueHint').textContent=ok?L('Match found','تطبیق انجام شد'):file?digits(v)+'°':tape?L('Align both tracks • offset ','دو نوار را هم‌زمان کن • اختلاف ')+digits(v)+' s':L('Target frequency ','فرکانس هدف ')+target+' MHz';
 sound(ok?770:166,.07,.07)
 };dial.oninput=tune;tune()
}
function playTape(offset){
 for(const src of tapeSources)src.stop();tapeSources=[];
 if(audio&&mediaLibrary.has('tape-a')&&mediaLibrary.has('tape-b')){
 const t=audio.currentTime+.05;
 for(const [id,pan,skip] of [['tape-a',-1,offset],['tape-b',1,0]]){
 const clip=mediaLibrary.get(id);if(clip.duration<=skip)continue;
 const src=audio.createBufferSource(),bus=audio.createStereoPanner(),gain=audio.createGain();
 src.buffer=clip;bus.pan.value=pan;gain.gain.value=settings.speech*.01;
 src.connect(bus).connect(gain).connect(master);src.start(t,skip,Math.min(11,clip.duration-skip));tapeSources.push(src)
 }
 }else if($('clueHint'))$('clueHint').textContent=L('Visual alignment • add both clips in Audio library for playback','تطبیق تصویری • برای پخش دو نوار را از کتابخانهٔ صدا انتخاب کن');
 if(offset===11){$('caption').textContent=L('School bus • second convoy','اتوبوس مدرسه • کاروان دوم');captionTime=3.6}
}
