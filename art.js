'use strict';
const T=THREE,$=id=>document.getElementById(id),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),pi=Math.PI;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),mix=(a,b,t)=>a+(b-a)*t;
function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
const rng=random(9141);
function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c
}
function tex(canvas){
 const m=new T.CanvasTexture(canvas);m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4;return m
}
function titleArt(){
 const c=$('title').getContext('2d');c.font='1000px Impact, "Arial Black", sans-serif';
 for(const [word,y,col] of [['COLD',10,'#e5e6e1'],['TRACE',315,'#ff6428']]){
   const m=c.measureText(word);c.save();c.translate(16,y);c.scale(965/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),288/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));c.fillStyle=col;c.fillText(word,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);c.restore();
 }
 c.globalCompositeOperation='destination-out';
 for(let i=0;i<62000;i++){c.fillStyle='rgba(0,0,0,'+rng()*.64+')';c.fillRect(1000*rng(),620*rng(),rng()**6*5+.6,rng()*2)}
 for(let i=0;i<42;i++){c.fillRect(1000*rng(),615*rng(),rng()*130,.8)}
 const grain=paint(192,192,(c,w,h)=>{for(let i=0;i<28000;i++){c.fillStyle='rgba(200,218,230,'+rng()*.85+')';c.fillRect(rng()*w,rng()*h,1,1)}});
 $('grain').style.backgroundImage='url('+grain.toDataURL()+')';
}
titleArt();
const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,innerWidth/innerHeight,.04,460);
let renderer;
try{renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'})}
catch(e){$('loading').textContent='WebGL 2 unavailable. Enable graphics acceleration and restart your browser.';throw e}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
camera.rotation.order='YXZ';scene.add(camera);
const unit=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,16),sphere=new T.SphereGeometry(1,16,12),quad=new T.PlaneGeometry();
const mats=new Map(),assets=new Set([unit,cylinder,sphere,quad]);
function material(color,unlit=false){
 if(typeof color==='object')return color;
 const k=color+(unlit?'u':'');if(!mats.has(k))mats.set(k,unlit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.72,metalness:.18}));return mats.get(k)
}
function group(p,x=0,y=0,z=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function mesh(p,geo,col,x,y,z,w,h,d){
 const o=new T.Mesh(geo,material(col));o.scale.set(w,h,d);o.position.set(x,y,z);p.add(o);o.castShadow=o.receiveShadow=!o.material.isMeshBasicMaterial;return o
}
const box=(p,x,y,z,w,h,d,c)=>mesh(p,unit,c,x,y,z,w,h,d);
const ball=(p,x,y,z,w,h,d,c)=>mesh(p,sphere,c,x,y,z,w,h,d);
const cyl=(p,x,y,z,r,h,c)=>mesh(p,cylinder,c,x,y,z,r,h,r);
const face=(p,x,y,z,w,h,c)=>mesh(p,quad,c,x,y,z,w,h,1);
const lit=c=>material(c,true);
function between(p,a,b,r,c){const v=b.clone().sub(a),m=a.clone().lerp(b,.5),o=cyl(p,m.x,m.y,m.z,r,v.length(),c);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
function noise(c,w,h,k){
 const im=c.getImageData(0,0,w,h),a=im.data;
 for(let i=0;i<a.length;i+=4){const d=(rng()-.5)*k;for(let j=0;j<3;j++)a[i+j]+=d}
 c.putImageData(im,0,0)
}
function surface(base,kind){
 const map=tex(paint(512,512,(c,w,h)=>{
 c.fillStyle=base;c.fillRect(0,0,w,h);
 for(let i=0;i<6000;i++){
   c.fillStyle=rng()<.5?'#00000012':'#ffffff09';
   const x=rng()*w,y=rng()*h;c.fillRect(x,y,1+rng()*6,rng()**4*140)
 }
 if(kind==='wall'){
  for(let i=0;i<512;i+=128){c.fillStyle='#191e2277';c.fillRect(0,i,w,2);c.fillStyle='#ffffff33';c.fillRect(0,i+2,w,1);
   for(let j=0;j<512;j+=256){c.fillStyle='#080b1066';c.fillRect(j,i,2,128);for(let n of [12,242])for(let t of [14,112])c.fillRect(j+n,i+t,4,4)}}
  c.fillStyle='#272e3199';c.fillRect(0,460,512,52)
 }else if(kind==='steel'){
  for(let i=0;i<512;i+=24){c.fillStyle='#0c10144a';c.fillRect(i,0,11,512);c.fillStyle='#ffffff45';c.fillRect(i+11,0,2,512)}
  for(let i of [0,495]){c.fillStyle='#17222a88';c.fillRect(0,i,512,17)}
 }else if(kind==='road'){
  for(let i=0;i<9500;i++){c.fillStyle='#131b2112';c.fillRect(rng()*512,rng()*512,rng()*45,2)}
  for(let i=0;i<36;i++){let x=rng()*512,y=rng()*512;c.beginPath();c.moveTo(x,y);for(let j=0;j<12;j++){x+=rng()*20-7;y+=rng()*9;c.lineTo(x,y)}c.strokeStyle='#080d1266';c.stroke()}
 }
 noise(c,w,h,kind==='road'?63:32)
 }));
 return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:kind==='wall'?.19:kind==='road'?.075:.03,roughness:kind==='road'?.33:kind==='steel'?.41:.84,metalness:kind==='steel'?.67:.03})
}
const wall=surface('#878785','wall'),steel=surface('#395964','steel'),red=surface('#934536','steel'),cloth=surface('#363f41','cloth'),road=surface('#3c464c','road'),snow=surface('#ced9de','road'),armor=surface('#232a2c','cloth');
const glowMap=tex(paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [n,v] of [[0,1],[.08,.56],[.28,.19],[.62,.05],[1,0]])g.addColorStop(n,'rgba(255,255,255,'+v+')');c.fillStyle=g;c.fillRect(0,0,128,128)}));
function glow(p,x,y,z,size,color,alpha=.72){
 const mat=new T.SpriteMaterial({map:glowMap,color,transparent:true,opacity:alpha,blending:T.AdditiveBlending,depthWrite:false,fog:false});
 const o=new T.Sprite(mat);p.add(o);o.position.set(x,y,z);o.scale.setScalar(size);return o
}
const labels=new Map();
function label(p,txt,x,y,z,w,h,fg='#e4e6d9',bg='#121f26'){
 const k=txt+fg+bg;if(!labels.has(k)){
 const map=tex(paint(512,128,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.font='bold 92px Bahnschrift,Arial';c.textAlign='center';c.fillText(txt,256,98,476);noise(c,W,H,16)}));
 labels.set(k,new T.MeshBasicMaterial({map}))
 }return face(p,x,y,z,w,h,labels.get(k))
}
// Bake unmoving meshes by material. Actors and interactive props stay independent.
function bake(root){
 root.updateWorldMatrix(true,true);
 const inv=root.matrixWorld.clone().invert(),sets=new Map();
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!assets.has(o.geometry)||o.material.transparent)return;
 const m=o.material;if(!sets.has(m))sets.set(m,[]);sets.get(m).push(o)});
 for(const [mat,items] of sets){
  if(items.length<2)continue;
  const byShape=new Map();
  for(let o of items){if(!byShape.has(o.geometry))byShape.set(o.geometry,[]);byShape.get(o.geometry).push(o)}
  for(let [geo,arr] of byShape){
   if(arr.length<2)continue;
   const obj=new T.InstancedMesh(geo,mat,arr.length);
   arr.forEach((o,i)=>{obj.setMatrixAt(i,inv.clone().multiply(o.matrixWorld));o.removeFromParent()});
   obj.castShadow=obj.receiveShadow=!mat.isMeshBasicMaterial;root.add(obj)
  }
 }
}
const ink=0x11161a,gunmetal=0x313a40,edge=0x60696c,nylon=0x38423e;
const opticRim=new T.TorusGeometry(.051,.009,9,36);
const sightLens=new T.CircleGeometry(.051,32);
const opticTube=new T.CylinderGeometry(.052,.052,.079,32,1,true);
const lensFinish=new T.MeshBasicMaterial({color:0x48a7ac,transparent:true,opacity:.135,side:T.DoubleSide});
const sightSteel=new T.MeshStandardMaterial({color:0x363c42,roughness:.36,metalness:.43,bumpMap:steel.map,bumpScale:.0012,side:T.DoubleSide});
for(const geo of [opticRim,sightLens,opticTube])assets.add(geo);
function rifle(parent,id=0,firstPerson=false){
 const g=group(parent),pistol=id===1,long=id===3,pump=id===2,auto=id===4;
 const finish=pump?0x77523b:long?0x647262:auto?0x574b3e:gunmetal;
 const length=pistol?.105:long?.54:pump?.45:auto?.28:.36;
 box(g,0,0,0,.088,.115,.29,finish);
 box(g,0,.044,-.035,.092,.047,.245,ink);
 box(g,0,-.093,.055,.067,.16,.09,ink).rotation.x=-.25;
 if(!pistol){
 box(g,0,0,-.14-length/2,.081,.087,length,finish);
 for(let i=0;i<length*60;i++){
  const z=-.145-i*.016;
  box(g,0,.055,z,.086,.014,.009,ink);
  if(i%2===0)box(g,0,.007,z,.083,.025,.017,ink)
 }
 box(g,0,-.034,-.22,.09,.033,.23,pump?0x39271b:ink);
 box(g,0,0,.24,.073,.109,.24,ink);
 }
 for(let i=0;i<12;i++){
  box(g,0,.073,.123-i*.02,.079,.011,.014,firstPerson?machined:gunmetal);
  if(firstPerson)for(const s of [-1,1])box(g,s*.04,.073,.123-i*.02,.006,.009,.014,graphite).rotation.z=s*.62
 }
 for(let s of [-1,1]){
  box(g,s*.046,.016,.02,.006,.034,.09,ink);
  for(let j=0;j<5;j++)box(g,s*.046,-.024,.07-j*.014,.007,.023,.005,edge)
 }
 const end=-length-.14;
 const tube=(y,z,r,l,c)=>{const a=cyl(g,0,y,z,r,l,c);a.rotation.x=pi/2;return a};
 tube(0,end-.058,.022,.15,ink);tube(0,end-.14,pistol?.032:.026,pistol?.25:.07,gunmetal);
 if(long){
 if(!firstPerson){tube(.133,-.028,.051,.315,ink);for(let z of [-.19,.12])tube(.133,z,.063,.078,gunmetal);
 tube(.133,.161,.049,.004,0x163446);cyl(g,0,.19,-.028,.028,.052,edge)}
 }else if(firstPerson&&id===0){reflexHousing(g)
 }else if(!pistol&&!pump){
 mesh(g,opticTube,sightSteel,0,.126,-.035,1,1,1).rotation.x=pi/2;
 mesh(g,sightLens,lensFinish,0,.126,-.04,1,1,1);
 for(const z of [.004,-.074])mesh(g,opticRim,ink,0,.126,z,1,1,1);
 box(g,0,.073,-.03,.099,.026,.097,sightSteel);
 cyl(g,.058,.126,-.021,.021,.025,sightSteel).rotation.z=pi/2;
 cyl(g,0,.188,-.035,.018,.016,sightSteel);
 for(let j=0;j<12;j++){
  const a=pi*j/6;
  box(g,.055*Math.sin(a),.126+.055*Math.cos(a),-.029,.006,.003,.035,0x151719).rotation.z=-a
 }
 ball(g,0,.126,.002,.003,.003,.003,lit(0xff4626))
 }else{
 box(g,0,.085,end,.012,.038,.016,ink);box(g,0,.097,end+.009,.009,.009,.003,lit(0xff7735))
 }
 
 g.userData.tip=end-(pistol?.27:.18);
 if(firstPerson)detailReceiver(g,id,g.userData.tip);
 bake(g);
 const mag=group(g,0,-.107,pistol?.064:-.09);
 if(auto)cyl(mag,0,-.039,0,.106,.102,ink);
 else if(!pump){
 box(mag,0,0,0,.071,.21,.103,ink).rotation.x=.15;
 box(mag,0,-.055,0,.075,.086,.116,gunmetal)
 }else box(mag,0,.043,-.19,.084,.06,.17,0x68472c);
 g.userData.mag=mag;return g
}
function soldier(parent,hero=false,boss=false){
 const root=group(parent),body=group(root),dark=hero?cloth:boss?0x493733:patrolFabric();
 // Outfitted torso, carrier webbing and jointed limbs. Local forward is -Z.
 ball(body,0,1.235,0,.30,.41,.178,dark);box(body,0,1.246,0,.482,.49,.35,armor);
 cyl(body,0,1.548,0,.164,.135,cloth);
 ball(body,0,1.698,-.035,.141,.182,.153,ink);
 ball(body,0,1.79,-.014,.166,.134,.185,hero?armor:0x343b3c);
 cyl(body,0,1.78,-.01,.172,.042,ink);
 box(body,0,1.714,-.176,.225,.064,.043,0x0b1417);
 box(body,0,1.722,-.2,.184,.009,.005,lit(boss?0xf64222:0xc29255));
 for(let s of [-1,1]){
  ball(body,.157*s,1.692,0,.046,.078,.06,0x232925);
  box(body,.16*s,1.515,0,.086,.075,.333,nylon).rotation.z=s*.16;
  ball(body,s*.286,1.398,0,.123,.14,.134,dark);
  const el=V(s*.338,hero?1.06:1.168,hero?-.022:-.128);
  between(body,V(s*.285,1.41,0),el,.1,dark);
  between(body,el,V(hero?s*.085:.066,1.32,s<0?-.51:-.24),.079,dark);
  cyl(body,s*.313,1.286,-.037,.107,.079,hero?armor:boss?0xde3621:0xc55925);
  box(body,s*.222,.99,.05,.11,.182,.189,nylon)
 }
 for(let i=-1;i<=1;i++)box(body,.125*i,1.17,-.197,.115,.183,.068,nylon);
 box(body,0,.954,0,.46,.138,.335,ink);
 if(!hero){
 patrolGear(body,dark,boss);
 for(let k=0;k<4;k++)box(body,0,1.12+k*.06,.186,.39,.027,.026,nylon);
 for(let s of [-1,1])box(body,s*.161,1.34,.19,.047,.31,.05,cloth);
 ball(body,0,1.55,0,.204,.062,.197,armor);
 box(body,0,1.83,-.177,.074,.05,.058,gunmetal);
 }
 const legs=[];
 for(let s of [-1,1]){
  const l=group(root,s*.132,.925,0);legs.push(l);
  between(l,V(),V(s*.03,-.43,-.022),.115,dark);
  between(l,V(s*.03,-.43,-.022),V(s*.05,-.823,.018),.087,dark);
  box(l,s*.035,-.44,-.086,.145,.154,.087,ink);box(l,s*.044,-.835,-.03,.168,.17,.275,ink);
  box(l,s*.079,-.26,.013,.152,.174,.198,cloth);
  if(!hero){
   ball(l,s*.03,-.378,-.021,.116,.185,.109,dark);
   ball(l,s*.035,-.44,-.11,.092,.12,.046,nylon);
   cyl(l,s*.047,-.687,.01,.097,.083,ink);
   box(l,s*.044,-.905,-.048,.173,.041,.291,0x151819)
  }
 }
 const gun=hero?rifle(body,0):null;
 if(hero){
  gun.position.set(.103,1.356,-.355);gun.rotation.x=-.89;
  box(body,0,1.23,.215,.48,.51,.19,armor);
  box(body,0,1.23,.315,.4,.43,.075,cloth);
  for(let j=0;j<5;j++)for(let i=-2;i<=2;i++)box(body,.073*i,1.05+j*.048,.367,.064,.033,.024,0x1d2424);
  for(let s of [-1,1]){box(body,.192*s,1.278,.356,.036,.363,.024,ink);box(body,s*.185,1.377,.373,.055,.045,.02,edge)}
  label(body,'WARD',0,1.364,.371,.264,.073,'#bdb9ac','#1b2022');
  box(body,-.249,1.31,.185,.092,.203,.13,ink);
  between(body,V(-.25,1.38,.19),V(-.325,1.914,.196),.009,ink);
  for(let i=0;i<6;i++)box(body,0,1.16+i*.011,.383,.131,.006,.003,i===2?0xb15832:0x60655e);
  const slung=rifle(body,3);slung.position.set(.304,1.12,.315);slung.rotation.order='ZXY';slung.rotation.set(1.43,0,-.23,'ZXY')
 }
 bake(body);if(boss)root.scale.setScalar(1.13);
 return {root,body,legs,carried:gun}
}
