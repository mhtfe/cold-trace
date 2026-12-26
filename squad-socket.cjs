'use strict';
// RFC 6455 text messages only. The client never needs extensions or binary data.
const {createHash}=require('node:crypto');
const {isUtf8}=require('node:buffer');
const MAX_MESSAGE=2048;
const GUID='258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
function frame(op,data){
 const payload=Buffer.isBuffer(data)?data:Buffer.from(data);
 const n=payload.length;
 if(n>65535)throw Error('Oversize game packet');
 const h=n<126?Buffer.from([128|op,n]):Buffer.from([128|op,126,n>>8,n&255]);
 return Buffer.concat([h,payload])
}
function allowed(req,origins){
 const origin=req.headers.origin;
 if(!origin)return true; // Non-browser clients have no ambient credentials.
 if(origins.includes(origin))return true;
 try{
  const u=new URL(origin);
  return ['https:','http:'].includes(u.protocol)&&u.host.toLowerCase()===req.headers.host?.toLowerCase()
 }catch{return false}
}
function attachSockets(server,hub,origins=[]){
 const sockets=new Set();
 const heartbeat=setInterval(()=>{
  for(const s of sockets){
   if(Date.now()-s.last>25000)s.destroy();
   else s.write(frame(9,'ct'))
  }
 },8000);
 heartbeat.unref();
 server.on('close',()=>clearInterval(heartbeat));
 server.on('upgrade',(req,s,head)=>{
  s.on('error',()=>s.destroy());
  const reject=status=>s.end('HTTP/1.1 '+status+'\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');
  const key=req.headers['sec-websocket-key'];
  if(req.method!=='GET'||req.url!=='/squad'||req.headers.upgrade?.toLowerCase()!=='websocket'||
     req.headers['sec-websocket-version']!=='13'||!/^[A-Za-z0-9+/]{22}==$/.test(key||''))return reject('400 Bad Request');
  if(!allowed(req,origins))return reject('403 Forbidden');
  if(sockets.size>=256)return reject('503 Service Unavailable');
  // Standard WebSocket handshake, independent of room membership.
  const accepted=createHash('sha1').update(key+GUID).digest('base64');
  s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+accepted+'\r\n\r\n');
  s.setNoDelay?.(true);s.setTimeout?.(0);s.last=Date.now();sockets.add(s);
  let buf=Buffer.alloc(0),part=null,closed=false,allowance=90,last=Date.now();
  const peer=hub.connect(msg=>{
   if(closed||s.destroyed)return;
   if(s.writableLength>262144){s.destroy();return}
   const data=JSON.stringify(msg);
   if(Buffer.byteLength(data)>65535){s.destroy();return}
   s.write(frame(1,data))
  });
  const cleanup=()=>{
   if(closed)return;
   closed=true;sockets.delete(s);peer.close()
  };
  const end=code=>{
   cleanup();s.end(frame(8,Buffer.from([code>>8,code&255])));
   setTimeout(()=>s.destroy(),1000).unref()
  };
  s.once('end',()=>{cleanup();s.end()});s.once('close',cleanup);
  function read(chunk){
   if(closed)return;
   buf=buf.length?Buffer.concat([buf,chunk]):chunk;
   while(buf.length>=2){
    const op=buf[0]&15,fin=buf[0]&128,control=op>=8;
    let n=buf[1]&127,at=2;
    if(buf[0]&112||!(buf[1]&128)||![0,1,8,9,10].includes(op)||
       (control&&(!fin||n>125))||(op===0&&!part)||(op===1&&part))return end(1002);
    if(n===127)return end(1009);
    if(n===126){
     if(buf.length<4)return;
     n=buf.readUInt16BE(2);at+=2;
     if(n<126)return end(1002)
    }
    if(n+(control?0:part?.length||0)>MAX_MESSAGE)return end(1009);
    if(buf.length<at+4+n)return;
    const now=Date.now();allowance=Math.min(90,allowance+(now-last)*.065)-1;last=now;
    if(allowance<0)return end(1008);
    s.last=now;
    let data=buf.subarray(at+4,at+4+n);
    for(let i=0;i<n;i++)data[i]^=buf[at+i%4];
    buf=buf.subarray(at+4+n);
    if(op===8)return end(1000);
    if(op===9){s.write(frame(10,data));continue}
    if(op===10)continue;
    if(part)data=Buffer.concat([part,data]);
    if(!fin){part=data;continue}
    part=null;
    if(!isUtf8(data))return end(1007);
    let msg;try{msg=JSON.parse(data.toString('utf8'))}catch{return end(1007)}
    peer.receive(msg)
   }
  }
  s.on('data',read);
  if(head?.length)read(head)
 });
 return ()=>{clearInterval(heartbeat);for(const s of sockets)s.destroy()}
}
module.exports={attachSockets};
