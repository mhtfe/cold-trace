'use strict';
// Each live tree has a tapered trunk and radial whorls of boughs.
// The perimeter forest uses a much cheaper crossed silhouette.
const woodlandAssets=new Map();
function woodlandAsset(id,create){
 if(!woodlandAssets.has(id)){
  const a=create();if(a.isBufferGeometry)assets.add(a);
  woodlandAssets.set(id,a)
 }
 return woodlandAssets.get(id)
}
function pineBough(frost){
 return woodlandAsset('bough'+frost,()=>paint(512,224,(c,w,h)=>{
  const r=random(236);
  function stroke(x,y,dx,dy,width,tone){
   c.lineWidth=width;c.strokeStyle=tone;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke()
  }
  const greens=['#263222','#364229','#4e562c','#586238','#717344','#827f50'];
  for(let branch=0;branch<2;branch++){
   const shift=branch*12-18;
   let ox=0,oy=103+shift;
   for(let j=0;j<40;j++){
    const u=j/40,x=3+j*12,y=100+shift+32*Math.sin(pi*u)-32*u;
    stroke(ox,oy,x-ox,y-oy,5.7-5*u,'#473422');ox=x;oy=y;
    for(const dir of [-1,1]){
     if(r()<.345)continue;
     const len=(1-.44*u)*(.35+r()*.76),dx=(28+r()*79)*len,dy=dir*(42+r()*63)*len;
     stroke(x,y,dx,dy,2.1,'#3f4123');
     const light=dir===-1?1:0;
     for(let k=0;k<9;k++){
      const t=k/9,a=x+t*dx,b=y+t*dy-6*t*t;
      const ex=(3+r()*24)*len,ey=(r()-.53)*72*len;
      stroke(a,b,ex,ey,3.8,greens[light+Math.floor(r()*3)]);
      for(let m=0;m<6;m++){
       const f=r(),snowy=frost&&dir<0&&ey<8;
       stroke(a+ex*f,b+ey*f,2+r()*13,(r()-.54)*23,snowy?4:1.55,
        snowy?(r()>.36?'#c6d6d8':'#8ca3a9'):greens[light+Math.floor(r()*5)])
      }
     }
    }
   }
  }
 }))
}
function leafMaterial(canvas){
 const map=tex(canvas);map.anisotropy=2;
 map.wrapS=map.wrapT=T.ClampToEdgeWrapping;
 return new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.37,vertexColors:true})
}
function farPine(id,frost){
 return woodlandAsset('firScreen'+id+frost,()=>{
  const branch=pineBough(frost),r=random(224+id);
  const c=paint(320,896,ctx=>{
   ctx.fillStyle='#53422f';ctx.beginPath();ctx.moveTo(151,896);ctx.lineTo(160,20);ctx.lineTo(169,896);ctx.fill();
   for(let j=0;j<160;j++){
    const t=j/160,y=46+t*(id===1?528:688);
    const length=(24+100*t**.62)*(.38+r()),dir=j%2?1:-1;
    ctx.save();ctx.translate(160,y);ctx.scale(dir,1);
    ctx.rotate(-.8+.98*t+r()*.45);
    ctx.drawImage(branch,-4,-.23*length,length,.5*length);ctx.restore()
   }
  });
  const mat=leafMaterial(c);mat.vertexColors=false;
  mat.color.setHex(0xbdb9ad);return mat
 })
}
function boughGeo(id){
 return woodlandAsset('crown'+id,()=>{
  const rand=random(991+id),pt=[],uv=[],rgb=[],idx=[];
  const low=[.285,.407,.215,.5][id];
  for(let j=0;j<15;j++){
   const t=j/15,y=.985-t*(.985-low),count=5+(j%3);
   for(let k=0;k<count;k++){
    const a=pi*2*(k/count+rand()*.064)+j*2.35;
    const dx=Math.cos(a),dz=Math.sin(a);
    const length=(.041+.153*t**.47)*(.58+rand()*.56);
    const rise=length*(.68-t*.91+(rand()-.5)*.7);
    const span=.281*length;
    const bright=.56+rand()*.31+(1-t)*.31;
    const offset=pt.length/3,twist=(rand()-.5)*2.12;
    const wingX=span*Math.sin(twist)*dz,wingY=span*Math.cos(twist),wingZ=-span*Math.sin(twist)*dx;
    for(const tip of [0,1])for(const s of [-1,1]){
     const l=length*tip-.006;
     pt.push(l*dx+s*wingX,y+rise*tip+s*wingY+.021*(rand()-.5),l*dz+s*wingZ);
     uv.push(tip,(s+1)/2);
     const v=bright*(tip?1.18:.49);
     rgb.push(v,v,v)
    }
    idx.push(offset,offset+1,offset+2,offset+2,offset+1,offset+3)
   }
  }
  const geo=new T.BufferGeometry();
  for(const [name,data,size] of [['position',pt,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
  geo.setIndex(idx);geo.computeVertexNormals();return geo
 })
}
function grassFinish(brush,frost){
 return woodlandAsset('grass'+brush+frost,()=>{
  const r=random(brush?66:23);
  const image=paint(384,192,(c,w,h)=>{
   const tones=frost?['#849294','#8c8a67','#ae976b','#dee4df']:brush?['#3b481d','#65712e','#79813c','#a0a450']:['#837541','#585d24','#b09558','#a9a256'];
   for(let j=0;j<(brush?21:370);j++){
    const tone=tones[Math.floor(r()*4)],x=brush?161+r()*61:48+r()*288;
    const dx=(r()-.5)*(brush?309:104),dy=-(r()*.77+.23)*(brush?169:154);
    const fade=c.createLinearGradient(x,h,x+dx,h+dy);fade.addColorStop(0,'#2c2212');fade.addColorStop(1,tone);
    c.fillStyle=c.strokeStyle=fade;c.beginPath();c.moveTo(x,h);
    c.quadraticCurveTo(x+dx*.27,h+dy*.82,x+dx,h+dy);
    c.quadraticCurveTo(x+dx*.29+(brush?2:6),h+dy*.82,x+4,h);c.fill();
    if(brush)for(let k=3;k<17;k++)for(let q of [-1,1]){
     const u=k/17,sx=x+dx*(.54*u+.46*u*u),sy=h+dy*(1.64*u-.64*u*u);
     c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+q*23*(1.35-u)+dx*.06,sy-13+u*5);c.lineTo(sx+dx*.04,sy-6);c.fill()
    }
   }
  });
  const mat=leafMaterial(image);mat.vertexColors=false;mat.alphaTest=.31;return mat
 })
}
function pine(p,x,z,h,id,frost,angle,distant=false){
 if(distant){
  const cards=farPine(id%2,frost);
  for(const offset of [0,pi/2]){
   const card=face(p,x,h*.49,z,h*.39,h,cards);card.rotation.y=angle+offset
  }
  return
 }
 const bark=woodlandAsset('pineBark',()=>{
  const m=weatheredSurface(0x685143,'bark');
  for(const t of [m.map,m.normalMap])t.repeat.set(1,5);
  return m
 });
 const stem=woodlandAsset('stem',()=>new T.CylinderGeometry(.13,1,1,9));
 const radius=.0115*h;
 const tree=mesh(p,stem,bark,x,h*.498,z,radius,h,radius);tree.rotation.y=angle;
 const needles=woodlandAsset('needles'+frost,()=>leafMaterial(pineBough(frost)));
 mesh(p,boughGeo(id),needles,x,0,z,h,h,h).rotation.y=angle;
 for(let k=0;k<6;k++){
  const a=angle+k*2.4,y=h*(.135+k*.045);
  between(p,V(x,y,z),V(x+Math.cos(a)*radius*2.3,y+.056,z+Math.sin(a)*radius*2.3),radius*.108,bark)
 }
}
function forestFloor(p,trees,r,frost){
 const grass=grassFinish(false,frost),fern=grassFinish(true,frost);
 const rock=woodlandAsset('slate',()=>weatheredSurface(0x625e55,'stone'));
 const stone=woodlandAsset('shard',()=>{
  const geo=new T.DodecahedronGeometry(1,0),pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)+Math.sin(pos.getX(i)*8+pos.getZ(i)*3)*.29);
  geo.computeVertexNormals();return geo
 });
 for(const {x,z,h} of trees){
  for(let j=0;j<(frost?4:14);j++){
   const angle=2*pi*r(),d=.18+r()*(j<6?1:2.55),xx=x+Math.sin(angle)*d,zz=z+Math.cos(angle)*d;
   if(Math.abs(xx)<2.05)continue;
   if(j===0||j===3){
    const s=.15+r()*.43;
    mesh(p,stone,r()>.46&&frost?snow:rock,xx,s*.12,zz,s,s*.71,s*.83).rotation.y=angle;continue
   }
   const size=.13+r()**2*.61;
   for(const a of [0,pi/2])face(p,xx,size*.46,zz,size*2.05,size,j%3?grass:fern).rotation.y=angle+a
  }
  if(frost)ball(p,x,-.18,z,1.35,h*.032,1.23,snow)
 }
 for(let i=0;i<370;i++){
  const z=r()*70-35,x=(r()-.5)*12;
  const s=.014+r()**3*.081;
  mesh(p,stone,i%2?rock:frost?snow:nylon,x,s*.03,z,s,s*.47,s*.78).rotation.y=r()*pi
 }
}
function plantWoodland(frost){
 const r=random(2191+special.i),trees=[],plan=special.district;
 if(!plan)return;
 const canopy=group(stage),distant=group(stage);
 // Use the same positions and trunk collisions on every graphics preset.
 const reserved=[...(special.course?.reserved||[]),...actorRoutePoints(),plan.exit,...guards,...supplies,...barrels,{x:19,z:-24},{x:19,z:22},{x:0,z:-24}];
 function plant(x,z,h,id){
  if(Math.abs(x-(special.course?.axis(z)||0))<3.05||solids.some(b=>!b.roof&&Math.abs(x-b.x)<b.w+1.22&&Math.abs(z-b.z)<b.d+1.22)||reserved.some(q=>dist({x,z},q)<2.35))return;
  if(plan.rooms.some(t=>Math.abs(t.x-x)<t.width/2+1.4&&Math.abs(t.z-z)<t.depth/2+3.1))return;
  const point={x,z,h};trees.push(point);
  const angle=r()*pi*2;
  pine(canopy,x,z,h,id,frost,angle);pine(distant,x,z,h,id,frost,angle,true);
  addObstacle(x,z,h*.021,h*.021,h)
 }
 if(!frost){
  for(const [x,z,h,id] of [[6,21,17,1],[9,18,21,3],[5,15,19,0],[4,9,13,2],[-9,21,16,1],[-8,16,20,0],[-8,12,17,1],[-4,3,14,2],[8,6,21,1],[-12,14,15,0],[-5,29,18,1]])plant(x,z,h,id);
 }
 for(let j=0;j<520&&trees.length<(frost?40:151);j++){
  const x=(r()-.5)*124,z=(r()-.5)*148;
  if(frost&&Math.abs(x)<22&&Math.abs(z)<29)continue;
  if(!frost&&Math.abs(x)>19&&Math.abs(x)<28)continue;
  plant(x,z,(frost?6:11)+r()*11,j%4)
 }
 if(!frost)for(let j=0;j<48;j++){
  const x=(r()-.5)*39,z=(r()-.5)*61;
  if(z>19&&Math.abs(x)<9)continue;
  plant(x,z,10+11*r(),j%4)
 }
 const fringe=group(stage);
 for(let j=0;j<315;j++){
  const x=(r()-.5)*165,z=(r()-.5)*195,side=j%2===0;
  pine(fringe,side?Math.sign(x)*(69+r()*18):x,side?z:Math.sign(z)*(81+r()*15),9+r()*17,j,frost,r()*pi,true)
 }
 bake(fringe);fringe.traverse(o=>{o.castShadow=false;o.receiveShadow=false});
 const floor=group(stage);forestFloor(floor,trees,r,frost);bake(floor);
 floor.traverse(o=>o.castShadow=false);
 bake(canopy);bake(distant);
 special.trees=trees;special.treeBatches=[];
 for(const [root,layer] of [[floor,0],[canopy,1],[distant,2],[fringe,3]])root.traverse(o=>{
  if(!o.isInstancedMesh)return;
  if(layer>=2)o.castShadow=o.receiveShadow=false;
  o.computeBoundingSphere();o.instanceMatrix.setUsage(T.DynamicDrawUsage);
  special.treeBatches.push({o,layer,source:o.instanceMatrix.array.slice()})
 })
}

function addForestLight(){
 const r=random(716),sunDir=sun.userData.offset.clone().normalize();
 const rays=woodlandAsset('shafts',()=>{
  const canvas=paint(128,256,(c,w,h)=>{
   const data=c.createImageData(w,h);
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const a=4*(j*w+i),u=i/w-.5;
    data.data[a]=255;data.data[a+1]=211;data.data[a+2]=125;
    data.data[a+3]=255*Math.exp(-32*u*u)*Math.sin(j*pi/h)**2
   }
   c.putImageData(data,0,0)
  });
  return new T.MeshBasicMaterial({map:tex(canvas),opacity:.066,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false})
 });
 const beams=special.shafts=new T.InstancedMesh(quad,rays,57);
 const transform=new T.Object3D();
 const lateral=V().crossVectors(sunDir,V(0,1,0)).normalize();
 transform.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(lateral,sunDir,V().crossVectors(lateral,sunDir)));
 for(let j=0;j<beams.count;j++){
  transform.position.set(r()*72-36,4+r()*2,r()*92-46);
  transform.scale.set(.93+r()**3*6,29+r()*11,1);
  transform.updateMatrix();beams.setMatrixAt(j,transform.matrix)
 }
 stage.add(beams);
 const dustGeo=new T.BufferGeometry();
 dustGeo.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:540*3},(_,i)=>(r()-.5)*(i%3===1?10:29)),3));
 const dust=special.dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xffe6ae,map:glowMap,size:.066,opacity:.66,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 stage.add(dust)
}
function updateForestLight(time){
 const visible=settings.quality>0&&!indoor(player);
 special.shafts.visible=visible;
 special.dust.visible=visible&&!settings.low;
 if(!special.dust.visible)return;
 special.dust.position.set(Math.round(player.x/20)*20+Math.sin(time*.25)*1.3,1+Math.sin(time*.4)*.36,Math.round(player.z/20)*20+Math.cos(time*.12));
 special.dust.rotation.y=time*.029
}

// Repack the instanced batches only on a change of viewing cell or quality.
// Mesh counts can change, while the list of collision shapes stays immutable.
function updateWoodlandDistance(){
 const cellX=Math.round(camera.position.x/2),cellZ=Math.round(camera.position.z/2);
 const quality=settings.quality,scale=Math.round(resolution*5)/5;
 const stamp=[cellX,cellZ,quality,scale].join('/');
 if(stamp===special.treeStamp)return;
 special.treeStamp=stamp;
 const x=cellX*2,z=cellZ*2;
 const grass=([16,25,36][quality]*scale)**2,canopy=([26,38,53][quality]*scale)**2;
 const limit=(special.forest?77:98)**2;
 for(const {o,layer,source} of special.treeBatches){
  let n=0;
  const target=o.instanceMatrix.array;
  for(let i=0;i<source.length;i+=16){
   const d=(source[i+12]-x)**2+(source[i+14]-z)**2;
   if(d>limit||layer===0&&d>grass||layer===1&&d>canopy||layer===2&&d<=canopy)continue;
   for(let j=0;j<16;j++)target[n*16+j]=source[i+j];
   n++
  }
  o.count=n;o.visible=n>0;o.instanceMatrix.needsUpdate=true
 }
}
// Old saves may place a character in the middle of a newly planted tree.
function clearRestoredTrunk(actor){
 if(!special.trees.some(t=>dist(t,actor)<t.h*.012+.52)||!blocked(actor.x,actor.z,.36,actor.y))return;
 for(let ring=1;ring<=5;ring++)for(let j=0;j<12;j++){
  const x=actor.x+Math.sin(j*pi/6)*ring*.46,z=actor.z+Math.cos(j*pi/6)*ring*.46;
  if(blocked(x,z,.39,actor.y))continue;
  actor.x=x;actor.z=z;
  if(actor.root)actor.root.position.set(x,actor.y,z);
  if(actor.loot)actor.loot.position.set(x,actor.y+.18,z);
  return
 }
}
