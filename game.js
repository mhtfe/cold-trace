'use strict';
let back,locked=false,didLock=false,archive,alarmTime=0;
function placeArchive(){
 archive=null;alarmTime=0;
 if(save.files.includes(mission.ch))return;
 const spots=[];
 mission.rows.forEach((s,j)=>[...s].forEach((a,i)=>{
 const pos={x:i*5-20,z:j*5-20};
 if(a==='.'&&Math.abs(pos.z)<19&&!blocked(pos.x,pos.z,.9)&&!(special.hotel&&Math.abs(pos.x)<11))spots.push(pos)
 }));
 const distance=p=>Math.min(...nodes.map(n=>dist(n,p)));
 spots.sort((a,b)=>distance(b)-distance(a));
 const {x,z}=special.course?.cache||spots[0],o=group(stage,x,0,z);
 box(o,0,.47,0,1.04,.91,.76,nylon);
 box(o,0,1,0,.75,.19,.56,lit(0x74c9ff));glow(o,0,1.25,0,3.8,0x378bff);
 label(o,'ARCHIVE',0,.66,.392,.99,.31,'#85ceff','#122332');archive={x,z,o}
}
function updateArchive(){
 if(!archive||dist(player,archive)>1.95)return;
 const c=mission.ch;save.files.push(c);commit();
 archive.o.visible=false;archive=null;player.shield+=25;
 tell(L('TAPE  /  +25 ARMOR','نوار پیدا شد • ۲۵ زره'),3);
 radio('Archive|'+archives[c])
}

function radioHistory(){
 const lines=new Map(Array.from(dialogueCatalog,([text,id])=>[id,text]));
 const messages=(save.history||[]).slice().reverse().map(id=>lines.get(id)).filter(Boolean);
 panel(L('WARD’S CLUE BOARD','دفتر سرنخ‌های وارد'),L('Recent transmissions','پیام‌های اخیر'),
 messages.map(line=>{const [who,text]=line.split('|');return '<p class="recap"><b>'+tr(who)+'</b>  '+tr(text)+'</p>'}).join('')||'<p>'+L('No messages yet.','هنوز پیامی دریافت نشده است.')+'</p>',
 [button(L('Back','بازگشت'),journal,true)],journal)
}
function journal(){
 const done=mode==='paused'?pauseMenu:chapters;
 const ids=campaign.map((c,i)=>{
 const got=save.files.includes(i),done=save.side.includes(i);
 const side=done||i<=Math.floor(save.best/5)?'<p class="entrySide">'+(done?'✓ ':'☆ ')+L(sideEN[i],sideFA[i])+'</p>':'';
 return '<article class="card '+(got?'found':'')+'"><canvas width="248" height="102" data-clue="'+i+'"></canvas><div class="eyebrow">'+digits(pad(i+1))+' • '+tr(c[0])+'</div><p>'+tr(c[1])+' · '+tr(c[6].split('|')[0])+'</p><div>'+(got?tr(archives[i]):L('Missing tape','نوار پیدا نشده'))+'</div>'+side+'</article>'
 });
 panel(L('EVIDENCE  ','مدارک  ')+digits(save.files.length)+'/18',L('Ward’s clue board','دفتر سرنخ‌های وارد'),'<div id="board">'+ids.join('')+'</div>',[button(L('Recent transmissions','پیام‌های اخیر'),radioHistory),button(L('Back','بازگشت'),done)],done);
 document.querySelectorAll('[data-clue]').forEach(cv=>{
 cluePhoto(cv);const i=+cv.dataset.clue;
 if(save.files.includes(i)&&window.speechSynthesis){
 cv.parentNode.append(button(L('Listen','شنیدن'),()=>{
 speechSynthesis.cancel();speechSynthesis.resume();
 const u=new SpeechSynthesisUtterance(archives[i]);u.lang='en-US';u.volume=settings.volume*settings.speech/10000;speechSynthesis.speak(u)
 }))
 }
 })
}
const icons={
 play:'<path fill="currentColor" d="M5 3l15 9-15 9z"/>',
 book:'<path d="M2 5l9 1v15l-9-2zm20 0-9 1v15l9-2z"/>',
 gear:'<circle cx="12" cy="12" r="4"/><path d="M10 2h4l1 3 3 1 3 0 1 4-2 2 2 3-2 4-3-1-2 1-1 3h-4l-1-3-2-1-3 1-2-4 2-3-2-2 1-4 3 0 3-1z"/>',
 keys:'<rect x="1" y="5" width="22" height="14" rx="2"/><path d="M5 9h2m2 0h2m2 0h2m2 0h2M5 12h2m2 0h2m2 0h2m2 0h2M7 15h10"/>'
};
function button(txt,action,primary=false,icon='',kbd=''){
 const el=document.createElement('button');el.className=primary?'primary':'';
 el.innerHTML=(icon?'<svg viewBox="0 0 24 24">'+icons[icon]+'</svg>':'')+txt+(kbd?'<kbd>'+kbd+'</kbd>':'');
 el.onclick=()=>{sound(521,.1,.082,false,812);action()};return el
}
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,[.72,1,1.5][settings.quality])*resolution);
 renderer.setSize(innerWidth,innerHeight);
 for(let c of [camera,gunCam]){c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix()}
 if(sun){
  sun.castShadow=mode!=='home'&&settings.quality>0;
  const px=settings.quality===2?2048:1536;
  if(sun.shadow.mapSize.x!==px){
   sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(px,px)
  }
 }
}
window.addEventListener('resize',resize);

function home(){
 finishScene();
 if(special.phone)special.phone.removeFromParent();
 endLayers();special={};ground=null;mode='home';mini='';closePanel();$('hud').hidden=true;$('home').hidden=false;
 audio?.suspend();stopSpeech();menuScene();dressWard();resize();navigation()
}
function navigation(){
 applyUI();
 document.querySelector('.overline').innerHTML='<i></i>'+L('STORY CAMPAIGN','داستانِ یک پدر');
 $('location').textContent=L('VARDEN CITY','شهر واردن');$('region').textContent=L('OLD QUARTER  //  23:47 LOCAL','محلهٔ قدیمی  •  ساعت ۲۳:۴۷');
 $('language').textContent=L('فارسی','English');$('language').onclick=setLanguage;
 $('nav').replaceChildren(
 button(save.started?L('Continue','ادامهٔ داستان'):L('Start campaign','شروع داستان'),()=>brief(save.index,true),true,'play','ENTER'),
 button(L('Challenges','چالش‌ها'),challengeMenu,false,'play'),
 button(L('Chapters & clues','فصل‌ها و سرنخ‌ها'),chapters,false,'book'),
 button(L('Armory & range','تجهیزات و میدان تمرین'),workbench,false,'gear'),
 button(L('Save profiles','پرونده‌های ذخیره'),profiles,false,'book'),
 button(L('Settings','تنظیمات'),()=>options(),false,'gear'),
 button(L('Controls','کنترل‌ها'),controls,false,'keys'));
 $('saveStatus').textContent=L('Profile ','پرونده ')+digits(settings.slot+1)+' • '+(restoreSlot?L('Backup loaded','پشتیبان بازیابی شد'):save.date?saveStatus():L('Local save','ذخیرهٔ محلی'))
}
function closePanel(){captureKey=null;back=null;$('modal').hidden=true}
function panel(small,title,html,buttons=[],cancel=closePanel){
 $('modal').hidden=false;back=cancel;
 $('panel').innerHTML='<div class="eyebrow">'+small+'</div><h1>'+title+'</h1>'+html+'<div class="actions"></div>';
 $('panel').querySelector('.actions').append(...buttons);$('panel').scrollTop=0
}

function chapters(){
 panel(L('OPERATIONS ','عملیات ')+digits(save.best)+'/90',L('Chapters','فصل‌ها'),'<div class="list"></div>',[button(L('Clue board','دفتر سرنخ‌ها'),journal),button(L('Back','بازگشت'),closePanel)]);
 const list=$('panel').querySelector('.list');
 campaign.forEach(([name,area],ch)=>{
 const b=button(digits(pad(ch+1))+' &nbsp; '+tr(name)+'<span>'+(ch*5<=save.best?tr(area):L('LOCKED','بسته'))+'</span>',()=>brief(ch*5));
 b.disabled=ch*5>save.best;list.append(b)
 })
}
function brief(index,cont=false){
 const m=route(Math.floor(index/5),index%5);
 const signal=save.index>=85?L('Lena is at your side.','لنا همراه توست.'):L('Lena’s last known signal came from ','آخرین سیگنال لنا از این منطقه رسید، ')+tr(m.area)+'.';
 const evidence=save.files.length?tr(archives[save.files.at(-1)]):tr(campaign[m.ch][4]).split(/[.؟]/)[0]+'.';
 const recap=cont&&save.started?'<div class="recap">'+L('Previously · ','آنچه گذشت • ')+evidence+' '+signal+' '+L('Next objective — ','هدف بعدی، ')+tr(m.goal)+'.</div>':'';
 panel(L('CHAPTER ','فصل ')+digits(pad(m.ch+1))+' &nbsp; / &nbsp; '+tr(m.area)+' &nbsp; · &nbsp; '+m.time,tr(m.name),
 travelCard(index)+recap+'<p>'+tr(campaign[m.ch][4])+'</p><div class="meta">'+L('OPERATION ','عملیات ')+digits(m.step+1)+'/5  ·  <b>'+tr(m.goal)+'</b></div><p>'+instructions(m)+'</p>',
 [button(cont&&save.cp?L('From checkpoint','ادامه از ذخیره'):L('Deploy','ورود به عملیات'),()=>start(index,cont),true,'play','ENTER'),button(L('Back','بازگشت'),closePanel)])
}
function release(){
 shooting=aiming=false;keys={};didLock=false;holding='';if(window.speechSynthesis)speechSynthesis.pause();
 if(document.pointerLockElement)document.exitPointerLock()
}

function pauseMenu(){
 const training=!!mini;
 panel(L('OPERATION ','عملیات ')+digits(mission.step+1)+'/5  • '+tr(mission.area),L('Paused','توقف'),
 '<p>'+(training?L('Practice is separate from the campaign.','تمرین از داستان اصلی جداست.'):instructions(mission))+'</p><div class="meta">'+saveStatus()+'</div>',
 [button(L('Resume','ادامه'),resume,true,'play'),button(L('Settings','تنظیمات'),()=>options()),button(L('Controls','کنترل‌ها'),controls),button(L('Clues','سرنخ‌ها'),journal),
 ...(training?[button(L('Finish practice','اتمام تمرین'),finishPractice)]:[button(L('Checkpoint','ذخیرهٔ موقت'),()=>{checkpoint();pauseMenu()}),button(L('Restart operation','شروع دوبارهٔ عملیات'),()=>start(save.index,false))]),
 button(L('Main menu','منوی اصلی'),home)],resume)
}
function pause(){
 if(mode!=='play')return;
 mode='paused';audio?.suspend();release();pauseMenu()
}
function lockMouse(){
 if(!document.pointerLockElement)try{
 const p=$('view').requestPointerLock();
 p?.catch(()=>tell(L('CLICK TO CAPTURE MOUSE','برای کنترل ماوس کلیک کن'),4))
 }catch{tell(L('ARROWS TO LOOK','کلیدهای جهت برای نگاه'),4)}
}
function resume(){
 mode='play';closePanel();initSound();window.speechSynthesis?.resume();lockMouse()
}
document.addEventListener('pointerlockchange',()=>{
 locked=document.pointerLockElement===$('view');
 if(locked)didLock=true;else if(didLock&&mode==='play')pause()
});
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

function start(index,cont=false){
 finishScene();
 if(special.phone)special.phone.removeFromParent();
 stopSpeech();window.speechSynthesis?.resume();
 mode='play';$('hud').hidden=false;$('home').hidden=true;closePanel();initSound();lockMouse();
 const ch=Math.floor(index/5);mission=route(ch,index%5);
 kit=save.kit;
 if(!mini){if(!cont||save.index!==index)save.cp=null;save.index=index;save.started=true;commit()}
 archive=null;configure();resetActor();planScene(!!(cont&&!mini&&save.cp&&!save.cp.courseRevision));arena();resize();
 if(cont&&!mini){restore(save.cp);moveDeparture(1)}
 camera.fov=settings.fov;camera.position.copy(eye());
 movement(0);atmosphere(0,seconds);hud();
 if(special.opening&&cont&&save.cp&&phase>0){special.opening=false;special.phone.visible=special.glass.visible=special.van.visible=false;if(special.tapeDrop)special.tapeDrop.visible=false}
 if(!mini&&mission.step===0&&!(cont&&save.cp))startScene(ch);
 if(movie){last=performance.now();return}
 if(special.opening)radio('Lena|Dad. Count backwards.');
 else if(!mini&&mission.step%2===0&&mission.type!=='I'&&mission.type!=='F')radio(mission.line);
 else if(mini==='rush')tell(L('Race through five gates','از پنج حلقه عبور کن'),2.1);
 else tell(mini?L('RANGE • ESC TO LEAVE','میدان تمرین • خروج با Esc'):tr(mission.area)+' / '+mission.time,3);
 last=performance.now()
}
const rules={
 I:'Search three amber terminals in order. Each contains a fragment of evidence. Follow the signal to the north exit.',
 S:'Override both security relays. Reach the second within 32 seconds to prevent reinforcements.',
 D:'Shoot the three marked dishes in any order. For a quiet approach, tap E to switch them off.',
 R:'Unlock the three detention controls. Released civilians can escape through the service tunnel.',
 B:'Plant charges on both locks. Back away before each explosion.',
 H:'Link both relays and defend the second one for 24 seconds. Stay within eight meters to maintain the link.',
 K:'Disable the security relay and eliminate the marked commander before extracting.',
 F:'Unlock both security panels and find Lena at the north gate.',
 E:'Escort Lena to both consoles and the marked exit. Wait for her to catch up at each stop.'
};

function instructions(m){
 const i=m.ch*5+m.step;
 if(i===0)return L('Sprint after the black van. Retrieve Lena’s recorder, find the witness at Ninth Café, then break the roadblock.','دنبال وانت سیاه بدو. ضبط لنا را بردار، شاهد را در کافهٔ نهم پیدا کن و راه‌بند را بشکن.');
 if(m.type==='I'&&i!==49)return L('Intercept the courier by catching him or recovering his tape. Inspect the document inside the marked building and follow the trail out.','به پیک برس یا نوارش را بردار. مدرک داخل ساختمان را بررسی کن و مسیر فرار را دنبال کن.');
 if(i===49)return L('Stop the courier, then inspect the file. Align the two tracks on the master reel.','پیک را متوقف کن، پرونده را بررسی کن و دو کانال نوار اصلی را هم‌زمان کن.');
 if(i===1)return L('Hotel • Take the west keycard or cut lobby power with '+keyText('KeyL')+'. Use the front stairs or east ladder to reach the roof.','هتل • کارت را در غرب پیدا کن یا جلوی لابی برق را با کلید '+keyText('KeyL')+' قطع کن. پله‌های جلوی هتل و نردبان شرقی به پشت‌بام می‌رسند.');
 if(i===35)return L('Use the south stairs to reach the crane platform. Dock the clinic at the bottom of its twelve-second cycle.','از پله‌های جنوبی سکو به کنترل جرثقیل برس. درمانگاه را در پایین چرخهٔ دوازده‌ثانیه‌ای متوقف کن.');
 if(i===88)return L('Hold the first gate open for Lena while she connects the power. Use the south stairs with her to reach the upper console.','در اول را برای لنا باز نگه دار تا برق را وصل کند. بعد با هم از پله‌های جنوبی به پایانهٔ بالای سکو برسید.');
 return L(rules[m.type].replace('tap E','tap '+keyText('KeyE')),({I:'سه پایانه را بررسی کن و به خروجی شمالی برو.',S:'دو رله را خاموش کن. اگر بیش از ۳۲ ثانیه طول بکشد، نیروی کمکی می‌رسد.',D:'سه بشقاب را به هر ترتیبی هدف بگیر یا از نزدیک بی‌صدا خاموششان کن.',R:'سه قفل بازداشتگاه را آزاد کن یا به قفل‌های نارنجی شلیک کن.',B:'روی دو قفل خرج بگذار یا از نارنجک استفاده کن و پیش از انفجار دور شو.',H:'رله‌ها را وصل کن و ۲۴ ثانیه در شعاع هشت متری دومی بمان.',K:'رله را قطع کن و فرمانده را شکست بده.',F:'هر دو قفل را باز کن و در دروازهٔ شمالی به لنا برس.',E:'لنا را به هر دو تابلو و سپس خروجی مشخص‌شده برسان. در هر ایستگاه منتظرش بمان.'})[m.type])
}
const verbs={I:'READ',S:'OVERRIDE',D:'DISABLE',R:'UNLOCK',B:'PLANT CHARGE',H:'LINK',K:'DISARM',F:'UNLOCK',E:'CONNECT'};
function objective(){
 if(typeof isChallenge==='function'&&isChallenge())return challengeTarget();
 if(phase<nodes.length)return nodes[phase];
 const boss=guards.find(g=>g.boss&&!g.dead);
 if(boss)return boss;
 if(mission.type==='H'&&hold>0)return nodes[1];
 if(typeof special!=='undefined'&&special.district)return special.district.exit;
 return {x:0,z:-26,exit:true}
}
function finishNode(manual=false){
 const n=nodes[phase];if(!n)return;
 n.o.visible=false;phase++;progress=0;
 sound(630,.29,.2,false,960);
 if(mission.type==='D'&&!manual)blast(n.x,1,n.z);
 if(mission.type==='B'&&!special.blastEntry){
 const m=box(fx,n.x,.4,n.z,.41,.38,.28,lit(0xff3721));
 bombs.push({m,v:V(),t:3,fog:false});tell(L('CHARGE SET • MOVE AWAY','خرج نصب شد • دور شو'),3)
 }else tell(phase<nodes.length?L('SIGNAL FOUND','سیگنال پیدا شد')+'   '+phase+'/'+nodes.length:L('LINK COMPLETE','اتصال کامل شد'));
 if(!mini&&special.i!==0&&mission.type==='I'&&phase===nodes.length)radio(mission.line);
 if(mission.type==='F'&&phase===nodes.length)radio(mission.line);
 if(mission.type==='S'&&phase===1){alarmTime=32;tell(L('REACH THE SECOND RELAY','به رلهٔ دوم برس'),3)}
 if(mission.type==='S'&&phase===2)alarmTime=0;
 if(phase===2&&mission.type==='H'){hold=24;activated=true}
 if(special.gate){special.crossing=false;syncFlags()}
 if(special.hotel&&phase===1){special.flags.dark=true;special.flags.open=true;syncFlags()}
 onAction(n);
 special.pendingSave=mission.type==='B'?3.4:.38
}

function objectives(dt){
 const m=mission,s=special;
 updateArchive();missionTick(dt);
 if(isChallenge())return challengeTick(dt);
 if(s.ride){ride(dt);return}
 if(s.pendingSave>0&&!vault&&(s.pendingSave-=dt)<=0)checkpoint();
 if(mini==='range'||mini==='reward'){
 const elapsed=Math.min(60,Math.floor(score.elapsed));
 if(elapsed>=60){
 mode='complete';release();stopSpeech();
 panel(L('PRACTICE • 60 SECONDS','تمرین • ۶۰ ثانیه'),L('Range report','گزارش میدان'),'<p>'+L('Hits ','اصابت ')+digits(score.hits)+' • '+L('Shots ','شلیک ')+digits(score.shots)+'</p>',
 [button(L('Finish practice','اتمام تمرین'),finishPractice,true),button(L('Again','تکرار'),()=>practice(mini))],finishPractice)
 }
 $('prompt').textContent=digits(60-elapsed)+'s  •  '+L('Hits ','اصابت ')+digits(score.hits)+'  •  Esc';return
 }
 if(alarmTime>0){
 alarmTime-=dt;
 if(alarmTime<=0){
 tell(L('Alarm tripped • continue to relay','نیروی کمکی رسید • به رله برس'));sound(871,.76,.24,false,253);
 if(special.course)reinforce(nodes[1],2);else for(let x of [-10,10])spawnGuard(x,-24,false);
 noiseAt(player.x,player.z,85)
 }}
 if(actionTick(dt))return;
 if(m.type==='E')companion(dt);
 const n=objective(),range=dist(player,n);let text='';
 if(activated&&hold>0){
 if(range<8){
 const old=hold;hold=Math.max(0,hold-dt);
 if(hold>0&&Math.ceil(old/9)!==Math.ceil(hold/9)){
 reinforce(n,settings.difficulty===2?3:2)
 }
 text=L('DEFEND LINK ','حفظ ارتباط ')+digits(Math.ceil(hold))+L('s',' ثانیه')
 }else text=L('RETURN TO RELAY','به رله برگرد')
 }else if(n.boss){text=L('COMMANDER ','فرمانده ')+digits(Math.ceil(n.hp))+' HP'}
 else if(range<2.8){
 if(Math.abs(player.y-(n.y||0))>1.92){progress=0;text=L('Target on another floor','هدف در طبقهٔ دیگر است')}
 else if(!openLine(eye(),V(n.x,(n.y||0)+1.4,n.z))){progress=0;text=L('Blocked • move around','مانع وجود دارد • از سمت دیگر نزدیک شو')}
 else if(m.type==='E'&&(dist(n,daughter.position)>4.4||Math.abs((n.y||0)-daughter.position.y)>1.65)){text=tag('KeyB')+L(' Call Lena',' لنا را صدا کن');progress=0}
 else{
 const gate=s.gate&&!phase;
 const action=gate?L('HOLD THE GATE FOR LENA','در را برای لنا باز نگه دار'):n.exit?(m.type==='F'?L('RESCUE LENA','نجات لنا'):L('EXTRACT','خروج')):L(verbs[m.type],({I:'بررسی',S:'کنترل',D:'قطع',R:'باز کردن',B:'نصب',H:'اتصال',K:'غیرفعال‌سازی',F:'آزادسازی',E:'همکاری'})[m.type]);
 const automatic=autoAction(n);
 const duration=gate?3.2:m.type==='E'?.68:.12;
 progress=automatic||keys.KeyE?progress+dt/duration:0;
 if(!automatic&&!gate&&!mini&&keys.KeyE)progress=1;
 if(gate&&daughter.position.z>12.75)progress=Math.min(.91,progress);
 text=(automatic?'':tag('KeyE')+' ')+(gate&&!settings.toggleUse?L('HOLD • ','نگه دار • '):'')+action+(progress?'   '+digits(Math.min(100,Math.floor(progress*100)))+'%':'');
 if(progress>=1){
 progress=0;keys.KeyE=false;
 if(n.exit){if(s.final)beginRide();else endMission(true);return}
 interact()
 }
 }
 }else{
 progress=0;if(guards.some(g=>!g.dead&&!g.boss&&g.detect<1&&dist(player,g)<2.05))text=tag('KeyV')+L(' SILENT TAKEDOWN',' از پا درآوردن')
 }
 if(!text&&!n.exit&&range>3.1&&score.elapsed>3)text=actionHint();
 if(!text&&n.exit&&range>2.8&&range<28&&connectedExit()){
  text=tag('ShiftLeft')+' + '+tag('KeyW')+L(' through the exit to continue directly to ',' از خروجی مستقیم برو به ')+placeTitle(s.i+1)
 }
 $('prompt').innerHTML=text
}
function endMission(won){
 if(mode!=='play')return;
 if(isChallenge())return challengeResult(won);
 const advance=won&&connectedExit()&&keys.ShiftLeft&&keys.KeyW;
 if(!advance){mode=won?'complete':'failed';release();stopSpeech()}
 const i=mission.ch*5+mission.step;
 if(!won){
 panel(L('CHECKPOINT','آخرین ذخیره'),L('Signal lost','سیگنال قطع شد'),'<p>'+tr(mission.goal)+' • '+L('Use smoke and cover. Heal with ','از دود و پناه استفاده کن. درمان با ')+tag('KeyH')+'</p>',
 [button(L('Retry','تلاش دوباره'),()=>start(i,true),true,'play'),button(L('Main menu','منوی اصلی'),home)],null);return
 }
 if(mini)return finishPractice();
 const prev=save.records[i],duration=Math.ceil(score.elapsed);
 save.records[i]=Math.min(prev||Infinity,duration);
 save.cp=null;save.best=Math.max(save.best,i+1);save.index=Math.min(i+1,89);save.time+=duration;save.kills+=score.kills;
 commit();sound(430,.52,.21,false,890);
 if(advance)return enterNextRoad(i,duration);
 const stats=(i<89?travelCard(i,true):'')+'<div class="meta">'+L('Time ','زمان ')+digits(duration)+'s • '+L('Previous best ','رکورد قبلی ')+digits(prev||'—')+' • '+L('Accuracy ','دقت ')+digits(Math.min(100,Math.round(score.hits*100/Math.max(1,score.shots))))+'% • '+digits(score.kills)+L(' down',' از پا درآمده')+' • '+(alerted?L('Detected','شناسایی شدی'):L('Undetected','بی‌صدا'))+'<br>'+L('Files ','سرنخ‌ها ')+digits(save.files.length)+'/18 • '+L('Side objectives ','اهداف فرعی ')+digits(save.side.length)+'/18</div>';
 if(i===89){
 panel(L('EPILOGUE / SIX MONTHS LATER','شش ماه بعد'),L('Home','خانه'),'<p>'+L('The tram doors close. For the first time in eighteen hours, neither of us has to run.','در کابین بسته می‌شود. برای اولین بار در هجده ساعت گذشته مجبور نیستیم بدویم.')+'</p><p>'+L('At the hearing Lena plays all eleven seconds. I tell the families what I did. Nobody applauds.','لنا در جلسهٔ تحقیق هر یازده ثانیه را پخش می‌کند. به خانواده‌ها می‌گویم چه کردم. کسی دست نمی‌زند.')+'</p><p>'+L('Outside, Lena hands me her headphones. A tram bell, then two people laughing on their way home.','بیرون، لنا هدفونش را به من می‌دهد. صدای زنگ ترامواست و بعد خندهٔ دو نفر که به خانه برمی‌گردند.')+'</p>'+stats,[button(L('End campaign','پایان داستان'),home,true)],null);return
 }
 const next=()=>{if(mission.step===4){home();brief(i+1)}else start(i+1)};
 if(mission.step===1||mission.step===4){
 const pick=k=>{save.kit=k;commit();panel(L('FIELD TEST','آزمون تجهیزات'),L('Try this kit?','تجهیزات را امتحان می‌کنی؟'),'<p>'+L('Practice is separate. Your next operation is saved.','میدان تمرین جداست. عملیات بعدی ذخیره شده است.')+'</p>',[button(L('Practice','آزمایش'),()=>practice('reward'),true),button(L('Continue','ادامه'),next)],next)};
 const rewards=()=>panel(L('FIELD REWARD','پاداش عملیات'),L('Choose a kit','انتخاب تجهیزات'),stats+'<p>'+L('Shadow reduces detection by 22% and equips the S9. Armor adds 50 protection. Ordnance adds three of each grenade.','سایه فاصلهٔ تشخیص را ۲۲٪ کم می‌کند و تپانچه می‌دهد. زره ۵۰ واحد محافظت می‌دهد. مهمات سه نارنجک از هر نوع اضافه می‌کند.')+'</p>',
 [button(L('Shadow','سایه'),()=>pick('shadow'),true),button(L('Armor','زره'),()=>pick('armor')),button(L('Ordnance','مهمات'),()=>pick('ordnance'))],null);
 if(mission.step===4&&save.tools.length===0){
 const tool=k=>{save.tools.push(k);commit();rewards()};
 panel(L('ROUTE REWARD','پاداش مسیر'),L('Choose a tool','انتخاب ابزار'),'<p>'+L('A pass unlocks the marked service lift. The receiver locates all patrols on the tactical map.','کارت، آسانسور خدماتی روی نقشه را باز می‌کند. گیرنده جای همهٔ گشت‌ها را روی نقشه نشان می‌دهد.')+'</p>',[button(L('Service pass','کارت خدمات'),()=>tool('pass'),true),button(L('Receiver','گیرنده'),()=>tool('decoder'))],null)
 }else rewards()
 }else{
 const m=route(mission.ch,mission.step+1);
 panel(tr(mission.area),L('Sector clear','عملیات موفق'),stats+'<div class="meta">'+L('NEXT ','بعدی ')+'<b>'+tr(m.goal)+'</b></div><p>'+instructions(m)+'</p>',
 [button(L('Continue','ادامه'),next,true,'play'),button(L('Main menu','منوی اصلی'),home)],null)
 }
}

const feedback={
 'HEADSHOT':'اصابت به سر','COMMANDER DOWN':'فرمانده شکست خورد','EMPTY  /  CHANGE WEAPON':'مهمات تمام شد • سلاح را عوض کن','SILENT TAKEDOWN':'از پا درآوردن بی‌صدا','RESUPPLIED   /   AMMO + MED + GRENADES':'مهمات، درمان و نارنجک دریافت شد'
};
function html(id,v){const el=$(id);if(el.innerHTML!==v)el.innerHTML=v}
function hud(){
 const n=objective(),p=player,w=weapons[selected],a=ammo[selected],m=mission;
 const loot=nearestLoot();
 $('loot').innerHTML=loot?tag('KeyT')+' '+L('Take ','برداشتن ')+weaponName(loot.weapon):'';
 $('map').hidden=!keys.Tab;
 if(keys.Tab)drawMap(n);
 drawRadar(n);
 if(keys.Tab&&settings.toggleMap)shooting=false;
 const goal=currentTask(n)||(n.exit?(m.type==='F'?L('Rescue Lena','نجات لنا'):special.course?L('Exit to ','خروج به ')+placeTitle(special.i+1):L('Reach extraction','به خروجی برس')):tr(m.goal));
 const training=mini==='range'||mini==='reward';
 html('mission','<small>'+L('CH ','فصل ')+digits(pad(m.ch+1))+' / '+(mini?tr(m.area):placeTitle(special.i))+'  ·  '+digits(m.step+1)+'/5</small><br>'+(training?L('Practice • shoot the targets','تمرین • به سیبل‌ها شلیک کن'):goal+(n.exit?'':' <b>'+digits(phase)+'/'+digits(nodes.length)+'</b>'))+(alarmTime>0?'<br>'+L('ALARM IN ','هشدار تا ')+digits(Math.ceil(alarmTime))+'s':''));
 const bearing=(Math.round(-p.yaw*180/pi)%360+360)%360;
 $('hud').classList.toggle('survival',mini==='siege');
 html('compass','·  ┊  ·  '+['N','NE','E','SE','S','SW','W','NW','N'][Math.round(bearing/45)]+' <b>'+digits(String(bearing).padStart(3,'0'))+'°</b>  ·  ┊  ·');
 html('health','<b>+</b> <strong>'+digits(Math.ceil(p.hp))+'</strong> <small>'+(p.shield>0?L('ARMOR ','زره ')+digits(Math.ceil(p.shield)):L('HP','سلامت'))+'</small><div class="bar"><i style="width:'+Math.ceil(p.hp)+'%"></i></div><div class="bar"><i style="background:#ffa87a;width:'+Math.ceil(p.stamina)+'%"></i></div><small>'+tag('KeyH')+L(' MED  ',' درمان ')+digits(p.med)+'</small>');
 html('ammo','<small>'+weaponName(selected)+'</small><br><strong>'+digits(pad(a[0]))+'</strong> / '+digits(a[1])+'<br><small>'+tag('KeyG')+L(' FRAG ',' انفجاری ')+digits(p.frag)+' &nbsp; '+tag('KeyQ')+L(' SMOKE ',' دود ')+digits(p.fog)+'</small>');
 html('notice',reloading?L('RELOADING','تعویض خشاب'):messageTime>0?(fa()&&feedback[message]||message):a[0]<4?tag('KeyR')+L(' RELOAD',' تعویض خشاب'):'');
 $('hit').textContent=hit>0?'×':'';
 $('damage').style.background='radial-gradient(ellipse,transparent 51%,rgba(164,15,4,'+(hurt*(settings.low?.26:.82)+(p.hp<30?.27:0))+'))';
 $('radio').hidden=voiceTime<=0&&!(speaker&&voiceTime> -5);
 $('caption').hidden=captionTime<=0||!settings.captions;
 $('saved').textContent=saveLabel>0&&!mini?saveStatus():'';
 $('side').innerHTML=special.side?'☆ '+sideName()+' • '+digits(Math.ceil(dist(player,special.side)))+L(' m',' متر')+(dist(player,special.side)<2.5?' '+tag('KeyE'):''):'';
 const followVan=special.i===0&&!mini&&special.opening&&!phase&&score.elapsed<6.52;
 const place=followVan?special.van.position:n;
 const v=V(place.x,(place.y||0)+(n.boss?2.36:2.22),place.z).project(camera);
 const target=$('target'),behind=v.z>1||v.z< -1;
 target.hidden=!!(training||special.ride);
 target.classList.toggle('pursuit',mini==='siege'&&!behind);
 target.style.left=(behind?(v.x>0?6:94):clamp(50+v.x*50,6,94))+'%';
 target.style.top=(behind?52:clamp(50-v.y*50,22,78))+'%';
 const marker=special.i===0&&!mini&&phase===2?'✷':n.exit?(m.type==='F'?'✚':'➜'):n.boss?'⊕':hold>0?'⬡':({I:'▤',S:'ϟ',D:'✷',R:'✚',B:'✷',H:'⬡',K:'⊕',F:'✚',E:'⚙'})[m.type];
 target.dataset.symbol=marker;
 target.textContent=(behind?L('TURN ','برگرد '):'')+((n.y||0)>p.y+2?'↑ ':(n.y||0)<p.y-2?'↓ ':'')+digits(Math.ceil(dist(player,place)))+L(' M',' متر');
 if(isChallenge())challengeHud();
 preview()
}
function tick(dt){
 if(movie){playScene(dt);return}
 ambience(dt);
 score.elapsed+=dt;messageTime-=dt;voiceTime-=dt;captionTime-=dt;saveLabel-=dt;hurt=Math.max(0,hurt-dt*1.5);hit-=dt;noiseTime-=dt;runSpeech();
 movement(dt);updateFX(dt);
 if(mode==='play'&&special.ride<=4)enemies(dt);
 if(mode==='play'){objectives(dt);if(mode==='play'){hud();displayWorld(dt)}}
}
function draw(){
 if(movie){renderScene();return}
 renderer.info.autoReset=false;renderer.info.reset();renderer.autoClear=true;
 if(mode!=='home')wetRoad();
 renderer.render(scene,camera);
 if(mode!=='home'){
 renderer.autoClear=false;renderer.clearDepth();renderer.render(gunScene,gunCam);renderer.autoClear=true
 }
}
let last=performance.now();
function frame(now){
 const dt=clamp((now-last)*.001,.001,.066);last=now;
 if(mode==='play'||mode==='home'){
 seconds+=dt;
 if(mode==='play')tick(dt);
 else if(hero)hero.body.position.y=.006*Math.sin(seconds*1.5);
 atmosphere(dt,seconds);draw();perf(now)
 }
 requestAnimationFrame(frame)
}

function drawMap(target){
 const scale=special.district?3.5:9.2;
 const c=$('map').getContext('2d');
 c.fillStyle='#081217';c.fillRect(0,0,520,640);c.save();c.translate(260,314);
 c.strokeStyle='#25333a';c.lineWidth=1;
 for(let i=-6;i<=6;i++){
 c.beginPath();c.moveTo(i*46,-269);c.lineTo(i*46,269);c.moveTo(-211,i*46);c.lineTo(211,i*46);c.stroke()
 }
 paintCourse(c,scale);
 c.lineWidth=2;c.strokeStyle='#78949a';c.strokeRect(-224,-269,448,538);
 if(special.hotel){
 c.fillStyle='#be9043';c.fillRect(-7.5*scale,3*scale,3*scale,7*scale);c.fillRect(7.5*scale,3*scale,scale,scale);
 }
 for(let o of solids){
 if(mapLevel===1&&!o.roof||mapLevel!==1&&o.roof||o.h===0)continue;
 c.fillStyle=o.h<1.6?'#514c40':o.h<2.5?'#5c6872':'#324652';
 c.fillRect((o.x-o.w)*scale,(o.z-o.d)*scale,o.w*(2*scale),o.d*(2*scale))
 }
 function dot(o,color,size=5){
 c.fillStyle=color;c.beginPath();
 if(size===6)c.rect(o.x*scale-size,o.z*scale-size,size*2,size*2);
 else if(size===5){c.moveTo(o.x*scale,o.z*scale-7);c.lineTo(o.x*scale+6,o.z*scale+5);c.lineTo(o.x*scale-6,o.z*scale+5)}
 else c.arc(o.x*scale,o.z*scale,size,0,pi*2);
 c.fill()
 }
 const here=o=>Number((o.y||0)>2)===(mapLevel||0);
 c.font='bold 14px Tahoma';c.fillStyle='#ffde8a';
 if(special.hotel){c.fillText(L('Stairs','پله'),-13*scale,11*scale);c.fillText(L('Ladder','نردبان'),8*scale,8*scale)}
 if(special.deck){
 const {x,z}=special.deck;
 c.fillStyle='#c39855';c.fillRect(x*scale-12,(z+2)*scale,24,51);
 c.fillStyle='#ffedb9';c.fillText(L('Stairs','پله'),x*scale+16,(z+5)*scale)
 }
 if(special.district&&!mapLevel){
 c.save();c.textAlign='center';c.font='bold 12px Tahoma';
 for(const room of special.district.rooms){
  const done=special.flags['room'+room.index],venue=venues[room.type];
  c.fillStyle=done?'#7d8a93':'#9ce0d4';
  c.fillText(L(venue[1],venue[2]),room.x*scale,room.z*scale+4,64)
 }
 if(archive&&special.flags.evidence)dot(archive,'#77caff',8);
 for(const g of guards)if(g.loot&&!g.collected&&dist(player,g)<22)dot(g,'#6ec0ff',3);
 c.restore()
 }
 for(let s of supplies)if(s.o.visible&&here(s))dot(s,'#71e6cc',6);
 for(let g of guards)if(!g.dead&&here(g)&&(mini==='siege'||special.flags.scan||save.tools.includes('decoder')||g.detect>=1||dist(g,player)<10&&openLine(eye(),V(g.x,g.y+1.52,g.z),true)))dot(g,settings.colors?'#ffcd35':'#fb5147');
 if(daughter){
 dot(daughter.position,'#fbed96',7);c.fillStyle='#fbed96';c.fillText(L('Lena','لنا'),daughter.position.x*scale+9,daughter.position.z*scale+12)
 }
 dot(target,settings.colors?'#5ea1ff':'#ff732d',11);dot(target,'#fff',3);
 if(pin&&mapLevel===pin.level)dot(pin,'#b871ed',9);
 if(keys.Tab&&mapCursor){c.strokeStyle='#fff';c.strokeRect(mapCursor.x*scale-6,mapCursor.z*scale-6,12,12)}
 c.textAlign='center';c.font='bold 21px Tahoma';c.fillStyle='#ffcd75';
 if(special.side&&here(special.side))c.fillText('★',special.side.x*scale,special.side.z*scale+7);
 if(special.course&&!mini){
  const out=special.district.exit;
  c.font='bold 14px Tahoma';c.fillStyle='#bcf3ce';
  c.fillText(placeTitle(special.i+1),out.x*scale,out.z*scale-15,210)
 }
 if(!target.exit&&special.district&&!isChallenge()){
 const out=special.district.exit;
 c.fillStyle='#bcf3ce';c.fillText('➜',out.x*scale,out.z*scale+6)
 }
 c.textAlign='left';c.fillStyle='white';c.font='15px Tahoma';
 c.fillText((here(target)?'':mapLevel?'↓ ':'↑ ')+L('F','ط ')+digits((target.y||0)>2?1:0),target.x*scale+11,target.z*scale);
 if(special.meet){dot(special.meet,'#fef5cb',11);c.fillStyle='#fff';c.fillText(L('Meet','دیدار'),special.meet.x*scale+13,special.meet.z*scale)}
 if(special.shortcut)dot(special.shortcut,'#99ffc9',9);
 c.translate(player.x*scale,player.z*scale);c.rotate(-player.yaw);
 c.fillStyle='#d3f0ff28';c.beginPath();c.moveTo(0,0);c.lineTo(-67,-98);c.lineTo(67,-98);c.fill();
 c.fillStyle='white';c.beginPath();c.moveTo(0,-12);c.lineTo(8,9);c.lineTo(0,5);c.lineTo(-8,9);c.fill();c.restore();
 c.font='bold 17px Consolas, monospace';c.fillStyle='#e7e6dc';c.fillText((mini?tr(mission.area):placeTitle(special.i))+'   /   '+pad(mission.ch+1),47,29);

 if(!mini){
  c.font='bold 14px Tahoma';c.fillStyle='#b8dad4';
  c.fillText(L('Operation ','عملیات ')+digits(special.i+1)+' / '+digits(90),47,587);
  const w=265;
  c.fillStyle='#273e49';c.fillRect(207,580,w,4);c.fillStyle='#58b7a4';
  c.fillRect(207,580,w*special.i/90,4);
  c.fillStyle='#ff923a';c.fillRect(207+w*special.i/90,578,3,8)
 }
 c.font='bold 17px Consolas, monospace';c.fillStyle='#e7e6dc';
 c.fillText('N ↑',442,29);c.fillText(keyText('KeyM')+'  '+L('Floor ','طبقه ')+digits(mapLevel||0),308,29);
 c.fillStyle=settings.colors?'#9ccfff':'#ff944d';c.fillText(L('● OBJECTIVE','● هدف'),47,614);c.fillStyle='#71e6cc';c.fillText(L('■ SUPPLY','■ تدارکات'),205,614);c.fillStyle=settings.colors?'#ffcd35':'#fb6859';c.fillText(L('▲ CONTACT','▲ دشمن'),353,614)
}
home();draw();$('loading').hidden=true;requestAnimationFrame(frame);
function cluePhoto(cv){
 const id=+cv.dataset.clue,g=cv.getContext('2d'),has=save.files.includes(id),r=random(id+77);
 g.fillStyle=has?'#b9b59f':'#293239';g.fillRect(0,0,248,102);
 g.fillStyle=has?'#847b6d':'#3e4d59';
 for(let i=0;i<16;i++)g.fillRect(i*17,22+r()*50,16,85);
 g.fillStyle='#19232c';g.fillRect(0,86,248,20);
 if(has){
 g.save();g.translate(124,48);g.rotate(r()*.3-.16);
 g.fillStyle='#23282b';g.fillRect(-57,-32,114,64);g.fillStyle='#e7e2d0';g.fillRect(-50,-25,100,29);
 g.fillStyle='#474037';for(let x of [-27,27]){g.beginPath();g.arc(x,-9,10,0,2*pi);g.fill()}
 g.fillStyle='#f5794a';g.fillRect(-41,13,82,5);g.restore()
 }else{g.font='36px Tahoma';g.fillStyle='#82939e';g.fillText('?',114,67)}
 g.fillStyle='#fe7945';g.beginPath();g.arc(124,6,5,0,pi*2);g.fill()
}
