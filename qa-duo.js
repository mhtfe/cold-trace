'use strict';
const {SquadRooms}=require('./squad-rooms.cjs');
const hub=new SquadRooms(),messages=[];
const result=document.getElementById('result');
function failure(message){result.textContent='FAILED '+message}
window.onerror=failure;
function assert(value,label){if(!value)throw Error(label)}
window.TestSocket=class{
 constructor(url){
  this.url=url;
  this.bufferedAmount=0;this.readyState=0;
  if(window.TestSocket.failNext){
   window.TestSocket.failNext=false;
   messages.push(()=>{this.readyState=3;this.onclose()});
   return
  }
  this.peer=hub.connect(m=>{
   const data=JSON.stringify(m);
   messages.push(()=>{if(this.readyState===1)this.onmessage({data})})
  });
  messages.push(()=>{this.readyState=1;this.onopen()})
 }
 send(data){messages.push(()=>this.peer.receive(JSON.parse(data)))}
 close(){this.readyState=3;messages.push(()=>this.peer.close())}
};
function flush(){while(messages.length)messages.shift()()}
const panes=Array.from(document.querySelectorAll('iframe'));
let count=0;
for(const pane of panes){
 pane.onload=()=>{
  if(++count===2)try{run()}catch(e){failure(e.stack)}
 };
 pane.srcdoc=page
}
function run(){
 const [a,b]=panes.map(f=>f.contentWindow.testing);
 const first=a.storage(),second=b.storage();
 function tick(n=1){
  for(let i=0;i<n;i++){a.frame();b.frame();flush();hub.tick();flush()}
 }
 const capture=location.hash.slice(1);
 const preview=()=>{
  document.body.style.overflow='hidden';
  panes[1].hidden=true;panes[0].style.cssText='display:block;height:100vh;width:100vw';
  panes[0].contentWindow.dispatchEvent(new Event('resize'));a.screen();
  result.hidden=true;result.textContent='PASS preview'
 };
 const origin=a.pages.server;
 assert(a.openOnline('file:///Cold-Trace.html').server==='http://127.0.0.1:4173','offline server');
 assert(a.openOnline('http://192.168.1.23:4173/').server==='http://192.168.1.23:4173','LAN server');
 assert(a.openOnline('https://team.github.io/game/').server==='','GitHub Pages manual server');
 assert(a.openOnline(a.pages.origin+'/unrelated/').server==='','other projects keep their own configuration');
 assert(a.openOnline(origin+'/index.html?preview=private').server===undefined,'automatic Codespace server');
 if(capture==='codespaces')return preview();
 if(!['host','lobby','match'].includes(capture)){
  assert(a.openOnline(a.pages.origin+a.pages.path).server===origin,'project page preselects the Codespace');
  if(capture==='pages')return preview();
  let destination;
  a.squad.page.assign=link=>{destination=link};
  window.TestSocket.failNext=true;
  a.connect('وارد');flush();
  if(capture==='retry')return preview();
  a.click('netDirect');
  assert(destination===origin+'/'&&!hub.rooms.size,'direct link after failed handshake')
 }
 a.connect('وارد');flush();
 const room=hub.rooms.get(a.squad.code);
 assert(room&&a.link()===origin+'/#squad='+room.code,'clean invite without query parameters');
 assert(a.squad.socket.url===origin.replace('https:','wss:')+'/squad','secure WebSocket');
 if(capture==='host')return preview();
 const guest=b.openOnline(a.link()+'&server=https://wrong.example');
 assert(guest.code===room.code&&guest.server===undefined,'automatic invitation');
 b.connect('Finch');flush();
 assert(b.squad.socket.url===a.squad.socket.url&&b.squad.room.members.length===2,'same room and server');
 b.click('netStart');flush();
 if(capture==='lobby')return preview();
 a.click('netStart');flush();tick(2);
 assert(a.mode()==='play'&&b.mode()==='play','round began');
 assert(a.squad.actors.size===1&&b.squad.actors.size===1,'squad models');
 const [p,q]=room.members;
 a.key('KeyW',true);tick(5);a.key('KeyW',false);tick(2);
 assert(p.z<16&&Math.abs(b.squad.last.players[0].z-p.z)<.02,'movement');
 b.key('KeyB',true);b.key('KeyB',false);tick();
 assert(a.squad.mark,'team marker');
 b.key('KeyQ',true);b.key('KeyQ',false);tick(3);
 assert(a.squad.last.bombs.length===1&&b.player().fog===1,'shared smoke grenade');
 a.key('KeyS',true);tick(5);a.key('KeyS',false);tick(3);
 q.hp=0;tick();
 a.key('KeyE',true);tick(44);a.key('KeyE',false);
 assert(p.revives===1&&b.player().hp===62,'revive');
 assert(a.squad.last.clouds.length===1&&b.squad.last.clouds.length===1,'synchronized smoke');
 tick(59);
 assert(a.squad.last.wave===1&&b.squad.last.wave===1,'wave start');
 if(capture==='match'){
  b.key('KeyW',true);tick(12);a.player().yaw=-.39;tick(3);return preview()
 }
 const enemy=room.match.npc[0];
 enemy.x=p.x;enemy.z=p.z-5;enemy.hp=20;
 a.key('Mouse2',true);a.fire();a.key('Mouse2',false);tick(2);
 assert(p.kills===1&&b.squad.last.players[0].kills===1,'shared shot');
 a.key('Tab',true);tick();a.render();b.render();a.key('Tab',false);
 p.hp=q.hp=0;tick();
 assert(a.mode()==='complete'&&b.mode()==='complete','shared defeat');
 a.send({type:'back'});flush();
 assert(a.squad.room.phase==='lobby'&&b.squad.room.phase==='lobby','return to lobby');
 for(const map of [1,2]){
  a.send({type:'map',map});flush();b.click('netStart');flush();a.click('netStart');flush();tick(2);
  assert(b.squad.room.map===map&&b.squad.last.round===map+1,'map selection');
  a.render();room.match.wave=5;room.match.next=0;room.match.npc=[];tick();
  assert(a.squad.room.result==='won'&&b.squad.room.result==='won','victory');
  a.send({type:'back'});flush()
 }
 a.leave();flush();
 assert(b.squad.room.host===b.squad.id,'host migration');
 b.leave();flush();
 assert(!hub.rooms.size&&a.storage()===first&&b.storage()===second,'cleanup and campaign isolation');
 result.textContent='PASS two clients · Pages host, Codespaces guest, WSS URL, invite, ready, three maps, movement, markers, firing, smoke, revive, results, replay, host migration, saves'
}
