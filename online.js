'use strict';
// A room has no access to the campaign profile. Only the server assigns seats,
// advances waves, deals damage and announces the team result.
const squad={
 page:location,socket:null,room:null,id:0,token:'',name:'',code:'',server:'',last:null,
 actors:new Map(),grenades:new Map(),gun:0,ms:0,retry:0,waiting:0,ping:0,mark:null
};
const squadNames=()=>pairs('Rain district~شهر بارانی|Northwater~بندر شمال|North ridge~گذرگاه کوهستانی');
const squadColors=['#74f1d0','#86c4ff','#ffd186','#dea3ff'];
function squadCodespace(site=squad.page){
 return site.protocol==='https:'&&/^[a-z0-9-]+-\d+\.app\.github\.dev$/i.test(site.hostname)
}
function squadDirectSite(){
 if(!squad.server||!squad.page.hostname.endsWith('.github.io'))return '';
 const site=new URL(squad.server);
 return squadCodespace(site)?site.origin:''
}
function squadError(reason){
 if(reason==='offline'&&squadDirectSite())return L(
  'GitHub Pages could not connect. Open the game directly on the forwarded port and check the GitHub access prompt.',
  'اتصال از صفحهٔ گیت‌هاب برقرار نشد. بازی را مستقیم باز کن و اگر گیت‌هاب پیام دسترسی نشان داد، نشانی پورت را بررسی کن.');
 if(reason==='offline'&&squadCodespace())return L(
  'Check that the host’s Codespace is running and port 4173 is public.',
  'میزبان باید Codespace را روشن نگه دارد و پورت ۴۱۷۳ را برای مهمان‌ها عمومی کند.');
 const errors={
  address:['Enter the game server’s HTTPS address.','نشانی HTTPS سرور بازی را وارد کن.'],
  offline:['Cannot reach the room server. Check its address and try again.','ارتباط با سرور بازی برقرار نشد. نشانی را بررسی و دوباره تلاش کن.'],
  missing:['Room not found. Check the code and server.','گروه پیدا نشد. کد و نشانی سرور را بررسی کن.'],
  full:['All four seats are taken.','هر چهار جای گروه پر است.'],
  expired:['Your seat expired. Ask the host for another invitation.','فرصت بازگشت تمام شد. دوباره از میزبان دعوت بگیر.'],
  playing:['This group is in a match. Wait for the next round.','گروه در حال بازی است. تا دور بعد منتظر بمان.'],
  duplicate:['Someone in the group already uses that name.','این نام را یکی از اعضای گروه دارد.'],
  name:['Enter a name using letters or numbers.','نامت را با حروف یا عدد وارد کن.'],
  code:['Enter the six-character invitation code.','کد دعوت شش‌حرفی را وارد کن.'],
  ready:['You need at least two connected, ready players.','حداقل دو بازیکن متصل و آماده لازم است.'],
  removed:['The host removed you from the room.','میزبان تو را از گروه خارج کرد.'],
  busy:['The server is full. Try again later.','سرور پر است. کمی بعد دوباره تلاش کن.'],
  version:['Different game versions. Reload the page.','نسخهٔ بازی متفاوت است. صفحه را دوباره بارگذاری کن.']
 };
 return L(...(errors[reason]||['This action is unavailable.','این کار در حال حاضر ممکن نیست.']))
}
function squadOrigin(input){
 const u=new URL(input);
 if(!['http:','https:','ws:','wss:'].includes(u.protocol)||u.username||u.password||!['/','/squad'].includes(u.pathname)||u.search||u.hash)throw Error('address');
 const secure=['https:','wss:'].includes(u.protocol);
 if(!secure&&squad.page.protocol==='https:')throw Error('address');
 return (secure?'https://':'http://')+u.host
}
function squadInvite(){
 const params=new URLSearchParams(squad.page.hash.slice(1));
 const code=params.get('squad')||'';
 if(!/^[A-Z2-9]{6}$/.test(code))return;
 squad.code=code;
 if(squadCodespace())squad.server=squad.page.origin;
 else if(params.has('server'))try{squad.server=squadOrigin(params.get('server'))}catch{return}
 squadMenu()
}
function squadDefault(){
 if(squadCodespace())return squad.page.origin;
 if(SQUAD_SERVER)return SQUAD_SERVER;
 if(typeof SQUAD_PAGES!=='undefined'&&squad.page.origin===SQUAD_PAGES.origin&&
    (squad.page.pathname+'/').startsWith(SQUAD_PAGES.path))return SQUAD_PAGES.server;
 if(squad.page.protocol==='file:')return 'http://127.0.0.1:4173';
 return squad.page.hostname.endsWith('.github.io')?'':squad.page.origin
}
function squadMenu(reason=''){
 const file=squad.page.protocol==='file:',codespace=squadCodespace();
 const back=()=>{closePanel();if(squad.page.hash.startsWith('#squad=')&&!file)history.replaceState(null,'',squad.page.href.split('#')[0])};
 const join=kind=>{
  squad.name=$('netName').value.trim();squad.code=$('netCode').value.trim().toUpperCase();
  try{squad.server=codespace?squad.page.origin:squadOrigin($('netHost').value.trim())}
  catch{$('netError').textContent=squadError('address');return}
  if(file){squad.page.assign(squad.server+'/'+(squad.code?'#squad='+encodeURIComponent(squad.code):''));return}
  if(!squad.name){$('netError').textContent=squadError('name');return}
  if(kind==='join'&&!/^[A-Z2-9]{6}$/.test(squad.code)){$('netError').textContent=squadError('code');return}
  try{localStorage.setItem('coldtrace.callsign',squad.name)}catch{}
  squad.gun=viewWeapon;
  squadConnect(kind)
 };
 const create=button(L('Create group','ساخت گروه'),()=>join('create'),!squad.code);
 const enter=button(L('Join group','پیوستن به گروه'),()=>join('join'),!!squad.code);
 const open=button(L('Open server','ورود به سرور'),()=>join('open'),true);
 const direct=reason==='offline'&&squadDirectSite();
 const openDirect=()=>squad.page.assign(direct+'/'+(/^[A-Z2-9]{6}$/.test(squad.code)?'#squad='+squad.code:''));
 const retry=button(L('Open game directly','باز کردن مستقیم بازی'),openDirect);
 retry.id='netDirect';
 panel(L('ONLINE  /  2–4 PLAYERS','آنلاین  /  ۲ تا ۴ بازیکن'),L('Squad survival','بقای گروهی'),
  '<div class="netPanel"><p>'+L('Survive five waves together. Share the room code or invitation link with your team.','پنج موج را کنار هم دوام بیاورید. کد یا لینک دعوت گروه را برای هم‌تیمی‌هایت بفرست.')+'</p>'+
  (file?'<p class="netNote">'+L('You opened the offline file. Start the server with npm start, or enter a hosted game address below.','نسخهٔ آفلاین را باز کرده‌ای. سرور را با npm start اجرا کن یا نشانی سرور منتشرشده را در کادر زیر وارد کن.')+'</p>':'')+
  '<div class="netForm" '+(file?'hidden':'')+'><label>'+L('Display name','نام بازیکن')+'<input autocomplete="nickname" dir="auto" maxlength="18" id="netName"></label>'+
  '<label>'+L('Room code · join only','کد گروه برای پیوستن')+'<input dir="ltr" id="netCode" placeholder="K7PT6R" spellcheck="false" maxlength="6" autocomplete="off"></label></div>'+
  (codespace?'<div class="netSpace"><bdi>GitHub Codespaces</bdi><small>'+L('This page hosts the room. Just enter your name.','گروه روی همین صفحه ساخته می‌شود. نیازی به وارد کردن نشانی سرور نیست.')+'</small></div>':
   '<label class="netHost">'+L('Room server','سرور بازی')+'<input id="netHost" dir="ltr" type="url" autocomplete="off" placeholder="https://…-4173.app.github.dev"></label>'+
   '<small>'+L('Use the same server as your friends. Only connect to an address you trust.','همهٔ اعضا باید از یک سرور استفاده کنند. فقط به نشانی مورداعتمادت وصل شو.')+'</small>')+
  '<div id="netError" role="alert"></div></div>',
  [...(file?[open]:[create,enter]),...(direct?[retry]:[]),button(L('Back','بازگشت'),back)],back);
 try{squad.name||=localStorage.getItem('coldtrace.callsign')||''}catch{}
 $('netName').value=squad.name;$('netCode').value=squad.code;
 if(!codespace)$('netHost').value=squad.server||squadDefault();
 $('netError').textContent=reason?squadError(reason):'';
 $('netCode').oninput=e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z2-9]/g,'')};
 for(const field of $('panel').querySelectorAll('input'))field.onkeydown=e=>{
  if(e.code==='Enter'){e.preventDefault();join($('netCode').value?'join':'create')}
 }
 if(!file)$('netName').focus()
}
function squadSend(msg){
 const ws=squad.socket;
 if(ws?.readyState===1&&ws.bufferedAmount<65536)ws.send(JSON.stringify(msg))
}
function squadTimers(){
 clearTimeout(squad.timer);clearInterval(squad.heartbeat);clearTimeout(squad.reconnect)
}
function squadDisconnect(){
 squadTimers();
 squadSend({type:'leave'});
 const ws=squad.socket;squad.socket=null;ws?.close();
 squad.room=squad.last=squad.mark=null;squad.token='';squad.id=0;squad.retry=0;squad.ms=squad.ping=0;squad.resuming=false;
 squad.actors.clear();squad.grenades.clear();
 $('teamTags').replaceChildren();$('squadHud').replaceChildren()
}
function squadLeave(reason=''){
 squadDisconnect();
 if(mini==='squad'){release();mini='';home()}else closePanel();
 if(reason)squadMenu(reason)
}
function validSquadFrame(m){
 const placed=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
 const point=p=>placed(p)&&Number.isFinite(p.y);
 const actor=p=>placed(p)&&Number.isInteger(p.id)&&Number.isInteger(p.gun)&&!!weapons[p.gun]&&Number.isFinite(p.yaw)&&Number.isFinite(p.hp);
 const list=(a,n,fn)=>Array.isArray(a)&&a.length<=n&&a.every(fn);
 return Number.isFinite(m.wait)&&Number.isInteger(m.wave)&&
  list(m.players,4,p=>actor(p)&&point(p)&&[p.height,p.med,p.frag,p.fog,p.kills,p.help].every(Number.isFinite))&&
  list(m.enemies,12,actor)&&list(m.bombs,24,b=>point(b)&&Number.isFinite(b.t))&&
  list(m.clouds,40,b=>placed(b)&&Number.isFinite(b.t))&&list(m.events,512,e=>e&&(
   e.type==='shot'?point(e.from)&&point(e.to)&&Number.isInteger(e.gun):
   e.type==='hurt'?point(e.from):
   e.type==='mark'||e.type==='blast'?point(e.at):['supply','hit','revive'].includes(e.type)))
}
function squadConnect(kind){
 const resumeRoom=kind==='resume';
 squadTimers();
 const cancel=()=>{squadDisconnect();if(mini==='squad'){mini='';home()}squadMenu()};
 panel(L('SQUAD NETWORK','شبکهٔ گروه'),resumeRoom?L('Reconnecting…','اتصال دوباره…'):L('Connecting…','در حال اتصال…'),
  '<p class="netPanel">'+(resumeRoom?L('Holding your place for up to 15 seconds.','جای تو تا ۱۵ ثانیه حفظ می‌شود.'):L('Contacting the room server…','در حال برقراری ارتباط با سرور بازی…'))+'</p>',
  [button(L('Cancel','انصراف'),cancel)],cancel);
 let ws;
 try{ws=new WebSocket(squad.server.replace(/^http/,'ws')+'/squad')}
 catch{squadLeave('offline');return}
 squad.socket=ws;
 squad.timer=setTimeout(()=>{if(squad.socket===ws)ws.close()},resumeRoom?2900:18000);
 ws.onopen=()=>{
  if(squad.socket!==ws)return;
  squadSend({v:1,type:kind,code:squad.code,name:squad.name,gun:squad.gun,outfit:settings.outfit,token:resumeRoom?squad.token:undefined});
  squad.heartbeat=setInterval(()=>{
   if(squad.ping&&performance.now()-squad.ping>10000){ws.close();return}
   if(!squad.ping){squad.ping=performance.now();squadSend({type:'ping'})}
  },3000)
 };
 ws.onmessage=e=>{
  if(squad.socket!==ws)return;
  let m;
  try{m=JSON.parse(e.data)}catch{ws.close();return}
  if(!m||typeof m!=='object')return;
  if(m.type==='pong'){squad.ms=Math.round(performance.now()-squad.ping);squad.ping=0;return}
  if(m.type==='error'){
   if(squad.room&&['ready','denied'].includes(m.reason)){
    if($('netError'))$('netError').textContent=squadError(m.reason);return
   }
   squadLeave(m.reason);return
  }
  if(m.type==='joined'){
   clearTimeout(squad.timer);squad.id=m.id;squad.token=m.token;squad.code=m.code;squad.retry=0;squad.ping=0;
   return
  }
  if(m.type==='room'){
   if(!Number.isInteger(m.map)||m.map<0||m.map>2||!Array.isArray(m.members)||m.members.length>4||
      !m.members.every(p=>p&&Number.isInteger(p.id)&&Number.isInteger(p.outfit)&&p.outfit>=0&&p.outfit<6&&Number.isInteger(p.gun)&&weapons[p.gun]&&typeof p.name==='string'&&p.name.length<=18)||
      !m.members.some(p=>p.id===squad.id)||!['lobby','play','result'].includes(m.phase)||
      typeof m.code!=='string'||!/^[A-Z2-9]{6}$/.test(m.code)){squadLeave('version');return}
   const prev=squad.room;squad.room=m;
   if(m.phase==='lobby'){
    if(mini==='squad'){mini='';home()}
    squadLobby()
   }else if(m.phase==='play'){
    if(!prev||prev.phase!=='play'||prev.round!==m.round)squadBegin();
    else if(resumeRoom&&squad.resuming){squad.resuming=false;squad.first=true;resume()}
   }else if(m.phase==='result')squadResults();
   return
  }
  if(mini!=='squad'||squad.room?.phase!=='play'||m.round!==squad.room.round)return;
  if(m.type==='frame'){
   if(!validSquadFrame(m)){squadLeave('version');return}
   squadFrame(m)
  }
  if(m.type==='correct'&&[m.x,m.y,m.z].every(Number.isFinite)){player.x=m.x;player.z=m.z;player.y=m.y;vault=null;special.slide=0}
 };
 ws.onclose=()=>{
  if(squad.socket!==ws)return;
  squadTimers();squad.socket=null;squad.ping=0;
  if(!squad.token||squad.retry>=5){squadLeave(squad.token?'expired':'offline');return}
  if(mini==='squad'&&squad.room?.phase==='play'){mode='paused';release();squad.resuming=true}
  squad.retry++;
  squad.reconnect=setTimeout(()=>squadConnect('resume'),Math.min(1900,400*squad.retry))
 }
}
function squadCopy(value){
 const fallback=()=>{
  const field=$('netCopy');if(!field)return;
  field.hidden=false;field.value=value;field.focus();field.select();
  $('netError').textContent=L('Press Ctrl+C to copy.','برای کپی Ctrl+C را بزن.')
 };
 if(!navigator.clipboard?.writeText)return fallback();
 navigator.clipboard.writeText(value).then(()=>{if($('netError'))$('netError').textContent=L('Copied','کپی شد')},fallback)
}
function squadLink(){
 const direct=squadDirectSite();
 if(direct)return direct+'/#squad='+squad.room.code;
 const link=new URL(squad.page.href),args=new URLSearchParams({squad:squad.room.code});
 // Forward only the room code, never editor or proxy query parameters.
 link.search='';link.username='';link.password='';
 if(squadCodespace())link.pathname='/';
 else if(squad.server!==link.origin)args.set('server',squad.server);
 link.hash=args.toString();return link.href
}
function squadLobby(){
 const r=squad.room,me=r.members.find(p=>p.id===squad.id),host=r.host===squad.id;
 const ready=r.members.length>=2&&r.members.every(p=>p.online&&(p.id===r.host||p.ready));
 const play=button(host?L('Start match','شروع نبرد'):me.ready?L('Cancel ready','لغو آمادگی'):L('Ready','آماده‌ام'),()=>{
  initSound();squadSend(host?{type:'start'}:{type:'ready',ready:!me.ready})
 },true);
 play.id='netStart';play.disabled=host&&!ready;
 const leave=()=>squadLeave();
 panel(L('ONLINE CO-OP  /  5 WAVES','همکاری آنلاین  /  ۵ موج'),L('Squad lobby','اتاق گروه'),
  '<div class="netPanel"><div class="inviteBar"><div><small>'+L('Room code','کد دعوت')+'</small><strong id="netKey" dir="ltr"></strong></div><div id="netShare"></div></div>'+
  (host&&squadCodespace()&&r.members.length===1?'<small>'+L('For guests, set port 4173 to Public in the Codespaces Ports tab, then copy the invite.','برای ورود دوستان، پورت ۴۱۷۳ را در بخش Ports روی Public بگذار و لینک دعوت را کپی کن.')+'</small>':'')+
  '<input id="netCopy" dir="ltr" readonly hidden><div id="netMaps"></div><div id="netTeam"></div>'+
  '<label>'+L('Starting weapon','سلاح شروع')+'<select id="netGun"></select></label>'+
  '<div id="netError" role="status"></div></div>',
  [play,button(L('Leave group','خروج از گروه'),leave)],leave);
 $('netKey').textContent=r.code;
 $('netShare').append(button(L('Copy invite','کپی لینک دعوت'),()=>squadCopy(squadLink())),button(L('Copy code','کپی کد'),()=>squadCopy(r.code)));
 squadNames().forEach((name,i)=>{
  const b=button(name,()=>squadSend({type:'map',map:i}));
  b.className='netMap';b.dataset.map=i;b.disabled=!host||r.map===i;b.setAttribute('aria-pressed',String(r.map===i));
  const cv=document.createElement('canvas');cv.width=184;cv.height=70;
  const c=cv.getContext('2d');c.fillStyle=['#12232a','#32271e','#28323a'][i];c.fillRect(0,0,184,70);
  c.translate(92,35);c.scale(2.1,.88);
  for(const w of squadMap(i).walls){
   c.fillStyle=w.kind==='crate'?'#ffb076':w.kind==='edge'?'#5c797d':['#6aa8b2','#bb8661','#b6d5e0'][i];
   c.fillRect(w.x-w.w,w.z-w.d,2*w.w,2*w.d)
  }
  c.fillStyle='#78ffcd';c.fillRect(-1,15,2,4);
  b.prepend(cv);$('netMaps').append(b)
 });
 for(let i=0;i<4;i++){
  const row=document.createElement('div'),p=r.members[i];
  row.className='netSeat';row.style.setProperty('--seat',squadColors[i]);
  if(p){
   const title=document.createElement('bdi');title.textContent=p.name;
   const role=document.createElement('small');role.textContent=(p.id===squad.id?L('You · ','تو · '):'')+
    (!p.online?L('Reconnecting','اتصال دوباره'):p.id===r.host?L('Host','میزبان'):p.ready?L('Ready','آماده'):L('Waiting','منتظر'));
   row.append(title,role);
   if(host&&p.id!==squad.id){
    const kick=button('×',()=>squadSend({type:'kick',id:p.id}));
    kick.title=L('Remove player','حذف بازیکن');kick.setAttribute('aria-label',kick.title);row.append(kick)
   }
  }else{row.className+=' vacant';row.textContent=L('Open seat','جای خالی')}
  $('netTeam').append(row)
 }
 for(let i=0;i<weapons.length;i++)$('netGun').add(new Option(weaponName(i),i));
 $('netGun').value=me.gun;
 $('netGun').onchange=e=>squadSend({type:'gun',gun:+e.target.value});
 $('netError').textContent=ready?L('Team ready. The host can start.','تیم آماده است. میزبان می‌تواند بازی را شروع کند.'):
  r.members.length===1?L('Invite at least one teammate.','حداقل یک هم‌تیمی دعوت کن.'):L('Every guest must be ready. Changing maps resets readiness.','همهٔ مهمان‌ها باید آماده باشند. تغییر نقشه آمادگی را لغو می‌کند.')
}
function squadPause(){
 panel(L('MATCH IN PROGRESS','نبرد ادامه دارد'),L('Squad menu','منوی گروه'),
  '<p>'+L('The server keeps playing. Hold E near a downed teammate to revive them. Press B to mark a position for everyone.','بازی برای همه ادامه دارد. کنار هم‌تیمی زمین‌خورده کلید کمک را نگه دار. با کلید نشان، محل هدف را به تیم اطلاع بده.')+'</p>'+
  '<div class="meta">'+tag('KeyE')+L(' Revive   ',' احیا  ')+tag('KeyB')+L(' Mark',' نشان')+'</div>',
  [button(L('Resume','ادامه'),resume,true),button(L('Settings','تنظیمات'),()=>options()),button(L('Leave group','خروج از گروه'),()=>squadLeave())],resume)
}
function squadResults(){
 const r=squad.room,host=r.host===squad.id,leave=()=>squadLeave();
 mode='complete';release();stopSpeech();$('hud').hidden=true;
 panel(L('CO-OP  /  ','گروهی  /  ')+squadNames()[r.map],r.result==='won'?L('Sector secured','پیروزی گروه'):L('Squad down','گروه شکست خورد'),
  '<div class="netPanel"><div id="netScores"></div><p id="netSummary"></p></div>',
  [...(host?[button(L('Return to lobby','بازگشت به اتاق'),()=>squadSend({type:'back'}),true)]:[]),button(L('Leave group','خروج از گروه'),leave)],leave);
 for(const p of r.members){
  const entry=document.createElement('div');entry.className='netSeat';
  const name=document.createElement('bdi');name.textContent=p.name;entry.append(name);
  const stat=document.createElement('small');stat.textContent=digits(p.kills)+L(' kills · ',' از پا درآمده · ')+digits(p.revives)+L(' revives',' احیا');entry.append(stat);
  $('netScores').append(entry)
 }
 $('netSummary').textContent=L('Wave ','موج ')+digits(r.wave)+'/5  ·  '+digits(r.time)+L(' s',' ثانیه')+(host?'':L(' · Waiting for the host',' · منتظر میزبان'))
}
