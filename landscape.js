'use strict';
// Joined ridges around the pass. Slope controls snow retention.
function mountain(p,r){
 const mat=woodlandAsset('ridge',()=>{
  const canvas=paint(512,512,c=>{
   const field=terrainNoise(512,72,[[8,5,85],[24,12,72],[75,30,61],[160,71,55],[260,199,46],[504,480,35]]);
   const img=c.createImageData(512,512);
   for(let i=0;i<field.length;i++){
    const l=236+field[i]*.72;
    img.data[i*4]=l;img.data[i*4+1]=l;img.data[i*4+2]=l;img.data[i*4+3]=255
   }
   c.putImageData(img,0,0)
  });
  return new T.MeshBasicMaterial({map:tex(canvas),vertexColors:true,side:T.DoubleSide,fog:false})
 });
 const seed=r()*57;
 for(let layer=0;layer<2;layer++){
  const steps=layer?616:384,rows=layer?23:9;
  const points=[],colors=[],faces=[],uv=[];
  const phase=layer*4+seed;
  for(let j=0;j<=rows;j++)for(let i=0;i<=steps;i++){
   const a=pi*2*(i%steps)/steps,u=j/rows;
   const t=a+phase;
   const summit=74+Math.cos(5*t)*10+Math.sin(7*t)*9+Math.cos(13*t)*6+Math.sin(39*t)*2.1;
   const ridge=a+.063*u+.018*Math.sin(13*t+u*5);
   const cut=Math.abs(Math.sin(ridge*16))+.43*Math.sin(ridge*51)+.22*Math.cos(95*ridge)+.16*Math.sin(167*ridge);
   const radius=layer?104+68*u+cut*6:173+51*u+4*cut;
   const height=layer?summit-30:summit+14;
   const y=-9+u*height+cut*(3+u*5)+1.4*Math.sin(a*112+7*u);
   points.push(radius*Math.cos(a),y,radius*Math.sin(a));
   uv.push(27*i/steps,1.8*u+.006*cut);
   if(i<steps&&j<rows){
    const b=j*(steps+1)+i;
    faces.push(b,b+1,b+steps+1,b+1,b+steps+2,b+steps+1)
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(faces);geo.computeVertexNormals();
  const normals=geo.attributes.normal;
  for(let i=0;i<normals.count;i++){
   const t=Math.floor(i/(steps+1))/rows,ny=Math.abs(normals.getY(i));
   const facing=(normals.getX(i)*.67-normals.getZ(i)*.36)*Math.sign(normals.getY(i));
   const white=clamp((ny-.55)*3.3+t*.72+facing*.16,.07,1);
   const value=clamp(.094+.6*white+.19*facing,.07,.87);
   const haze=layer?.97-.53*t:.89;
   colors.push(mix(value*.87,.52,haze),mix(value,.668,haze),mix(value*1.12,.84,haze))
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const obj=new T.Mesh(geo,mat);p.add(obj)
 }
}
function markStreet(p,x,z){
 for(let j=0;j<9;j++)box(p,x-4+j, .026,z,.52,.014,2.7,0x8e8d81);
 for(let side of [-1,1]){
  const railX=x+side*5;
  for(let j=0;j<6;j++)cyl(p,railX,.31,z+3.1+j*1.07,.059,.61,edge);
  box(p,railX,.61,z+5.73,.085,.076,5.4,edge)
 }
}
function districtDetails(p){
 const plan=special.district;
 if(!plan)return;
 const r=random(plan.id+913);
 for(const side of [-1,1]){
  for(let i=0;i<4;i++){
   const z=-60+38*i;
   if(mission.region===0)markStreet(p,side*25,z);
   const x=side*30;
   for(let j=0;j<4;j++){
    const length=3.1+r()*3;
    box(p,x+side*2,.032,z-j*1.98,length,.023,.064,0x9b947b)
   }
  }
  for(let j=0;j<5;j++){
   const z=-57+j*28;
   const x=side*61;
   if(dist({x,z},plan.exit)<10)continue;
   if(mission.region===0){
    box(p,x,4.41,z,5.6,8.8,14,windowsMat((j+plan.style)%3));
    addObstacle(x,z,5.6,14,8.8)
   }else if(mission.region===1){
    const height=5+3*(j%3);
    for(let k=0;k<height;k+=3)container(group(p,0,k,0),x,z,4.45,3,7.4,k%2?red:steel);
    addObstacle(x,z,4.45,7.4,Math.ceil(height/3)*3)
   }
  }
 }
 if(mission.region===0){
  for(const side of [-1,1]){
   const routeX=side*(25.9);
   for(const offset of [-.79,.79]){
    box(p,routeX+offset,.028,0,.053,.019,145,0x8b8880);
    for(let j=0;j<6;j++){
     const z=-72+j*24;
     between(p,V(routeX+offset,6.1,z),V(routeX+offset,5.7,z+12),.018,ink);
     between(p,V(routeX+offset,5.7,z+12),V(routeX+offset,6.1,z+24),.018,ink)
    }
   }
  }
 }
 for(const room of plan.rooms){
  const front=room.z+room.depth/2,x=room.x;
  for(let side of [-1,1]){
   const offset=x+side*(room.width*.5-1.6);
   if(dist({x:offset,z:front+1.24},plan.exit)<4)continue;
   box(p,offset,.32,front+1.24,2.14,.64,1.35,0x51483e);
   box(p,offset,.68,front+1.24,2.23,.14,1.46,0x80746a);
   for(let k=0;k<9;k++){
    const leaf=ball(p,offset+(r()-.5)*1.76,.86+r()*.17,front+1+r()*.53,.22,.27+r()*.36,.17,mission.region===2?0xa2ada4:k%3?0x344c31:0x536949);
    leaf.rotation.z=r()-.5
   }
   addObstacle(offset,front+1.24,2.23,1.46,.79)
  }
 }
}

// The stacks sit behind the playable perimeter. One draw call animates their
// wind-blown exhaust. Nothing here obstructs aiming or determines stealth.
function exhaustStacks(p,ice){
 const r=random(907+special.i);
 const sprite=woodlandAsset('exhaust',()=>{
  const map=tex(paint(128,128,c=>{
   const f=terrainNoise(128,261,[[6,7,1],[10,10,.5],[28,22,.31],[70,55,.27]]);
   const img=c.createImageData(128,128);
   for(let i=0;i<f.length;i++){
    const rad=Math.hypot((i%128-64)/64,((i>>7)-64)/64);
    const v=f[i];
    const m=i*4;
    img.data[m]=img.data[m+1]=img.data[m+2]=clamp(178+64*v,94,255);
    img.data[m+3]=255*clamp((1-rad)*1.32+v*.45,0,1)*clamp((1-rad)*4,0,1)
   }
   c.putImageData(img,0,0)
  }));
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping;return map
 });
 const stacks=[[-14,-82,13],[27,-87,9],[-69,14,17],[72,-19,16],[34,83,12]];
 const smoke=new T.InstancedMesh(quad,new T.MeshBasicMaterial({map:sprite,color:ice?0x344653:0x694e47,
   side:T.DoubleSide,fog:false,depthTest:true,transparent:true,opacity:ice?.31:.124,depthWrite:false}),stacks.length*12);
 const particles=[];
 for(const [x,z,height] of stacks){
  cyl(p,x,height*.5,z,.86,height,0x363836);
  for(let i=0;i<3;i++)cyl(p,x,height-1-i*2.35,z,.88,.79,0x994a34);
  cyl(p,x,height,z,.97,.36,edge);
  for(let j=0;j<12;j++)particles.push({x,z,height,age:j/12,phase:r()*6})
 }
 smoke.frustumCulled=false;stage.add(smoke);special.exhaust={smoke,particles,pose:new T.Object3D()}
}
function windOverStacks(time){
 const {smoke,particles,pose}=special.exhaust;
 for(let i=0;i<particles.length;i++){
  const a=particles[i],age=(a.age+time*.052)%1;
  pose.position.set(a.x+age*age*15+Math.sin(a.phase+age*6)*age*2,a.height+age*15,a.z+age*4);
  pose.quaternion.copy(camera.quaternion);pose.rotateZ(a.phase+age*1.5);
  pose.scale.setScalar((3+13*age)*Math.min(1,(1-age)*6,age*33));
  pose.updateMatrix();smoke.setMatrixAt(i,pose.matrix)
 }
 smoke.instanceMatrix.needsUpdate=true
}
function cargoMarkings(p,x,y,z,w,h,d){
 const g=group(p,x,y,z),metal=coldSteel();
 for(const end of [-1,1]){
  const faceEnd=group(g,0,0,end*(d*.5+.036));faceEnd.rotation.y=end<0?pi:0;
  box(faceEnd,0,0,0,.074,h-.12,.074,ink);
  for(const s of [-1,1]){
   const lock=s*w*.153;
   cyl(faceEnd,lock,0,.063,.036,h-.22,0x888780);
   box(faceEnd,lock+s*.169,-.51,.114,.403,.054,.072,edge);
   for(let j=-1;j<2;j++){
    box(faceEnd,s*w*.476,j*h*.354,.056,.206,.125,.095,metal);
    box(faceEnd,lock,j*h*.375,.095,.15,.071,.084,metal)
   }
  }
 }
 label(g,'RK  07  321',w*.30,h*.308,d*.5+.084,1.06,.214,'#d7cdb5','#2a302f');
 const diamond=box(g,-w*.31,-.34,d*.5+.073,.386,.386,.033,0xc08629);
 diamond.rotation.z=pi/4;
 label(g,'!',-w*.31,-.34,d*.5+.097,.147,.226,'#10151a','#c88627')
}
function craneLine(p){
 for(let j=0;j<3;j++){
  const x=[-28,15,51][j],z=-81-j*6,h=19+6*j;
  const crane=group(p,x,0,z);crane.rotation.y=.27-j*.28;
  for(let s of [-1,1]){
   const col=0xb3582c;
   between(crane,V(8*s,0,0),V(s*1.8,h,0),.55,col);
   between(crane,V(1.7*s,h+6,0),V(s*18,h+.8,0),.105,ink);
   box(crane,0,h+s*.72,0,39,.32,1.42,col);
   box(crane,1.7*s,h+3,0,.43,6,.45,col);
   for(let k=0;k<8;k++)between(crane,V(2.4*k*s,h-.7,0),V((2.4*k+1.24)*s,h+.73,0),.106,col)
  }
  box(crane,-6,h-1,0,3.8,2.4,2.7,0xa65030);
  box(crane,-6,h-.94,1.36,3.27,1.4,.15,0x243540);
  for(const s of [-1,1])cyl(crane,12+s*2,h-5,0,.051,9,ink);
  box(crane,12,h-9.83,0,5.1,.37,1.46,0x875042);
  glow(crane,1.8,h+6,0,4.35,0xff6531)
 }
}
function cityFacade(p,x,z,h,index){
 const b=group(p,x,0,z),trim=0x323d44;
 for(const side of [-1,1]){
  const g=group(b,side*2.238,0,0);g.rotation.y=side*pi/2;
  for(const y of [.22,.51,3.23,h-.25])box(g,0,y,0,4.24,.093,.119,trim);
  for(let i=0;i<2;i++){
   const u=i?1:-1;
   box(g,u,1.712,.061,1.29,1.7,.074,0x1b2b30);
   for(let k=0;k<3;k++)box(g,u-.48+k*.48,1.712,.116,.042,1.66,.038,trim);
   for(const y of [1.01,2.01,2.55])box(g,u,y,.115,1.35,.055,.067,trim);
   box(g,u,.853,.128,1.46,.121,.24,edge);
   if(h>6.36)shopWindow(g,u,4.86,.084,1.17,index+i+side)
  }
  box(g,1.75,h*.5,.1,.116,h,.147,trim);
  for(let j=0;j<4;j++)box(g,1.75,.89+j*1.44,.14,.194,.073,.178,edge);
  if(side===-1){
   box(g,-.62,3.25,.25,1.24,.67,.61,0x85827c);
   for(let k=0;k<6;k++)box(g,-.62,3.079+.074*k,.574,1.054,.031,.067,trim)
  }
 }
 for(const s of [-1,1]){
  box(b,s*1.934,1.42,2.158,.174,2.88,.16,trim);
  box(b,s*1.455,1.66,2.16,.65,1.29,.109,0x152434);
  box(b,s*1.455,1.66,2.22,.55,1.19,.079,index%3?0x3e555a:lit(0xffc584));
  box(b,s*1.455,1.69,2.295,.58,.051,.056,trim)
 }
 if(h>8.38){
  for(const s of [-1,1])shopWindow(b,s*1.1,7.53,2.165,1.28,index-s);
  box(b,0,6.17,2.17,4.3,.16,.29,trim)
 }
 if(index%2){
  cyl(b,1.41,h+1.62,1,.061,3.38,trim);
  for(let j=0;j<3;j++)box(b,1.41,h+3.01-j*.36,1,1.16+j*.38,.038,.057,trim)
 }else box(b,.42,h+.53,0,2.16,.97,2.68,steel)
}
