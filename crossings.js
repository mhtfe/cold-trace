'use strict';
// A district's landmarks are placed before loose cover. Keep the two entrances
// of every building, optional objectives and the approaches to the stairs clear.
function elevateRelay(road){
 if(mini||special.boulevard||!['D','H','S'].includes(mission.type))return;
 const n=road.points[mission.type==='H'?1:mission.type==='S'?0:road.id%3];
 if(!n||n.room!=null)return;
 for(const u of [n.x,road.axis(n.z),2*road.axis(n.z)-n.x]){
  if(!fitsStreet(u,n.z+2.7,4.64,10.15,1.14,n))continue;
  n.x=u;n.y=2.4;
  special.deck={x:u,z:n.z};
  for(let dz=-1;dz<=7;dz+=2)road.reserved.push({x:u,z:n.z+dz,stair:true});
  break
 }
}
function coveredCrossing(p,x,z,w,d,kind){
 const roof=group(p,x,0,z),market=kind==='m',train=kind==='r';
 const h=market?5.72:train?7.46:8.61;
 const beam=train?0x273c3e:market?0x614534:0x824636;
 const metal=coldSteel();
 for(const sign of [-1,1]){
  const u=sign*w;
  box(roof,u,h,0,.24,.31,d,beam);
  for(const a of [-1,1]){
   const v=a*(d*.5-.31);
   if(!fitsStreet(x+u,z+v,.53,.58,.94))continue;
   box(roof,u,h*.5,v,.26,h,.27,beam);
   box(roof,u,.47,v,.51,.94,.52,cement());
   between(roof,V(u,h-1.6,v),V(u-sign*1.52,h,v),.099,beam);
   addObstacle(x+u,z+v,.46,.47,h)
  }
  for(let j=0;j<4;j++){
   const v=d*((j+.5)/4-.5);
   const fabric=[0x903c2e,0xbda577,0x405655,0xaf6447];
   const mat=market?fabric[(j+special.i)%4]:j===2?0x435463:metal;
   const panel=box(roof,u*.5,h+.83,v,Math.hypot(w,1.5)+.19,.12,d/4+.014,mat);
   panel.rotation.z=-sign*Math.atan2(1.5,w);
   if(market){
    box(roof,u,h-.23,v,.081,.56,d/4,mat);
    for(let i=0;i<5;i++)box(roof,u,h-.6,v+(i-2)*d/20,.067,.25,.08,mat)
   }
  }
  box(roof,u*.52,h-.21,0,.13,.09,d-.62,lit(market?0xffad59:0xe9e1bc))
 }
 for(let j=0;j<5;j++){
  const v=(j-2)*(d-.48)*.25;
  box(roof,0,h,v,2*w,.146,.12,beam);
  for(const s of [-1,1])between(roof,V(s*w,h,v),V(0,h+1.5,v),.099,beam);
  if(market){
   cyl(roof,0,h-.51,v,.027,1.12,metal);
   ball(roof,0,h-1.1,v,.19,.28,.19,lit(0xffcb70));glow(roof,0,h-1.28,v,2.88,0xff9733,.65)
  }else for(let k=-3;k<=3;k++){
   const u=w*k*.25;
   box(roof,u,h+.75*(1-Math.abs(k)*.25),v,.067,1.5*(1-Math.abs(k)*.25),.061,beam)
  }
 }
 if(train){
  const front=d/2;
  for(let s of [-1,1]){
   box(roof,2.97*s,h-.44,front,.049,1.02,.049,ink);
   label(roof,'PLATFORM    '+(s>0?'02':'01'),2.97*s,h-1.02,front,3.55,.687,'#ffdea0','#162926')
  }
  cyl(roof,0,h-.42,front,.85,.23,ink).rotation.x=pi/2;
  cyl(roof,0,h-.42,front+.129,.784,.04,lit(0xc9bd97)).rotation.x=pi/2;
  for(let k=0;k<12;k++){
   const a=k*pi/6;
   box(roof,.68*Math.sin(a),h-.42+.68*Math.cos(a),front+.158,.05,.128,.03,ink).rotation.z=-a
  }
  const [hours,minutes]=mission.time.split(':').map(Number);
  for(const [angle,l] of [[hours/6+minutes/360,.424],[minutes/30,.655]]){
   const a=pi*angle;
   box(roof,.5*l*Math.sin(a),h-.42+.5*l*Math.cos(a),front+.181,.061,l,.039,ink).rotation.z=-a
  }
 }
 solids.push({x,z,w,d:d/2,h:h+1.45,bottom:h-.22,roof:true,shelter:true})
}
function freightPortal(p,x,z,w,loaded){
 const g=group(p,x,0,z),metal=streetSkin('crane',0xb2542a,'sheet');
 const h=loaded?13.78:11.42;
 for(let s of [-1,1]){
  const u=w*s;
  if(fitsStreet(x+u,z,1.7,5.02,1.36)){
   for(let a of [-1,1]){
    between(g,V(u,0,a*2.15),V(u*.8,h,a*.78),.39,metal);
    box(g,u,.63,a*1.68,1.21,1.27,1.46,gunmetal);
    cyl(g,u+s*.58,.54,1.72*a,.46,.26,ink).rotation.z=pi/2;
    box(g,u,1.46,a*1.89,1.37,.17,1.72,0xe89c41)
   }
   for(let j=0;j<6;j++){
    const a=1-2*(j%2),f=j/6,q=(j+1)/6;
    between(g,V(u*(1-.2*f),h*f,a*(2.15-1.37*f)),V(u*(1-.2*q),h*q,-a*(2.15-1.37*q)),.117,metal)
   }
   addObstacle(x+u,z,1.34,4.95,2.7)
  }else{
   // Anchor a crossbeam above the adjacent roofs when a footing cannot fit.
   box(g,u*1.45,h-.32,0,w*1.23,.7,1.29,metal)
  }
  for(let a of [-1,1]){
   box(g,0,h+.66*a,s*.81,w*2.76,.26,.33,metal);
   for(let j=-7;j<7;j++){
    const u=j*w*.194;
    between(g,V(u,h+a*.66,s*.81),V(u+w*.097,h-a*.66,s*.81),.061,metal)
   }
  }
  box(g,u*.83,h+1.06,0,.26,.32,.32,lit(0xff5422));
  glow(g,u*.83,h+1.18,0,2.14,0xff6844)
 }
 const side=special.i%2?1:-1;
 box(g,side*w*.58,h-1.36,0,2.17,2.3,2.81,metal);
 box(g,side*w*.58,h-1.17,1.416,1.88,1.05,.119,0x243740);
 label(g,'RK     /     '+pad(special.i+1),0,h,.915,4.65,.86,'#fff0c8','#6c331a');
 for(const s of [-1,1])for(const a of [-1,1])cyl(g,s*2.23,h-2.15,a, .038,4.4,ink);
 box(g,0,h-4.37,0,5.38,.33,2.56,0xc18932);
 if(loaded){
  container(group(g,0,h-6.86,0),0,0,5.23,2.31,2.41,red);
  solids.push({x,z,w:2.63,d:1.28,h:h-4.5,bottom:h-6.86,roof:true})
 }
}

// Power and cable-car routes follow the bends of their own road.
function overheadLine(p,road,cable){
 const spans=[],side=road.id%2?-1:1,metal=coldSteel();
 for(const z of [55,29,0,-29,-55]){
  const h=cable?13.72+(.23*(55-z)):14.8;
  const x=road.axis(z)+side*(road.half+1.23);
  const u=[0,2.4,-2.35,4.52,-4.58].map(d=>x+side*d).find(q=>fitsStreet(q,z,2.25,2.22,1.12));
  if(u==null)continue;
  const g=group(p,u,0,z);
  if(cable){
   cyl(g,0,h*.5,0,.389,h,metal);
   for(const a of [-1,1]){
    between(g,V(0,h-2.95,0),V(a*3.1,h,0),.122,metal);
    for(let i=0;i<4;i++)cyl(g,a*3.13,h-.32,i*.4-.6,.19,.155,ink).rotation.z=pi/2
   }
   box(g,0,h,0,7.48,.5,.5,0xc35726)
  }else{
   for(let a of [-1,1])for(let b of [-1,1]){
    between(g,V(a,0,b),V(a*.26,h,b*.26),.086,edge);
    for(let i=0;i<8;i++){
     const v=i/8,t=(i+1)/8;
     between(g,V(a*(1-.74*v),h*v,b*(1-.74*v)),V(-a*(1-.74*t),h*t,b*(1-.74*t)),.041,edge)
    }
   }
   for(let i=0;i<3;i++){
    box(g,0,h-i*1.6,0,7.1,.139,.23,metal);
    for(let a of [-1,1])for(let j=0;j<4;j++)cyl(g,a*3.11,h-i*1.6-j*.109,0,.126,.081,0x35473d)
   }
  }
  box(g,0,.43,0,2.21,.86,2.18,cement());
  addObstacle(u,z,2.16,2.16,h);
  spans.push({x:u,y:h-.33,z})
 }
 for(let k=1;k<spans.length;k++){
  const a=spans[k-1],b=spans[k];
  for(const s of [-1,1]){
   const at=f=>V(mix(a.x,b.x,f)+3.1*s,mix(a.y,b.y,f)-Math.sin(f*pi)*(cable?.83:1.55),mix(a.z,b.z,f));
   for(let j=0;j<6;j++){
    const u=at(j/6),v=at((j+1)/6);
    between(p,u,v,cable?.048:.028,ink);
    if(!cable)for(let q=1;q<=2;q++)between(p,u.clone().add(V(0,-1.6*q,0)),v.clone().add(V(0,-1.6*q,0)),.025,ink)
   }
   if(!cable||s*side!==(k%2?1:-1))continue;
   const pos=at(.43),cab=group(p,pos.x,pos.y,pos.z);
   cab.rotation.y=Math.atan2(a.x-b.x,a.z-b.z);
   cyl(cab,0,-1,0,.086,2,ink);
   box(cab,0,-3.3,0,2.31,2.54,2.72,0x8c3323);
   box(cab,0,-2.91,0,2.36,1.11,2.78,0x192b35);
   box(cab,0,-2,0,2.61,.17,3.01,snow);
   for(let sign of [-1,1])for(let j=-1;j<2;j++)box(cab,1.166*sign,-2.91,1.369*j,.133,1.15,.122,0xb05b39);
   label(cab,pad(road.id+1),0,-3.99,1.37,.64,.393,'#f2dfbc','#7c3023')
  }
 }
}
function serviceRack(p,x,z,w){
 const frame=group(p,x,0,z),metal=coldSteel();
 for(let side of [-1,1]){
  const u=side*w;
  if(fitsStreet(x+u,z,1.14,3.16,1.27)){
   for(let s of [-1,1])box(frame,u,3.02,1.24*s,.34,6.04,.34,metal);
   for(let j=0;j<4;j++)between(frame,V(u,1.5*j,1.24),V(u,1.5*j+1.5,-1.24),.076,0xa55733);
   box(frame,u,.44,0,1.09,.88,3.08,cement());addObstacle(x+u,z,1.04,3.04,6.05)
  }
  box(frame,0,6.06,side*1.28,w*2.9,.26,.25,metal)
 }
 for(let j=-1;j<=1;j++){
  const h=j+6.97;
  between(frame,V(-w*1.44,h,0),V(w*1.44,h,0),.422,j?0x914827:metal);
  for(let k=-3;k<=3;k++){
   cyl(frame,k*w*.45,h,0,.471,.205,ink).rotation.z=pi/2;
   cyl(frame,k*w*.45+.06,h,0,.49,.038,0xd18d35).rotation.z=pi/2
  }
 }
 solids.push({x,z,w:w*1.44,d:1.36,h:8.43,bottom:5.54,roof:true})
}
function receiver(p,x,z){
 const bowl=woodlandAsset('dish',()=>new T.LatheGeometry(
  Array.from({length:10},(_,i)=>new T.Vector2(i*.52,.021*i*i)),32));
 const porcelain=woodlandAsset('dishGlaze',()=>new T.MeshStandardMaterial({color:0xb8c6ce,side:T.DoubleSide,roughness:.66}));
 const g=group(p,x,0,z);
 cyl(g,0,4.47,0,1.14,8.94,coldSteel());
 for(let j=0;j<3;j++)cyl(g,0,3.25+j*1.8,0,1.33,.24,0xbe562a);
 const head=group(g,0,8.78,0);head.rotation.set(1.05,0,x<0?-.47:.47);
 mesh(head,bowl,porcelain,0,0,0,1,1,1);
 for(let i=0;i<12;i++){
  const a=i*pi/6;
  between(head,V(.23,-.33,0),V(4.66*Math.sin(a),1.69,4.66*Math.cos(a)),.067,edge);
  if(i%3===0)between(head,V(0,4.62,0),V(4.5*Math.sin(a),1.61,4.5*Math.cos(a)),.043,gunmetal)
 }
 cyl(head,0,4.69,0,.42,.76,0xb84625);addObstacle(x,z,2.44,2.44,8.9)
}
// These islands physically split the street into two walkable lanes.
function refugeIsland(p,road){
 const {axis,id,kind}=road;
 for(const z of [38,11,-14,-32]){
  const x=axis(z);
  if(!fitsStreet(x,z,3.44,6.6,1.72)||Math.max(Math.abs(axis(z-3)-x),Math.abs(axis(z+3)-x))>2.91)continue;
  box(p,x,.15,z,3.35,.3,6.5,cement());
  if(kind==='g'){
   const bunker=group(p,x,.3,z);
   for(let a of [-1,1])for(let b of [-1,1])cyl(bunker,1.41*a,1.45,2.89*b,.082,2.9,gunmetal);
   box(bunker,0,2.85,0,3.64,.18,6.56,cloth);
   for(let k=0;k<4;k++)for(let j=-1;j<=1;j++)for(let s of [-1,1]){
    ball(bunker,j*1.08+(k%2?.13:-.13),.128+k*.236,s*2.75,.65,.176,.392,k%2?0x6a6149:0x544d37)
   }
   for(let a of [-1,1])box(bunker,1.42*a,.53,0,.32,1.06,5.51,cloth);
   addObstacle(x,z,3.35,6.5,1.38)
  }else{
   const block=group(p,x,.3,z),m=kind==='a'?cement():coldSteel();
   box(block,0,1.38,0,2.94,2.76,5.85,m);
   for(const s of [-1,1]){
    box(block,s*1.471,1.71,0,.036,.96,4.96,0x1e2c32);
    for(let j=-2;j<=2;j++)box(block,s*1.51,1.71,j,.072,1,.053,edge)
   }
   box(block,0,2.9,0,3.88,.3,6.49,gunmetal);
   label(block,kind==='a'?'CIVIC  /  '+pad(id+1):'SECURITY',0,2.35,2.95,2.46,.536);
   for(let a of [-1,1])box(block,a*.67,1.49,2.96,1.12,.91,.05,0x2a3943);
   addObstacle(x,z,3.37,6.49,3.3)
  }
  road.island={x,z};return
 }
}
function landmarkSet(p,road){
 const {id,kind,axis,half}=road;
 elevateRelay(road);
 const z=[36,31,42][id%3];
 if('mrw'.includes(kind)){
  for(const depth of [z,-(id%2?27:4)]){
   coveredCrossing(p,axis(depth),depth,half-.33,kind==='m'?9:13,kind)
  }
 }
 if('kd'.includes(kind)){
  freightPortal(p,axis(z),z,half+1.2,kind==='k');
  freightPortal(p,axis(-22),-22,half+2.42,kind==='d')
 }
 if(kind==='f')for(const v of [z,2,-33])serviceRack(p,axis(v),v,half-.46);
 if('pnt'.includes(kind))overheadLine(p,road,kind==='n');
 if('aguc'.includes(kind))refugeIsland(p,road);
 if(kind==='o')for(let j=0;j<3;j++){
  const v=45-41*j,x=axis(v)+(j%2?1:-1)*(half-2.62);
  if(fitsStreet(x,v,3,3,2))receiver(p,x,v)
 }
}

// The matching tunnel is seen first looking forward at departure and then
// behind the player after entering the adjacent district.
function boundaryTunnel(p,direction){
 const out=direction<0;
 const x=out?special.district.exit.x:special.course.start.x;
 const nameIndex=special.i+(out?1:0);
 const theme=Math.floor(nameIndex/30);
 const finish=theme===1?coldSteel():cement();
 const trim=theme===0?0x4d5656:theme===1?0x994631:0x415061;
 const wallZ=direction*77.5;
 for(const s of [-1,1]){
  const width=67-s*x-4.1;
  box(p,x+s*(4.1+width*.5),1.8,wallZ,width,3.6,1.4,wall)
 }
 const g=group(p,x,0,wallZ);
 if(!out)g.rotation.y=pi;
 box(g,0,-.116,-10,8.35,.2,25,road);
 box(g,0,5.78,-10,9.52,.57,25,finish);
 box(g,0,2.77,-22.3,8.32,5.63,.18,lit(0x090d11));
 for(const side of [-1,1]){
  const a=side*4.38;
  box(g,a,2.88,-10,.59,5.76,25,finish);
  box(g,side*3.59,.015,-10,.102,.017,24,0xbe9d58);
  for(let j=0;j<7;j++){
   const u=1.84-j*3.55;
   box(g,a,2.96,u,.96,5.92,.37,trim);
   box(g,side*1.28,.013,u,.098,.017,1.66,0xe1d6b8);
   box(g,side*1.43,5.15,u,.96,.04,.32,lit(j<4?0xffbc68:0x69462f));
   if(j<3)glow(g,side*1.43,5.04,u,2.62,0xff9638,.64);
   box(g,side*3.84,.85,u,.117,.52,.25,lit(0xf6a744));
   if(side<0)box(g,0,5.4,u,9.06,.36,.38,trim)
  }
  for(const y of [.7,1.17,4.14])box(g,side*3.94,y,-10,.084,.085,24,gunmetal);
  box(g,a*1.3,3.11,1.35,2.46,6.21,2.19,finish);
  for(let j=0;j<7;j++)box(g,side*4.49,.4+j*.38,2.51,.79,.33,.138,j%2?ink:0xd08c38);
  if(theme===1){
   for(let j=0;j<2;j++)container(group(g,0,2.86*j,0),side*8.59,-3,3.06,2.85,8.64,j?red:steel)
  }
 }
 box(g,0,5.97,1.67,14.4,1.08,1.58,finish);
 for(let j=0;j<3;j++)box(g,0,5.72+j*.25,2.49,14.21,.102,.098,trim);
 if(theme===2)box(g,0,6.57,1.7,14.62,.24,1.82,snow);
 if(theme===0){
  box(g,0,10.96,-2.61,13.07,8.86,8.04,avenueWindows(nameIndex%4));
  box(g,0,15.46,-2.61,13.61,.3,8.62,finish)
 }
}
