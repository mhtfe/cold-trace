'use strict';
const {randomBytes,randomInt}=require('node:crypto');
const {SquadMatch}=require('./squad-match.cjs');
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const roomCode=()=>Array.from({length:6},()=>alphabet[randomInt(alphabet.length)]).join('');
const validChoice=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
const safeName=v=>typeof v==='string'?v.normalize().replace(/[^\p{L}\p{M}\p{N} _\-\u200c]/gu,'').trim().slice(0,18):'';
const newToken=()=>randomBytes(24).toString('hex');
class SquadRooms{
 constructor(now=Date.now){
  this.rooms=new Map();this.now=now;this.serial=0
 }
 connect(send){
  const peer={send,member:null,room:null,closed:false};
  peer.receive=m=>this.receive(peer,m);
  peer.close=()=>this.disconnect(peer);
  return peer
 }
 toRoom(r,msg){
  for(const p of r.members)if(p.connected)p.peer.send(msg)
 }
 announce(r){
  const members=r.members.map(p=>({id:p.id,name:p.name,ready:p.ready,online:p.connected,gun:p.gun,
   outfit:p.outfit,kills:p.kills||0,revives:p.revives||0}));
  this.toRoom(r,{type:'room',code:r.code,map:r.map,host:r.host,phase:r.phase,round:r.round,
   result:r.match?.result,wave:r.match?.wave||0,time:Math.floor(r.match?.time||0),members})
 }
 seat(peer,r,p){
  p.token=newToken();p.connected=true;p.peer=peer;p.use=false;peer.room=r;peer.member=p;
  if(!r.members.some(q=>q.id===r.host&&q.connected))r.host=p.id;
  peer.send({type:'joined',id:p.id,token:p.token,code:r.code});
  this.announce(r)
 }
 erase(r,p){
  const index=r.members.indexOf(p);
  if(index<0)return;
  r.members.splice(index,1);
  if(p.peer){p.peer.room=p.peer.member=null;p.peer=null}
  p.connected=false;p.token=null;
  if(!r.members.length){this.rooms.delete(r.code);return}
  if(p.id===r.host)r.host=(r.members.find(q=>q.connected)||r.members[0]).id;
  this.announce(r)
 }
 disconnect(peer){
  if(peer.closed)return;
  peer.closed=true;
  const p=peer.member,r=peer.room;
  if(!p)return;
  p.connected=false;p.use=false;p.ready=false;p.peer=null;
  p.expires=this.now()+15000;
  if(p.id===r.host)r.host=r.members.find(q=>q.connected)?.id||p.id;
  peer.member=peer.room=null;this.announce(r)
 }
 receive(peer,m){
  if(peer.closed||!m||typeof m!=='object'||Array.isArray(m))return;
  const fail=reason=>peer.send({type:'error',reason});
  if(m.type==='ping'){peer.send({type:'pong'});return}
  let r=peer.room,p=peer.member;
  if(!r){
   if(m.v!==1)return fail('version');
   if(!['create','join','resume'].includes(m.type))return fail('missing');
   if(m.type!=='create'){
    r=this.rooms.get(m.code);
    if(!r)return fail('missing');
    if(m.type==='resume'){
     const saved=r.members.find(q=>!q.connected&&q.token===m.token&&q.expires>this.now());
     if(!saved)return fail('expired');
     return this.seat(peer,r,saved)
    }
    if(r.phase!=='lobby')return fail('playing');
    if(r.members.length>=4)return fail('full')
   }
   const name=safeName(m.name);
   if(!name)return fail('name');
   if(!r){
    if(this.rooms.size>=64)return fail('busy');
    let code;do{code=roomCode()}while(this.rooms.has(code));
    r={code,host:0,round:0,map:validChoice(m.map,3)?m.map:0,phase:'lobby',members:[]};
    this.rooms.set(code,r)
   }
   if(r.members.some(q=>q.name.toLowerCase()===name.toLowerCase()))return fail('duplicate');
   p={name,id:++this.serial,ready:false,gun:validChoice(m.gun,20)?m.gun:0,outfit:validChoice(m.outfit,6)?m.outfit:0};
   r.members.push(p);return this.seat(peer,r,p)
  }
  if(m.type==='leave'){this.erase(r,p);return}
  if(m.type==='input'){
   if(r.phase==='play'&&m.round===r.round){
    const correction=r.match.input(p,m);
    if(correction)peer.send({...correction,round:r.round})
   }
   return
  }
  const host=p.id===r.host;
  if(m.type==='back'&&host&&r.phase==='result'){
   r.phase='lobby';r.match=null;
   for(const mate of r.members){mate.ready=false;mate.kills=mate.revives=0}
  }else if(r.phase==='lobby'){
   if(m.type==='ready'&&!host)p.ready=m.ready===true;
   else if(m.type==='map'&&host&&validChoice(m.map,3)){
    r.map=m.map;for(const mate of r.members)mate.ready=false
   }else if(m.type==='gun'&&validChoice(m.gun,20)){p.gun=m.gun;p.ready=false}
   else if(m.type==='kick'&&host&&m.id!==p.id){
    const other=r.members.find(q=>q.id===m.id);
    if(other){other.peer?.send({type:'error',reason:'removed'});this.erase(r,other)}
    return
   }else if(m.type==='start'&&host){
    if(r.members.length<2||r.members.some(q=>!q.connected||q!==p&&!q.ready))return fail('ready');
    r.match=new SquadMatch(r.map,r.members);r.phase='play';r.round++
   }else return fail('denied')
  }else return fail('denied');
  this.announce(r)
 }
 tick(){
  const now=this.now();
  for(const r of this.rooms.values()){
   for(const p of [...r.members])if(!p.connected&&p.expires<=now)this.erase(r,p);
   if(r.phase!=='play'||!r.members.some(p=>p.connected))continue;
   r.match.tick(.05);
   this.toRoom(r,{...r.match.snapshot(),round:r.round});
   if(r.match.result){r.phase='result';this.announce(r)}
  }
 }
}
module.exports={SquadRooms};
