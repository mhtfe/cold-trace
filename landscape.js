'use strict';
// A continuous ridge protects the sight line to the edge of the snow maps.
const rockFinish=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88,flatShading:true,fog:false});
const treeFinish=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86});
const branchTypes=[];
function firShape(id){
 if(branchTypes[id])return branchTypes[id];
 const r=random(id+580);
 const points=[],colors=[];
 function triangle(a,b,c,color){
  points.push(...a,...b,...c);
  for(let k=0;k<3;k++)colors.push(...color)
 }
 for(let tier=0;tier<19;tier++){
  const y=.12+tier*.045;
  for(let i=0;i<11;i++){
   const angle=i*2*pi/11+tier*.87;
   const rad=(1-y)*(.22+.13*r());
   const x=rad*Math.sin(angle),z=rad*Math.cos(angle);
   const tips=[[x,y-rad*.29,z],[x*.75+z*.32,y,z*.75-x*.32],[x*.75-z*.32,y,z*.75+x*.32]];
   const shade=.045+r()*.11;
   triangle([0,y+.105,0],tips[1],tips[0],[shade*.5,shade,shade*.82]);
   triangle([0,y+.105,0],tips[0],tips[2],[shade*.63,shade*.96,shade]);
   if((tier+i)%3!==0)triangle([0,y+.111,0],tips[1],[x*.92,y-rad*.132,z*.88],[.5,.62,.68])
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 assets.add(geo);branchTypes[id]=geo;return geo
}
function mountain(p,r){
 const segments=322,layers=18;
 const points=[],colors=[],faces=[];
 const seed=r()*57;
 for(let j=0;j<=layers;j++)for(let i=0;i<=segments;i++){
  const a=2*pi*i/segments,u=j/layers;
  const peak=39+Math.cos(a*4+seed)*9+Math.sin(a*7+seed)*9+Math.sin(a*15)*6+Math.cos(a*37)*3+Math.sin(a*63)*2;
  const bulge=7*Math.sin(a*17+u*1.6)+4*Math.cos(a*47+u*4);
  const radius=110+u*59+bulge;
  const y=-9+peak*u+3.1*Math.sin(a*41+u*2)*u+r()*3.4;
  points.push(radius*Math.cos(a),y,radius*Math.sin(a));
  const white=clamp((u-.54)*2+Math.cos(a*37+u)*.26+r()*.37,.02,.94);
  colors.push(.134+.18*white,.183+.2*white,.234+.24*white);
  if(i<segments&&j<layers){
   const b=j*(segments+1)+i;
   faces.push(b,b+1,b+segments+1,b+1,b+segments+2,b+segments+1)
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(faces);geo.computeVertexNormals();
 p.add(new T.Mesh(geo,rockFinish));
 for(let j=0;j<197;j++){
  const a=j*2.4,d=81+r()*31,h=4+r()*13,x=Math.sin(a)*d,z=Math.cos(a)*d;
  if(Math.abs(x)<67&&Math.abs(z)<79)continue;
  cyl(p,x,h*.23,z,.135,h*.62,0x382f2a);
  mesh(p,firShape(j%3),treeFinish,x,0,z,h,h,h)
 }
 for(let i=0;i<21;i++){
  const x=(i%2?1:-1)*(57+r()*5),z=r()*143-71,h=5+r()*7;
  if(dist({x,z},special.district.exit)<6.8)continue;
  mesh(p,firShape(i%3),treeFinish,x,0,z,h,h,h);
  cyl(p,x,1.3,z,.127,2.7,0x3c3024);
  ball(p,x,-.16,z,2.8,.78,2.5,snow)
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
