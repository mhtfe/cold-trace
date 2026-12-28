// Build a standalone copy. The external files remain the editable source of truth.
const fs=require('node:fs');
const read=name=>fs.readFileSync(name,'utf8');
const page=read('index.html')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>{
   const code=read(name);
   if(/<\/script/i.test(code))throw Error('Inline script closing tag in '+name);
   const license=name.startsWith('vendor/')?'/*\n'+read('vendor/THREE-LICENSE.txt')+'\n*/\n':'';
   return '<script>\n'+license+code+'\n</script>';
 });
fs.writeFileSync('Cold-Trace.html',page);
console.log('Standalone game written to Cold-Trace.html');
