'use strict';
let challengeMap=25;
function isChallenge(){return mini==='siege'||mini==='rush'}
function challengeMenu(){
 panel(L('FIELD OPERATIONS','عملیات مستقل'),L('Challenges','چالش‌ها'),
 '<div id="arenas"></div><p>'+L('Survival • Clear five waves. New patrols approach from several streets. Collect their weapons and recover between waves.','بقا • پنج موج از چند مسیر می‌آیند. بین موج‌ها مهمات و سلامتی بگیر و سلاح‌های افتاده را امتحان کن.')+'</p><p>'+L('Against the clock • Run through five beacons in 85 seconds. Each guard defeated adds three seconds.','مسابقه با زمان • در ۸۵ ثانیه از پنج حلقه عبور کن. با هر نگهبان که از پا درمی‌آوری سه ثانیه وقت اضافه می‌گیری.')+'</p>',
 [button(L('Survival','بقا'),()=>challengeStart('siege'),true),button(L('Against the clock','مسابقه با زمان'),()=>challengeStart('rush')),button(L('Back','بازگشت'),closePanel)],closePanel);
 const names=pairs('Milad Boulevard~بلوار میلاد|Pine checkpoint~ایست بازرسی جنگلی|Rain district~شهر بارانی|Northwater~بندر|North ridge~کوهستان');
 [25,58,2,31,66].forEach((index,i)=>$('arenas').append(button(names[i],()=>{challengeMap=index;challengeMenu()},challengeMap===index)))
}
function challengeStart(id){
 if(id!=='siege'&&id!=='rush')return;
 mini=id;
 start(challengeMap);player.shield=50;
 switchGun(viewWeapon);
 if(mini==='siege')launchWave();
 hud()
}
function raceCourse(){
 if(special.course)return streetCourse(special.course);
 const rooms=special.district.rooms;
 return [rooms[3],rooms[4],rooms[6],rooms[1],rooms[0]].map(({x,z})=>({x,z}))
}
function challengeSetup(){
 special.wave=0;special.delay=0;special.next=0;
 if(mini==='siege')return;
 for(let i=0;i<nodes.length;i++){
  const n=nodes[i];
  n.o.clear();
  const torus=new T.Mesh(new T.TorusGeometry(1.69,.062,8,42),lit(0xff9f40));
  torus.position.y=1.65;n.o.add(torus);
  label(n.o,String(i+1),0,3.8,0,.68,.67,'#fff','#b7451d');
  glow(n.o,0,1.3,0,4.7,0xff963a,.38)
 }
}
function launchWave(){
 const s=special;
 s.wave++;s.delay=0;s.next=0;
 player.hp=Math.min(100,player.hp+30);
 for(const [i,w] of weapons.entries())ammo[i][1]=Math.min(w.res,ammo[i][1]+w.mag*2);
 if(s.golden&&s.wave===1){
  for(const [x,z] of [[-1.42,52.7],[2.43,46.6],[-4.8,39.2]]){
   const g=spawnGuard(x,z,false);
   g.last={x:player.x,z:player.z};g.next=2;g.search=12;g.detect=.78;
   g.facing=Math.atan2(player.x-x,player.z-z)
  }
 }else reinforce(player,s.wave+2);
 if(s.wave===5)guards.at(-1).hp=260;
 if(s.wave>1)tell(L('Wave ','موج ')+digits(s.wave)+' / '+digits(5),2.2);
 else messageTime=0
}
function challengeTarget(){
 if(mini==='rush')return nodes[phase]||player;
 return guards.filter(g=>!g.dead).sort((a,b)=>dist(player,a)-dist(player,b))[0]||player
}
function challengeTick(dt){
 const s=special;
 if(mini==='siege'){
  const live=guards.filter(g=>!g.dead);
  if(!live.length){
   if(s.wave>=5)return challengeResult(true);
   s.delay+=dt;
   $('prompt').textContent=L('Next wave in ','موج بعدی تا ')+digits(Math.ceil(5-s.delay));
   if(s.delay>=5)launchWave()
  }else{
   $('prompt').textContent='';
   s.next-=dt;
   if(s.next<0){
    s.next=1.85;
    for(const g of live){g.search=7;g.last={x:player.x,z:player.z};g.detect=.94}
   }
  }
  $('hint').textContent=L('Defeated ','از پا درآمده ')+digits(score.kills);
  return
 }
 const left=85+score.kills*3-score.elapsed;
 if(left<=0)return challengeResult(false);
 const n=nodes[phase];
 n.o.rotation.y=Math.atan2(player.x-n.x,player.z-n.z);
 $('prompt').textContent=digits(Math.ceil(left))+L(' seconds',' ثانیه');
 if(dist(player,n)<1.9&&openLine(eye(),V(n.x,1.55,n.z))){
  n.o.visible=false;phase++;player.shield+=12;
  if(phase===nodes.length)return challengeResult(true);
  tell(L('Gate cleared • +12 armor','عبور از حلقه • ۱۲ زره'),1.3)
 }
}
function challengeHud(){
 const s=special;
 const title=mini==='rush'?L('Against the clock','مسابقه با زمان'):L('Survival','بقا');
 $('mission').innerHTML='<small>'+tr(mission.area)+'</small><br>'+title+' • '+digits(mini==='rush'?Math.min(5,phase+1):s.wave)+'/5';
 $('target').hidden=challengeTarget()===player;
 $('target').dataset.symbol=mini==='rush'?'◎':'⊕';
 if(mini==='siege'&&$('target').classList.contains('pursuit'))$('target').textContent=''
}
function challengeResult(won){
 const id=mini;
 mode='complete';release();stopSpeech();
 const title=won?L('Challenge completed','چالش موفق'):L('Challenge ended','پایان چالش');
 const recap=L('Time ','زمان ')+digits(score.elapsed.toFixed(1))+' s  •  '+L('Defeated ','از پا درآمده ')+digits(score.kills)+'  •  '+digits(id==='rush'?phase:special.wave)+'/5';
 panel(tr(mission.area),title,'<p>'+recap+'</p>',[
  button(L('Retry','دوباره'),()=>challengeStart(id),true),button(L('Choose challenge','انتخاب چالش'),()=>{home();challengeMenu()}),button(L('Main menu','منوی اصلی'),home)],home)
}
