const fs=require('node:fs');
const run=process.argv.includes('--long')?'endurance()':'testAll()';
const html=fs.readFileSync('index.html','utf8').replace('<body>',`<body>
<script>
const memory=new Map();
Object.defineProperty(window,'localStorage',{value:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)}});
const testFrame=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=()=>0;
window.onerror=(msg,url,line)=>{document.body.insertAdjacentHTML('beforeend','<pre id="result">ERROR '+msg+' at '+url+':'+line+'</pre>')};
</script>`).replace('</body>',`<script src="qa-browser.js"></script>
<script>
const result=document.createElement('pre');result.id='result';result.style.cssText='position:fixed;inset:0;overflow:auto;background:#172832;padding:20px;white-space:pre-wrap;z-index:90';
document.body.append(result);
if(new URLSearchParams(location.search).has('live'))liveTest(result,testFrame);
else try{const startTime=performance.now(); const details=${run};result.textContent='PASS '+JSON.stringify(details)+' • '+Math.round(performance.now()-startTime)+' ms'}
catch(err){result.textContent='FAILED '+err.stack}
</script></body>`);
fs.writeFileSync('QA.html',html);
console.log('Open QA.html in a desktop browser to execute '+run+' with isolated in-memory saves.');
