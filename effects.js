'use strict';
let currentLine=null,speechQueue=[],speaker=null,ambienceVolume,captionTime=0;
const extraLines={
 'I hear a working generator on the west side.':'صدای یک ژنراتور روشن از غرب میاد.',
 'The live generator is east of us.':'ژنراتور روشن در شرق ماست.',
 'Cover me. I can release the brake.':'هوامو داشته باش. می‌تونم ترمز رو آزاد کنم.',
 'Check the noise!':'صدا رو بررسی کن!',
 'Who is there?':'کی اونجاست؟',
 'Those are school buses. I can hear the children.':'اتوبوس مدرسه‌ست. صدای بچه‌ها رو می‌شنوم.'
};
Object.entries(extraLines).forEach(([a,b])=>persian.set(a,b));
function radio(line){
 if(line&&line!==currentLine&&!speechQueue.includes(line))speechQueue.push(line);
 runSpeech()
}
function subtitle(line){
 let [name,words]=line.split('|');
 $('radio').textContent=tr(words);
 if(settings.speakers){
 const b=document.createElement('b');b.textContent=tr(name)+'  ';$('radio').prepend(b)
 }
}
function stopSpeech(){if(recorded)recorded.stop();recorded=recordedGain=null;window.speechSynthesis?.cancel();speaker=null;speechQueue=[];currentLine=null;voiceTime=0}
function runSpeech(){
 if(voiceTime>0||!speechQueue.length)return;
 if(speaker&&speechSynthesis.speaking&&voiceTime> -5)return;
 const line=currentLine=speechQueue.shift(),[actor,text]=line.split('|');
 const id=dialogueCatalog.get(line);
 if(!mini&&id&&save.history?.at(-1)!==id)save.history=[...(save.history||[]),id].slice(-12);
 voiceTime=Math.max(3.2,text.length*.077)*settings.subTime/100;subtitle(line);
 sound(837,.13,.06);
 if(!settings.voices||speakClip(line)||!window.speechSynthesis)return;
 const bank=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('en')&&v.localService);
 const [pitch,rate,choice]=({Ward:[.84,.93,0],Lena:[1.18,1,1],Finch:[1.02,1.08,3],Vale:[.69,.84,2],Guard:[.94,1.18,0]})[actor]||[.95,1,0];
 const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.pitch=pitch;u.rate=rate;u.volume=settings.volume*settings.speech/10000;
 const group=bank.filter(v=>(/zira|samantha|susan|hazel|female|victoria|sara|aria|jenny/i.test(v.name))===['Lena','Finch'].includes(actor));
 if(group.length)u.voice=group[Math.floor(choice/2)%group.length];else if(bank.length)u.voice=bank[choice%bank.length];
 speaker=u;u.onend=u.onerror=()=>{if(speaker===u)speaker=null};speechSynthesis.speak(u)
}
function relative(o){return Math.atan2(o.x-player.x,player.z-o.z)+player.yaw}
function direction(o){
 const a=relative(o);
 return pairs('ahead~جلو|right~راست|behind~پشت|left~چپ')[(Math.round(a/(pi*.5))%4+4)%4]
}
function caption(word,o){
 if(!settings.captions)return;
 $('caption').textContent='◖ '+word+(o?' · '+direction(o):'')+' ◗';captionTime=2.3
}
function spatial(gain,o){
 let tail=gain;
 if(o&&player){
 const d=dist(o,player),wallHit=!openLine(eye(),V(o.x,(o.y||0)+1.4,o.z));
 const low=audio.createBiquadFilter();low.frequency.value=wallHit?610:Math.max(1800,12000-d*285);
 const panner=audio.createPanner(),a=relative(o);
 panner.panningModel='HRTF';panner.refDistance=4;panner.rolloffFactor=.67;
 panner.setPosition(Math.sin(a)*d,.1,-Math.cos(a)*d);
 gain.connect(low).connect(panner);tail=panner;
 if(indoor(player)||wallHit){
 const echo=audio.createDelay(),level=audio.createGain();echo.delayTime.value=wallHit?.12:.071;level.gain.value=.18;
 tail.connect(echo).connect(level).connect(master)
 }
 }
 tail.connect(master)
}
// Playback only. These layers are files explicitly selected from the player's library.
const mediaLibrary=new Map(),layers=['calm','search','contact'];
const dialogueCatalog=new Map([['Lena|Dad. Count backwards.','lena-call']]);
campaign.forEach((c,i)=>c.slice(6).forEach((line,j)=>dialogueCatalog.set(line,'ch'+pad(i+1)+'-'+(j+1)+'-'+line.split('|')[0].toLowerCase())));
archives.forEach((text,i)=>dialogueCatalog.set('Archive|'+text,'archive-'+pad(i+1)));
Object.keys(extraLines).forEach((text,i)=>{if(i<5)dialogueCatalog.set((i<3?'Lena':'Guard')+'|'+text,'extra-'+pad(i+1))});
let buses=null,recorded=null,recordedGain=null,tapeSources=[];
function endLayers(){
 for(const part of buses||[])if(part)part.src.stop();
 buses=null
}
function loopLayers(){
 if(!audio||buses)return;
 const t=audio.currentTime+.06;
 buses=layers.map(id=>{
 const clip=mediaLibrary.get(id);if(!clip)return null;
 const src=audio.createBufferSource(),gain=audio.createGain();
 gain.gain.value=0;src.buffer=clip;src.loop=true;src.connect(gain).connect(master);src.start(t);
 return {src,gain}
 })
}
function ambience(){
 if(ambienceVolume&&audio)ambienceVolume.gain.setTargetAtTime(settings.ambient*.0011*(voiceTime>0?.4:1),audio.currentTime,.12);
 if(!audio||!layers.some(id=>mediaLibrary.has(id)))return;
 loopLayers();
 const contact=guards.some(g=>!g.dead&&g.detect>.75);
 const search=guards.some(g=>!g.dead&&g.search>0);
 const levels=contact?[.38,.54,1]:search?[.63,1,0]:[1,0,0];
 buses.forEach((part,i)=>{
 if(part)part.gain.gain.setTargetAtTime(levels[i]*settings.music*.006*(voiceTime>0?.36:1),audio.currentTime,.45)
 })
}
function speakClip(line){
 const clip=mediaLibrary.get(dialogueCatalog.get(line));if(!audio||!clip)return false;
 const src=audio.createBufferSource(),gain=audio.createGain();
 src.buffer=clip;gain.gain.value=settings.speech*.01;src.connect(gain).connect(master);
 voiceTime=Math.max(voiceTime,clip.duration+.15);recorded=src;recordedGain=gain;
 src.onended=()=>{if(recorded===src){recorded=null;recordedGain=null}};
 src.start();return true
}
function fileMixer(){
 const names=pairs('Calm~آرامش|Search~جست‌وجو|Contact~درگیری|Original tape~نوار اصلی|Edited tape~نوار تدوین‌شده');
 const desc=L('Choose local tracks you have permission to use. Supply synchronized loops. Audio stays in this tab until it closes.','فایل‌های صوتی مجاز را از دستگاه انتخاب کن. لایه‌های موسیقی باید هم‌زمان و هم‌طول باشند. فایل‌ها فقط در همین زبانه تا زمان بارگذاری دوباره در حافظه می‌مانند.');
 panel(L('LOCAL AUDIO','صداهای محلی'),L('Audio library','کتابخانهٔ صدا'),'<p>'+desc+'</p><div id="audioList"></div><p id="audioStatus"></p>',[button(L('Voice files','فایل‌های دیالوگ'),()=>chooseMedia()),button(L('Clear','پاک کردن'),()=>{endLayers();mediaLibrary.clear();fileMixer()}),button(L('Back','بازگشت'),()=>options(1))],()=>options(1));
 [...layers,'tape-a','tape-b'].forEach((k,i)=>$('audioList').append(button((mediaLibrary.has(k)?'✓ ':'+ ')+names[i],()=>chooseMedia(k))));
 $('audioStatus').textContent=L('Loaded files • ','فایل‌های بارگذاری‌شده • ')+digits(mediaLibrary.size)
}
async function chooseMedia(id){
 const el=document.createElement('input');el.type='file';el.accept='audio/*';el.multiple=!id;
 el.onchange=async()=>{
 if(!window.AudioContext)return;
 if(!audio)initSound();
 const known=new Set(dialogueCatalog.values());let rejected=0;
 for(const f of el.files){
 const key=id||f.name.toLowerCase().replace(/\.[^.]*$/,'');
 if((!id&&!known.has(key))||f.size>40e6){rejected++;continue}
 try{mediaLibrary.set(key,await audio.decodeAudioData(await f.arrayBuffer()))}catch{rejected++}
 }
 endLayers();if(mode!=='play')audio.suspend();
 if($('audioStatus')){fileMixer();if(rejected)$('audioStatus').textContent+=L(' • Rejected ',' • نامعتبر ')+digits(rejected)}
 };el.click()
}
const fxFree=[];
function pooledParticle(o,c,w,h,d){
 const m=fxFree.pop()||new T.Mesh(unit,lit(c));m.material=lit(c);m.position.copy(o);m.scale.set(w,h,d);m.visible=true;fx.add(m);return m
}
function trajectory(){
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(105),3));
 grenadeGuide=new T.Line(geo,new T.LineBasicMaterial({color:0xffc963}));grenadeGuide.frustumCulled=false;grenadeGuide.visible=false;stage.add(grenadeGuide)
}
function preview(){
 grenadeGuide.visible=!!holding&&settings.grenadeArc!==0;
 if(grenadeGuide.visible){
 const pos=eye(),v=camera.getWorldDirection(V()).multiplyScalar(15);v.y+=4;
 const a=grenadeGuide.geometry.attributes.position;
 for(let j=0;j<a.count;j++){
 a.setXYZ(j,pos.x,pos.y,pos.z);grenadeGuide.geometry.setDrawRange(0,j+1);
 if(pos.y<.14||blocked(pos.x,pos.z,.12,pos.y))break;
 v.y-=.65;pos.addScaledVector(v,.05)
 }a.needsUpdate=true
 }
 const nearest=bombs.filter(b=>!b.fog&&dist(player,b.m.position)<10).sort((a,b)=>a.t-b.t)[0];
 if(nearest&&(!nearest.warned||nearest.t<.65&&nearest.warned===1)){
 nearest.warned=nearest.t<.65?2:1;
 // Reuse the game's alert cue at the position of the nearest explosive.
 sound(871,.76,.24,false,253,0,nearest.m.position)
 }
 $('danger').textContent=nearest?'⚠ '+L('GRENADE','نارنجک')+' '+direction(nearest.m.position)+' '+digits(nearest.t.toFixed(1)):'';
 $('impact').hidden=!lastDamage||hurt<=0;
 if(lastDamage)$('impact').style.transform='translate(-50%,-50%) rotate('+relative(lastDamage)+'rad)'
}
function smokeMotion(s,dt){
 const wind=mission.region===1?1.14:.16;
 if(mini!=='squad'&&!blocked(s.x+wind*dt,s.z,.32))s.x+=wind*dt;
 s.g.position.x=s.x;s.g.scale.setScalar(s.radius/4.2);
 // All puffs share the cloud's position and uniform scale in world space.
 const center=V(s.x,1.4,s.z),pt=V();
 for(const child of s.g.children){
 pt.copy(child.position).multiplyScalar(s.g.scale.x).add(s.g.position);
 child.visible=openLine(center,pt);
 child.material.opacity=clamp(s.t,0,1)*.84
 }
}
function explosionTail(point){
 caption(L('Explosion','انفجار'),point);
 if(dist(point,player)<14)special.shock=.56;
 for(let i=0;i<10;i++){
 const obj=glow(fx,point.x+rng()*2-1,point.y,point.z+rng()*2-1,3.8,0x514b44,.46);
 obj.material.blending=T.NormalBlending;
 particles.push({m:obj,t:1.55+rng(),dust:true,v:V(rng()-.5,1.4+rng(),rng()-.5)})
 }
}
function animateCivilian(o,t){
 if(!o.userData.limbs)return;
 o.userData.limbs.forEach((g,i)=>g.rotation.x=Math.sin(t*8)*(i%2?.38:-.38));
 o.userData.arms?.forEach((a,i)=>a.rotation.x=Math.sin(t*8)*(i%2?-.31:.31));
 if(o.userData.upper)o.userData.upper.position.y=1.035+.026*Math.abs(Math.sin(t*8))
}
function newFace(o,skin,woman=false){
 const f=group(o,0,woman?1.58:1.7,woman?-.082:-.14);
 ball(f,0,0,0,.113,.132,.096,skin);
 for(let s of [-1,1]){
 ball(f,s*.066,.017,-.079,.023,.011,.012,ink);
 ball(f,s*.113,-.012,0,.025,.041,.018,skin);
 box(f,s*.052,.044,-.086,.053,.012,.014,0x382928).rotation.z=s*.12
 }
 ball(f,0,-.013,-.092,.018,.025,.019,skin);box(f,0,-.055,-.084,.055,.009,.012,0x603837)
}
let resolution=1,frames=0,period=0,fps=0,lastDraw=0;
function perf(now){
 frames++;
 if(now-period>=1100){
 fps=1000*frames/(now-period);frames=0;period=now;
 if(settings.adaptive&&mode==='play'){
 const next=clamp(resolution+(fps<31?-.085:fps>56?.04:0),.64,1);
 if(next!==resolution){resolution=next;resize()}
 }
 }
 $('perf').hidden=!settings.metrics;
 if(settings.metrics){
 let objects=0;scene.traverseVisible(o=>{if(o.isMesh)objects++});
 $('perf').textContent=Math.round(fps)+' FPS  /  '+Math.round(now-lastDraw)+' ms  /  '+objects+' '+L('objects','شیء')+'  /  '+renderer.info.render.calls+' '+L('draws','رسم')
 }
 lastDraw=now
}
function displayWorld(dt){
 if(!player)return;
 const dark=special.flags.dark,inside=indoor(player);
 special.skyLight.intensity=mix(special.skyLight.intensity,(inside?(dark?.42:1.01):dark?.84:1.44)+mission.region*.22,dt*2);
 special.sunPower=mix(special.sunPower,inside?.36:1,dt*3);
 sun.intensity=[1.9,3.2,2.4][mission.region]*special.sunPower;
 precip.visible=mission.region!==1&&!inside;
 if(special.rings){
 special.rings.visible=!inside;
 if(!inside)for(let i=0;i<special.rings.count;i++){
 const age=(score.elapsed*.93+i*.064)%1,x=player.x+Math.sin(i*12.23)*8,z=player.z+Math.cos(i*13.1)*9;
 const f=indoor({x,z})?0:age*.32;
 special.rings.setMatrixAt(i,special.ringMatrix.makeScale(f,.01,f).setPosition(x,.038,z))
 }special.rings.instanceMatrix.needsUpdate=true
 }
 for(const g of guards){
 const range=dist(player,g);
 g.root.visible=range<62&&(range<8||Math.cos(relative(g))>-.58)&&(range<16||openLine(eye(),V(g.x,g.y+1.6,g.z)));
 const low=range>25*resolution;
 g.body.visible=!low;g.proxy.visible=low;g.carried.visible=!low&&!g.dead;
 if(g.loot)g.loot.visible=!g.collected&&range<28;
 }
 for(const b of special.lods||[]){
 const range=dist(player,b);
 b.detail.visible=range<26*resolution&&(range<10||Math.cos(relative(b))>-.36)
 }
}
function rainDetail(){
 special.skyLight=stage.children.find(o=>o.isHemisphereLight);special.sunPower=1;
 if(mission.region)return;
 const water=new T.TorusGeometry(1,.035,3,14);water.rotateX(pi/2);
 special.ringMatrix=new T.Matrix4();
 const rings=new T.InstancedMesh(water,lit(0x7394a3),52);rings.frustumCulled=false;stage.add(rings);special.rings=rings;
 for(let x of [-9,-3,3,9])if(special.hotel)for(let j=0;j<4;j++){
 const stream=cyl(stage,x+j*.045,2.68,3.22,.006,.93+j*.13,lit(0x7996a7))
 }
}
