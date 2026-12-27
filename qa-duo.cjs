'use strict';
// Two real game canvases, isolated storage and an in-memory transport. Load the
// same match and room code that the Node process runs. See network-test.cjs
// for the separate integration test using a real HTTP and WebSocket listener.
const fs=require('node:fs');
const read=n=>fs.readFileSync(n,'utf8');
const client=read('Cold-Trace.html').replace('<body>',`<body>
<script>
const testStorage=new Map();
Object.defineProperty(window,'localStorage',{value:{getItem:k=>testStorage.get(k)??null,setItem:(k,v)=>testStorage.set(k,v)}});
window.requestAnimationFrame=()=>0;
window.WebSocket=parent.TestSocket;
window.onerror=(msg,url,line)=>parent.failure(msg+' line '+line);
</script>`).replace('</body>',`<script>
lockMouse=initSound=()=>{};settings.voices=0;settings.quality=0;resize();
window.testing={
 squad,save,pages:SQUAD_PAGES,player:()=>player,mode:()=>mode,frame:()=>{seconds+=.05;if(mode==='play')tick(.05)},
 key:input,click:id=>$(id).click(),leave:squadLeave,fire:shoot,link:squadLink,send:squadSend,
 storage:()=>JSON.stringify([...testStorage].filter(([k])=>k.startsWith('coldtrace.story'))),
 openOnline:href=>{
  squad.page=new URL(href);
  if(squad.page.hash)squadInvite();else squadMenu();
  return {code:$('netCode').value,server:$('netHost')?.value}
 },
 connect:name=>{$('netName').value=name;$('panel').querySelector('.actions .primary').click()},
 render:()=>{atmosphere(.03,seconds);draw()},
 screen:()=>{
  draw();const img=new Image();img.src=renderer.domElement.toDataURL('image/jpeg',.97);
  img.style.cssText='position:fixed;inset:0;width:100%;height:100%';$('view').after(img)
 }
};
</script></body>`);
const bundle=['weapons.js','squad-map.js','squad-match.cjs','squad-rooms.cjs'].map(file=>
 "modules['./"+file+"']=(()=>{const module={exports:{}};\n"+read(file)+"\nreturn module.exports})();"
).join('\n');
const page=`<!doctype html><meta charset="UTF-8"><title>Cold Trace · two-client QA</title>
<style>body{background:#121c22;color:white;margin:0}iframe{width:50vw;height:83vh;border:0}pre{white-space:pre-wrap;padding:10px}</style>
<body><iframe></iframe><iframe></iframe><pre id="result">Starting two clients…</pre>
<script>
const modules={'node:crypto':{
 randomBytes:n=>({toString:()=>crypto.randomUUID()}),
 randomInt:n=>Math.floor(Math.random()*n)
}};
const require=k=>modules[k];
${bundle}
const page=${JSON.stringify(client).replace(/</g,'\\u003c')};
${read('qa-duo.js')}
</script></body>`;
fs.writeFileSync('QA-Coop.html',page);
console.log('Open QA-Coop.html to run the two-player simulation.');
