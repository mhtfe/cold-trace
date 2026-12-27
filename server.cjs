'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {SquadRooms}=require('./squad-rooms.cjs');
const {attachSockets}=require('./squad-socket.cjs');
const pages=require('./online-config.js');
const {version}=require('./package.json');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const files=new Set(['index.html','Cold-Trace.html','style.css','QA.html','qa-browser.js',
 ...Array.from(html.matchAll(/<script src="([^"]+)"/g),m=>m[1])]);
const GAME_PORT=4173;
// GitHub terminates HTTPS and may forward the upgrade with a local Host header.
// Trust only the origin for this workspace and port, never a forwarded header.
function codespaceOrigin(env=process.env,port=Number(env.PORT)||GAME_PORT){
 const name=env.CODESPACE_NAME,domain=env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN||'app.github.dev';
 if(!name||!/^[a-z0-9-]+$/i.test(name)||!/^[a-z0-9.-]+$/i.test(domain))return '';
 return 'https://'+name.toLowerCase()+'-'+port+'.'+domain.toLowerCase()
}
function serverOrigins(env=process.env){
 const configured=(env.ALLOWED_ORIGINS||'').split(',').map(o=>o.trim()).filter(Boolean);
 const forwarded=codespaceOrigin(env);
 // A Pages WebSocket carries the site's origin without the repository path.
 // Keep an explicit allowlist authoritative and never trust all of github.io.
 if(forwarded&&!configured.length){
  const repo=/^([a-z0-9][a-z0-9-]{0,38})\/[a-z0-9_.-]+$/i.exec(env.GITHUB_REPOSITORY||'');
  if(repo)configured.push('https://'+repo[1].toLowerCase()+'.github.io');
  else if(forwarded===pages.server)configured.push(pages.origin)
 }
 return [...new Set([...configured,forwarded].filter(Boolean))]
}
function createServer(origins=serverOrigins()){
 const hub=new SquadRooms();
 const server=http.createServer((req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cache-Control','no-cache');
  if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end();
  const file=req.url.split('?')[0].slice(1)||'index.html';
  if(file==='health')return res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify({ok:true,protocol:1,version}));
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
 const port=Number(process.env.PORT)||GAME_PORT;
 const forwarded=codespaceOrigin();
 const host=process.env.HOST||(forwarded||process.argv.includes('--lan')||process.env.PORT?'0.0.0.0':'127.0.0.1');
 const server=createServer();
 server.listen(port,host,()=>{
  if(forwarded){console.log('Cold Trace • '+forwarded+'  |  Open port '+port+' in the Ports tab.');return}
  console.log('Cold Trace • http://127.0.0.1:'+port+'  |  WebSocket /squad  |  '+host);
  if(host==='0.0.0.0')for(const nic of Object.values(require('node:os').networkInterfaces()).flat()){
   if(nic.family==='IPv4'&&!nic.internal)console.log('LAN • http://'+nic.address+':'+port)
  }
 });
 process.once('SIGTERM',()=>server.shutdown());process.once('SIGINT',()=>server.shutdown())
}
module.exports={createServer,codespaceOrigin,serverOrigins,GAME_PORT};
