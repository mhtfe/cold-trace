'use strict';
// A single continuous surface follows the brow, sockets, nose, cheeks, lips and chin.
// Coordinates on the face paint canvas correspond to the same longitude and height.
const faceLibrary=new Map(),fabrics=new Map();
function coatFabric(tint){
 if(!fabrics.has(tint)){
  const coat=cloth.clone();
  coat.color.set(tint);coat.map=null;coat.emissive.set(tint);coat.emissiveIntensity=.04;
  coat.roughness=.96;
  fabrics.set(tint,coat)
 }
 return fabrics.get(tint)
}
function portraitTexture(young){
 const rand=random(young?849:91);
 return tex(paint(1536,768,(c,w,h)=>{
  c.fillStyle=young?'#c9866a':'#ae765d';c.fillRect(0,0,w,h);
  c.save();c.translate(w/2,h/2);c.scale(w/(2*pi),h/2);
  function shade(x,y,rx,ry,col){
   c.save();c.translate(x,y);c.scale(rx,ry);
   const grad=c.createRadialGradient(0,0,0,0,0,1);
   grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00');
   c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore()
  }
  function line(color,width,...points){
   c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);
   for(let j=1;j<points.length;j++)c.bezierCurveTo(...points[j]);
   c.stroke()
  }
  shade(0,.05,1.3,1.03,'#ffcb9c9b');
  shade(0,-.38,.68,.32,'#ffd3b458');
  shade(0,.72,.56,.14,'#7130295d');
  shade(0,.37,.22,.07,'#6120198e');
  shade(0,.25,.085,.17,'#ffe7c769');
  for(const s of [-1,1]){
   c.save();c.scale(s,1);
   shade(.53,.23,.39,.2,'#b747395f');
   shade(.6,.135,.26,.061,'#ffe1c459');
   shade(.4,-.038,.36,.19,'#411d1999');
   shade(.38,.09,.26,.085,'#78332a7b');
   shade(.16,.18,.107,.173,'#ab554763');
   shade(.098,.348,.052,.022,'#370f0bcd');
   shade(.41,-.16,.32,.073,'#6e3c2a94');
   c.save();c.beginPath();c.moveTo(.178,.033);
   c.bezierCurveTo(.29,-.042,.415,-.071,.568,.011);
   c.bezierCurveTo(.424,.071,.288,.074,.178,.033);
   c.clip();c.fillStyle='#dbc3ac';c.fillRect(.1,-.12,.53,.26);
   const center=.359-s*.021;
   c.beginPath();c.ellipse(center,.016,.081,.061,0,0,2*pi);
   c.fillStyle='#23170f';c.fill();
   shade(center,.025,.069,.055,young?'#916334ea':'#597565ea');
   c.beginPath();c.ellipse(center,.012,.042,.034,0,0,2*pi);c.fillStyle='#140d0c';c.fill();
   shade(center+.04*s,-.013,.018,.013,'#fffef7ff');c.restore();
   line('#391e18',.014,[.182,.035],[.296,-.043,.455,-.064,.58,.013]);
   line('#723c31',.007,[.18,.038],[.284,.073,.437,.079,.575,.012]);
   line('#723b306e',.009,[.153,.014],[.225,-.065,.391,-.101,.55,-.03]);
   for(let j=0;j<90;j++){
    const u=j/90,x=.136+.555*u,y=-.15-.04*Math.sin(pi*u)+u*.031+rand()*.04;
    line('#361f19cb',.006,[x,y],[x+.024,y-.009,x+.041,y-.014,x+.063,y-.013])
   }
   for(let j=0;j<94;j++){
    shade(.21+rand()*.56,.129+rand()*.191,.003+rand()*.011,.004,'#7a3d283a')
   }
   c.restore()
  }
  c.beginPath();c.moveTo(-.29,.544);
  c.bezierCurveTo(-.145,.542,-.123,.463,0,.499);
  c.bezierCurveTo(.1,.453,.131,.534,.29,.544);
  c.bezierCurveTo(.119,.619,-.118,.619,-.29,.544);
  c.fillStyle=young?'#9c4842':'#904839';c.fill();
  shade(0,.566,.192,.025,'#e795837b');
  line('#4f2621',.011,[-.29,.544],[-.136,.536,.1,.536,.29,.544]);
  if(!young)for(let k=0;k<2000;k++){
   const x=rand()*2-1,y=.32+rand()*.62;
   if(y>.645||Math.abs(x)>.39)shade(x,y,.006,.008,'#201e2032')
  }
  c.restore();noise(c,w,h,12)
 }))
}
function sculptHead(young){
 const geo=new T.PlaneGeometry(1,1,128,100),positions=geo.attributes.position;
 const falloff=(x,y)=>Math.exp(-x*x-y*y);
 for(let i=0;i<positions.count;i++){
  const theta=positions.getX(i)*2*pi;
  const v=positions.getY(i)*2;
  const base=Math.sqrt(Math.max(0,1-v*v));
  const jaw=1-.17*Math.max(0,-v-.14);
  const x=Math.sin(theta)*base*jaw;
  let z=-Math.cos(theta)*base*.098;
  if(Math.abs(theta)<pi/2){
   const side=Math.abs(theta);
   const front=.023*falloff(theta/.126,(v+.194)/.238)+.014*falloff(theta/.153,(v+.287)/.085);
   const cheek=.012*falloff((side-.5)/.289,(v+.173)/.17);
   const socket=.008*falloff((side-.36)/.15,v/.082);
   const brow=.008*falloff((side-.36)/.314,(v-.119)/.117);
   const lips=.018*falloff(theta/.41,(v+.54)/.133);
   const chin=.025*falloff(theta/.68,(v+.77)/.264);
   z+=socket-front-cheek-brow-lips-chin
  }
  positions.setXYZ(i,x*(young?.091:.098),v*.131,z)
 }
 geo.computeVertexNormals();
 // The front half faces the camera on the negative Z axis.
 const mat=new T.MeshStandardMaterial({map:portraitTexture(young),roughness:.64,side:T.DoubleSide});
 assets.add(geo);
 return {geo,mat}
}
function groomHair(){
 const image=paint(512,512,(c,w,h)=>{
  const r=random(1902);
  c.fillStyle='#2c1913';c.fillRect(0,0,w,h);
  for(let i=0;i<1400;i++){
   const x=r()*w;
   c.strokeStyle=i%2?'#9f65463a':'#0a080976';c.lineWidth=.25+r()*1.7;
   c.beginPath();c.moveTo(x,0);
   c.bezierCurveTo(x-3,130,x+8,240,x-1,512);c.stroke()
  }
 });
 const map=tex(image);
 return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.013,roughness:.51})
}
let hairFinish;
function fitPortrait(actor,young){
 if(!faceLibrary.has(young))faceLibrary.set(young,sculptHead(young));
 const {geo,mat}=faceLibrary.get(young),head=actor.userData.head;
 head.clear();
 const face=new T.Mesh(geo,mat);head.add(face);
 hairFinish??=groomHair();
 ball(head,0,.029,.045,.112,.127,.097,hairFinish);
 ball(head,0,.096,.008,.109,.063,.112,hairFinish);
 for(const side of [-1,1]){
  ball(head,.088*side,-.018,.007,.016,.034,.023,0xb87859);
  const lock=ball(head,side*.084,.047,-.021,.031,.087,.067,hairFinish);
  lock.rotation.z=side*.19;
  if(young){
   const sideLock=ball(head,side*.098,-.087,.036,.034,.167,.089,hairFinish);
   sideLock.rotation.x=-.19;sideLock.rotation.z=side*.102;
   for(let j=0;j<6;j++){
    const strand=ball(head,side*(.091+j*.004),-.052,.009*j-.024,.009,.121+j*.008,.028,hairFinish);
    strand.rotation.z=side*(.04+j*.012);strand.rotation.x=-.13
   }
  }
 }
 if(young){
  const fringe=ball(head,.046,.09,-.063,.078,.031,.042,hairFinish);
  fringe.rotation.z=-.42;
  ball(head,-.047,.098,-.057,.06,.025,.044,hairFinish).rotation.z=.39
 }else{
  ball(head,0,.118,0,.123,.064,.13,cloth);
  cyl(head,0,.081,0,.12,.038,cloth)
 }
 head.position.y=.544;
 actor.userData.upper.scale.x=.94
}
function sceneCostume(actor,role){
 const {head,upper}=actor.userData;
 if(role==='doctor'||role==='archivist'){
  for(const s of [-1,1]){
   const rim=mesh(head,opticRim,gunmetal,.039*s,-.002,-.107,.62,.47,.3);
   rim.rotation.y=-s*.12;
   between(head,V(.069*s,.004,-.102),V(.106*s,.005,.006),.0025,gunmetal)
  }
  between(head,V(-.01,.003,-.112),V(.01,.003,-.112),.003,gunmetal)
 }
 if(role==='doctor'){
  box(upper,-.114,.177,-.156,.074,.022,.015,0xffffff);
  box(upper,-.114,.177,-.157,.022,.074,.016,0xffffff);
  for(const side of [-1,1])between(upper,V(side*.108,.4,-.13),V(.043,.123,-.193),.009,0x296a7c);
  cyl(upper,.043,.115,-.198,.032,.019,edge).rotation.x=pi/2
 }
 if(role==='finch'){
  ball(head,0,.104,.007,.123,.093,.132,coatFabric(0x592c2c));
  cyl(head,0,.075,.007,.128,.048,coatFabric(0x83382b));
  ball(head,.107,-.004,0,.031,.048,.045,ink);
  between(head,V(.119,-.012,-.015),V(.041,-.065,-.123),.004,gunmetal);
  ball(head,.039,-.065,-.122,.017,.009,.012,ink)
 }
 if(role==='soldier'){
  ball(head,0,.111,0,.147,.112,.154,armor);
  cyl(head,0,.061,0,.148,.037,nylon);
  for(const side of [-1,1])between(upper,V(side*.116,.385,-.166),V(0,.204,-.214),.003,edge);
  box(upper,0,.159,-.203,.05,.09,.007,0xbab9ad).rotation.z=.28
 }
}
