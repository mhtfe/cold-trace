'use strict';
// End-to-end test for Node 22.4+ with real local TCP connections.
const assert=require('node:assert/strict');
const {once}=require('node:events');
const {createServer}=require('./server.cjs');
const server=createServer(),sockets=[];
function client(url){
 const ws=new WebSocket(url),messages=[];sockets.push(ws);
 ws.addEventListener('message',e=>messages.push(JSON.parse(e.data)));
 return {
  open:once(ws,'open',{signal:AbortSignal.timeout(6000)}),
  send:m=>ws.send(JSON.stringify(m)),
  async wait(type,filter=()=>true){
   for(let i=0;i<350;i++){
    const index=messages.findIndex(m=>m.type===type&&filter(m));
    if(index>=0)return messages.splice(index,1)[0];
    await new Promise(resolve=>setTimeout(resolve,12))
   }
   throw Error('Timed out waiting for '+type)
  }
 }
}
async function run(){
 server.listen(0,'127.0.0.1');await once(server,'listening');
 const origin='127.0.0.1:'+server.address().port;
 const health=await fetch('http://'+origin+'/health');
 assert.equal((await health.json()).protocol,1);
 const main=await fetch('http://'+origin+'/');
 assert.match(await main.text(),/online\.js/);
 const url='ws://'+origin+'/squad',a=client(url),b=client(url);
 await Promise.all([a.open,b.open]);a.send({type:'create',v:1,name:'Ward'});
 const {code,id}=await a.wait('joined');
 b.send({type:'join',v:1,name:'همراه',code});await b.wait('joined');
 b.send({type:'ready',ready:true});await a.wait('room',r=>r.members[1]?.ready);
 a.send({type:'start'});
 const f=await a.wait('frame'),me=f.players.find(p=>p.id===id);
 assert.equal(f.players.length,2);
 a.send({type:'input',round:f.round,action:'shot',x:me.x,y:0,z:me.z-.3,height:1.67,yaw:0,pitch:0,lean:0,gun:0});
 const update=await b.wait('frame',f=>f.events.some(e=>e.type==='shot'&&e.id===id));
 assert.equal(update.players.find(p=>p.id===id).z,me.z-.3);
 a.send({type:'leave'});
 await b.wait('room',r=>r.members.length===1&&r.phase==='play'&&r.host!==id);
 console.log('PASS HTTP + two WebSocket clients, lobby, round, movement, shot, host transfer')
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{
 for(const s of sockets)s.close();server.shutdown()
});
