'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const files=new Set(['index.html','Cold-Trace.html','style.css','QA.html','qa-browser.js',
...Array.from(html.matchAll(/<script src="([^"]+)"/g),m=>m[1])]);
// Optional local preview for development. The game also runs from static files.
const port=Number(process.env.PORT)||4173;
const server=http.createServer((req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Cache-Control','no-cache');
 if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end();
 const file=req.url.split('?')[0].slice(1)||'index.html';
 if(!files.has(file))return res.writeHead(404).end();
 fs.readFile(path.join(__dirname,file),(err,data)=>{
  if(err)return res.writeHead(404).end();
  res.setHeader('Content-Type',types[path.extname(file)]+'; charset=utf-8');res.end(data)
 })
});
server.listen(port,'127.0.0.1',()=>console.log('Play at http://127.0.0.1:'+port));
