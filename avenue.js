'use strict';
// Urban scenery. Reusable materials and geometry are shared by all districts.
function streetSkin(id,color,type='stone'){
 return woodlandAsset('street'+id,()=>weatheredSurface(color,type))
}
function cement(){
 return woodlandAsset('weatheredConcrete',()=>{
  const r=random(162),canvas=paint(512,512,(c,w,h)=>{
   const n=terrainNoise(w,315,[[5,4,43],[13,13,35],[35,28,30],[101,73,28],[210,215,36],[390,420,38]]);
   const wear=terrainNoise(w,871,[[41,3,32],[130,18,42],[270,6,33]]);
   const im=c.createImageData(w,h);
   for(let i=0;i<n.length;i++){
    const d=n[i]+wear[i]*.72+r()*33-18;
    const grit=clamp(2*(d+30),-74,0);
    for(let k=0;k<3;k++)im.data[i*4+k]=[153,145,132][k]+d+grit;
    im.data[i*4+3]=255
   }
   c.putImageData(im,0,0);
   for(let j=0;j<90;j++){
    const x=r()*w,y=r()*h;
    c.lineWidth=r()*2;c.strokeStyle='#19150f5f';c.beginPath();c.moveTo(x,y);
    for(let k=0;k<9;k++)c.lineTo(x+k*2+r()*6,y+k*3+r()*8);c.stroke()
   }
  });
  return new T.MeshStandardMaterial({map:tex(canvas),normalMap:reliefMap(canvas,.009),roughness:.86})
 })
}
function roadBlock(p,x,z){
 const geo=woodlandAsset('trafficDivider',()=>{
  const shape=new T.Shape();
  const edge=[[-.36,0],[-.36,.22],[-.156,.57],[-.126,1.04],[.126,1.04],[.156,.57],[.36,.22],[.36,0]];
  edge.forEach(([u,v],k)=>k?shape.lineTo(u,v):shape.moveTo(u,v));shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:3.18,bevelSegments:1,bevelThickness:.018,bevelSize:.014});
  g.translate(0,0,-1.59);g.rotateY(pi/2);
  return g
 });
 mesh(p,geo,cement(),x,0,z,1,1,1);
 for(const d of [-1,1]){
  box(p,x+d*1.04,.82,z,.205,.424,.328,0x964d27).rotation.z=.34;
  box(p,x+d*1.12,1.045,z,.118,.023,.184,edge)
 }
}
function flyover(p,x,z,industrial=false){
 const bridge=group(p,x,0,z),base=industrial?coldSteel():cement();
 const width=industrial?4.8:9.6;
 box(bridge,0,5.73,0,63,.56,width,base);
 for(const s of [-1,1]){
  box(bridge,0,5.24,s*(width*.5-.63),63,.68,.78,base);
  box(bridge,0,6.21,s*(width*.5-.12),63,.48,.28,base);
  for(const a of [-1,1])box(bridge,0,6.85+.206*a,s*(width*.5-.12),63,.076,.087,ink);
  for(let i=-20;i<=20;i++)box(bridge,i*1.54,6.68,s*(width*.5-.12),.071,.81,.063,gunmetal);
  for(const dist of [10.5,23.5]){
   const u=dist*s;
   if(special.course&&!fitsStreet(x+u,z,1.6,width-2.3))continue;
   box(bridge,u,2.52,0,1.48,5.04,width-2.36,base);
   box(bridge,u,4.87,0,2.76,.83,width-.62,base);
   box(bridge,u,.36,0,1.77,.72,width-1.96,base);
   addObstacle(x+u,z,1.6,width-2.19,5.1)
  }
  for(const u of [-21,-7,7,21]){
   box(bridge,u,5.38,s*1.51,1.36,.076,.187,lit(0xffbf79));
   if(s===1)glow(bridge,u,5.2,1.5,3.8,0xff9832,.73)
  }
 }
 solids.push({x,z,w:31.5,d:width/2,h:6.1,bottom:4.89,roof:true,shelter:true});
 if(industrial){
  for(const side of [-1,1])between(bridge,V(-31,6.86,side),V(31,6.86,side),.51,side>0?0x9d4827:0x696b66)
 }else{
  for(const a of [-1,1]){
   const u=5.3+a*3.48;
   if(special.boulevard)roadSign(bridge,u,6.18,4.94,a<0);
   else label(bridge,a<0?'↑   '+itinerary[special.i].names[0].toUpperCase():'↗   '+itinerary[special.i+1].names[0].toUpperCase(),u,6.33,4.94,6.67,1.49,'#eee8d2','#344e50')
  }
  for(const a of [-1,1])cyl(bridge,5.3+a*6.66,5.78,4.83,.078,4.22,gunmetal)
 }
}
function roadSign(p,x,y,z,left){
 const map=woodlandAsset('sign'+left,()=>{
  const canvas=paint(640,216,(c,w,h)=>{
   c.fillStyle='#153e34';c.fillRect(0,0,w,h);c.strokeStyle='#b9ccba';c.lineWidth=6;c.strokeRect(6,6,w-12,h-12);
   c.fillStyle='#edf4da';c.textAlign='right';c.direction='rtl';c.font='bold 54px Tahoma';
   c.fillText(left?'میدان کاج':'بلوار میلاد',495,89);
   c.font='bold 39px Arial';c.direction='ltr';c.fillText(left?'Pine Square':'Milad Blvd',495,165);
   c.font='bold 110px Arial';c.fillText(left?'↖':'↑',611,138);
   const r=random(115);
   for(let i=0;i<1900;i++){c.fillStyle='#11161032';c.fillRect(r()*w,r()*h,2,r()**4*47)}
  });
  return new T.MeshStandardMaterial({map:tex(canvas),roughness:.66,emissive:0x101210})
 });
 box(p,x,y,z,6.8,2.27,.14,ink);face(p,x,y,z+.077,6.64,2.18,map)
}
function avenueWindows(salt){
 return woodlandAsset('towerFace'+salt,()=>{
  const w=768,h=1024,r=random(613+salt);
  const c=paint(w,h,c=>{
   const base=['#aea08f','#a09992','#938376','#958b7e'][salt];
   c.fillStyle=base;c.fillRect(0,0,w,h);
   const brick=cement().map.image;
   c.globalAlpha=.6;c.drawImage(brick,0,0,w,h);c.globalAlpha=1;
   for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=96*i,y=128*j;
    c.fillStyle='#1919197d';c.fillRect(x,y,1.6,128);c.fillRect(x,y,96,2);
    c.fillStyle='#eee2ca5a';c.fillRect(x+2,y,1.7,128);c.fillRect(x,y+3,96,1.5);
    c.fillStyle='rgba(20,12,10,'+r()*.24+')';c.fillRect(x,y,96,128);
    if((i===3||i===7)&&salt===1)continue;
    const paneH=salt%2?70:82,paneW=salt===2?84:70;
    const left=x+(96-paneW)/2,top=y+18;
    const run=c.createLinearGradient(0,y+92,0,y+143);
    run.addColorStop(0,'#1c130e94');run.addColorStop(1,'#2b241b00');
    c.fillStyle=run;c.fillRect(left,y+90,paneW,58);
    c.fillStyle='#211d1a';c.fillRect(left-3,top-5,paneW+5,paneH+9);
    const glass=c.createLinearGradient(x,y,x+40,y+100);
    const litUp=r()<.077;
    glass.addColorStop(0,litUp?'#806a40':j<5?'#3e4c5a':'#252b33');glass.addColorStop(1,litUp?'#ffc676':'#161a1c');
    c.fillStyle=glass;c.fillRect(left+2,top,paneW-4,paneH-2);
    c.fillStyle='#00000062';c.fillRect(left,top,paneW,8);c.fillRect(left,top,7,paneH);
    c.fillStyle=r()<.52?'#191a1c92':'#c3b59856';c.fillRect(left+3,top+2,paneW*.45,12+r()*51);
    for(let k=0;k<3;k++){
     c.fillStyle='#171715a6';c.fillRect(left+1,top+4+k*6,paneW,1.26)
    }
    c.fillStyle='#575044';c.fillRect(x+46,top,3,paneH);c.fillRect(left,top+26,paneW,2);
    c.fillStyle='#d3c6b3';c.fillRect(left-5,top+paneH+2,paneW+10,3);
    if(r()<.22){
     c.fillStyle='#211e1a';c.fillRect(left+29,y+99,40,22);
     c.fillStyle='#827a6b';c.fillRect(left+28,y+96,41,20);
     c.fillStyle='#272722';c.beginPath();c.arc(left+39,y+106,8,0,pi*2);c.fill()
    }
   }
   for(let i=0;i<4800;i++){c.fillStyle=r()>.5?'#0606081b':'#ffc9810a';c.fillRect(r()*w,r()*h,r()*6,1+r()**4*152)}
  });
  const map=tex(c);
  return new T.MeshStandardMaterial({map,normalMap:reliefMap(c,.008),roughness:.79})
 })
}
function civicBanner(large){
 return woodlandAsset('tricolor'+large,()=>{
  const canvas=paint(384,896,(c,w,h)=>{
   const cloth=cement().map.image;
   for(let j=0;j<3;j++){
    c.fillStyle=['#206145','#e0decf','#a32f29'][j];c.fillRect(0,j*h/3,w,h/3+1)
   }
   c.fillStyle='#aa2726';c.textAlign='center';c.font='245px "Segoe UI Symbol",Arial';
   c.fillText('☫',w/2,529,286);
   for(let y of [281,595])for(let j=0;j<20;j++){
    c.fillStyle='#d4cbae';c.fillRect(j*20,y,15,4);c.fillRect(j*20,y,4,13);c.fillRect(j*20+8,y+7,4,11)
   }
   c.globalCompositeOperation='multiply';c.globalAlpha=.61;c.drawImage(cloth,0,0,w,h);
   for(let j=0;j<w;j++){c.fillStyle='rgba(0,0,0,'+(.24*Math.sin(j/44)**2)+')';c.fillRect(j,0,1,h)}
  });
  return new T.MeshStandardMaterial({map:tex(canvas),side:T.DoubleSide,roughness:.86})
 })
}
function cityBlock(p,x,z,w,d,h,side,id){
 const g=group(p,x,0,z),stone=cement(),concrete=0x655f59;
 box(g,0,h/2,0,w,h,d,avenueWindows(id%4));
 for(const y of [.34,3.96,h-1.1,h+.08]){
  box(g,0,y,0,w+.36,y<1?.64:.23,d+.36,stone)
 }
 box(g,0,h+1.05,0,w*.45,2.1,d*.56,concrete);
 for(let j=-2;j<=2;j++){
  const u=j*d*.193;
  box(g,-side*(w*.5+.081),h/2,u,.34,h,.36,stone);
  if(j===0||j===2)box(g,j*.194*w,h/2,d/2+.065,.26,h,.22,concrete)
 }
 for(let j=0;j<4;j++)box(g,-side*(w/2+.088),1.96,(j-1.5)*d*.23,.21,3.43,d*.189,id%2?coldSteel():steel);
 if(id%2){
  cyl(g,0,h+3.46,0,.071,4.77,ink);
  for(let j=0;j<4;j++)box(g,0,h+4.66-.51*j,0,2-.28*j,.08,.063,gunmetal)
 }
 if(id%3!==1){
  const front=face(g,-side*(w/2+.44),h*.55,d*.235,4.29,Math.min(11,h*.52),civicBanner(true));
  front.rotation.y=-side*pi/2
 }
 for(const s of [-1,1]){
  const off=s*.37*w;
  cyl(g,off,h*.51,d*.5+.22,.101,h*1.02,concrete);
  for(let j=0;j<4;j++)box(g,off,h*(.12+j*.23),d*.5+.2,.32,.15,.38,ink)
 }
}
function communicationTower(p,x,z){
 // The shaft, observation decks and antenna all have real parallax.
 const tower=group(p,x,0,z);
 const bright=special.golden;
 const metal=woodlandAsset('mast'+bright,()=>new T.MeshStandardMaterial({color:bright?0x9d9186:0x637687,emissive:bright?0x594e48:0x252f3b,fog:false}));
 const band=woodlandAsset('mastGlass'+bright,()=>new T.MeshStandardMaterial({color:0x243140,emissive:bright?0x423e41:0x212b39,fog:false}));
 const geo=woodlandAsset('spire',()=>{
  const profile=[[6.1,0],[4.3,18],[2.28,84],[3.3,86],[6.58,90],[9.1,93],[9.1,95.3],[6.7,98],[5.3,100],[2.68,102.2],[1,103.3],[.78,112.3],[.099,127]];
  return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),36)
 });
 mesh(tower,geo,metal,0,0,0,1,1,1);
 for(const [y,r,d] of [[89.6,6.7,1.27],[93.5,9.43,1.32],[96,8.82,1.71],[98.6,6.66,1.43],[100.7,4.83,.91],[104,1.36,.68],[112,.87,2.2]]){
  cyl(tower,0,y,0,r,d,band);
  cyl(tower,0,y+d/2,0,r+.12,.254,metal)
 }
 for(let j=0;j<18;j++){
  const a=j*pi/9;
  for(let s of [-1,1])between(tower,V(3.2*Math.sin(a),85.5,3.2*Math.cos(a)),V(9.14*Math.sin(a+s*.17),93.1,9.14*Math.cos(a+s*.17)),.185,metal);
  between(tower,V(5.96*Math.sin(a),0,5.96*Math.cos(a)),V(2.42*Math.sin(a),84.1,2.42*Math.cos(a)),.154,band)
 }
 for(let y of [113,120,126.6]){
  cyl(tower,0,y,0,.42,1.72,lit(0x9e332b));glow(tower,0,y,0,2.3,0xff4731)
 }
 bake(tower);tower.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
}

function trackedVehicle(p,x,z){
 const g=group(p,x,0,z),hull=streetSkin('carrier',0x5d5a48,'sheet'),plate=streetSkin('plate',0x47473c),rim=0x777368;
 const sloped=(x,y,z,w,h,d,m,a)=>{const part=box(g,x,y,z,w,h,d,m);part.rotation.x=a;return part};
 box(g,0,.84,0,2.52,1.08,5.63,plate);
 sloped(0,1.29,.31,3.55,.55,5.42,hull,.076);
 sloped(0,1.04,2.91,2.53,.22,1.26,plate,.47);
 for(let side of [-1,1]){
  const u=side*1.43;
  box(g,u,.63,0,.76,1.08,5.57,ink);
  for(let i=0;i<7;i++){
   const k=i*.85-2.55;
   cyl(g,u+side*.306,.56,k,.464,.32,ink).rotation.z=pi/2;
   cyl(g,u+side*.475,.56,k,.347,.052,plate).rotation.z=pi/2;
   cyl(g,u+side*.51,.56,k,.172,.078,rim).rotation.z=pi/2;
   box(g,u+side*.484,1.09,k,.168,.744,.781,hull).rotation.z=-side*.146
  }
  for(const s of [-1,1]){
   for(let j=0;j<7;j++){
    const a=pi*(j/7-.5);
    sloped(u,.59+.49*Math.sin(a),s*(2.68+.54*Math.cos(a)),.816,.194,.156,0x231f1e,s*a);
    sloped(u,.59+.49*Math.sin(a),s*(2.68+.636*Math.cos(a)),.602,.072,.077,0x474540,s*a)
   }
  }
  sloped(u,1.49,2.44,1.14,.18,1.94,plate,.239);
  box(g,u,1.373,2.98,.49,.243,.23,ink);
  box(g,u,1.421,3.104,.26,.092,.03,lit(0xffb345));glow(g,u,1.412,3.14,.95,0xff9635);
  for(let j=0;j<5;j++)box(g,u*.68,.98+j*.067,3.39-j*.126,.42,.041,.093,rim)
 }
 cyl(g,0,1.633,-.29,1.368,.31,ink);
 const turret=group(g,0,1.798,-.46);turret.rotation.y=-.428;
 const top=woodlandAsset('turret',()=>new T.CylinderGeometry(1.02,1.63,.88,8));
 mesh(turret,top,plate,0,.313,0,1.04,1,1.3);
 for(let side of [-1,1]){
  for(let j=0;j<4;j++)box(turret,side*1.337,.298,j*.71-1.11,.302,.738,.66,hull).rotation.z=side*.47;
  box(turret,side*.748,.333,1.5,1.058,.685,.586,plate).rotation.x=-.31;
  cyl(turret,side*.526,.79,0,.414,.157,hull);
  box(turret,side*.53,.954,.17,.492,.202,.311,ink);
  box(turret,side*.53,.976,.33,.396,.083,.024,0x2a373d)
 }
 const gun=group(turret,0,.41,1.36);gun.rotation.x=-.071;
 for(const [d,z,r,t] of [[.96,.21,.347,plate],[4.83,2.86,.152,coldSteel()],[1.132,1.235,.197,plate],[.537,5.15,.211,plate],[.042,5.436,.154,ink]]){
  cyl(gun,0,0,z,r,d,t).rotation.x=pi/2
 }
 for(let z of [1.73,2.36,3.67,4.78])cyl(gun,0,0,z,.188,.107,rim).rotation.x=pi/2;
 between(turret,V(.887,.67,-.48),V(1.14,3.38,-.716),.018,ink);
 addObstacle(x,z,3.89,6.6,2.54)
}
function wreck(p,x,z,bus=false){
 const g=group(p,x,0,z),alloy=streetSkin('wrecked',0x594637),blue=streetSkin('bus',0x525d61);
 const glass=woodlandAsset('fracturedGlass',()=>{
  const canvas=paint(512,512,(c,w,h)=>{
   const r=random(765),grad=c.createLinearGradient(0,0,180,h);
   grad.addColorStop(0,'#1c2028');grad.addColorStop(.58,'#494c4a');grad.addColorStop(1,'#131517');
   c.fillStyle=grad;c.fillRect(0,0,w,h);
   for(let j=0;j<52;j++){
    c.strokeStyle=j%3?'#1a120f91':'#d6c6b274';c.lineWidth=.73+r()*2;
    const a=pi*2*r(),x=43+r()*61,y=181+r()*61;
    c.beginPath();c.moveTo(x,y);
    for(let i=0;i<6;i++)c.lineTo(x+i*Math.cos(a)*39+21*r(),y+i*Math.sin(a)*34+18*r());
    c.stroke()
   }
   for(let i=0;i<3200;i++){c.fillStyle='#0707063c';c.fillRect(r()*w,r()*h,2,r()**3*65)}
  });
  return new T.MeshStandardMaterial({map:tex(canvas),metalness:.35,roughness:.31})
 });
 const d=bus?10.4:4.29,w=bus?2.54:1.946;
 box(g,0,.45,0,w,.49,d,ink);
 box(g,0,.802,0,w+.03,.648,d,bus?blue:alloy);
 if(bus){
  box(g,0,1.274,0,w,.38,d,blue);
  box(g,0,2.142,0,w-.11,1.36,d-.16,glass);
  box(g,0,2.928,0,w+.04,.241,d+.07,cement());
  for(let j=0;j<11;j++)box(g,0,2.048,j*1.028-5.14,w+.018,1.59,.091,blue);
  for(let y of [1.14,1.497,2.532])box(g,0,y,0,w+.055,.038,d+.027,coldSteel());
  for(let j=0;j<4;j++)box(g,0,.74,j*2.35-3.52,w+.064,.52,2.21,blue);
  for(const s of [-1,1]){
   for(let k=0;k<10;k++)box(g,s*w/2,1.96,k*1.028-4.625,.04,1.023,.94,glass);
   for(let k=0;k<5;k++)box(g,s*(w/2+.037),.51+k*.097,1.77,.044,.035,1.81,ink);
   box(g,s*(w/2+.018),1.324,0,.038,.187,d,0x927c5f)
  }
 }else{
  box(g,0,1.25,0,1.71,.754,2.031,glass);
  box(g,0,1.641,.04,1.83,.102,2.102,alloy);
  for(let s of [-1,1]){
   box(g,0,1.328,s*1.29,1.68,.948,.075,glass).rotation.x=-s*.78;
   for(const a of [-1,1])between(g,V(.864*a,1.644,s*.978),V(.914*a,1.06,s*1.692),.05,alloy);
   box(g,s*.855,1.33,0,.088,.63,.123,alloy);
   box(g,s*.995,.972,-.59,.061,.043,.236,edge);
   box(g,s*.996,.79,0,.021,.626,.027,ink);
   box(g,s*.632,.865,d/2+.033,.489,.176,.057,0x6d281f)
  }
  for(let j=0;j<8;j++)box(g,0,1.059+.067*j,1.626-j*.067,1.63,.011,.021,ink);
  for(const s of [-1,1]){
   box(g,s*.784,1.14,1.932,.417,.027,.421,alloy).rotation.z=s*.147;
   box(g,s*.53,.862,2.208,.244,.079,.031,0x955134);
   box(g,s*.914,.771,1.97,.115,.61,.143,ink).rotation.x=.15
  }
  box(g,0,.42,d/2+.058,w+.056,.196,.162,0x292829);
  label(g,'14   469',0,.73,d/2+.041,.537,.147,'#373532','#a8a499')
 }
 for(const s of [-1,1])for(const a of [-1,1]){
  const hub=group(g,s*(w/2-.068),bus?.507:.338,a*d*.324);
  const r=bus?.51:.346;
  cyl(hub,0,0,0,r,.281,ink).rotation.z=pi/2;
  cyl(hub,.155*s,0,0,r*.65,.044,alloy).rotation.z=pi/2;
  for(let j=0;j<7;j++)cyl(hub,.183*s,Math.sin(j*.898)*r*.405,Math.cos(j*.898)*r*.405,r*.091,.033,ink).rotation.z=pi/2
 }
 addObstacle(x,z,w+.18,d+.14,bus?3.04:1.67)
}
function deciduous(p,x,z,h,seed){
 const r=random(seed+129);
 const leaves=woodlandAsset('autumn',()=>{
  const canvas=paint(512,512,c=>{
   const rn=random(19);
   for(let j=0;j<71;j++){
    const a=rn()*pi*2,d=Math.sqrt(rn())*201,u=256+d*Math.sin(a),v=256+d*Math.cos(a);
    for(let i=0;i<36;i++){
     const x=u+(rn()-.5)*122,y=v+(rn()-.5)*111;
     c.fillStyle=['#6c6d32','#63511c','#a87c28','#8d7835','#474627','#453917'][Math.floor(rn()*6)];
     c.beginPath();c.ellipse(x,y,3+rn()*7,2+rn()*4.1,rn()*pi,0,2*pi);c.fill()
    }
   }
  });
  return new T.MeshLambertMaterial({map:tex(canvas),alphaTest:.31,side:T.DoubleSide,emissive:0x0d0a03})
 });
 const bark=streetSkin('oak',0x594737,'bark');
 const g=group(p,x,0,z);
 const stem=woodlandAsset('streetTrunk',()=>new T.CylinderGeometry(.091,.236,1,8));
 mesh(g,stem,bark,0,h*.36,0,1,h*.72,1);
 for(let j=0;j<11;j++){
  const a=j*2.39,b=h*(.12+r()*.134),y=h*(.57+j*.035);
  const u=b*Math.cos(a),v=b*Math.sin(a);
  between(g,V(0,h*(.27+j*.035),0),V(u,y,v),.062,bark);
  for(let k=0;k<3;k++){
   const leaf=face(g,u,y+r()*.48,v,h*(.377+r()*.326),h*(.364+r()*.216),leaves);
   leaf.rotation.set((r()-.5)*1.56,a+k*1.02,r()*1.6)
  }
 }
}
function cityFire(p,x,y,z,size){
 const mat=woodlandAsset('fireCloud',()=>{
  const f=terrainNoise(128,223,[[6,7,1.4],[13,10,.88],[23,28,.54],[96,83,.31]]);
  const map=tex(paint(128,128,c=>{
   const im=c.createImageData(128,128);
   for(let i=0;i<f.length;i++){
    const d=Math.hypot((i%128-64)/64,((i>>7)-64)/64);
    const v=f[i];const m=4*i;
    im.data[m]=im.data[m+1]=im.data[m+2]=clamp(181+68*v,85,255);
    im.data[m+3]=255*clamp((1-d)*1.8+v*.49,0,1)*clamp((1-d)*3.2,0,1)
   }
   c.putImageData(im,0,0)
  }));
  return new T.MeshBasicMaterial({map,transparent:true,opacity:.46,side:T.DoubleSide,depthWrite:false,fog:false,vertexColors:false})
 });
 if(!special.fires)special.fires=[];
 const body=new T.InstancedMesh(quad,mat,31);
 body.frustumCulled=false;body.renderOrder=1;stage.add(body);
 const flare=glow(p,x,y+.55,z,6*size,0xff7624,.95);
 flare.renderOrder=2;
 special.fires.push({x,y,z,size,body,flare,pose:new T.Object3D(),color:new T.Color()})
}
function hangingBanner(x,z,side){
 const flag=new T.Mesh(new T.PlaneGeometry(2.86,6.78,10,19),civicBanner(true));
 flag.position.set(x,7.99,z);flag.rotation.y=-side*.18;
 flag.castShadow=flag.receiveShadow=true;
 stage.add(flag);
 (special.banners??=[]).push(flag)
}
function animateCity(time){
 const t=settings.low?0:time;
 if(special.banners&&special.lastWind!==Math.floor(t*24)){
  special.lastWind=Math.floor(t*24);
  for(const flag of special.banners){
   const geo=flag.geometry,positions=geo.attributes.position;
   const shift=flag.position.x*.5;
   for(let j=0;j<positions.count;j++){
    const u=positions.getX(j),v=3.39-positions.getY(j);
    const flick=Math.sin(6*u+.67*v-t*1.7+shift)+.34*Math.sin(13*u+.88*v+t);
    positions.setZ(j,.02*v*flick+.036*v*Math.sin(.94*v-t*2+shift))
   }
   positions.needsUpdate=true;geo.computeVertexNormals()
  }
 }
 if(special.patrolFlight){
  const heli=special.patrolFlight;
  heli.position.x=-19+Math.sin(.18*t)*14;
  heli.position.y=30+.85*Math.sin(.53*t);heli.rotation.y=pi+.45+.19*Math.sin(.41*t);
  rotor.rotation.y=t*26
 }
 if(!special.fires)return;
 for(const {body,x,y,z,size,pose,color,flare} of special.fires){
  body.count=settings.quality?31:20;
  for(let k=0;k<body.count;k++){
   const hot=k<11,a=(t*(hot?.81:.092)+k*.1181)%1;
   const radius=size*(hot?.76:2.1+8*a);
   const v=hot?1.2:1;
   pose.position.set(x+size*(hot?Math.sin(k*21)*.59:a*a*8.6+Math.sin(5*a+k)*a),y+size*(hot?a*2.16:a*18),z+Math.cos(k*11)*v*size*.43);
   pose.quaternion.copy(camera.quaternion);pose.rotateZ(k*1.77+a*1.4);
   const w=radius*Math.min(1,7*(1-a),a*21);
   pose.scale.set(w,hot?1.64*w:w,1);pose.updateMatrix();body.setMatrixAt(k,pose.matrix);
   if(hot)color.setRGB(3.14,.91*(1-a)+.026,.004);
   else color.setRGB(.042+a*.109,.029+a*.119,.028+a*.145);
   body.setColorAt(k,color)
  }
  body.instanceColor.needsUpdate=body.instanceMatrix.needsUpdate=true;
  flare.material.opacity=.87+.13*Math.cos(t*9)
 }
}

function avenueScene(p){
 const x=special.course.start.x;
 const skyline=group(stage);
 const approach=special.i===2;
 communicationTower(stage,x+(approach?23:27),-103);
 const r=random(188);
 for(let i=0;i<36;i++){
  const side=i%2?-1:1,z=-91-r()*58,u=side*(42+r()*83);
  const h=12+r()*31;
  box(skyline,u,h/2,z,12+r()*12,h,12,avenueWindows(i%4))
 }
 for(const s of [-1,1]){
  const bx=x+s*18.6;
  cityBlock(p,bx,60,12,19,23+(s>0?1:6),s,s<0?1:2);
  addObstacle(bx,60,12.12,19.1,25);
  for(let i=0;i<5;i++){
   const height=11+r()*17,z=31-i*20;
   const nearEdge=s*(38+r()*13);
   if(!fitsStreet(nearEdge,z,12,16))continue;
   cityBlock(p,nearEdge,z,12,16,height,s,i+2);addObstacle(nearEdge,z,12,16,height)
  }
  // The forward-facing flags hang from the building, clear of the tree crowns.
  const bannerX=x+s*11.06;
  box(p,bannerX,11.44,53.8,3.98,.094,.1,gunmetal);
  between(p,V(bannerX-s*1.75,11.45,53.8),V(bannerX+s*1.7,13.18,53.8),.032,ink);
  hangingBanner(bannerX,53.8,s);
  for(const z of [47.8,38,25,14,-2]){
   if(s>0&&z===38)continue;
   const u=special.course.axis(z)+s*11.37;
   if(!fitsStreet(u,z,.4,.4))continue;
   deciduous(p,u,z,6.74+r()*4,Math.round(144*z+s));addObstacle(u,z,.35,.35,5);
   box(p,u,.079,z,1.56,.156,1.45,0x514433)
  }
  for(const z of [54,41,20,-7]){
   const u=special.course.axis(z)+s*9.41;
   if(!fitsStreet(u,z,.28,.28))continue;
   const metal=coldSteel();
   cyl(p,u,3.8,z,.093,7.6,metal);cyl(p,u,.42,z,.173,.84,metal);
   between(p,V(u,7.55,z),V(u-s*.63,8.15,z),.081,metal);
   box(p,u-1.42*s,8.15,z,1.78,.149,.129,metal);
   box(p,u-2.52*s,8.14,z,.79,.18,.37,ink);
   box(p,u-2.52*s,8.033,z,.73,.041,.32,lit(0xffcf87));glow(p,u-2.54*s,8,z,1.66,0xffad59,.38);
   if(z===41){
    box(p,u+s*.672,6.74,z,1.42,.061,.083,metal);
    face(p,u+s*.728,5.19,z,1.27,3.04,civicBanner(false))
   }
  }
  for(let i=0;i<19;i++)box(p,x+s*9.62,.121,67-i*1.78,.26,.24,1.75,i%3===0?0x404039:cement())
 }
 bake(skyline);skyline.traverse(o=>o.castShadow=false);
 const h=special.patrolFlight=helicopter(stage);
 h.position.set(-16,30,-5);h.rotation.set(.03,pi,.022);h.scale.setScalar(1.26);
 h.children.at(-1).visible=false;chopper=null;
 for(const side of [-1,1]){
  for(let j=0;j<3;j++)box(h,-1.41+j*.85,.35,side*1.05,.707,.65,.088,0x537078);
  cyl(h,side*.8,.97,0,.46,1.7,0x454239).rotation.z=pi/2;
  between(h,V(.64,-.42,.59*side),V(1.08,-1.62,side*1.26),.086,gunmetal);
  cyl(h,1.08,-1.62,side*1.26,.336,.23,ink).rotation.x=pi/2
 }
 box(h,6.34,.88,0,.63,.124,3.54,ink);
 const blade=group(h,6.89,1.2,.22);
 box(blade,0,0,0,.105,2.1,.048,gunmetal).rotation.z=.62;
 box(blade,0,0,0,2.1,.105,.048,gunmetal).rotation.z=.62;
 for(let j=0;j<3;j++){
  const t=12+j*4;
  box(p,(j===0?-1:1)*(18+7*j),t*.5,-106-j*14,11,t,13,avenueWindows(j))
 }
 flyover(p,special.course.axis(28),28);
 if(approach){
  wreck(p,-6.14,56,true);wreck(p,-3.96,50);
  trackedVehicle(p,6.64,55.25);
  cityFire(p,-5.24,1.32,49.12,.83)
 }else{
  trackedVehicle(p,x-5.73,56.2);
  wreck(p,x+5.93,58.75);wreck(p,x+8.42,56.4,true);
  cityFire(p,x+5.97,1.37,56.88,.82)
 }
 cityFire(p,13.21,6.5,28,1.31);
 for(const [u,z] of [[-5.81,61.07],[-5.65,45.4],[4.42,39.65]]){
  roadBlock(p,x+u,z);addObstacle(x+u,z,3.24,.71,1.05)
 }
 const bags=streetSkin('bag',0x9b876b,'fabric');
 for(let i=0;i<11;i++){
  const k=i%4,row=Math.floor(i/4);
  const bag=ball(p,(approach?1:-1)*(7.22+k*.66+row*.16),.14+row*.23,60.89+.15*k,.425,.161,.297,bags);
  bag.rotation.y=.23+r()*.21
 }
 addObstacle((approach?1:-1)*8.26,61.12,2.74,.81,.74);
 const cone=woodlandAsset('cone',()=>new T.CylinderGeometry(.047,.19,.72,12));
 for(let k=0;k<6;k++){
  const u=x+(approach?1:-1)*(3.54-.24*k),z=59-k*2.15;
  mesh(p,cone,0xbd582e,u,.396,z,1,1,1);box(p,u,.044,z,.457,.088,.457,ink);cyl(p,u,.426,z,.128,.097,0xcac9b8)
 }
 const shard=woodlandAsset('chip',()=>new T.DodecahedronGeometry(1,0));
 for(let j=0;j<320;j++){
  const u=(j%2?1:-1)*(.3+8.98*Math.pow(r(),.54)),z=68-r()*37;
  const scale=.018+r()**4*.142;
  mesh(p,shard,j%3?cement():ink,x+u,.012,z,scale,scale*.46,scale*.71).rotation.y=r()*pi
 }
 
}
function ridgeBackdrop(p){
 const geo=new T.BufferGeometry(),pts=[],rgb=[],idx=[];
 for(let j=0;j<7;j++)for(let i=0;i<=200;i++){
  const u=(i-100)/100,t=j/6;
  const h=65+6*Math.sin(u*11)+3*Math.cos(u*23)+3*Math.sin(u*54)+1.3*Math.sin(u*119);
  const m=.74*Math.sin(u*119+3*t)+.27*Math.cos(u*237-6*t);
  pts.push(u*188,t*(h+2.7*m)-10,-142-55*t+m*1.6);
  const f=clamp((t-.75)*3.2+m*.22,0,.91);
  rgb.push(.24+f*.39,.23+f*.46,.27+f*.45);
  if(i<200&&j<6){const b=j*201+i;idx.push(b,b+1,b+201,b+201,b+1,b+202)}
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);
 const mat=woodlandAsset('farHills',()=>new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}));
 p.add(new T.Mesh(geo,mat))
}

// Street-facing elevations. Entrance walls and their collisions stay untouched.
function streetElevation(p,room,plan,h){
 const {width:w,depth:d,storeys,type,index}=room;
 const direction=room.x>(special.course?.axis(room.z)||0)?-1:1;
 const wall=group(p,direction*(w/2+.192),0,0);
 wall.rotation.y=direction*pi/2;
 const variant=(plan.style+index+type)%4;
 const frost=mission.region===2;
 const metal=gunmetal;
 const rim=frost?0xb6c4ca:variant===1?0x694e37:0x555752;
 box(wall,0,.49,0,d,.84,.111,rim);
 for(const a of [-1,1]){
  const u=a*(d*.5-.34);
  cyl(wall,u,h*.5,.087,.07,h,metal);
  for(let j=0;j<storeys;j++)box(wall,u,1.56+j*3.35,.067,.193,.112,.227,edge)
 }
 if(mission.region===0){
  for(let j=1;j<storeys;j++){
   const y=2.36+3.35*j;
   for(let i=-1;i<=1;i++){
    const u=i*d*.291;
    box(wall,u,y,.042,d*.198,2.13,.098,0x151b20);
    box(wall,u,y,.101,d*.186,1.91,.039,(index+3*i+j+plan.id)%6===0?lit(0xe9b27d):0x253642);
    box(wall,u,y,.154,.063,1.922,.045,metal);
    box(wall,u,y+.324,.153,d*.195,.062,.047,metal);
    box(wall,u,y-1.11,.164,d*.214,.125,.36,rim)
   }
   if((j+variant)%3===0){
    box(wall,0,y-1.25,.623,d*.76,.209,1.34,rim);
    for(let i=-7;i<=7;i++)box(wall,i*d*.052,y-.75,1.263,.043,1,.047,metal);
    for(let n=0;n<3;n++)box(wall,0,y-1.05+n*.414,1.25,d*.76,.048,.048,metal)
   }
  }
  for(const s of [-1,1]){
   const u=s*d*.226;
   if(variant%2===0&&s===1){
    box(wall,u,1.9,.064,d*.31,2.27,.155,0x333333);
    for(let j=0;j<20;j++)box(wall,u,.853+.11*j,.159,d*.305,.039,.037,edge)
   }else shopWindow(wall,u,1.97,.086,d*.306,type+(s+1))
  }
  const shade=variant%2?0x59423c:0x37534c;
  box(wall,0,3.54,.486,d*.93,.12,1.28,shade).rotation.x=.18;
  box(wall,0,3.32,1.114,d*.93,.19,.055,shade)
 }else{
  const sheet=frost?0x839297:0x644a38;
  for(let j=-2;j<=2;j++){
   const u=j*d*.179;
   box(wall,u,2.54,.065,d*.163,1.12,.148,0x1d2a30);
   for(let n=-1;n<=1;n++)box(wall,u,2.53+n*.26,.16,d*.163,.054,.045,metal);
   box(wall,u+d*.087,h/2,.081,.099,h,.158,sheet);
   if(frost)box(wall,u,3.18,.213,d*.18,.18,.52,snow)
  }
  box(wall,0,1.25,.083,d*.81,.187,.136,variant%2?0xab5b32:0x505b5e)
 }
}
function openingDressing(p){
 // Overhead trolley wires and the swept turn of the van point towards the café.
 for(let i=0;i<2;i++){
  const z=20+i*9;
  for(let k=0;k<8;k++){
   const start=-16+6*k;
   between(p,V(start,7.13-.45*Math.sin(k*.785),z),V(start+6,7.13-.45*Math.sin((k+1)*.785),z),.022,ink);
   if((k+i)%3===0){
    box(p,start,6.41,z,1.27,.16,.31,gunmetal);
    cyl(p,start,6.84,z,.032,.88,ink);
    box(p,start,6.31,z,1.22,.051,.23,lit(0xffc073));
    glow(p,start,6.28,z,3.16,0xff9831,.54)
   }
  }
 }
 for(const s of [-1,1]){
  const x=s*22.2;
  for(let z of [20,29])cyl(p,x,3.75,z,.086,7.5,edge);
  for(let j=0;j<10;j++)box(p,s*2.9,.024,21.43+j*.618,2.46,.025,.32,0xc0b196)
 }
 for(let j=-4;j<8;j++){
  box(p,j*3.12,.02,28.22,1.66,.018,.128,0xc1b59c);
  if(j<6)box(p,j*3.12,.025,23.86,1.56,.017,.127,0xc1b59c)
 }
 const r=random(100);
 for(let i=0;i<6;i++){
  const x=22+4.3*Math.sin(i*pi/12),z=19.56+4.3*Math.cos(i*pi/12);
  box(p,x,.022,z,.136,.021,.882,0xd4c59b).rotation.y=-pi/2+i*pi/12
 }
 for(let j=0;j<16;j++)box(p,26.35,.024,16.76-j*3.18,.129,.026,1.61,0xbfb597);
 for(let i=0;i<66;i++){
  const card=box(p,-5+r()*34,.047,21.2+r()*6,.11+r()*.19,.007,.16+r()*.14,i%3?0x866f5d:0xc2b6aa);
  card.rotation.y=r()*pi;card.castShadow=false
 }
}
