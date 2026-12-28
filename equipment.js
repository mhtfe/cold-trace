'use strict';
// Rich geometry is reserved for the view model and its workbench copy.
const machined=weatheredSurface(0x383c3e,'steel');
const graphite=weatheredSurface(0x202426,'steel');
const gloveLeather=weatheredSurface(0x3c3028,'fabric');
const gloveWeave=weatheredSurface(0x605847,'fabric');
const blackTrim=0x141618,brushedEdge=0x777976;
const partsCache=new Map();
function gunPart(name,make){
 if(!partsCache.has(name)){
  const shape=make();partsCache.set(name,shape);
  if(shape.isBufferGeometry)assets.add(shape)
 }
 return partsCache.get(name)
}
function spun(g,name,y,z,profile,m){
 const geo=gunPart(name,()=>new T.LatheGeometry(profile.map(([r,d])=>new T.Vector2(r,d)),56));
 if(m===partsCache.get("graduations")&&!geo.userData.engraved){
  const uvs=geo.attributes.uv;
  for(let i=0;i<uvs.count;i++)uvs.setY(i,clamp((uvs.getY(i)*6-2),0,1));
  geo.userData.engraved=true
 }
 const o=mesh(g,geo,m,0,y,z,1,1,1);o.rotation.x=pi/2;return o
}
function band(g,name,y,z,radius,length,m){
 const r=radius,d=length/2,k=Math.min(.002,length*.23);
 return spun(g,name,y,z,[[r-.005,-d],[r-k,-d],[r,-d+k],[r,d-k],[r-k,d],[r-.005,d],[r-.005,-d]],m)
}
function knurl(g,y,z,r,len,count,color){
 for(let i=0;i<count;i++){
  const a=i*2*pi/count;
  box(g,Math.sin(a)*r,y+Math.cos(a)*r,z,r*3.35/count,.0035,len,color).rotation.z=-a
 }
}
function indexMarks(){
 return gunPart('graduations',()=>{
  const canvas=paint(1536,128,(c,w,h)=>{
   c.fillStyle='#252728';c.fillRect(0,0,w,h);
   c.font='bold 54px Arial';c.fillStyle='#d5cfbf';c.textAlign='center';
   for(let j=0;j<20;j++){
    const x=(j+.5)*w/20;
    c.fillText(String(j+1),x,63);
    for(let i=-2;i<=2;i++)c.fillRect(x+15.36*i,76+(i?19:0),i?2:4,i?18:37)
   }
  });
  const map=tex(canvas);map.anisotropy=8;
  return new T.MeshStandardMaterial({map,metalness:.2,roughness:.43})
 })
}
function scopeGlass(){
 return gunPart('glass',()=>{
  const c=paint(512,512,c=>{
   const g=c.createRadialGradient(241,218,2,256,256,257);
   for(const [d,color] of [[0,'#1a2e3b'],[.46,'#10202d'],[.78,'#0e191f'],[.88,'#243a45'],[.94,'#10181f'],[1,'#030508']])g.addColorStop(d,color);
   c.fillStyle=g;c.fillRect(0,0,512,512);
   c.lineWidth=5;c.strokeStyle='#feead46b';c.beginPath();c.arc(245,254,214,3.8,4.76);c.stroke();
   for(let i=0;i<2;i++){
    const t=c.createLinearGradient(0,0,0,238);
    t.addColorStop(0,'#9bdef060');t.addColorStop(1,'#96ccff00');
    c.fillStyle=t;c.beginPath();c.ellipse(75+181*i,108+13*i,130,38,-.6,0,pi*2);c.fill()
   }
   c.strokeStyle='#000810d6';c.lineWidth=2;
   for(let i=0;i<2;i++){
    c.fillStyle='#071218';c.fillRect(215,255,82,2);
    for(let j=-3;j<=3;j++)c.fillRect(256+12*j,252,1.3,8);
    c.translate(256,256);c.rotate(pi/2);c.translate(-256,-256)
   }
   c.fillStyle='#e28445';c.beginPath();c.arc(256,256,2.1,0,pi*2);c.fill()
  });
  return new T.MeshBasicMaterial({map:tex(c)})
 })
}
function precisionOptic(g){
 const y=.148;
 spun(g,'scopeBase',y,0,[[.001,-.327],[.061,-.327],[.067,-.325],[.069,-.322],[.069,-.259],[.067,-.249],[.039,-.184],[.036,-.163],[.036,.022],[.041,.039],[.06,.08],[.06,.149],[.055,.16],[.001,.16]],graphite);
 for(const z of [-.137,-.009]){
  box(g,0,.097,z,.08,.037,.046,machined);
  band(g,'mount',y,z,.044,.036,machined);
  for(const s of [-1,1]){
   box(g,s*.043,.146,z,.019,.016,.036,graphite);
   for(const a of [-1,1])cyl(g,s*.045,.155,z+.011*a,.005,.006,brushedEdge)
  }
 }
 for(const z of [-.314,-.298,-.282,-.266])band(g,'shade',y,z,.071,.006,machined);
 band(g,'zoombase',y,.069,.063,.029,graphite);
 knurl(g,y,.071,.063,.021,46,machined);
 band(g,'zoom',y,.104,.063,.036,indexMarks());
 band(g,'zoomEdge',y,.085,.064,.003,brushedEdge);
 band(g,'rib',y,.129,.065,.016,machined);
 knurl(g,y,.129,.065,.014,57,graphite);
 spun(g,'ocular',y,0,[[.059,.133],[.067,.138],[.068,.143],[.068,.168],[.066,.172],[.061,.175],[.057,.174],[.053,.17],[.053,.155]],graphite);
 for(const z of [.142,.151,.16])band(g,'eyeRib',y,z,.069,.004,machined);
 const glass=gunPart('eyepiece',()=>new T.CircleGeometry(.054,56));
 mesh(g,glass,scopeGlass(),0,y,.163,1,1,1);
 for(const a of [0,pi/2,-pi/2]){
  const dial=group(g,0,y,-.074);dial.rotation.z=a;
  cyl(dial,0,.039,0,.031,.034,graphite);
  const drum=group(dial,0,.063,0);drum.rotation.x=-pi/2;
  band(drum,'elevation',0,-.004,.033,.021,indexMarks());
  band(drum,'edge',0,.008,.038,.015,machined);
  knurl(drum,0,.008,.038,.014,34,brushedEdge);
  cyl(dial,0,.08,0,.033,.004,graphite);cyl(dial,0,.083,0,.011,.003,machined);
  box(dial,0,.085,0,.016,.001,.003,blackTrim)
 }
}
function detailReceiver(g,k,tip){
 if(k===3)precisionOptic(g);
 if(k===4){
  for(const z of [-.069,-.056,-.014,.003])band(g,'opticLip',.126,z,.059,.006,machined);
  knurl(g,.126,-.037,.053,.031,40,graphite);
  for(const s of [-1,1]){
   box(g,s*.051,.084,-.021,.009,.031,.079,graphite);
   for(const z of [-.048,.008])cyl(g,s*.058,.083,z,.009,.01,brushedEdge).rotation.z=pi/2
  }
  cyl(g,0,.197,-.035,.021,.005,graphite);
  for(let i=0;i<20;i++){
   const a=i*pi/10;
   box(g,.019*Math.sin(a),.19,-.035+.019*Math.cos(a),.003,.009,.003,machined).rotation.y=a
  }
 }
 if(k===1||k===2){
  for(const s of [-1,1]){
   box(g,s*.023,.086,.084,.013,.022,.034,graphite);
   ball(g,s*.023,.091,.102,.0035,.0035,.002,lit(0xe1e7a6))
  }
 }
 for(const sign of [-1,1]){
  const x=sign*.05;
  box(g,x,.045,-.012,.011,.016,.264,machined);
  box(g,x,.051,-.01,.009,.003,.258,brushedEdge);
  box(g,x*.95,.014,.028,.017,.041,.161,graphite);
  for(let i=0;i<3;i++){
   const z=.089-i*.062;
   cyl(g,sign*.057,.018,z,.011,.006,machined).rotation.z=pi/2;
   cyl(g,sign*.061,.018,z,.007,.004,brushedEdge).rotation.z=pi/2;
   box(g,sign*.063,.018,z,.002,.003,.011,blackTrim).rotation.x=.69
  }
  if(k===1)continue;
  const n=Math.floor((-tip-.34)/.028);
  for(let i=0;i<n;i++){
   const z=-.158-i*.028;
   box(g,x,.024,z,.016,.034,.018,machined);
   box(g,x*1.16,.024,z,.003,.018,.012,blackTrim);
   box(g,x,.042,z,.013,.002,.018,brushedEdge)
  }
 }
 if(k!==1){
  const light=group(g,-.076,.007,-.392);
  cyl(light,0,0,0,.027,.169,graphite).rotation.x=pi/2;
  for(let j=0;j<4;j++)band(light,'flashlight',0,.072-j*.033,.029,.009,machined);
  knurl(light,0,.055,.027,.019,29,graphite);
  cyl(light,0,0,.086,.021,.006,machined).rotation.x=pi/2;
  cyl(light,0,0,.09,.015,.006,blackTrim).rotation.x=pi/2;
  between(g,V(-.05,.023,.022),V(-.091,.028,.044),.009,machined);
  ball(g,-.092,.028,.044,.018,.012,.014,graphite)
 }
}
function outfitHand(hand,sign){
 const thumb=group(hand,sign*.035,.039,-.05);
 thumb.rotation.z=-sign*.51;
 ball(thumb,0,0,0,.027,.051,.031,gloveLeather);
 ball(thumb,0,.033,.005,.025,.025,.027,gloveWeave);
 for(let i=0;i<4;i++){
  const z=-.058+.034*i;
  const pad=ball(hand,sign*.047,.029,z,.028,.029,.021,gloveWeave);
  pad.rotation.z=sign*.26;
  ball(hand,sign*.058,.033,z,.017,.017,.019,gloveLeather)
 }
 const cuff=group(hand,sign*.028,-.033,.088);
 cuff.rotation.set(-1.11,sign*.31,sign*.12);
 cyl(cuff,0,0,0,.083,.069,gloveLeather);
 cyl(cuff,0,.031,0,.084,.007,gloveWeave);
 cyl(cuff,0,-.032,0,.085,.011,blackTrim);
 const strap=group(cuff,sign*.048,0,.047);
 strap.rotation.y=sign*.73;
 box(strap,0,0,.01,.094,.04,.01,gloveWeave);
 box(strap,0,0,.017,.07,.029,.008,gloveLeather);
 for(let i=0;i<7;i++)box(strap,-.026+.009*i,0,.021,.003,.02,.004,blackTrim);
 bake(cuff)
}

// Pattern scale is independent of the character's distance and equipment.
function patrolFabric(){
 const scheme=special.forest?0:mission.region===2?1:mission.region===1?2:3;
 return gunPart('uniform'+scheme,()=>{
  const palette=[
   ['#424835','#333526','#6e6842','#807852','#575d43'],
   ['#82909b','#626f78','#b1bec8','#e3e3da','#a7aa9c'],
   ['#6c614a','#493f34','#a28e71','#84765f','#574f41'],
   ['#3b464d','#202d34','#4f5c64','#45515a','#596264']
  ][scheme];
  const r=random(818+scheme);
  const c=paint(256,256,(c,w,h)=>{
   c.fillStyle=palette[0];c.fillRect(0,0,w,h);
   for(let j=0;j<320;j++){
    c.fillStyle=palette[Math.floor(r()*palette.length)];
    let x=r()*w,y=r()*h;
    for(let i=0;i<5;i++){
     c.fillRect(x,y,5+r()*19,3+r()*7);
     x+=r()*13-9;y+=r()*9
    }
   }
   for(let i=0;i<w;i+=3){c.fillStyle='#14171529';c.fillRect(0,i,w,1)}
  });
  const map=tex(c);
  return new T.MeshStandardMaterial({map,roughness:.89})
 })
}
function patrolGear(body,suit,boss){
 const textile=0x323635;
 // Insulated hood, face covering, wraparound visor, helmet rails and headset.
 ball(body,0,1.633,-.104,.126,.098,.103,armor);
 ball(body,0,1.775,-.012,.171,.146,.19,suit);
 ball(body,0,1.722,-.173,.137,.057,.044,ink);
 const visor=gunPart('visor',()=>new T.MeshStandardMaterial({color:0x503b23,roughness:.17,metalness:.37}));
 for(const sign of [-1,1]){
  ball(body,sign*.066,1.723,-.196,.06,.037,.026,visor);
  box(body,sign*.066,1.741,-.218,.059,.004,.004,lit(boss?0xe04832:0xc38d4c));
  box(body,sign*.157,1.781,-.036,.025,.054,.149,ink);
  cyl(body,sign*.177,1.675,.001,.064,.043,textile).rotation.z=pi/2;
  for(let j=0;j<3;j++)box(body,sign*.211,1.181+j*.063,-.176,.068,.033,.039,nylon);
  const z=sign<0?-.498:-.271;
  ball(body,.066,1.317,z,.085,.067,.082,armor);
  ball(body,sign*.242,1.02,.04,.078,.099,.111,textile)
 }
 between(body,V(.177,1.675,0),V(.113,1.609,-.183),.008,ink);
 ball(body,.108,1.609,-.193,.026,.016,.018,ink);
 for(let i=-1;i<=1;i++){
  box(body,i*.125,1.238,-.242,.109,.04,.024,textile);
  box(body,i*.125,1.172,-.246,.026,.093,.017,ink)
 }
 ball(body,0,1.253,.194,.232,.274,.14,cloth);
 box(body,0,1.233,.253,.367,.391,.124,armor);
 for(let j=0;j<4;j++)box(body,0,1.102+.076*j,.315,.33,.028,.023,nylon);
 box(body,.184,1.391,.279,.073,.22,.077,textile);
 between(body,V(.184,1.45,.262),V(.214,1.829,.28),.008,ink)
}

// Open reflex sight for carbines. The optical axis stays on the crosshair.
function reflexHousing(g){
 const y=.141;
 const rim=gunPart('reflex',()=>{
  function aperture(path,w,h,r){
   path.moveTo(-w+r,-h);path.lineTo(w-r,-h);path.quadraticCurveTo(w,-h,w,-h+r);
   path.lineTo(w,h-r);path.quadraticCurveTo(w,h,w-r,h);path.lineTo(-w+r,h);
   path.quadraticCurveTo(-w,h,-w,h-r);path.lineTo(-w,-h+r);path.quadraticCurveTo(-w,-h,-w+r,-h)
  }
  const shape=new T.Shape(),hole=new T.Path();
  aperture(shape,.059,.046,.017);
  aperture(hole,.049,.036,.014);shape.holes.push(hole);
  const geo=new T.ExtrudeGeometry(shape,{depth:.038,bevelSegments:2,bevelThickness:.00135,bevelSize:.0012,curveSegments:5});
  const uvs=geo.attributes.uv;
  for(let i=0;i<uvs.count;i++)uvs.setXY(i,uvs.getX(i)*7,uvs.getY(i)*7);
  return geo
 });
 mesh(g,rim,graphite,0,y,-.066,1,1,1);
 mesh(g,rim,machined,0,y,-.032,1.02,1.025,.18);
 face(g,0,y,-.033,.101,.076,lensFinish);
 box(g,0,.088,-.03,.12,.038,.113,graphite);
 box(g,0,.095,.028,.105,.034,.016,machined);
 for(let s of [-1,1]){
  const x=s*.05;
  for(let z of [-.062,-.017]){
   cyl(g,s*.061,.083,z,.009,.012,machined).rotation.z=pi/2;
   cyl(g,s*.068,.083,z,.005,.002,blackTrim).rotation.z=pi/2
  }
  cyl(g,x*.63,.094,.038,.01,.004,blackTrim).rotation.x=pi/2;
  box(g,x*.63,.094,.041,.009,.0015,.001,brushedEdge);
  if(s>0)box(g,x*.63,.094,.041,.0015,.009,.001,brushedEdge);
  box(g,s*.019,.095,-.45,.006,.053,.016,graphite).rotation.z=-s*.12
 }
 box(g,0,.088,-.45,.044,.026,.016,graphite);
 box(g,0,.109,-.45,.005,.021,.006,blackTrim);
 ball(g,0,y,-.025,.0018,.0018,.0018,lit(0xff3924));
 // Recessed rear of the receiver and steel charging handle.
 box(g,0,.047,.145,.093,.037,.052,graphite);
 box(g,0,.066,.148,.111,.011,.035,machined);
 for(const s of [-1,1])box(g,s*.046,.054,.17,.029,.016,.026,blackTrim);
 for(let j=0;j<4;j++)box(g,0,.041+j*.005,.172,.051,.002,.003,machined)
}
