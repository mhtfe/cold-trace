'use strict';
const worldBounds={x:64,z:76};
// Each row is a chapter. The five plans select the main block, street, exit and skyline.
const districtCodes=[
 '5063 1218 0375 2726 4630','4032 6471 1365 5728 2114','6110 2472 3951 0665 4168',
 '5027 3763 6842 1845 4307','1364 3081 6752 2764 5348','2768 6542 1124 4782 5103',
 '4010 5735 0248 6764 2585','0641 2164 1830 5414 3945','6513 3801 4527 1026 2371',
 '4512 2987 5372 0536 3650','1485 6543 3864 2157 5234','0137 5571 6928 4725 1306',
 '6126 5324 1450 2501 3672','3684 0421 2467 5431 1265','4145 3712 0673 5291 2057',
 '5146 2451 4507 1725 6342','0483 1746 2674 5913 4236','2682 0476 3940 6154 1527'
];
const venues=[
 ['ST. IVES','Clinic','درمانگاه','Treatment','درمان'],
 ['RELAY','Radio room','اتاق رادیو','Locate patrols','ردیابی گشت‌ها'],
 ['FORGE','Workshop','کارگاه','Recover grenades','برداشتن نارنجک'],
 ['RAVEN','Watch post','پاسگاه','Cut surveillance','قطع نظارت'],
 ['ATLAS','Archives','بایگانی','Reveal the tape','یافتن نوار'],
 ['NINTH','Café','کافه','Find body armor','برداشتن زره'],
 ['DEPOT','Armory','انبار تجهیزات','Resupply','تدارکات']
];
function districtPlan(m){
 const id=m.ch*5+m.step;
 const [main,street,gate,style]=districtCodes[m.ch].split(' ')[m.step].split('').map(Number);
 const randomize=random(5207+id*715);
 const rooms=[];
 for(let i=0;i<8;i++){
  const side=i<3?-1:1;
  const x=i<6?side*(35+Math.floor(randomize()*11)):(street%3-1)*11;
  const z=i<6?(1-i%3)*32+Math.round(randomize()*9-4):i===6?-51:52;
  const type=(main+i+style)%venues.length;
  rooms.push({x,z,type,index:i,width:12+Math.floor(randomize()*4)*2,depth:10+Math.floor(randomize()*3)*2,storeys:1+(style+i+m.ch)%3})
 }
 const primary=(street+(m.step%2)*2)%7;
 rooms[primary].type=main;
 if(id===0)Object.assign(rooms[4],{x:37,z:0,type:5,width:16,depth:14,storeys:3});
 const exits=[[0,-69],[-55,-48],[54,-46],[-52,-12],[54,-16],[-52,45],[55,47],[0,69],[-27,-62],[26,-63]];
 let [x,z]=exits[gate];
 if(id===0)[x,z]=[25,-30];
 if([1,35,84,88,89].includes(id))[x,z]=[0,-26];
 if(rooms.some(r=>Math.abs(x-r.x)<r.width/2+2&&Math.abs(z-r.z)<r.depth/2+2))x=Math.sign(x)*58;
 return {rooms,style,street,primary,exit:{x,z,exit:true},id}
}
function districtRoute(m,plan){
 const original=waypoints(m);
 if(plan.id===0)return [{x:26,z:8},{x:37,z:0},{x:28,z:-18}];
 if(m.type==='F'||plan.id>=88)return original;
 const inside=plan.rooms[plan.primary];
 const street={x:inside.x,z:inside.z+inside.depth/2+2.6};
 const center={x:inside.x,z:inside.z,room:inside.index};
 switch(m.type){
  case 'I':return [original[0],center,street];
  case 'D':return [original[0],street,original[2]];
  case 'R':return [original[0],center,original[2]];
  case 'B':return [street,original[1]];
  case 'S':case 'E':case 'H':return [original[0],center];
  case 'K':return [center];
  default:return original
 }
}
function roomAt(point){
 if(!special.district||point.y>3.7)return null;
 return special.district.rooms.find(r=>Math.abs(point.x-r.x)<r.width/2&&Math.abs(point.z-r.z)<r.depth/2)
}
const atlasMaterials=new Map();
function masonry(style){
 if(atlasMaterials.has(style))return atlasMaterials.get(style);
 const r=random(841+style);
 const palette=['#885344','#68727c','#826e55','#405967','#ab987c','#594940'];
 const image=paint(768,512,(c,w,h)=>{
  c.fillStyle='#504940';c.fillRect(0,0,w,h);
  const tw=[96,192,128,64,256,96][style],th=[32,64,32,128,128,16][style];
  for(let j=0;j<h/th;j++)for(let i=-1;i<w/tw;i++){
   const x=(i+(j%2&&style<3?.5:0))*tw,y=j*th;
   c.fillStyle=palette[style];c.fillRect(x+1,y+1,tw-2,th-2);
   c.fillStyle='rgba(0,0,0,'+r()*.24+')';c.fillRect(x+1,y+1,tw-2,th-2);
   c.fillStyle='#fff4c931';c.fillRect(x+2,y+2,tw-4,2);
   c.fillStyle='#160f1085';c.fillRect(x,y+th-3,tw,3);
   for(let p=0;p<10;p++)c.fillRect(x+r()*tw,y+r()*th,r()*7,.6)
  }
  for(let j=0;j<320;j++){
   c.fillStyle='rgba(6,16,19,'+r()*.087+')';
   c.fillRect(r()*w,0,1+r()*12,r()*h)
  }
  noise(c,w,h,34)
 });
 const map=tex(image);
 const mat=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.146,roughness:.83});
 atlasMaterials.set(style,mat);return mat
}
function shopWindow(root,x,y,z,width,salt){
 const warm=salt%4===0;
 box(root,x,y,z,width+.18,1.96,.14,0x151f26);
 box(root,x,y,z+.08,width,1.79,.042,warm?lit(0xe1b07c):0x253d4a);
 for(const side of [-1,1])box(root,x+side*width*.31,y,z+.111,.048,1.82,.06,0x121a1e);
 box(root,x,y+.33,z+.126,width,.064,.043,gunmetal);
 box(root,x,y-1,z+.114,width+.31,.127,.35,0x818076);
 if(warm)for(let k=0;k<6;k++)box(root,x,y+.78-k*.11,z+.13,width,.028,.05,nylon)
}
function furnishRoom(room,inside){
 const {width:w,depth:d,type}=room;
 const accent=[0x5bb4a8,0x2d687b,0x8c5c32,0x3e4c39,0x786146,0x91503e,0x354552][type];
 const workX=-w/2+1.5;
 const station={x:room.x+workX,z:room.z+1.35};
 room.station=station;
 function fixture(x,z,width,depth,height,color){
  box(inside,x,height/2,z,width,height,depth,color);
  addObstacle(room.x+x,room.z+z,width,depth,height)
 }
 fixture(workX,1.35,1.6,2.4,.95,accent);
 box(inside,workX,.98,1.35,1.72,.1,2.52,edge);
 const kit=group(inside,workX,1.32,1.35);
 box(kit,0,0,0,.78,.59,.63,0x253237);
 box(kit,0,.15,0,.82,.055,.67,0x8ce3c6);
 label(kit,['+','RF','G','CAM','FILE','50','AMMO'][type],0,0,.325,.69,.36,'#98ffe1','#1c252b');
 room.beacon=glow(kit,.24,.25,.32,1.65,0x47eaba,.76);
 if(type===5){
  const menu=label(inside,'NINTH   •   1984',0,2.44,-d/2+.24,3.8,.74,'#ffb46e','#38201c');
  menu.position.x=-3.65;
  for(let k=0;k<8;k++){
   const shelfX=-w/2+.62;
   box(inside,shelfX,1.66+k*.16,1.5,.9,.024,2.75,0x76513b);
   for(let j=0;j<4;j++)cyl(inside,shelfX+.25,1.74+k*.16,.6+j*.57,.074,.134,0xe6dfc9)
  }
  for(const a of [-1,1]){
   const wainscot=box(inside,a*(w*.5-.16),.64,0,.053,1.28,d,0x542922);
   box(inside,wainscot.position.x,1.28,0,.12,.08,d,0x9c7550);
   for(let j=0;j<3;j++){
    const frame=box(inside,a*(w*.5-.19),2.26,(j-1)*3,.09,1.41,1.78,0x292321);
    box(inside,a*(w*.5-.254),2.26,frame.position.z,.055,1.22,1.54,j%2?0xa58057:0x8e5539);
    for(let k=0;k<8;k++)box(inside,a*(w*.5-.29),2.06,frame.position.z-.65+k*.18,.023,.22+.53*Math.cos(k*11)**2,.16,0x374346)
   }
  }
  for(let j=0;j<4;j++){
   const x=-2.6+j*1.72;
   between(inside,V(x,3.8,-1.7),V(x,2.93,-1.7),.015,ink);
   cyl(inside,x,2.91,-1.7,.12,.06,0x93542c);
   ball(inside,x,2.79,-1.7,.091,.143,.091,lit(0xffcf82));
   glow(inside,x,2.8,-1.7,1.86,0xff983c,.64)
  }
 }
 const side=w/2-1.42;
 const floor=box(inside,0,.031,0,w,.06,d,type===5?masonry(5):0x585956);
 floor.receiveShadow=true;
 for(let j=0;j<3;j++){
  const z=-d/2+1.85+j*(d-3.7)/2;
  if(type===0){
   fixture(side,z,2.2,1.18,.59,0x46746e);
   box(inside,side,.68,z,2.24,.19,1.17,0xe6e1d4);
   ball(inside,side+.71,.821,z,.34,.11,.44,0xd1dad8);
   cyl(inside,side-.98,1.01,z-.55,.033,2,edge)
  }else if(type===1||type===3){
   fixture(side,z,1.87,1.25,.84,gunmetal);
   cyl(inside,side,1.03,z,.06,.42,ink);
   box(inside,side,1.41,z,1.27,.76,.14,ink);
   for(let k=0;k<8;k++)box(inside,side-.28,1.69-k*.072,z+.075,.4+Math.sin(k*17)*.19,.022,.01,lit(0x7fccbe));
   box(inside,side-.11,.894,z+.36,.87,.055,.31,edge)
  }else if(type===5){
   fixture(side,z,1.82,1.23,.56,0x5d2924);
   box(inside,side+.71,.82,z,.36,.78,1.24,0x813735);
   cyl(inside,side-1.64,.63,z,.075,1.2,gunmetal);
   cyl(inside,side-1.64,1.15,z,.65,.085,0xbe8754);
   cyl(inside,side-1.64,1.29,z,.098,.21,0xe6dfcb)
  }else{
   fixture(side,z,1.9,1.16,2.24,0x383c3c);
   for(let k=0;k<4;k++){
    box(inside,side,.23+k*.54,z+.608,1.91,.073,.25,0x937765);
    for(let n=0;n<4;n++)box(inside,side-.69+n*.46,.5+k*.54,z+.66,.41,.437,.21,(k+n)%2?accent:0xb89c6d)
   }
  }
 }
 if(type===0){
  box(inside,-3,2.19,-d/2+.24,.33,1.44,.05,lit(0xe6523b));
  box(inside,-3,2.19,-d/2+.25,1.44,.33,.055,lit(0xe6523b))
 }
 for(const pos of [-1,1]){
  const z=pos*d*.27;
  cyl(inside,0,3.54,z,.027,.79,ink);
  cyl(inside,0,3.16,z,.42,.14,gunmetal);
  cyl(inside,0,3.06,z,.35,.08,lit(0xffe6ba));
  glow(inside,0,3,z,3.5,0xffd49a,.36)
 }
}
function buildRoom(room,plan){
 const {width:w,depth:d,type,storeys}=room;
 const shell=group(stage,room.x,0,room.z);
 const inside=group(stage,room.x,0,room.z);
 room.shell=shell;room.interior=inside;
 const distant=room.distant=group(stage,room.x,0,room.z);
 distant.visible=false;
 const style=(type+plan.style+mission.region*2)%6;
 const mat=masonry(style);
 const h=storeys*3.35+1.06;
 box(distant,0,h*.5,0,w,h,d,mat);
 box(distant,0,h+.1,0,w+.62,.25,d+.53,0x687078);
 for(const side of [-1,1])box(distant,0,1.57,side*(d/2+.03),3.29,3.14,.056,ink);
 bake(distant);distant.traverse(o=>{o.castShadow=false;o.receiveShadow=false});
 const frame=special.forest?0x554937:mission.region===2?0xcbd6d6:0x777777;
 function wallSegment(x,z,width,depth){
  box(shell,x,2,z,width,4,depth,mat);
  addObstacle(room.x+x,room.z+z,width,depth,4)
 }
 for(const s of [-1,1]){
  wallSegment(s*w/2,0,.31,d);
  for(const z of [-d/2,d/2])wallSegment(s*(w/4+.825),z,w/2-1.65,.32);
  box(shell,0,3.59,s*d/2,3.3,.82,.32,mat);
  for(let j=0;j<storeys-1;j++){
   const y=5.8+j*3.35;
   for(let a=-2;a<=2;a++)if(s===1)shopWindow(shell,a*w*.185,y,d/2+.02,w*.119,a+5*j+type);
   box(shell,0,y+1.61,s*d/2,w+.49,.18,.51,frame)
  }
 }
 if(h>4)box(shell,0,(h+4)/2,0,w,h-4,d,mat);
 box(shell,0,4.01,0,w+.36,.24,d+.38,frame);
 solids.push({x:room.x,z:room.z,w:w/2,d:d/2,h,bottom:3.88,roof:true});
 box(shell,0,h+.1,0,w+.62,.25,d+.53,frame);
 if(type===1||type===3){
  cyl(shell,-2,h+2,0,.078,4,gunmetal);
  for(let i=0;i<4;i++)box(shell,-2,h+2+i*.55,0,3.3-i*.52,.059,.067,edge);
  glow(shell,-2,h+4.1,0,2.1,0xff3112)
 }else if(type===2||type===6){
  for(const s of [-1,1])box(shell,0,h+.88,s*d*.255,w+1,.18,d*.58,steel).rotation.x=.32*s
 }else{
  box(shell,2,h+.79,0,3,1.45,3.3,steel);
  for(let j=0;j<4;j++)box(shell,2,h+.41+j*.23,1.66,2.3,.094,.1,ink)
 }
 const shade=['#2f6d69','#314c64','#8b492a','#3e593f','#795330','#962c23','#2b4952'][type];
 const z=d/2;
 for(const side of [-1,1]){
  shopWindow(shell,side*w*.313,1.82,z+.23,w*.275,type+room.index);
  box(shell,side*(w*.5-.25),2,z+.23,.34,4.12,.54,frame);
  box(shell,side*(w*.5-.25),.46,z+.24,.56,.94,.71,gunmetal);
  box(shell,side*1.67,1.58,z+.16,.17,3.16,.22,gunmetal);
  cyl(shell,side*1.97,2.84,z+.32,.105,.48,lit(0xffcd86));
  glow(shell,side*1.97,2.84,z+.5,2.5,0xffb76a,.65)
 }
 const sign=venues[type][0];
 label(shell,sign,0,3.65,z+.26,5.1,1.03,'#ffecbc',shade);
 label(shell,sign,0,3.52,-z-.19,4.61,.91,'#ffecbc',shade).rotation.y=pi;
 for(let j=0;j<18;j++){
  const color=(type===5&&j%2)?0xc3b7a3:parseInt(shade.slice(1),16);
  box(shell,((j+.5)/18-.5)*w,3.04,z+.79,w/18+.012,.082,1.59,color).rotation.x=.17
 }
 streetElevation(shell,room,plan,h);
 furnishRoom(room,inside);
 bake(shell);bake(inside)
}
function districtScenery(p){
 const plan=special.district;
 const r=random(plan.id+88);
 for(const room of plan.rooms)buildRoom(room,plan);
 special.localLight=new T.PointLight(0xffc383,0,10,1.65);
 stage.add(special.localLight);
 for(let side of [-1,1]){
  box(p,side*65.6,1.8,0,1.5,3.6,155,wall);
  if(special.course){boundaryTunnel(p,side);continue}
  box(p,0,1.8,side*77.5,134,3.6,1.4,wall);
  for(let j=-3;j<=3;j++){
   const x=side*25.8,z=j*21;
   if(!special.forest)streetLamp(p,x,z,-side);
   if(j===0||j===2)continue;
   const wx=side*(53+Math.floor(r()*4));
   if(dist({x:wx,z},plan.exit)>7){
    const object=group(stage,wx,0,z);
    if(special.forest)fieldTruck(object,0,0);
    else if(mission.region===1)container(object,0,0,4.45,3,8.5,red);
    else truck(object,0,0);
    const cargo=!special.forest&&mission.region===1;
    addObstacle(wx,z,cargo?4.45:2.33,cargo?8.5:4.5,cargo?3:2);
    bake(object)
   }
  }
  if(!special.forest)for(let j=-8;j<=8;j++){
   const z=j*8;
   box(p,side*23.4,.029,z,.1,.019,3.61,0xbfb8a7);
   box(p,side*28.7,.04,z,.2,.08,7.99,0x706f69);
   const pole=side*62;
   if(j%2===0){
    cyl(p,pole,4.2,z,.085,8.4,edge);
    between(p,V(pole,8,z),V(pole,7,z+8),.027,ink);
    between(p,V(pole,7,z+8),V(pole,8,z+16),.027,ink)
   }
  }
 }
 if(!special.course)for(const [x,z] of [[-25,33],[25,-27],[-23,-44],[29,40]]){
  if(mini==='siege'||plan.id===0&&x>0)continue;
  if(dist(plan.exit,{x,z})>6)spawnGuard(x,z,false)
 }
 const exit=group(stage,plan.exit.x,0,plan.exit.z);
 for(let i of [-1,1]){
  box(exit,i*1.45,1.6,0,.13,3.2,.13,gunmetal);
  glow(exit,i*1.45,2.89,0,2.8,0x52e7a5)
 }
 label(exit,'EXIT',0,3.06,0,2.91,.61,'#94fad7','#14362e');
 if(plan.id===0||mini==='siege')return;
 const room=plan.rooms[plan.primary];
 spawnGuard(room.x+2.1,room.z-1.8,false)
}
function roomAction(){
 const room=roomAt(player);
 if(!room||special.flags['room'+room.index]||dist(room.station,player)>3.15)return;
 special.flags['room'+room.index]=true;
 const kind=room.type;
 if(kind===0){player.hp=100;player.med+=2}
 if(kind===1)special.flags.scan=true;
 if(kind===2){player.frag+=3;player.fog+=3}
 if(kind===3){special.flags.dark=true;syncFlags();guards.forEach(g=>{g.search=0;g.detect=0})}
 if(kind===4){special.flags.evidence=true;if(archive)archive.o.visible=true;player.shield+=15}
 if(kind===5)player.shield+=50;
 if(kind===6)for(const id of save.owned)ammo[id][1]=weapons[id].res;
 tell('✓ '+L(venues[kind][3],venues[kind][4]),2.5);
 checkpoint()
}
function updateDistrict(){
 const rooms=special.district?.rooms;
 if(!rooms)return;
 for(const room of rooms){
  const range=dist(player,room);
  const detailed=range<[37,48,59][settings.quality]*Math.max(.83,resolution);
  const showing=range<30||Math.cos(relative(room))>-.57;
  room.shell.visible=detailed&&showing;
  room.distant.visible=!detailed&&showing;
  room.interior.visible=range<27;
  room.beacon.visible=!special.flags['room'+room.index]
 }
 const room=roomAt(player);
 const light=special.localLight;
 light.intensity=mix(light.intensity,room&&!special.flags.dark?23:0,.14);
 if(!room)return;
 light.position.set(room.x,2.92,room.z+1.6);
 light.color.setHex(room.type===5?0xffab5c:room.type===0?0xb6edff:0xffe6c6);
 const name=venues[room.type];
 const available=!special.flags['room'+room.index];
 $('tip').innerHTML=L(name[1],name[2])+' · '+(available?tag('KeyY')+' '+L(name[3],name[4])+' · '+digits(Math.ceil(dist(room.station,player)))+L(' m',' متر'):'✓');
}
