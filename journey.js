'use strict';
// Nine columns of surveyed road positions. Each string describes a distinct
// approach at six successive cross streets, from south to north.
const storySets=[0,1,35,84,88,89];
const courseBooks=[
 ['Ninth Alley~کوچهٔ نهم|Varden Hotel~هتل واردن|Tower Avenue~خیابان برج|Shelter Row~راستهٔ پناهگاه|Last Exchange~مرکز مخابرات','434655 444444 455543 322456 765432','chvma'],
 ['Tram Works~کارخانه تراموا|West Platform~سکوی غربی|Service Cut~گذر خدماتی|Station Arcade~بازار ایستگاه|Turntable~سکوی گردان','123455 654336 544321 123554 565323','rurmr'],
 ['Registry Square~میدان ثبت|Basement Court~حیاط زیرزمین|Record Stacks~مخزن اسناد|Print Works~چاپخانه|Vault Road~راه خزانه','445764 421246 643223 346675 543446','amwcu'],
 ['Substation~پست برق|Wire Market~بازار سیم|Studio Lane~کوچهٔ استودیو|Freight Lift~آسانسور بار|Antenna Park~محوطهٔ آنتن','765312 134564 455321 234433 245576','pmawu'],
 ['Garden Blocks~مجتمع باغ|South Barricade~سنگر جنوبی|Switchyard~محوطهٔ کلیدها|Tenement Walk~گذر مسکونی|Map Room~اتاق نقشه','764432 246765 653123 354445 667654','mcpcm'],
 ['Quay Road~خیابان اسکله|Under the Flyover~زیر پل|Passenger Hall~سالن مسافران|Chain Pier~اسکلهٔ زنجیر|Night Ferry~کشتی شبانه','444455 566432 343654 432235 566544','vumar'],
 ['Lock One~حوضچه یک|Radar Pier~اسکلهٔ رادار|Drydock~تعمیرگاه کشتی|Foundry~ریخته‌گری|Coast Radio~رادیو ساحل','543212 234655 678643 312357 775443','dwkwp'],
 ['Floating Clinic~درمانگاه شناور|Hoist Deck~عرشه بالابر|Surgery Wharf~اسکلهٔ جراحی|Transfer Shed~سوله انتقال|Crane Rail~ریل جرثقیل','444445 544567 765544 333211 123477','lkwdr'],
 ['Triage Hall~سالن پذیرش|Customs House~گمرک|Radio Court~حیاط رادیو|North Jetty~موج‌شکن شمالی|Bonded Yard~انبار گمرک','753124 445665 566765 532121 235665','wmkdp'],
 ['Weighbridge~باسکول|Pump Alley~گذر پمپ‌ها|Scrap Mill~کارخانه ضایعات|Incinerator~کوره|Reel Store~انبار نوار','677532 234447 754213 322343 444321','ufwfd'],
 ['Relay Point~پایگاه رله|Press Dock~اسکله خبرنگاران|Broadcast Deck~عرشهٔ پخش|Signal Yard~محوطهٔ سیگنال|Pier Gates~دروازه اسکله','134665 564431 124655 676654 454346','kmdwp'],
 ['Scrap Lane~گذر آهن‌قراضه|Breaker Road~جادهٔ اوراق|Pine Approach~جادهٔ کاج|Timber Line~مرز جنگل|Watch Ridge~یال دیده‌بانی','654331 122433 456774 453113 234676','wdtgp'],
 ['Lower Pass~گردنهٔ پایین|Frozen Main~خط یخ‌زده|Weather Post~هواشناسی|Boiler House~موتورخانه|Rescue Point~پایگاه امداد','676542 210124 554334 321235 678654','nfpwg'],
 ['Siren Bank~تپهٔ آژیر|Relay Fence~حصار رله|Evacuation Yard~محوطه تخلیه|Escort Road~جادهٔ اسکورت|Blue Gate~دروازهٔ آبی','345667 775434 334566 567532 223455','pgnun'],
 ['Barrack Row~ردیف آسایشگاه|Field Hospital~بیمارستان صحرایی|Pay Office~دفتر پرداخت|Uplink~فرستنده|Detention Block~بازداشتگاه','566543 334542 211234 543667 765322','wgnpg'],
 ['Lower Dome~گنبد پایین|Survey Line~خط نقشه‌برداری|Mirror Court~حیاط آینه|Weather Lab~آزمایشگاه هواشناسی|Valley Receiver~گیرندهٔ دره','234544 334345 556654 543112 345676','onouw'],
 ['Generator Yard~حیاط مولد|Radio Block~بلوک رادیو|Command Post~فرماندهی|Parade Square~میدان صبحگاه|Cell Seventeen~سلول هفده','654211 223465 677653 324543 444443','fpwgs'],
 ['Power Hall~سالن برق|Brake House~اتاق ترمز|Cable Road~مسیر کابل|Ticket Hall~سالن بلیت|Valley Crossing~عبور از دره','321255 565345 456321 412444 434344','wfnls']
];
const itinerary=courseBooks.flatMap(([names,plans,types])=>names.split('|').map((name,k)=>({
 names:name.split('~'),lane:plans.split(' ')[k],kind:types[k]
})));
const placeTitle=i=>i>=0&&i<itinerary.length?L(...itinerary[i].names):L('Home','خانه');
const laneEnd=i=>i<0?0:(+itinerary[i].lane[5]-4)*6;
function coursePlan(m,plan){
 const id=plan.id,entry=itinerary[id],code=entry.lane;
 const city=m.region===0,kind=entry.kind;
 const xs=[laneEnd(id-1),...[...code].map(c=>(+c-4)*6)];
 if(id===25)xs.fill(0,1,5);
 if(id===2)xs.fill(0,1,3);
 const half={m:4.7,c:5.2,u:7.7,p:6,r:7,w:5.3,f:7.1,d:6.7,k:6.1,v:9,n:6,o:9,a:8,g:5.7,t:4.6}[kind]||6;
 const zs=[66,44,22,0,-22,-44,-66];
 function axis(z){
  const progress=clamp((66-z)/22,0,5.99999),k=Math.floor(progress);
  return mix(xs[k],xs[k+1],progress-k)
 }
 const r=random(3174+id*173);
 const road={kind,xs,zs,axis,half,id,start:{x:xs[0],z:66},city,points:[],reserved:[]};
 special.course=road;
 const mainType=plan.rooms[plan.primary].type;
 // The two flanks alternate between close arcades, plazas and deep service yards.
 for(let j=0;j<4;j++)for(let side of [-1,1]){
  const i=j*2+(side>0?1:0),b=plan.rooms[i];
  const z=kind==='v'&&j===0?39:45-30*j+Math.round(r()*6-3);
  const w=10+Math.floor(r()*4)*2,d=10+Math.floor(r()*3)*2;
  const plaza=kind==='m'||kind==='c'?2:kind==='v'?11:r()>.48?5:13;
  const edge=side*Math.max(...[z-d/2,z,z+d/2].map(n=>axis(n)*side));
  const x=clamp(Math.round(edge+side*(half+.5*w+plaza+1+r()*3)),-51,51);
  Object.assign(b,{x,z,width:w,depth:d,storeys:city?2+Math.floor(r()*3):1+Math.floor(r()*2)})
 }
 plan.primary=4+((plan.street+m.step)%2);
 plan.rooms[plan.primary].type=mainType;
 plan.exit={x:xs.at(-1),z:-66,exit:true};
 const flank=plan.primary%2?1:-1;
 const stop=(z,offset)=>({x:axis(z)+offset,z});
 const room=i=>({x:plan.rooms[i].x,z:plan.rooms[i].z,room:i});
 const inside=room(plan.primary);
 const offset=flank*(half-2.2);
 switch(m.type){
  case 'I':road.points=[stop(28,-offset),inside,stop(-49,-offset)];break;
  case 'R':road.points=[room(flank===1?0:1),inside,stop(-48,-offset)];break;
  case 'D':road.points=[stop(34,offset),stop(1,-offset),stop(-41,offset)];break;
  case 'K':road.points=[room(2+plan.primary%2)];break;
  case 'H':road.points=[stop(29,-offset),stop(-35,offset)];break;
  case 'B':road.points=[stop(21,offset),stop(-33,-offset)];break;
  case 'E':road.points=[stop(30,offset),stop(-29,-offset)];break;
  default:road.points=[stop(31,-offset),inside]
 }
 road.boss=stop(-42,0);
 road.cache=stop(-24,-flank*(half-1.6));
 road.extra=stop(-53,flank*(half-1.55));
 road.lift=stop(50,half-1);road.landing=stop(-9,half-1);
 road.reserved=[road.start,plan.exit,...road.points,road.boss,road.cache,road.extra,road.lift,road.landing];
 if(mini==='rush')road.reserved.push(...streetCourse(road));
 player.x=road.start.x;player.z=road.start.z;
 player.yaw=Math.atan2(xs[0]-xs[1],22);
 return road
}
function streetCourse(road){
 return [46,25,2,-27,-51].map((z,i)=>({x:road.axis(z)+(i%2?2:-2),z}))
}
function travelCard(i,after=false){
 const step=i%5,start=i-step;
 let html='<div class="travel"><div class="routeTrack">';
 for(let k=0;k<5;k++){
  const n=k+start;
  html+='<span class="'+(n<i||n===i&&after?'past':n===i+(after?1:0)?'now':'')+'">'+digits(pad(n+1))+'</span>'
 }
 html+='</div><div class="travelText"><b>'+placeTitle(i)+'</b><i>›</i><span>'+placeTitle(i+1)+'</span></div></div>';
 return html
}
// Running through a transfer into the next road keeps movement, the selected
// weapon and mouse capture. Story sets and reward screens keep their own flow.
function connectedExit(){
 return !mini&&!!special.course&&mission.step!==1&&mission.step!==4&&!storySets.includes(special.i+1)
}
function enterNextRoad(i,duration){
 const gun=selected;
 start(i+1);
 keys.KeyW=keys.ShiftLeft=true;
 if(save.owned.includes(gun))selected=gun;
 movement(0);
 tell('✓ '+placeTitle(i)+'  ·  '+digits(duration)+L(' s',' ثانیه')+'   /   '+placeTitle(i+1),3.7);
 checkpoint()
}
function tripMarkers(p){
 if(mini)return;
 const road=special.course,i=special.i,out=special.district.exit;
 // Paint the same transfer number at the end of one map and the start of the next.
 function gantry(x,z,id,back){
  const g=group(p,x,0,z);if(back)g.rotation.y=pi;
  for(const s of [-1,1])box(g,3.54*s,2.4,0,.127,4.8,.127,gunmetal);
  box(g,0,4.57,0,7.36,.79,.146,0x283733);
  label(g,'↑   '+pad(id+1)+'   /   '+(itinerary[id]?.names[0]||'HOME').toUpperCase(),0,4.59,.082,6.12,.623,'#e6e9d8','#204139');
  box(g,0,4.149,.056,6.6,.044,.089,lit(0x86d7ad))
 }
 if(road)gantry(road.start.x,71,i,true);
 if(i<89)gantry(out.x,out.z-2.3,i+1,false)
}

function fitsStreet(x,z,w,d,pad=1,ignore=null){
 const road=special.course;
 if(Math.abs(x)+w/2>63||Math.abs(z)+d/2>72)return false;
 if(special.district.rooms.some(r=>Math.abs(x-r.x)<r.width/2+w/2+1&&Math.abs(z-r.z)<r.depth/2+d/2+3.45))return false;
 if(road.reserved.some(q=>q!==ignore&&Math.abs(x-q.x)<w/2+(q.stair?2.36:pad)&&Math.abs(z-q.z)<d/2+(q.stair?1.31:pad)))return false;
 return !solids.some(b=>!b.roof&&Math.abs(x-b.x)<b.w+w/2+.63&&Math.abs(z-b.z)<b.d+d/2+.64)
}
function roadFurniture(p){
 const road=special.course,{kind,id,half,axis}=road,rand=random(5127+id*251);
 const ice=mission.region===2,port=mission.region===1&&!special.forest;
 if(special.boulevard)avenueScene(p);
 else landmarkSet(p,road);
 // One route is a tram reservation, others scatter parallel sidings,
 // covered markets, silos or winter emplacements along their spine.
 for(let k=0;k<6;k++){
  const z=road.zs[k],x=road.xs[k],dx=road.xs[k+1]-x;
  const length=Math.hypot(dx,22),yaw=-Math.atan2(dx,22);
  const strip=group(p,x+dx/2,0,z-11);
  strip.rotation.y=yaw;
  if(kind==='r'){
   for(const s of [-1,1]){
    for(const a of [-1,1])box(strip,s*2+a*.73,.03,0,.082,.043,length,0x646363);
    box(strip,s*2,5.86,0,.025,.025,length,ink)
   }
   for(let j=0;j<length;j+=1.2)for(const s of [-1,1])box(strip,s*2,.011,j-length/2,2.1,.022,.24,0x594a40);
   if(fitsStreet(x-half,z,.24,.24)){cyl(p,x-half,3,z,.093,6,nylon);box(p,x-1,5.94,z,half*1.6,.096,.096,edge)}
  }
  if(!ice&&!special.forest)for(let s of [-1,1]){
   const edgeX=s*(half-.35)*22/length;
   box(strip,edgeX,.026,0,.132,.029,length,0x998e76);
   for(let j=1.6;j<length;j+=5.84){
    const white=box(strip,edgeX*.44,.027,j-length/2,.132,.024,2.6,0xcac3a8);
    white.castShadow=false
   }
  }
  if(!special.boulevard&&k%2===0&&kind!=='t'&&fitsStreet(x+half,z,.26,.26))streetLamp(p,x+half, z,-1);
  if(special.boulevard&&k<2)continue;
  for(const s of [-1,1]){
   const q=axis(z-9)+s*(half+4.4);
   const length=kind==='w'||kind==='d'?9:5;
   if(!fitsStreet(q,z-9,5,length))continue;
   if(kind==='f'||kind==='p'){
    const height=5.7+rand()*5;
    cyl(p,q,height/2,z-9,2.46,height,kind==='f'?cloth:0x69757a);
    for(let i=0;i<5;i++)cyl(p,q,.38+i*(height-.46)*.25,z-9,2.55,.139,i===3?0xb15232:edge);
    cyl(p,q,height+.44,z-9,.55,.88,ink);addObstacle(q,z-9,5,5,height)
   }else if(port){
    const count=1+(id+k+(s>0?1:0))%3;
    for(let j=0;j<count;j++)container(group(p,0,j*2.83,0),q,z-9,4.7,2.83,length,(j+k+id)%2?red:steel);
    addObstacle(q,z-9,4.7,length,2.83*count)
   }else if(kind==='n'||kind==='t'){
    const rock=woodlandAsset('outcrop',()=>new T.DodecahedronGeometry(1,1));
    mesh(p,rock,0x5c6366,q,0,z-9,2.54,2.8,2.68);
    if(ice)mesh(p,rock,snow,q,1.98,z-9,1.97,.94,1.84);
    addObstacle(q,z-9,4.1,4.1,2.68)
   }else if(ice||special.forest){
    fieldOffice(p,q,z-9,(k+id)%6,ice);addObstacle(q,z-9,4.46,4.22,3.05);
    if(kind==='o'){
     const dish=ball(p,q,5.18,z-9,2.11,2.06,2.12,0xc4d2da);dish.castShadow=false;
     cyl(p,q,3.52,z-9,1.61,.62,nylon)
    }
   }else if(kind==='m'||kind==='a'){
    for(const t of [-1,1])box(p,q+t*2.11,1.53,z-9,.113,3.06,.144,ink);
    box(p,q,2.96,z-9,4.66,.19,5.38,k%2?red:steel).rotation.z=s*.079;
    cargoBox(p,q,z-9,true);addObstacle(q,z-9,2.91,1.55,1.36)
   }else{
    const h=7.8+rand()*10;
    box(p,q,h/2,z-9,4.44,h,4.2,masonry((id+k)%6));cityFacade(p,q,z-9,h,k+id);
    addObstacle(q,z-9,4.46,4.29,h)
   }
  }
 }
 if(!special.boulevard&&['u','g'].includes(kind)){
  const z=22-((id+1)%3)*22;
  flyover(p,axis(z),z,kind==='g')
 }
 // Stagger cover on alternating sides and keep the junctions accessible.
 for(let j=0;j<10;j++){
  const sign=(j+id)%2?-1:1;
  const z=55-j*11-Math.floor(rand()*5),x=axis(z)+sign*(half*(.34+rand()*.41));
  if(special.boulevard&&z>27||!fitsStreet(x,z,3.6,5.4,2.1))continue;
  if((id+j)%3===1){
   fieldTruck(p,x,z);addObstacle(x,z,2.34,4.5,2)
  }else if(j%2){
   roadBlock(p,x,z);addObstacle(x,z,3.26,.71,1.04)
  }else{
   cargoBox(p,x,z,true);addObstacle(x,z,2.91,1.55,1.36)
  }
 }
 for(const z of [34,2,-33]){
  const x=axis(z)-half*.66;
  if(fitsStreet(x,z,.92,.92,1.5)){
   const o=group(stage,x,0,z);cyl(o,0,.54,0,.37,1.08,0xa53826);
   for(const h of [.07,.4,.77,1.05])cyl(o,0,h,0,.386,.044,ink);
   cyl(o,0,.58,0,.374,.134,0xe29d3b);barrels.push({x,z,o,alive:true})
  }
 }
 for(const z of [10,-36]){
  for(const sign of [-1,1]){
   const x=axis(z)+sign*(half-1);
   if(fitsStreet(x,z,1.54,1.08,1.4)){supply(x,z);break}
  }
 }
 if(mini!=='siege')for(let j=0;j<10;j++){
  const z=48-j*11+Math.floor(rand()*4);
  for(let k=0;k<7;k++){
   const x=axis(z)+(rand()-.5)*(2*half+6);
   if(blocked(x,z,.81)||road.reserved.some(a=>dist({x,z},a)<2))continue;
   spawnGuard(x,z,false);break
  }
 }
 if(mission.type==='K')spawnGuard(road.boss.x,road.boss.z,true);
 if(!mini)departureGate(p)
}
function departureGate(p){
 const a=special.course,z=-59,x=a.axis(z);
 const arm=group(stage,x-3.7,1.11,z);
 for(let i=0;i<16;i++)box(arm,.23+i*.46,0,0,.46,.171,.098,i%2?0xa73121:0xe6ddc9);
 bake(arm);
 const leds=[];
 for(let s of [-1,1]){
  const g=group(p,x+s*3.82,0,z);
  box(g,0,.659,0,.47,1.33,.57,0x8c4d2c);
  box(g,0,1.22,0,.51,.29,.612,ink);
  const light=ball(stage,x+s*3.82,1.456,z,.095,.134,.095,lit(0xff3520));
  leds.push(light)
 }
 const solid={x,z,w:3.73,d:.109,h:1.26,dynamic:true};
 solids.push(solid);a.barrier={arm,solid,leds}
}
function moveDeparture(dt){
 const b=special.course?.barrier;if(!b)return;
 const unlocked=phase===nodes.length&&hold<=0&&!guards.some(g=>g.boss&&!g.dead);
 const angle=unlocked?1.49:0;
 b.arm.rotation.z=mix(b.arm.rotation.z,angle,Math.min(1,dt*4));
 const up=b.arm.rotation.z>.81;
 if(up===(b.solid.h===0))return;
 b.solid.h=up?0:1.26;
 for(const led of b.leds)led.material=lit(up?0x6dffc7:0xff3520);
 special.district.navState=null
}
// Stop on the approach to a nearer objective if the service exit would
// overshoot. Use the same clear path as the patrols.
function serviceExit(){
 const road=special.course;
 if(!road)return {z:-25};
 const target=objective();
 if(target.z<road.landing.z-4)return road.landing;
 const approach=target.y>2&&special.deck?{x:special.deck.x,z:special.deck.z+7.7}:target;
 return pathTo(player,approach).find(q=>q.z>=approach.z+3&&q.z<player.z-.75&&!blocked(q.x,q.z,.68))||null
}
function paintCourse(c,scale){
 const road=special.course;if(!road)return;
 c.save();c.lineJoin='round';c.lineCap='round';
 c.beginPath();road.zs.forEach((z,i)=>c[i?'lineTo':'moveTo'](road.xs[i]*scale,z*scale));
 c.lineWidth=road.half*2*scale;c.strokeStyle='#263a44';c.stroke();
 c.setLineDash([5,4]);c.lineWidth=1.3;c.strokeStyle='#88a8ac';c.stroke();
 if(!mini&&player.z<66){
  c.setLineDash([]);c.lineWidth=2.3;c.strokeStyle='#67e3cb';
  c.beginPath();c.moveTo(road.start.x*scale,66*scale);
  const here=clamp(player.z,-66,66);
  road.zs.forEach((z,i)=>{if(z>here)c.lineTo(road.xs[i]*scale,z*scale)});
  c.lineTo(road.axis(here)*scale,here*scale);c.stroke()
 }
 c.restore()
}

function drawRadar(target){
 const el=$('radar');
 el.hidden=!!(keys.Tab||!special.district||aiming&&weapons[selected].kind===3);
 if(el.hidden||special.nextRadar>score.elapsed)return;
 special.nextRadar=score.elapsed+.077;
 const c=el.getContext('2d'),s=3.15;
 c.clearRect(0,0,216,216);c.save();c.translate(108,108);
 c.fillStyle='rgba(6,13,19,.78)';c.beginPath();c.arc(0,0,105,0,pi*2);c.fill();c.clip();
 c.rotate(player.yaw);
 c.save();c.translate(-player.x*s,-player.z*s);
 paintCourse(c,s);
 c.fillStyle='#41494b';
 for(const b of solids){
  if(b.roof||b.h<=0||Math.abs(b.x-player.x)>b.w+35||Math.abs(b.z-player.z)>b.d+35)continue;
  c.fillRect((b.x-b.w)*s,(b.z-b.d)*s,b.w*2*s,b.d*2*s)
 }
 c.strokeStyle='#c1e1e825';c.lineWidth=1;
 for(let j=-80;j<=80;j+=10){
  c.beginPath();c.moveTo(-80*s,j*s);c.lineTo(80*s,j*s);c.moveTo(j*s,-80*s);c.lineTo(j*s,80*s);c.stroke()
 }
 c.restore();
 const dot=(o,r,col,clip=false)=>{
  const k=clip?Math.min(s,93/Math.max(.1,dist(o,player))):s;
  c.fillStyle=col;c.beginPath();c.arc((o.x-player.x)*k,(o.z-player.z)*k,r,0,2*pi);c.fill()
 };
 for(const g of guards){
  if(!g.dead&&dist(g,player)<34&&(special.flags.scan||save.tools.includes('decoder')||mini==='siege'||g.detect>=1||dist(g,player)<10&&openLine(eye(),V(g.x,g.y+1.5,g.z),true)))dot(g,4,settings.colors?'#ffcd35':'#ff5140')
 }
 if(daughter)dot(daughter.position,4,'#e1deae');
 if(target!==player){dot(target,6,'#08101d',true);dot(target,4,target.exit?'#72ffd5':'#ff9b37',true)}
 if(special.shortcut)dot(special.shortcut,4,'#92c4eb');
 c.fillStyle='#e2e8e5';c.font='bold 14px Arial';c.textAlign='center';c.fillText('N',0,-88);
 c.rotate(-player.yaw);
 c.beginPath();c.moveTo(0,0);c.lineTo(-64,-84);c.lineTo(64,-84);c.closePath();c.fillStyle='#acceff17';c.fill();
 c.beginPath();c.moveTo(0,-14);c.lineTo(10,11);c.lineTo(0,6);c.lineTo(-10,11);c.closePath();c.fillStyle='#72f8ff';c.fill();
 c.strokeStyle='#ffffffad';c.lineWidth=3;c.beginPath();c.arc(0,0,104,0,pi*2);c.stroke();c.restore()
}
