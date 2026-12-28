'use strict';
function getawayVan(s){
 const van=s.van=group(stage,0,0,22.6),shell=group(van);
 van.rotation.y=-pi/2;
 const paint=streetSkin('van',0x222c30,'steel'),glass=streetSkin('windshield',0x273c44,'steel');
 const silhouette=new T.Shape();
 const outline=[[-2.31,.53],[-2.34,1.08],[-2.19,1.22],[-1.64,1.3],[-1.13,2.01],[-.9,2.1],[2,2.1],[2.19,1.94],[2.22,.53]];
 outline.forEach(([z,y],i)=>i?silhouette.lineTo(-z,y):silhouette.moveTo(-z,y));
 silhouette.closePath();
 const body=new T.ExtrudeGeometry(silhouette,{depth:2.04,bevelSize:.046,bevelThickness:.03,bevelSegments:3});
 body.translate(0,0,-1.02);body.rotateY(pi/2);
 mesh(shell,body,paint,0,0,0,1,1,1);
 box(shell,0,1.66,-1.429,1.96,.79,.048,glass).rotation.x=.64;
 box(shell,0,.81,-2.39,1.06,.42,.046,ink);
 for(let i=0;i<5;i++)box(shell,0,.67+i*.07,-2.416,1.03,.013,.024,edge);
 for(const side of [-1,1]){
  box(shell,0,.49,2.35*side,2.16,.19,.16,ink);
  box(shell,side*1.053,1.637,-.954,.026,.55,.87,glass);
  box(shell,side*1.07,1.23,-.49,.018,1.26,.043,ink);
  box(shell,side*1.071,1.195,.58,.02,1.22,1.97,0x141b20);
  box(shell,side*1.091,1.29,-.23,.041,.045,.24,edge);
  box(shell,side*1.067,.72,.01,.073,.116,4.58,ink);
  box(shell,side*1.16,1.46,-1.34,.32,.176,.19,ink);
  const u=side*1.081;
  box(shell,u,1.943,.574,.024,.044,2.198,edge);
  box(shell,u,1.815,.638,.048,.057,1.841,gunmetal);
  box(shell,u,1.682,-.932,.043,.039,.917,ink);
  box(shell,u,1.19,-.771,.04,.055,.254,edge);
  box(shell,u,.845,-.865,.042,.024,1.03,edge);
  box(shell,u,1.25,1.571,.036,1.33,.038,ink);
  box(shell,u,.6,0,.111,.069,2.17,edge);
  for(let j=0;j<5;j++)box(shell,u,1.52+j*.099,1.862,.027,.039,.41,ink);
  for(let j=0;j<3;j++)box(shell,u,.775+j*.036,-1.92,.1,.036,.122,0xb87133);
  for(let end of [-1,1])for(let n=0;n<13;n++){
   const a=(n-6)*pi/13;
   box(shell,side*1.088,.446+.517*Math.cos(a),end*1.506+.52*Math.sin(a),.139,.084,.144,0x0e1214).rotation.x=a
  }
  box(shell,side*.769,1.003,-2.39,.423,.186,.06,lit(0xffecc9));
  box(shell,side*.482,1.31,2.261,.931,1.29,.067,0x20292d);
  box(shell,side*.48,1.606,2.308,.81,.47,.045,0x0c1820);
  box(shell,side*.316,1.23,2.321,.21,.054,.043,ink);
  box(shell,side*.97,1.016,2.31,.148,.556,.071,lit(0xe63c21));
  box(shell,side*.97,1.108,2.353,.15,.082,.021,lit(0xfe9b52));
  glow(van,side*.97,1.026,2.391,2.44,0xff3611,.86);
  const badge=label(shell,'♜  ROOK',side*1.091,1.51,.64,1.19,.347,'#bbc3c2','#141b20');
  badge.rotation.y=side*pi/2;
  const plate=label(shell,'RK  17',side*1.093,.995,.61,.618,.186,'#161718','#ffe5ab');
  plate.rotation.y=side*pi/2;
 }
 box(shell,0,1.997,2.28,.678,.047,.034,lit(0xe22e19));
 s.glass=label(van,'RK  17',0,.86,2.326,.778,.236,'#141813','#ffe5ab');
 s.wheels=[];
 for(const side of [-1,1])for(const end of [-1,1]){
  const hub=group(van,side*1.034,.456,end*1.506);
  cyl(hub,0,0,0,.457,.283,ink).rotation.z=pi/2;
  cyl(hub,side*.15,0,0,.29,.031,0x55595a).rotation.z=pi/2;
  cyl(hub,side*.171,0,0,.113,.035,0x25292e).rotation.z=pi/2;
  for(let j=0;j<5;j++)cyl(hub,side*.196,.082*Math.cos(j*pi*.4),.082*Math.sin(j*pi*.4),.017,.033,edge).rotation.z=pi/2;
  for(let j=0;j<27;j++){
   const a=j*pi*2/27;
   box(hub,0,.453*Math.cos(a),.453*Math.sin(a),.242,.021,.051,0x1b1b1c).rotation.x=a
  }
  for(let i=0;i<8;i++)cyl(hub,side*.172,.214*Math.cos(i*pi/4),.214*Math.sin(i*pi/4),.044,.03,ink).rotation.z=pi/2;
  bake(hub);s.wheels.push(hub)
 }
 bake(shell)
}
function actionSetup(){
 const s=special;
 if(mini)return;
 for(let i=0;i<nodes.length;i++){
  const n=nodes[i];
  n.id=i;
  if(s.i===0){
   n.o.clear();
   if(i===0){
    const tape=recorder(n.o,0,.26,0);
    tape.rotation.set(-1.3,0,.36);tape.scale.setScalar(2.6);
    glow(n.o,0,.46,0,3.8,0xff4022,1.3)
   }else if(i===1){
    const witness=lena(n.o,0,0,'witness');
    witness.rotation.y=pi;witness.userData.arms[0].rotation.x=1.5;
    s.witness=witness
   }else{
    truck(n.o,0,0);n.o.rotation.y=pi*.5;
    for(const offset of [-1,1]){
     const tank=cyl(n.o,offset*1.24,.81,0,.36,1.4,0xb52c1a);
     cyl(n.o,tank.position.x,.81,0,.37,.19,lit(0xf29524))
    }
    const obstruction={x:n.x,z:n.z,w:2.27,d:.77,h:2};
    solids.push(obstruction);s.blockade=obstruction
   }
  }else if(mission.type==='I'&&i===0){
   n.o.clear();
   const runner=spawnGuard(n.x,n.z,false);
   runner.runner=true;runner.hp=74;
   s.runner=runner;
   const satchel=group(runner.root,0,1.32,.236);
   box(satchel,0,0,0,.38,.38,.17,0xb55027);
   glow(satchel,0,0,.11,1.48,0xffbb37,1);
   const item=recorder(n.o,0,.26,0);
   item.rotation.x=-1.38;item.scale.setScalar(2);
   glow(n.o,0,.42,0,2.1,0xffb042);
   n.o.visible=false
  }else if(mission.type==='R'){
   n.lock=box(n.o,0,1.52,.46,.54,.42,.19,lit(0xe25228));
   label(n.o,'✚',0,1.52,.57,.39,.33,'#fff','#b21d1e')
  }else if(mission.type==='B'){
   for(let j=0;j<2;j++)cyl(n.o,j-.5,.62,.48,.35,1.23,0xaa332b)
  }
 }
 if(s.i===0){
  spawnGuard(27,-13,false);spawnGuard(33,-17,false);
  s.tapeDrop=recorder(stage,0,0,0);
 s.vanLight=new T.PointLight(0xff3926,8,7.5);s.van.add(s.vanLight);s.vanLight.position.set(0,.64,2.72);
 s.ambush=spawnGuard(27,1,false);s.ambush.facing=0;s.ambush.hp=69;patrolWeapon(s.ambush,5);s.tapeDrop.scale.setScalar(2);
  s.tail=glow(s.van,0,.86,2.35,4,0xf33e19,1);
 }
 if(mission.type==='H'){
  const last=nodes.at(-1);
  s.relayRing=new T.Mesh(new T.RingGeometry(7.76,8,64),lit(0x5ca7a9));
  s.relayRing.rotation.x=-pi/2;
  s.relayRing.position.set(last.x,.09,last.z);s.relayRing.visible=false;stage.add(s.relayRing)
 }
}
function chaseVan(t){
 const s=special;
 for(const wheel of s.wheels)wheel.rotation.x=-t*17.6;
 const turn=clamp((t-4)/.91,0,1)*pi/2;
 s.van.position.x=-8+Math.min(t,4)*7.5+4*Math.sin(turn);
 s.van.position.z=22.6-4*(1-Math.cos(turn))-Math.max(0,t-4.91)*8.55;
 s.van.rotation.y=-pi/2+turn;
 s.van.visible=t<14.5;
 if(t>5.85&&!s.flags.ambushed){
  s.flags.ambushed=true;
  const guard=s.ambush;
  guard.search=11;guard.last={x:26,z:11};guard.next=1.72;
  spark(V(25.5,.09,12),11);caption(L('Ambush','کمین'),guard)
 }
 const drop=clamp((t-5.77)/.75,0,1);
 s.tapeDrop.visible=drop>0&&drop<1;
 s.tapeDrop.position.set(26,1.46+Math.sin(drop*pi)*.43-drop*1.24,13.3-drop*5.3);
 s.tapeDrop.rotation.x=drop*8;
 nodes[0].o.visible=phase===0&&drop===1;
 if(t>5.72&&t<6.2&&!s.flags.shownTape){
  s.flags.shownTape=true;tell(L('She dropped something!','چیزی از وانت افتاد!'),1.8)
 }
 if(t>16&&phase===0&&!s.flags.late){
  s.flags.late=true;reinforce(nodes[0],2);tell(L('Rook is closing in on the recorder','گشت‌ها به ضبط نزدیک می‌شوند'),3)
 }
}
function reinforce(target,count){
 const angle=special.i*1.87+score.elapsed;
 for(let j=0;j<count&&guards.length<38;j++){
  for(let k=0;k<12;k++){
   const a=angle+j*pi+k*.53;
   const x=target.x+Math.sin(a)*16,z=target.z+Math.cos(a)*16;
   if(blocked(x,z,.8)||dist(player,{x,z})<8)continue;
   const g=spawnGuard(x,z,false);
   g.last={x:target.x,z:target.z};g.next=1.8;g.search=12;g.detect=.78;
   g.facing=Math.atan2(target.x-x,target.z-z);
   break
  }
 }
}
function runnerMotion(g,dt){
 const target=nodes[1];
 if(dist(g,player)<25||g.fleeing){
  g.fleeing=true;
  if(dist(g,target)>3.1)g.facing=follow(g,target,3.88,dt)
 }
 g.root.position.set(g.x,g.y,g.z);g.root.rotation.y=g.facing+pi;
 for(let j=0;j<2;j++)g.legs[j].rotation.x=g.fleeing?Math.sin(seconds*11)*(j?-.54:.54):0
}
function actionTick(dt){
 const s=special;
 if(mini)return;
 if(s.blockade&&phase>=3)s.blockade.h=0;
 if(s.runner&&!phase){
  const n=nodes[0],g=s.runner;
  n.x=g.x;n.z=g.z;n.o.position.set(n.x,0,n.z);
  n.o.visible=g.dead
 }
 if(s.evacuees)for(const person of s.evacuees){
  person.life-=dt;
  if(person.life<=0){person.body.visible=false;continue}
  person.body.rotation.y=follow(person.body.position,person.exit,4.7,dt)+pi;
  animateCivilian(person.body,seconds)
 }
 if(s.relayRing)s.relayRing.visible=hold>0;
 if(s.witness&&phase===1)s.witness.userData.arms[0].rotation.x=1.73+.32*Math.sin(seconds*6);
 if(s.i===0&&s.opening&&!phase&&score.elapsed<6.52){
  $('prompt').innerHTML=tag('ShiftLeft')+' '+L('Sprint after the black van','دنبال وانت سیاه بدو');
  return true
 }
 if(s.i===0&&phase===2){
  $('prompt').textContent=L('Shoot a red fuel tank on the roadblock','به مخزن قرمز راه‌بند شلیک کن');
  return true
 }
 if(mission.type==='B'&&phase===nodes.length&&bombs.some(b=>!b.fog)){
  $('prompt').textContent=L('Get clear of the charges','از محل انفجار دور شو');
  return true
 }
}
function autoAction(n){
 if(mini)return false;
 const s=special,t=mission.type;
 if(n.exit)return true;
 if(s.hotel||s.clinic||s.gate&&!phase)return false;
 return s.i===0||t==='I'&&phase!==1||t==='E'||t==='H'&&phase>0||t==='K'||t==='F'
}
function onAction(n){
 const s=special;
 if(mini)return;
 if(s.i===0){
  if(phase===1){
   if(!s.flags.late){player.shield+=25;tell(L('Recorder secured • +25 armor','ضبط را به‌موقع گرفتی • ۲۵ زره'),3)}
   else tell(L('Recorder secured • Meet the witness at Ninth Café','ضبط پیدا شد • شاهد در کافهٔ نهم منتظر است'),3);
   radio(campaign[0][6])
  }
  if(phase===2){startScene(18);reinforce(nodes[2],1)}
  if(phase===3){s.blockade.h=0;if(!s.blastEntry)blast(n.x,1,n.z)}
 }
 if(mission.type==='R'){
  const body=lena(stage,n.x+.78,n.z,'patient');
  s.evacuees??=[];s.evacuees.push({body,life:8,exit:s.district.exit});
  player.shield+=10;
  tell(L('Civilian running to safety • +10 armor','غیرنظامی آزاد شد • ۱۰ زره'));
  if(phase===2&&alerted)reinforce(n,2)
 }
 if(s.runner&&phase===1){
  if(!s.runner.dead){s.runner.runner=false;s.runner.search=2;player.shield+=25}
  else reinforce(n,1)
 }
 if(mission.type==='H'&&phase===nodes.length)reinforce(n,2);
 if(mission.type==='F'&&phase===nodes.length)startScene(19)
}
function hitObjective(origin,direction,limit){
 if(mini||phase>=nodes.length)return;
 const t=mission.type;
 if(special.i===0&&phase!==2)return;
 if(special.i!==0&&(!'DSRF'.includes(t)||special.clinic))return;
 let nearest=null;
 for(let i=phase;i<nodes.length;i++){
  if(i!==phase&&t!=='D'&&t!=='R')break;
  const n=nodes[i],y=n.y||0;
  let hit=Infinity;
  if(special.i===0){
   for(const a of [-1,1])hit=Math.min(hit,intersect(origin,direction,n.x,n.z+a*1.24,.47,.47,.07,1.6))
  }else if(t==='R'||t==='F'){
   hit=intersect(origin,direction,n.x,n.z+.36,.34,.29,y+1.23,y+1.85)
  }else hit=intersect(origin,direction,n.x,n.z,.73,.77,y,y+3.68);
  if(hit<limit){nearest={index:i,hit};limit=hit}
 }
 return nearest
}
function clearAt(i){
 if(i<phase||i>=nodes.length)return;
 const n=nodes[i];
 if(i!==phase)[nodes[i],nodes[phase]]=[nodes[phase],nodes[i]];
 finishNode(false);
 if(mission.type==='S')noiseAt(n.x,n.z,40)
}
function currentTask(n){
 const s=special;
 if(mini||n.exit||n.boss)return '';
 if(s.i===0){
  if(phase===0&&s.opening&&score.elapsed<6.52)return L('Chase RK 17 • turn right','تعقیب وانت • به راست بپیچ');
  if(phase===0)return L('Grab Lena’s red recorder','ضبط قرمز لنا را بردار');
  if(phase===1)return L('Meet the witness inside Ninth Café','شاهد را داخل کافهٔ نهم پیدا کن');
  return L('Break the roadblock • shoot the red tank','راه‌بند را با شلیک به مخزن قرمز بشکن')
 }
 if(s.runner&&!phase)return s.runner.dead?L('Pick up the courier’s tape','نوار پیک را بردار'):L('Intercept the courier • catch or shoot','پیک را بگیر یا متوقف کن');
 if(s.clinic&&phase===1)return L('Dock the clinic as it descends','درمانگاه را هنگام پایین آمدن متوقف کن');
 if(s.hotel&&phase===1)return L('Reach the rooftop relay','به رلهٔ پشت‌بام برس');
 if(hold>0)return L('Stay inside the ring','داخل حلقه بمان');
 return ''
}
function actionHint(){
 if(mini)return '';
 if(special.i===0&&phase===1&&roomAt(player)?.type===5)return L('Go to the witness','به شاهد نزدیک شو');
 if(special.i===0)return [L('Sprint after the van and collect the tape.','وانت را دنبال کن و ضبط را بردار.'),L('Take the south entrance of the café.','از ورودی جنوبی کافه وارد شو.'),L('Aim at the red fuel tank.','مخزن قرمز را هدف بگیر.')][phase]||'';
 if(special.hotel||special.clinic)return '';
 const words={
 D:['Shoot the dishes in any order','بشقاب‌ها را به هر ترتیبی هدف بگیر'],
 S:['Shoot the relays or switch them off up close','رله‌ها را با شلیک یا از نزدیک خاموش کن'],
 B:['Throw a grenade at the lock or place a charge','نارنجک به سمت قفل بینداز یا خرج بگذار'],
 R:['Shoot the orange locks to release the captives','به قفل‌های نارنجی شلیک کن'],
 H:['Tune the radio, then defend the ring','رادیو را تنظیم کن و از حلقه دفاع کن'],
 E:['Stay near Lena at the consoles','کنار تابلوها نزدیک لنا بمان'],
 F:['Shoot both cell controls and reach Lena','به کنترل‌های سلول شلیک کن و به لنا برس'],
 K:['Pass through the relay to expose the commander','از کنار رله بگذر تا فرمانده را پیدا کنی']
 };
 return words[mission.type]?L(...words[mission.type]):''
}
