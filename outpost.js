'use strict';
function corrugated(){
 return woodlandAsset('sheet',()=>weatheredSurface(0x79796c,'sheet'))
}
function coldSteel(){
 return woodlandAsset('iron',()=>weatheredSurface(0x394244,'steel'))
}
function screenWire(){
 return woodlandAsset('fence',()=>{
  const canvas=paint(512,256,(c,w,h)=>{
   for(let j=-16;j<=32;j++)for(const s of [-1,1]){
    c.strokeStyle='#2e2925';c.lineWidth=3.2;
    c.beginPath();c.moveTo(j*32,0);c.lineTo(j*32+s*h*.75,h);c.stroke();
    c.strokeStyle='#bcb6a6';c.lineWidth=1.6;c.stroke()
   }
  });
  const map=tex(canvas);map.repeat.set(3,3);
  return new T.MeshLambertMaterial({map,alphaTest:.32,side:T.DoubleSide})
 })
}
function wireFence(p,x,z,count){
 const g=group(p,x,0,z),metal=coldSteel();
 for(let i=0;i<=count;i++){
  const u=i*3;
  cyl(g,u,1.31,0,.048,2.62,metal);
  between(g,V(u,2.58,0),V(u,2.98,.24),.029,metal);
  cyl(g,u,.12,0,.103,.23,wall);
  if(!i)continue;
  face(g,u-1.5,1.32,0,3,2.47,screenWire());
  for(let j=0;j<3;j++)between(g,V(u-3,2.67+.137*j,.049+j*.084),V(u,2.67+.137*j,.049+j*.084),.009,metal);
  for(const y of [.07,2.55])box(g,u-1.5,y,0,3,.04,.04,metal)
 }
 addObstacle(x+1.5*count,z,count*3,.095,2.68)
}
function forestBarrier(p){
 wireFence(p,-16.22,22.07,3);wireFence(p,6.6,18.3,4);
 const foot=group(p,2.78,0,17.1);
 const oxide=0x9a3224,enamel=0xd4cab0;
 box(foot,0,.15,0,.74,.3,.81,wall);
 box(foot,0,.71,0,.44,1,.43,oxide);
 box(foot,0,1.12,0,.51,.28,.51,coldSteel());
 cyl(foot,0,1.19,.25,.109,.13,edge).rotation.x=pi/2;
 const gate=group(foot,0,1.18,.32);gate.rotation.z=-.98;
 for(let j=0;j<11;j++)box(gate,-.245-.49*j,0,0,.49,.136,.082,j%2?oxide:enamel);
 box(gate,-2.61,.083,0,5.25,.025,.089,edge);
 cyl(foot,.135,1.39,0,.066,.153,lit(0xff6b29));glow(foot,.135,1.44,.02,.84,0xff6b29);
 addObstacle(2.78,17.1,.69,.79,1.35);
 for(const x of [-2.54,3.54]){
  cyl(p,x,.54,20.23,.068,1.08,oxide);
  for(const h of [.37,.76,1.05])cyl(p,x,h,20.23,.071,.106,enamel);
  cyl(p,x,.076,20.23,.154,.152,wall);addObstacle(x,20.23,.17,.17,1.09)
 }
 const warning=group(p,-2.37,0,22.17);
 cyl(warning,0,.87,0,.035,1.73,edge);
 const oct=woodlandAsset('roadSign',()=>new T.CylinderGeometry(.397,.397,.05,8));
 mesh(warning,oct,enamel,0,1.57,0,1,1,1).rotation.set(pi/2,pi/8,0);
 mesh(warning,oct,oxide,0,1.57,.026,.92,.72,.92).rotation.set(pi/2,pi/8,0);
 label(warning,'STOP',0,1.57,.051,.591,.191,'#f3e7d4','#962c23');warning.rotation.y=.34;addObstacle(-2.37,22.17,.094,.094,1.8);
 for(const x of [-7.72,10.15])powerPole(p,x,22.38);
 for(let j=0;j<3;j++)for(let k=0;k<8;k++){
  const v=i=>V(-7.72+i*17.87/8,7.29-.81*Math.sin(i*pi/8),22.38+j*.37);
  between(p,v(k),v(k+1),.012,ink)
 }
}
function powerPole(p,x,z){
 cyl(p,x,3.72,z,.108,7.44,cloth);
 box(p,x,7.15,z+.37,.11,.14,1.62,nylon);
 for(let i=0;i<3;i++)cyl(p,x,7.22,z+.37*i,.072,.16,edge);
 for(let j=0;j<4;j++)cyl(p,x,.54+j*.21,z,.111,.077,j%2?ink:0xc49137)
}
function fieldOffice(p,x,z,index,ice=false){
 const booth=group(p,x,0,z),metal=coldSteel(),panel=ice?steel:corrugated();
 const trim=0x4a4034,glass=woodlandAsset('glass',()=>{
  const map=tex(paint(256,128,c=>{
   const g=c.createLinearGradient(0,0,0,128);
   g.addColorStop(0,'#1c2929');g.addColorStop(.42,'#586461');g.addColorStop(.5,'#2c3b39');g.addColorStop(1,'#0e1717');
   c.fillStyle=g;c.fillRect(0,0,256,128);
   const r=random(317);
   for(let j=0;j<78;j++){
    c.fillStyle='rgba(12,15,12,'+r()*.5+')';c.fillRect(r()*256,0,1+6*r(),40+r()*51)
   }
  }));
  return new T.MeshStandardMaterial({map,roughness:.26,metalness:.18})
 });
 box(booth,0,.17,0,4.52,.34,4.26,wall);
 box(booth,0,1.66,0,4.42,2.76,4.12,panel);
 box(booth,0,3.08,0,4.73,.19,4.45,metal);
 box(booth,0,3.194,0,4.77,.044,4.48,ice?snow:0x81796a);
 if(ice){
  const drift=woodlandAsset('drift'+index%3,()=>{
   const p=[],uv=[],faces=[],n=25;
   for(let j=0;j<=5;j++)for(let i=0;i<=n;i++){
    const u=i/n,v=j/5,theta=3*index+u*7.4;
    const bank=.57+.18*Math.cos(theta)+.063*Math.sin(theta*4);
    const falloff=1-Math.pow(Math.abs(2*u-1),9);
    const h=(.33+.13*Math.cos(theta*1.5)+.058*Math.sin(theta*4.3))*falloff;
    p.push((u-.5)*4.68,h*Math.pow(1-v,1.58)-.012,-.08+v*bank);
    uv.push(u,v*.25);
    if(i<n&&j<5){
     const a=i+j*(n+1);faces.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)
    }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.setIndex(faces);geo.computeVertexNormals();return geo
  });
  const powder=woodlandAsset('powder',()=>new T.MeshStandardMaterial({color:0xd9e1e3,roughness:.92}));
  for(let j=0;j<4;j++){
   const a=j*pi/2,rx=Math.sin(a),rz=Math.cos(a);
   mesh(booth,drift,powder,rx*2.22,0,rz*2.11,j%2?.94:1,1,1).rotation.y=a;
   mesh(booth,drift,powder,rx*1.87,3.221,rz*1.83,.93,.36,.83).rotation.y=a
  }
 }
 for(const sign of [-1,1]){
  for(const end of [-1,1])box(booth,2.18*sign,1.56,2.05*end,.112,3.11,.107,metal);
  for(const side of [true,false]){
   const g=group(booth,side?sign*2.209:0,0,side?0:sign*2.06);
   g.rotation.y=side?sign*pi/2:sign>0?0:pi;
   for(const y of [.31,2.94])box(g,0,y,.024,4.2,.09,.056,metal);
   const loc=sign<0&&!side?.57:-.68;
   box(g,loc,1.9,.05,2.26,1.24,.104,trim);
   for(const s of [-1,0,1]){
    box(g,loc+s*.72,1.91,.115,.657,1.083,.048,glass);
    box(g,loc+s*.72,2.19,.148,.711,.05,.056,metal)
   }
   box(g,loc,1.27,.14,2.35,.067,.25,metal);
   box(g,loc,2.57,.19,2.46,.072,.48,metal).rotation.x=.18;
   if(!side&&sign===1){
    box(g,1.18,1.36,.06,1.124,2.27,.12,metal);
    box(g,1.18,1.36,.131,1.012,2.16,.045,0x434d47);
    box(g,1.18,1.93,.16,.71,.712,.045,glass);
    box(g,.808,1.19,.196,.181,.036,.089,edge);
    label(g,'SECTOR   '+(index+10),-.61,.884,.091,1.69,.356,'#c8c0a9','#33342f')
   }else{
    box(g,1.25,1.89,.089,.823,.92,.15,metal);
    for(let i=0;i<7;i++)box(g,1.25,1.555+i*.112,.194,.77,.038,.09,edge).rotation.x=.34
   }
  }
 }
 if(index%2===0){
  cyl(booth,-1.76,4.66,-1.58,.031,3.2,metal);
  for(let k=0;k<4;k++)box(booth,-1.76,5.06+.34*k,-1.58,1.54-.25*k,.027,.028,metal)
 }
}
function fieldTruck(p,x,z){
 const g=group(p,x,0,z),body=woodlandAsset('truck',()=>weatheredSurface(0x6a6952,'steel')),trim=coldSteel();
 box(g,0,.517,0,2.06,.283,4.38,ink);
 box(g,0,.912,0,2.124,.586,4.214,body);
 box(g,0,1.25,-1.62,2.04,.135,1.01,body).rotation.x=-.089;
 box(g,0,1.625,-.39,1.906,.866,1.302,0x1a2829);
 box(g,0,1.643,-1.148,1.882,.894,.167,0x2d3e40).rotation.x=.43;
 box(g,0,2.056,-.39,2.01,.118,1.482,body);
 box(g,0,1.234,1.19,1.86,.091,1.732,trim);
 for(const sign of [-1,1]){
  box(g,sign,1.382,1.25,.14,.461,1.754,body);
  box(g,sign,1.621,1.25,.17,.061,1.762,trim);
  box(g,sign*.948,1.675,-.354,.094,.761,.092,body);
  box(g,sign*.948,1.675,.294,.13,.785,.15,body);
  between(g,V(sign*.963,1.291,-1.366),V(sign*.958,2.074,-1.065),.07,body);
  box(g,sign*1.1,1.61,-1.04,.264,.14,.144,trim);
  box(g,sign*1.062,1.102,.045,.055,.048,.224,edge);
  box(g,sign*.94,.98,2.124,.191,.413,.068,0x9a2815);
  box(g,sign*.94,1.03,2.167,.17,.07,.07,0xffceb4);
  box(g,sign*.75,1.051,-2.127,.436,.243,.07,lit(0xffe6bd));
  for(const a of [-1,1]){
   const hub=group(g,sign*.993,.468,a*1.423);
   for(const [x,r,w,m] of [[0,.454,.34,ink],[.175,.273,.035,trim],[.202,.15,.046,edge]]){
    cyl(hub,sign*x,0,0,r,w,m).rotation.z=pi/2
   }
   for(let k=0;k<18;k++){
    const t=k*pi/9;
    box(hub,0,.446*Math.cos(t),.446*Math.sin(t),.366,.05,.123,0x1c2021).rotation.x=t
   }
   for(let k=0;k<6;k++)cyl(hub,sign*.23,.094*Math.cos(k*pi/3),.094*Math.sin(k*pi/3),.022,.02,ink).rotation.z=pi/2
  }
  box(g,0,.615,2.178*sign,2.24,.181,.211,trim)
 }
 box(g,0,1.33,2.088,1.925,.55,.13,body);
 box(g,0,1.486,2.161,.45,.06,.062,trim);
 for(let i=0;i<5;i++)box(g,0,.78+i*.089,-2.134,.972,.053,.085,trim);
 label(g,'RK  82',0,.854,2.18,.617,.195,'#171613','#b1a789');
 cyl(g,-.88,2.33,.16,.018,1.51,trim)
}
function cargoBox(p,x,z,warm){
 const wood=woodlandAsset('packing',()=>weatheredSurface(0x856b46,'bark'));
 for(const sign of [-1,1]){
  const g=group(p,x+sign*.72,0,z);
  box(g,0,.65,0,1.35,1.24,1.45,warm?wood:cloth);
  for(const s of [-1,1]){
   box(g,s*.49,.666,0,.071,1.327,1.524,coldSteel());
   for(const y of [.106,1.188])box(g,0,y,s*.731,1.368,.139,.043,wood);
   box(g,0,.66,s*.746,1.519,.121,.046,wood).rotation.z=sign*.654
  }
 }
}
