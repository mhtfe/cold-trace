const http = require('node:http'), fs=require('node:fs'), path=require('node:path');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const port=Number(process.env.PORT)||4173;
http.createServer((req,res)=>{
 const file=req.url.split('?')[0].replace(/^\/$/,'/index.html');
 const ext=path.extname(file);
 if(!/^\/(vendor\/)?[\w.-]+$/.test(file)||!types[ext])return res.writeHead(404).end();
 fs.readFile(path.join(__dirname,file),(err,data)=>{
   if(err)return res.writeHead(404).end();
   res.setHeader('Content-Type',types[ext]+'; charset=utf-8');res.end(data);
 });
}).listen(port,'127.0.0.1',()=>console.log('Play at http://127.0.0.1:'+port));
