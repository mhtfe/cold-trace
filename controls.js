'use strict';
const defaultKeys='KeyW KeyS KeyA KeyD ShiftLeft Space KeyC KeyZ KeyX KeyE KeyV KeyG KeyQ KeyR KeyH KeyF Tab KeyB KeyN KeyM KeyJ KeyL KeyP Digit1 Digit2 Digit3 Digit4 Digit5 Mouse0 Mouse2'.split(' ');
const toggles={ShiftLeft:'toggleRun',KeyC:'toggleCrouch',Tab:'toggleMap',KeyE:'toggleUse',Mouse2:'toggleADS'};
defaultKeys.push('KeyO','KeyT','KeyY');
settings.grenadeArc??=1;
settings.movies??=1;
settings.outfit??=0;
const bound=k=>settings.bindings[k]||k;
const keyText=k=>bound(k).replace(/^Key|^Digit/,'').replace('Mouse0','LMB').replace('Mouse2','RMB').replace('Left','').toUpperCase();
const tag=k=>'<bdi>['+keyText(k)+']</bdi>';
let captureKey=null,holding='',mapLevel=null,pin=null,mapCursor=null;
function actionFor(code){return defaultKeys.find(k=>bound(k)===code)||(!defaultKeys.includes(code)?code:'')}
function options(tab=0){
 const done=mode==='paused'?pauseMenu:closePanel;
 const tabs=pairs('Picture~تصویر|Sound~صدا|Controls~کنترل|Accessibility~دسترسی');
 const rows=[
 ['quality|Graphics~گرافیک|Performance~سبک|Balanced~متعادل|High~بالا','difficulty|Difficulty~سختی|Story~داستانی|Regular~عادی|Veteran~حرفه‌ای','fov|Field of view~زاویهٔ دید|60|95','bob|Step motion~تکان قدم‌ها','shake|Recoil motion~تکان شلیک','blastShake|Blast shake~لرزش انفجار','zoomRun|Sprint zoom~تغییر دید دویدن','adaptive|Adaptive quality~کیفیت تطبیقی|?','metrics|Performance display~نمایش کارایی|?'],
 ['volume|Master~صدای کل','speech|Dialogue~گفت‌وگو','voices|English character voices~صدای انگلیسی شخصیت‌ها|?','music|Music~موسیقی','effects|Effects~جلوه‌های صوتی','ambient|Environment~محیط'],
 ['sensitivity|Mouse horizontal~حساسیت افقی|1|100','vertical|Mouse vertical~حساسیت عمودی|1|100','aimScale|Aim sensitivity~حساسیت نشانه‌گیری|1|100','scopeScale|Scope sensitivity~حساسیت دوربین دوربرد|1|100','invert|Invert vertical~محور عمودی معکوس|?','toggleRun|Sprint~دویدن|!','toggleCrouch|Crouch~نشستن|!','toggleADS|Aim~نشانه‌گیری|!','toggleUse|Interact~تعامل|!','toggleMap|Map~نقشه|!'],
 ['low|Reduced stimulation~کاهش محرک‌ها|?','colors|Color vision~حالت رنگ|Default~عادی|Blue and gold~آبی و طلایی|High contrast~تضاد بالا','subtitle|Subtitle size~اندازهٔ زیرنویس|13|32','subBg|Subtitle background~زمینهٔ زیرنویس','subTime|Subtitle duration~زمان زیرنویس|75|180','speakers|Speaker names~نام گوینده|?','captions|Sound captions~توضیح صدای محیط|?']
 ][tab];
 if(tab===0)rows.push('movies|Story scenes~صحنه‌های داستانی|?');
 if(tab===3)rows.push('grenadeArc|Grenade trajectory~مسیر پرتاب نارنجک|?');
 const html=rows.map(row=>{
 let [k,word,...list]=row.split('|');
 if(list[0]==='?')list=['Off~خاموش','On~روشن'];
 if(list[0]==='!')list=['Hold~نگه داشتن','Toggle~یک‌بار فشردن'];
 const choice=list.length&&isNaN(+list[0]);
 return '<label>'+L(...word.split('~'))+(choice?'<select id="opt'+k+'">'+list.map((w,i)=>'<option value="'+i+'" '+(settings[k]===i?'selected':'')+'>'+L(...w.split('~'))+'</option>').join('')+'</select>':'<output>'+digits(settings[k])+'</output><input id="opt'+k+'" type="range" min="'+(list[0]||0)+'" max="'+(list[1]||100)+'" value="'+settings[k]+'">')+'</label>'
 }).join('');
 panel(L('PREFERENCES','ترجیحات'),L('Settings','تنظیمات'),'<div id="tabs"></div>'+html,[button(L('Done','تأیید'),done,true),button(L('Key bindings','تغییر کلیدها'),controls),button(L('فارسی','English'),()=>{setLanguage();options(tab)})],done);
 if(tab===1)$('panel').querySelector('.actions').prepend(button(L('Audio library','کتابخانهٔ صدا'),fileMixer));
 $('tabs').append(...tabs.map((x,i)=>button(x,()=>options(i),tab===i)));
 rows.forEach(row=>{const k=row.split('|')[0],el=$('opt'+k);el.oninput=()=>{
 settings[k]=+el.value;
 if(el.type==='range')el.previousElementSibling.textContent=digits(el.value);
 if(master)master.gain.value=settings.volume*.01;
 if(recordedGain)recordedGain.gain.value=settings.speech*.01;
 if(k==='voices'&&!settings.voices&&recorded)recorded.stop();
 if(k==='quality'||k==='adaptive'){resolution=1;resize()}
 if(k==='voices'&&!settings.voices)window.speechSynthesis?.cancel();
 applyUI();persist()
 }})
}
function applyUI(){
 document.documentElement.lang=fa()?'fa':'en';
 ['main','panel','mission','hint','radio','notice','prompt','detect','side','saveStatus','saved','position','tip','caption'].forEach(id=>$(id).dir=fa()?'rtl':'ltr');
 $('radio').style.fontSize=settings.subtitle+'px';$('radio').style.background='rgba(4,9,13,'+settings.subBg/100+')';
 document.body.dataset.color=settings.colors;
 $('build').textContent='CT  /  3.1';
 $('mapLabel').innerHTML=tag('Tab')+' '+L('TAC MAP','نقشه');
 if(typeof ambienceVolume!=='undefined'&&ambienceVolume)ambienceVolume.gain.value=settings.ambient*.0011
}
function setLanguage(){settings.lang=1-settings.lang;persist();applyUI();if(mode==='home')navigation();else if(currentLine)subtitle(currentLine)}
function controls(){
 const done=mode==='paused'?pauseMenu:closePanel;
 const words=pairs('Forward~جلو|Back~عقب|Left~چپ|Right~راست|Sprint~دویدن|Jump / vault / ladder~پرش، عبور، نردبان|Crouch~نشستن|Lean left~خم شدن به چپ|Lean right~خم شدن به راست|Use~تعامل|Takedown~از پا درآوردن|Frag~انفجاری|Smoke~دودزا|Reload~خشاب‌گذاری|Heal~درمان|Flashlight~چراغ‌قوه|Map~نقشه|Follow / wait~همراهی یا توقف|Send to cover~فرستادن به پناه|Map floor~طبقهٔ نقشه|Clue board~دفتر سرنخ|Generator~کلید برق|Pause~توقف|Carbine~کاربین|Pistol~تپانچه|Shotgun~ساچمه‌ای|Marksman~دوربرد|Support~پشتیبان|Shoot~شلیک|Aim~نشانه‌گیری');
 panel(L('SELECT AN ACTION','برای تغییر، عمل را انتخاب کن'),L('Controls','کلیدها'),'<div id="bindings" class="list"></div><p id="keyInfo">'+L('Hold grenade to preview. Release to throw. Right-click on the map to pin a point. Esc cancels.','کلید نارنجک را برای پیش‌نمایش نگه دار و برای پرتاب رها کن. روی نقشه راست‌کلیک کن تا نشانه بگذاری. لغو با Esc.')+'</p>',
 [button(L('Done','تأیید'),done,true),button(L('Reset','بازنشانی'),()=>{settings.bindings={};persist();controls()})],done);
 words.push(L('Performance display','نمایش کارایی'),L('Take weapon','برداشتن سلاح'),L('Use room station','امکانات ساختمان'));
 defaultKeys.forEach((k,i)=>$('bindings').append(button(words[i]+'<kbd>'+keyText(k)+'</kbd>',()=>{captureKey=k;$('keyInfo').textContent=L('Press a key or mouse button','یک کلید یا دکمهٔ ماوس بزن')})))
}
function bind(code){
 const k=captureKey;
 if(code==='Escape'){captureKey=null;controls();return}
 if(defaultKeys.some(x=>x!==k&&bound(x)===code)||code.startsWith('Arrow')||['MetaLeft','MetaRight','AltLeft','AltRight'].includes(code)){
 $('keyInfo').textContent=L('Already used or reserved. Try another key.','این کلید استفاده شده یا رزرو است. کلید دیگری بزن.');return
 }
 settings.bindings[k]=code;captureKey=null;persist();controls()
}
function input(code,down){
 const k=actionFor(code);
 if(mode!=='play')return;
 if(movie&&code!=='Escape'&&k!=='KeyP'){if(down&&k==='Space')finishScene();return}
 if(code==='Escape'&&down){if(holding){holding='';return}pause();return}
 if(mini==='squad'){
  if(down&&k==='KeyB'){squadInput('ping');return}
  if(down&&k==='KeyH'){squadInput('med');return}
  if(['KeyV','KeyY','KeyT','KeyJ','KeyL','KeyM','KeyN'].includes(k))return;
  if(!player.hp&&!['KeyP','Tab','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))return
 }
 if(keys.Tab&&code==='Mouse2'){if(down)pin={...(mapCursor||{x:player.x,z:player.z}),level:mapLevel};aiming=false;return}
 const toggle=settings[toggles[k]];
 if(!down&&toggle)return;
 keys[k]=toggle?!keys[k]:down;
 if(k==='Mouse0')shooting=keys[k];
 if(k==='Mouse2')aiming=keys[k];
 if(k==='Tab'&&down){mapLevel=player.y>2?1:0;mapCursor={x:player.x,z:player.z}}
 if(k==='KeyG'||k==='KeyQ'){
 if(down)holding=k;
 else if(holding===k){holding='';throwBomb(k==='KeyQ')}
 }
 if(!down)return;
 if(k==='KeyC'&&keys.KeyC&&player.running&&player.stamina>=18&&!vault&&player.vy===0&&!special.ride){
  special.slide=.57;special.slideYaw=player.yaw;player.stamina-=18
 }
 if(k==='KeyP')pause();
 if(k==='KeyT')grabWeapon();
 if(k==='KeyY')roomAction();
 if(k==='KeyO'){settings.metrics=1-settings.metrics;persist()}
 if(k==='KeyJ'){pause();journal()}
 if(k==='KeyM')mapLevel=1-mapLevel;
 if(k==='KeyB'||k==='KeyN')commandLena(k);
 if(k==='KeyL')powerSwitch();
 if(/^Digit[1-5]$/.test(k))switchGun(+k.slice(-1)-1);
 if(k==='KeyR')reload();if(k==='KeyV')takeDown();if(k==='KeyF')flashlight.visible=!flashlight.visible;
 if(k==='KeyH'&&player.med&&player.hp<100){player.med--;player.hp=Math.min(100,player.hp+64);tell(L('MEDKIT','درمان شد'));sound(565,.49,.11,false,1000)}
 if(k==='Space'&&!tryVault()&&player.y<=surfaceHeight(player.x,player.z,player.y)+.05)player.vy=6.7
}
window.addEventListener('keydown',e=>{
 const k=e.code;
 if(captureKey){e.preventDefault();if(!e.repeat)bind(k);return}
 if(mode!=='play'){
 if(e.repeat)return;
 if(k==='Escape'&&back){e.preventDefault();back()}
 if(k==='Enter'&&!['BUTTON','SELECT','INPUT'].includes(document.activeElement?.tagName)){e.preventDefault();($('modal').hidden?$('nav'):$('panel')).querySelector('button.primary')?.click()}
 return
 }
 if(k==='Tab'||k==='Space'||e.ctrlKey)e.preventDefault();
 if(!e.repeat)input(k,true)
});
window.addEventListener('keyup',e=>input(e.code,false));
window.addEventListener('mousemove',e=>{
 if(mode!=='play'||movie||(!locked&&!(e.buttons&4)))return;
 if(keys.Tab&&mapCursor){mapCursor.x=clamp(mapCursor.x+e.movementX*.18,-64,64);mapCursor.z=clamp(mapCursor.z+e.movementY*.18,-76,76);return}
 const scale=aiming?(weapons[selected].kind===3?settings.scopeScale:settings.aimScale)*.01:1;
 player.yaw-=e.movementX*(.00025+settings.sensitivity*.000038)*scale;
 player.pitch=clamp(player.pitch-e.movementY*(.00025+settings.vertical*.000038)*scale*(settings.invert?-1:1),-1.42,1.42)
});
window.addEventListener('mousedown',e=>{
 if(captureKey){e.preventDefault();bind('Mouse'+e.button);return}
 if(mode==='play'){if(!locked)lockMouse();input('Mouse'+e.button,true)}
});
window.addEventListener('mouseup',e=>input('Mouse'+e.button,false));
window.addEventListener('wheel',e=>{if(mode==='play'&&!movie)cycleWeapon(Math.sign(e.deltaY))});
window.addEventListener('contextmenu',e=>e.preventDefault());
