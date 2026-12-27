'use strict';
const assert=require('node:assert/strict');
const {EventEmitter}=require('node:events');
const {SquadRooms}=require('./squad-rooms.cjs');
const {SquadMatch,flow,cell,blocked,visible}=require('./squad-match.cjs');
const {attachSockets}=require('./squad-socket.cjs');
let clock=0;
const hub=new SquadRooms(()=>clock);
function connect(msg){
 const log=[],p=hub.connect(m=>log.push(m));p.log=log;p.receive({v:1,...msg});return p
}
const a=connect({type:'create',name:'وارد'}),room=a.room,code=room.code;
const join=name=>connect({type:'join',code,name});
assert.match(code,/^[A-Z2-9]{6}$/);
assert.equal(join('وارد').log.at(-1).reason,'duplicate');
const b=join('Lena'),c=join('Finch'),d=join('Fox');
assert.equal(join('Fifth').log.at(-1).reason,'full');
const isolated=connect({type:'create',name:'Other'});
b.receive({type:'start'});assert.equal(b.log.at(-1).reason,'denied');
a.receive({type:'start'});assert.equal(a.log.at(-1).reason,'ready');
const ready=()=>[b,c,d].forEach(q=>q.receive({type:'ready',ready:true}));
ready();a.receive({type:'map',map:1});assert(!b.member.ready);
ready();a.receive({type:'start'});assert.equal(room.phase,'play');
assert.equal(join('Next').log.at(-1).reason,'playing');
for(let i=0;i<130;i++)hub.tick();
assert.equal(room.match.wave,1);
assert.equal(isolated.log.length,2);
const original=b.member,token=original.token;b.close();
assert.equal(connect({type:'resume',code,token:'incorrect'}).log.at(-1).reason,'expired');
const returned=connect({type:'resume',code,token});
assert.equal(returned.member,original);assert.notEqual(returned.member.token,token);
a.close();assert.equal(room.host,original.id);
clock=16000;hub.tick();assert.equal(room.members.length,3);
assert.equal(connect({type:'resume',code,token}).log.at(-1).reason,'expired');
for(const peer of [returned,c,d,isolated])peer.receive({type:'leave'});
assert.equal(hub.rooms.size,0);
for(let i=0;i<3;i++){
 const team=[1,2,3,4].map(id=>({id,connected:true,gun:0}));
 const game=new SquadMatch(i,team,()=>.5),[p,q]=team;
 const field=flow(game.clear,p);
 for(const [x,z] of [...game.map.starts,...game.map.gates]){
  assert(!blocked(game.map,x,z));assert(field[cell(x,z)],'unreachable spawn '+[i,x,z])
 }
 const pose=action=>({action,x:p.x,z:p.z,y:0,yaw:0,pitch:0,height:1.67,lean:0,gun:0,aim:true});
 assert.equal(game.input(p,{...pose('move'),x:28}).type,'correct');
 assert.equal(game.input(p,{...pose('move'),x:NaN}).type,'correct');
 assert(!visible(game.map,{x:0,y:1,z:0},{x:0,y:1,z:39}));
 assert(!visible(game.map,{x:0,y:1,z:17},{x:0,y:1,z:13},[{x:0,z:15}]));
 q.hp=0;
 for(let n=0;n<41;n++){game.input(p,{...pose('move'),use:true});game.tick()}
 assert.equal(p.revives,1);assert.equal(q.hp,62);
 game.input(p,pose('fog'));game.input(p,pose('frag'));assert.equal(game.bombs.length,1);
 for(let n=0;n<37;n++)game.tick();assert.equal(game.clouds.length,1);
 game.input(p,pose('frag'));assert.equal(p.frag,2);
 for(let n=0;n<39;n++)game.tick();
 assert(game.events.some(e=>e.type==='blast'));
 for(let wave=1;wave<=5;wave++){
  while(game.next)game.tick();
  assert.equal(game.wave,wave);
  assert(game.npc.length>=5);
  if(wave===5)assert(game.npc.some(g=>g.boss));
  for(const enemy of game.npc){
   enemy.x=p.x;enemy.z=p.z-3;enemy.hp=20;
   p.shot=0;game.input(p,pose('shot'));assert.equal(enemy.hp,0);
  }
  game.tick()
 }
 assert.equal(game.result,'won');
 const defeat=new SquadMatch(i,team,()=>.5);
 for(let n=0;n<3000&&!defeat.result;n++)defeat.tick();
 assert.equal(defeat.result,'lost')
}
// Send fragmented and coalesced wire frames through the production upgrade
// handler using a memory stream, even on machines without TCP permissions.
class Wire extends EventEmitter{
 constructor(){super();this.output=[];this.writableLength=0}
 write(b){this.output.push(b);return true}
 end(b){if(b)this.write(b);this.destroy()}
 destroy(){this.destroyed=true;this.emit('close')}
 packets(){return this.output.slice(1).filter(b=>b[0]===129).map(b=>JSON.parse(b.subarray(b[1]===126?4:2).toString()))}
}
const web=new EventEmitter(),stop=attachSockets(web,hub,['https://team.github.io']);
function open(origin){
 const s=new Wire();
 web.emit('upgrade',{url:'/squad',method:'GET',headers:{host:'game.test',origin,upgrade:'websocket',
  'sec-websocket-version':'13','sec-websocket-key':'dGhlIHNhbXBsZSBub25jZQ=='}},s);
 return s
}
function clientFrame(text,op=129){
 const data=Buffer.from(text),key=Buffer.from([4,3,8,2]);
 const h=data.length<126?[op,128+data.length]:[op,254,data.length>>8,data.length&255];
 for(let i=0;i<data.length;i++)data[i]^=key[i%4];
 return Buffer.concat([Buffer.from(h),key,data])
}
assert.match(open('https://elsewhere.test').output[0],/403/);
const first=open('https://team.github.io'),second=open('https://game.test');
assert.match(first.output[0],/101 Switching Protocols/);
assert(first.output[0].includes('s3pPLMBiTxaQ9kYGzzhZRbK+xOo='));
const create=JSON.stringify({type:'create',name:'وارد',v:1});
first.emit('data',clientFrame(create.slice(0,12),1));
first.emit('data',clientFrame(create.slice(12),128));
const invited=first.packets()[0].code;
const packet=clientFrame(JSON.stringify({type:'join',name:'Lena',code:invited,v:1,extra:'a'.repeat(160)}));
second.emit('data',packet.subarray(0,3));
second.emit('data',Buffer.concat([packet.subarray(3),clientFrame('{"type":"ready","ready":true}')]));
first.emit('data',clientFrame('{"type":"start"}'));hub.tick();
assert.equal(first.packets().at(-1).players.length,2);
assert.deepEqual(first.packets().at(-1),second.packets().at(-1));
second.emit('data',Buffer.from([129,1,1]));assert(second.destroyed);
stop();
console.log('PASS 4 seats, isolation, permissions, resume, maps, waves, damage, revive, grenades and WebSocket frames');

// Exercise Node's HTTP parser, the static allowlist and the upgrade path
// together, without requiring permission to open a TCP client socket.
async function checkHTTP(){
 const {Duplex}=require('node:stream');
 const {createServer,serverOrigins,codespaceOrigin,GAME_PORT}=require('./server.cjs');
 const config=require('./.devcontainer/devcontainer.json');
 assert.deepEqual(config.forwardPorts,[GAME_PORT]);
 assert.equal(config.portsAttributes[GAME_PORT].protocol,'http');
 assert.equal(config.postStartCommand,'npm run codespaces');
 const env={CODESPACE_NAME:'cold-trace-example',ALLOWED_ORIGINS:' https://team.github.io '};
 const url='https://cold-trace-example-4173.app.github.dev';
 assert.deepEqual(serverOrigins(env),['https://team.github.io',url]);
 assert.deepEqual(serverOrigins({}),[]);
 assert.equal(codespaceOrigin({...env,GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:'dev.example',PORT:'9000'}),'https://cold-trace-example-9000.dev.example');
 const pages=require('./online-config.js');
 const host={CODESPACE_NAME:new URL(pages.server).hostname.split('-4173.')[0],GITHUB_REPOSITORY:'MHTFE/cold-trace'};
 assert.equal(codespaceOrigin(host),pages.server);
 assert.deepEqual(serverOrigins(host),['https://mhtfe.github.io',pages.server]);
 assert.deepEqual(serverOrigins({CODESPACE_NAME:host.CODESPACE_NAME}),[pages.origin,pages.server]);
 assert.deepEqual(serverOrigins({...host,ALLOWED_ORIGINS:'https://custom.example'}),['https://custom.example',pages.server]);
 assert.deepEqual(serverOrigins({GITHUB_REPOSITORY:host.GITHUB_REPOSITORY}),[]);
 const server=createServer(serverOrigins(host)),streams=[];
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 function request(path,origin=''){
  const writes=[];
  const socket=new Duplex({
   read(){},write(chunk,enc,done){writes.push(Buffer.from(chunk));done()}
  });
  streams.push(socket);
  server.emit('connection',socket);
  const headers=['GET '+path+' HTTP/1.1','Host: localhost:4173'];
  if(origin)headers.push('Upgrade: websocket','Connection: Upgrade','Origin: '+origin,
    'Sec-WebSocket-Version: 13','Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==');
  else headers.push('Connection: close');
  socket.push(Buffer.from(headers.join('\r\n')+'\r\n\r\n'));
  return {
   send:m=>socket.push(clientFrame(JSON.stringify(m))),
   async wait(pattern){
    for(let i=0;i<200;i++){
     const response=Buffer.concat(writes).toString();
     if(pattern.test(response))return response;
     await delay(10)
    }
    throw Error('HTTP response missing '+pattern)
   }
  }
 }
 try{
  await request('/').wait(/src="online\.js"/);
  const health=await request('/health').wait(/"protocol":1/);
  assert(health.includes('"version":"'+require('./package.json').version+'"'));
  await request('/squad-rooms.cjs').wait(/404 Not Found/);
  await request('/cold-trace.log').wait(/404 Not Found/);
  await request('/.devcontainer/devcontainer.json').wait(/404 Not Found/);
  await request('/squad','https://other-4173.app.github.dev').wait(/403 Forbidden/);
  await request('/squad',url.replace('4173','4174')).wait(/403 Forbidden/);
  await request('/squad','https://other.github.io').wait(/403 Forbidden/);
  await request('/squad','https://mhtfe.github.io.invalid').wait(/403 Forbidden/);
  const a=request('/squad',pages.origin),b=request('/squad',pages.server);
  await a.wait(/101 Switching Protocols/);await b.wait(/101 Switching Protocols/);
  a.send({v:1,type:'create',name:'آرمان'});
  const result=await a.wait(/"type":"joined"/);
  const code=result.match(/"code":"([A-Z2-9]{6})"/)[1];
  b.send({type:'join',name:'Sara',code,v:1});
  b.send({type:'ready',ready:true});await a.wait(/"ready":true/);
  a.send({type:'start'});await b.wait(/"type":"frame"/);
  a.send({type:'input',round:1,action:'shot',x:-1.4,z:15.8,y:0,yaw:0,pitch:0,height:1.67,lean:0,gun:0});
  await b.wait(/"type":"shot"/);
  console.log('PASS GitHub Pages and Codespaces sharing a round via HTTP upgrade in memory, other origins refused')
 }finally{
  for(const s of streams)s.destroy();
  server.shutdown()
 }
}
checkHTTP().catch(e=>{console.error(e);process.exitCode=1});
