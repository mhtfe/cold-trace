'use strict';
// Start on creation and resume. Re-running this command keeps active rooms.
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {setTimeout:delay}=require('node:timers/promises');
const {codespaceOrigin,GAME_PORT}=require('./server.cjs');
const {version}=require('./package.json');

async function healthy(){
 try{
  const res=await fetch('http://127.0.0.1:'+GAME_PORT+'/health',{
   signal:AbortSignal.timeout(1200),redirect:'error'
  });
  const body=await res.json();
  return res.ok&&body.ok===true&&body.protocol===1?body:null
 }catch{return null}
}

async function start(){
 const env={...process.env,PORT:String(GAME_PORT)};
 const url=codespaceOrigin(env);
 const current=await healthy();
 if(current&&current.version!==version){
  throw Error('A previous Cold Trace server is still running. Stop the Codespace, then start it again to load '+version+'.')
 }
 if(!current){
  // Detach completely so the dev container's postStartCommand can finish.
  const log=fs.openSync(path.join(__dirname,'cold-trace.log'),'a');
  let child;
  try{
   child=spawn(process.execPath,['server.cjs'],{
    cwd:__dirname,env:{...env,HOST:url?'0.0.0.0':'127.0.0.1'},
    detached:true,windowsHide:true,stdio:['ignore',log,log]
   })
  }finally{fs.closeSync(log)}
  let error;
  child.once('error',e=>{error=e});
  child.unref();
  for(let n=0;n<50;n++){
   await delay(100);
   if(error)throw error;
   if(await healthy())break;
   if(child.exitCode!==null||n===49){
    if(child.exitCode===null)child.kill();
    throw Error('Cold Trace could not start on port '+GAME_PORT+'. Check cold-trace.log.')
   }
  }
 }
 console.log('Cold Trace • '+(url||'http://127.0.0.1:'+GAME_PORT));
 if(url)console.log('For guests, open Ports → '+GAME_PORT+' → Port Visibility → Public. Share the in-game invite.')
}
start().catch(e=>{console.error(e.message);process.exitCode=1});
