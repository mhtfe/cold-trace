'use strict';
// Subtitled in-engine scenes. Times are independent of patrol and mission clocks.
const scenes=[
 ['van','Lena','Dad, they took me. Black van. I can see the hotel.','بابا، منو گرفتن. توی وانت سیاهم. هتل رو می‌بینم.',
  'I’m throwing my recorder out at the turn. Follow the red light.','سر پیچ ضبطمو می‌اندازم بیرون. نور قرمز رو دنبال کن.'],
 ['shelter','Witness','I rang that bell so she would know where we were.','زنگ رو من زدم تا بفهمه کجاییم.',
  'They took the camera feed. Look in the ticket office.','فیلم دوربین‌ها رو بردن. توی باجهٔ بلیت بگرد.'],
 ['archive','Archivist','This signature belongs to Major Vale.','این امضا مال سرگرد ویله.',
  'He signed his own death certificate. Yesterday.','گواهی مرگ خودش رو دیروز امضا کرده.'],
 ['radio','Finch','I drove the van. I thought I was transporting a prisoner.','رانندهٔ وانت من بودم. فکر می‌کردم یه زندانی رو می‌برم.',
  'Your daughter knew my name. She knows about the bridge.','دخترت اسممو می‌دونست. از ماجرای پل خبر داره.'],
 ['shelter','Witness','Lena recorded every family in this building.','لنا صدای تک‌تک خانواده‌های این ساختمون رو ضبط کرد.',
  'Help us out. I’ll show you where she hid the map.','کمک کن بریم بیرون. نشونت می‌دم نقشه رو کجا قایم کرد.'],
 ['archive','Finch','The ferry leaves at four. Look at passenger seventeen.','کشتی ساعت چهار می‌ره. اسم مسافر هفده رو بخون.',
  'It’s Lena. Ross has the boarding list.','لناست. فهرست مسافرها دست راسه.'],
 ['van','Lena','I can see the water through the floor.','از لای کف اتاق آب رو می‌بینم.',
  'Every twelve seconds this whole room rises. Can you hear it?','هر دوازده ثانیه اتاق می‌ره بالا. صداشو می‌شنوی؟'],
 ['clinic','Doctor','We have one chance each time the crane comes down.','هر بار که جرثقیل پایین میاد یه فرصت داریم.',
  'Get to the controls. I’ll move the patients.','خودتو به اهرم‌ها برسون. من بیمارها رو می‌برم بیرون.'],
 ['archive','Doctor','She wrote a radio frequency on this scrap of paper.','لنا روی این تکه کاغذ یه فرکانس نوشته.',
  'It’s the hearing about the bridge. Listen to the left channel.','مربوط به جلسهٔ تحقیق پل می‌شه. کانال چپ رو گوش کن.'],
 ['radio','Lena','You were told the bridge was empty. Look at the time.','بهت گفتن پل خالی بوده. ساعت رو ببین.',
  'Someone cut eleven seconds from your recording. Find the original.','یکی یازده ثانیه از نوارت حذف کرده. اصلش رو پیدا کن.'],
 ['radio','Finch','Vale wants to trade her for the tape. That mic is live.','ویل در ازای نوار دخترت رو می‌ده. میکروفون روشنه.',
  'Tell them the truth, Colonel. I’ll trace his signal.','حقیقت رو بگو سرهنگ. من سیگنالش رو دنبال می‌کنم.'],
 ['van','Finch','We get this truck through the yard, we get a way north.','اگه کامیون رو از محوطه عبور بدیم راه شمال باز می‌شه.',
  'Lena sent the other half of the tape up the mountain.','لنا نصف دیگهٔ نوار رو به کوهستان فرستاده.'],
 ['shelter','Lena','Three knocks for yes. Just like when I was little.','سه ضربه یعنی آره. مثل وقتی که بچه بودم.',
  'Dad, I’m behind the blue door on the ridge.','بابا، پشت در آبی روی خط‌الرأسم.'],
 ['radio','Finch','The blue door opens when they evacuate the ridge.','موقع تخلیهٔ پایگاه، در آبی باز می‌شه.',
  'Trip the siren, then beat Vale to the escort.','آژیر رو راه بنداز و زودتر از ویل به کاروان برس.'],
 ['shelter','Soldier','You spoke at my funeral. I heard it on the radio.','توی خاکسپاری من حرف زدی. از رادیو شنیدم.',
  'There are thirty of us. Get our names out.','سی نفریم. اسم‌هامون رو به گوش مردم برسون.'],
 ['archive','Lena','The observatory mirror reaches across the border.','بازتاب آینهٔ رصدخونه از مرز هم رد می‌شه.',
  'I sent the evidence. Now get me out of here.','مدارک رو فرستادم. حالا منو از اینجا ببر.'],
 ['shelter','Lena','I can hear his transmitter outside the cell.','صدای فرستنده‌ش از پشت در سلول میاد.',
  'He thinks he can still buy your silence.','فکر می‌کنه هنوز می‌تونه سکوتت رو بخره.'],
 ['radio','Lena','Dad, you found me. Give me the radio.','بابا پیدام کردی. بی‌سیم رو بده به من.',
  'We can make it down in that cable car. Stay close.','با اون تله‌کابین می‌رسیم پایین. نزدیکم بمون.'],
 ['archive','Witness','She came in bleeding and asked me to hide this.','با دست زخمی اومد تو و گفت اینو قایم کنم.',
  'The hotel saw everything. Get past their roadblock.','دوربین هتل همه‌چی رو گرفته. از راه‌بند رد شو.'],
 ['shelter','Lena','You really came. I kept counting the seconds between your footsteps.','واقعاً اومدی. ثانیه‌های بین قدم‌هات رو می‌شمردم.',
  'Take my hand. We have to get to the cable station.','دستمو بگیر. باید خودمونو به ایستگاه برسونیم.']
];
let movie=null;
const movieCamera=new T.PerspectiveCamera(42,1,.022,90);
function recorder(parent,x,y,z){
 const o=group(parent,x,y,z);
 box(o,0,0,0,.151,.239,.052,0xb52114);
 box(o,0,.027,-.03,.124,.095,.006,0x211e1d);
 for(const side of [-1,1]){
  const reel=cyl(o,side*.03,.027,-.037,.018,.012,0xcac0a8);reel.rotation.x=pi/2;
  box(o,side*.03,.027,-.045,.019,.004,.002,0x31271b)
 }
 for(let i=0;i<5;i++)box(o,0,-.045-i*.011,-.029,.11,.004,.003,0x1d1b1a);
 glow(o,.051,.096,-.029,.082,0xff3f19,1.3);
 return o
}
function storyProp(parent,index){
 if([0,6,9,16,18].includes(index))return recorder(parent,0,0,0);
 const prop=group(parent);
 if([3,10,11,12,13,15,17,19].includes(index)){
  box(prop,0,0,0,.114,.19,.057,0x202c2e);
  cyl(prop,.039,.151,0,.008,.133,ink);
  cyl(prop,-.035,.104,0,.014,.026,gunmetal);
  for(let i=0;i<6;i++)box(prop,0,.077-i*.009,-.031,.094,.004,.004,ink);
  label(prop,'CH  '+pad(index+1),0,.003,-.032,.094,.033,'#bcffde','#143932').rotation.y=pi;
  for(let k=0;k<9;k++)box(prop,(k%3-1)*.029,-.035-.016*Math.floor(k/3),-.032,.019,.011,.007,k===1?0xc96437:edge);
  return prop
 }
 const text=({1:'NINTH',2:'VALE',4:'FLAT  09',5:'FERRY  17',7:'DOCK  12',8:'97 MHz',14:'30  NAMES'})[index];
 box(prop,0,0,0,.19,.231,.009,0x624936);
 box(prop,0,.002,-.007,.17,.211,.005,0xcac1a3);
 label(prop,text,0,.069,-.011,.146,.039,'#151c22','#f2d794').rotation.y=pi;
 for(let i=0;i<11;i++)box(prop,-.004,.032-i*.01,-.011,i%4?.135:.086,.002,.001,0x4e5151);
 box(prop,-.031,-.052,-.014,.08,.019,.003,0x973b23).rotation.z=.19;
 box(prop,0,.106,-.013,.071,.021,.013,edge);
 return prop
}
function startScene(index){
 if(mini||settings.movies===0||!scenes[index])return;
 finishScene();
 const script=scenes[index],location=script[0];
 const set=new T.Scene();
 set.background=new T.Color(0x101c27);
 set.add(new T.HemisphereLight(0xb4dbff,0xa8533d,.9));
 const light=new T.PointLight(0xffad6a,5,4);
 light.position.set(-1.3,1.89,-1.2);set.add(light);
 const rim=new T.PointLight(0x98d9ff,9,5);
 rim.position.set(1.02,2.1,1.24);set.add(rim);
 const actor=lena(set,0,0,script[1].toLowerCase());
 const back=group(set),van=location==='van';
 box(back,0,-.055,0,6,.1,5,gunmetal);
 box(back,0,1.5,2.1,6,3,.14,van?steel:masonry(location==='clinic'?4:1));
 for(const side of [-1,1]){
  box(back,side*1.72,1.46,0,.12,3,4,0x304355);
  box(back,side*.82,1.57,1.99,1.23,.84,.12,0x122432);
  for(let n=0;n<11;n++)box(back,side*(.27+n*.11),1.57,1.913,.026,.87,.039,0x495263);
  box(back,side*.7,2.39,1.97,1.09,.075,.09,lit(0xffc28a));
  box(back,side*1.45,.46,.54,.43,.91,2.69,armor)
 }
 if(van){
  label(back,'RK   /   17',-.85,.89,2,1.23,.37,'#e5be7b','#16191a').rotation.y=pi;
  for(let j=0;j<7;j++)box(back,0,2.51,1.7-j*.57,3.54,.135,.091,gunmetal)
 }else if(location==='archive'||location==='radio'){
  box(back,.64,.85,-.37,2.75,.15,1.35,0x574633);
  for(let j=0;j<8;j++){
   const sheet=box(back,.05+j*.03,.93+j*.005,-.55,.29,.003,.43,0xcfbd9b);
   sheet.rotation.y=j*.36
  }
  for(const x of [-.87,.91]){
   box(back,x,1.35,1.66,1.24,.91,.29,ink);
   for(let j=0;j<31;j++)box(back,x-.55+j*.036,1.35,1.5,.015,.05+.34*Math.cos(j*.46)**2,.02,lit(0x76ceb9))
  }
 }else{
  for(const x of [-1.04,.97]){
   box(back,x,.81,.82,.83,.15,1.65,0xbdcaba);
   box(back,x,1.02,1.43,.68,.22,.38,0xc8d4cd)
  }
  if(location==='shelter')for(const x of [-1.37,-1.12,.84,1.08,1.32])cyl(back,x,1.46,-.81,.035,3,edge)
 }
 bake(back);
 const tape=storyProp(set,index);
 actor.userData.arms[1].rotation.x=1.36;
 movie={set,actor,script,light,rim,tape,index,t:0,van};
 document.body.classList.add('cinema');
 $('movieLabel').textContent=tr(mission.area)+'  /  '+mission.time;
 $('skipScene').innerHTML=tag('Space')+' '+L('Skip','رد کردن');
 playScene(0)
}
function playScene(dt){
 const shot=movie;
 if(!shot)return;
 shot.t+=dt;
 if(shot.t>=6.8){finishScene();return}
 const {script,actor,tape,van,t}=shot,second=t>3.18;
 const sway=van&&!settings.low?.021*Math.sin(t*7):0;
 actor.userData.head.rotation.set(.094*Math.sin(t*2.15),.19*Math.sin(t*.86)-.08,.04*Math.sin(t*2));
 actor.userData.upper.position.y=1.035+.008*Math.sin(t*4);
 actor.userData.arms[1].rotation.x=1.35+.095*Math.sin(t*4);
 tape.position.set(.202,1.34+.045*Math.sin(t*4),-.59);
 tape.rotation.set(-.19,.23,.09*Math.sin(t*3));
 if(!second){
  movieCamera.position.set(-.65+t*.09,1.48+sway,-1.31+.085*t);
  movieCamera.lookAt(.04,1.5,0)
 }else{
  movieCamera.position.set(.64-.042*(t-3.18),1.56+sway,-1.18);
  movieCamera.lookAt(.08,1.412,-.19);
  if(shot.index===0&&t>5.9){
   const f=t-5.9;
   actor.userData.arms[1].rotation.z=.82*f;
   tape.position.x+=f*2.4;tape.position.y+=f*.68-f*f;
   tape.rotation.z+=f*8
  }
 }
 shot.light.intensity=van&&!settings.low?5+Math.sin(t*4)*1.5:5;
 const speaker=script[1];
 $('movieText').innerHTML='<b>'+tr(speaker)+'</b> '+(second?L(script[4],script[5]):L(script[2],script[3]));
 $('movieText').dir=fa()?'rtl':'ltr';
 $('movieText').style.fontSize=settings.subtitle+'px'
}
function renderScene(){
 movieCamera.aspect=innerWidth/innerHeight;movieCamera.updateProjectionMatrix();
 renderer.autoClear=true;renderer.render(movie.set,movieCamera)
}
function finishScene(){
 if(!movie)return;
 movie.set.traverse(o=>{if(o.isInstancedMesh||o.isLight)o.dispose?.();if(o.isSprite)o.material.dispose()});
 movie=null;document.body.classList.remove('cinema');
 keys={};shooting=aiming=false;
 if(mode==='play'&&phase===0&&score.elapsed<.1){
  if(special.opening)radio('Lena|Dad. Count backwards.');
  else if(mission.type!=='I'&&mission.type!=='F')radio(mission.line)
 }
}
