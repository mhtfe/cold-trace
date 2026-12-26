'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {SquadRooms}=require('./squad-rooms.cjs');
const {attachSockets}=require('./squad-socket.cjs');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const files=new Set(['index.html','Cold-Trace.html','style.css','QA.html','qa-browser.js',
 ...Array.from(html.matchAll(/<script src="([^"]+)"/g),m=>m[1])]);
function createServer(origins=(process.env.ALLOWED_ORIGINS||'').split(',').map(o=>o.trim()).filter(Boolean)){
 const hub=new SquadRooms();
 const server=http.createServer((req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cache-Control','no-cache');
  if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end();
  const file=req.url.split('?')[0].slice(1)||'index.html';
  if(file==='health')return res.writeHead(200,{'Content-Type':'application/json'}).end('{"ok":true,"protocol":1}');
  if(!files.has(file))return res.writeHead(404).end();
  fs.readFile(path.join(__dirname,file),(err,data)=>{
   if(err)return res.writeHead(404).end();
   res.setHeader('Content-Type',types[path.extname(file)]+'; charset=utf-8');res.end(data)
  })
 });
 const stop=attachSockets(server,hub,origins);
 const timer=setInterval(()=>hub.tick(),50);timer.unref();
 server.once('close',()=>clearInterval(timer));
 server.shutdown=()=>{clearInterval(timer);stop();server.close()};
 return server
}
if(require.main===module){
 const port=Number(process.env.PORT)||4173;
 const host=process.env.HOST||(process.argv.includes('--lan')||process.env.PORT?'0.0.0.0':'127.0.0.1');
 const server=createServer();
 server.listen(port,host,()=>{
  console.log('Cold Trace • http://127.0.0.1:'+port+'  |  WebSocket /squad  |  '+host);
  if(host==='0.0.0.0')for(const nic of Object.values(require('node:os').networkInterfaces()).flat()){
   if(nic.family==='IPv4'&&!nic.internal)console.log('LAN • http://'+nic.address+':'+port)
  }
 });
 process.once('SIGTERM',()=>server.shutdown());process.once('SIGINT',()=>server.shutdown())
}
module.exports={createServer};
