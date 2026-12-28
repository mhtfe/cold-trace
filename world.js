'use strict';
let stage,sky,precip,sun,chopper,rotor,hero,fx,ground,backdrop;
const skyMaps=[],buildings=[];
const reflection=new T.WebGLRenderTarget(640,360,{depthBuffer:true});
const mirrorCamera=new T.PerspectiveCamera();
const screenSize=new T.Vector2();
function wetRoad(){
 if(!ground||mission.region!==0)return;
 if(settings.quality===0){ground.material=floorFinish('asphalt');return}
 renderer.getDrawingBufferSize(screenSize);
 const scale=(settings.quality===2?.55:.32)*resolution;
 reflection.setSize(Math.max(2,Math.floor(screenSize.x*scale)),Math.max(2,Math.floor(screenSize.y*scale)));
 ground.material=floorFinish('asphalt',true);
 mirrorCamera.copy(camera,false);mirrorCamera.position.y*=-1;mirrorCamera.rotation.x*=-1;
 const raining=precip.visible;
 ground.visible=false;precip.visible=false;sky.position.copy(mirrorCamera.position);
 renderer.setRenderTarget(reflection);
 renderer.shadowMap.autoUpdate=false;
 renderer.render(scene,mirrorCamera);
 renderer.shadowMap.autoUpdate=true;
 renderer.setRenderTarget(null);
 sky.position.copy(camera.position);precip.visible=raining;ground.visible=true
}
function skyTexture(region){
 if(skyMaps[region])return skyMaps[region];
 const r=random(193),table=Array.from({length:65536},r);
 const n=(x,y)=>table[(x&255)+((y&255)<<8)];
 function cloud(x,y){let v=0;
 for(let f=1;f<=64;f*=2){
 const a=x*f,b=y*f,i=Math.floor(a),j=Math.floor(b),u=a-i,t=b-j;
 v+=(mix(mix(n(i,j),n(i+1,j),u),mix(n(i,j+1),n(i+1,j+1),u),t)-.5)/f**.6
 }return v}
 const c=paint(1536,768,(c,w,h)=>{
 const im=c.createImageData(w,h),a=im.data;
 const palette=[[[8,18,33],[103,145,164],[255,133,67]],[[31,38,61],[240,168,122],[255,191,103]],[[43,75,103],[194,218,230],[255,235,201]]][region];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const s=x/w,t=y/h,d=Math.hypot((s-.575)*1.95,t-.57),q=cloud(s*9,t*22),f=clamp(1.3*t+.18+q*.5,0,1);
 for(let i=0;i<3;i++){
 const l=mix(palette[0][i],palette[1][i],f);
 a[(y*w+x)*4+i]=mix(l,palette[2][i],clamp((1-d*2.7)*(.86+q*.55),0,1))+(q*47)+(d<.036?170:55*Math.exp(-d*14))
 }a[(y*w+x)*4+3]=255}
 c.putImageData(im,0,0);noise(c,w,h,7)
 });
 return skyMaps[region]=tex(c)
}
function windowsMat(id){
 if(buildings[id])return buildings[id];
 const r=random(249+id);
 const canvas=paint(384,768,(c,w,h)=>{
 c.fillStyle=['#121f2b','#22323d','#293a46'][id];c.fillRect(0,0,w,h);
 for(let i=0;i<8;i++)for(let j=0;j<24;j++){
 const x=i*48,y=j*32,s=r();
 c.fillStyle='#0e1b24';c.fillRect(x+4,y+2,41,23);
 c.fillStyle=s<.1?'#e7b075':s<.19?'#8aaebd':s<.27?'#486271':'#18232b';c.fillRect(x+6,y+4,37,18);
 c.fillStyle='#0716209c';c.fillRect(x+22,y,3,25);c.fillRect(x,y+3,45,r()*13);
 c.fillStyle='#7898aa35';c.fillRect(x,y+26,48,1);
 }noise(c,w,h,15)
 });return buildings[id]=new T.MeshBasicMaterial({map:tex(canvas)})
}
function clearStage(){
 if(!stage)return;
 stage.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&!assets.has(o.geometry))o.geometry.dispose();
 if(o.isSprite||o.isLine||o.isLineSegments||o.material?.transparent||o===sky)o.material.dispose();
 if(o.isLight)o.dispose?.()});
 stage.removeFromParent()
}
function lighting(region,menu){
 clearStage();stage=group(scene);fx=group(stage);backdrop=group(stage);hero=null;chopper=null;rotor=null;
 const forest=!menu&&special.forest,golden=!menu&&special.golden;
 scene.background=new T.Color(golden?0xc0ad9e:forest?0xe4c693:[0x668392,0xd19373,0xacc4d3][region]);
 scene.fog=new T.FogExp2(scene.background,menu?.009:golden?.0105:special.boulevard?.014:forest?.027:[.021,.018,.02][region]);
 const skyMat=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{clouds:{value:skyTexture(region)},forest:{value:forest?1:0},golden:{value:golden?1:0}},
  vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D clouds;uniform float forest;uniform float golden;
  varying vec3 dir;
  void main(){
   vec3 d=normalize(dir);
   float u=atan(d.x,-d.z)/3.14159265;
   vec2 st=vec2(.5+sin(u*3.14159265)*.489,clamp(.414+asin(clamp(d.y,-1.,1.))*.65,.005,.995));
   vec3 col=texture2D(clouds,st).rgb;
   col=mix(col,vec3(.039,.08,.127),smoothstep(.66,.99,d.y));
   if(forest>.5){
    float angle=distance(d,normalize(vec3(16.,21.,-54.)));
    float halo=exp(-angle*3.8);
    vec3 base=mix(vec3(.96,.77,.53),vec3(.18,.39,.66),smoothstep(.08,.99,d.y));
    col=mix(base,vec3(.98,.89,.76),col.g*.44)+vec3(1.,.8,.47)*(halo*1.1+exp(-angle*20.));
   }
   if(golden>.5){
    float angle=distance(d,normalize(vec3(-10.,14.,-64.)));
    float cover=smoothstep(.15,.43,col.g);
    vec3 clear=mix(vec3(.83,.61,.45),vec3(.195,.29,.49),smoothstep(.015,.73,d.y));
    col=mix(clear,vec3(.86,.64,.54),cover*.37)+vec3(1.,.51,.155)*exp(-angle*5.)*(1.04+col.r*.73);
    col+=vec3(1.,.72,.36)*exp(-angle*29.)*2.;
   }
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 });
 sky=mesh(stage,sphere,skyMat,0,0,0,290,290,290);sky.renderOrder=-10;sky.castShadow=sky.receiveShadow=false;
 const ambient=new T.HemisphereLight(golden?0xe1e7ff:forest?0xcad9ff:[0xb4dcff,0xffe6d5,0xdcf2ff][region],forest?0xa88865:0x52617b,menu?1.0:forest?1.32:[1.37,1.55,1.84][region]);stage.add(ambient);
 sun=new T.DirectionalLight(golden?0xffcc88:forest?0xffdfab:region===2?0xfff0d7:0xffba87,menu?4:golden?6.7:forest?5.8:[2.15,3.6,2.55][region]);
 sun.userData.peak=sun.intensity;
 sun.userData.offset=golden?V(-10,14,-64):forest?V(16,21,-54):menu?V(17,7,-26):V(34,54,-48);
 sun.position.copy(sun.userData.offset);stage.add(sun,sun.target);
 const cam=sun.shadow.camera;Object.assign(cam,{left:-31,right:31,top:31,bottom:-31,near:.2,far:164});cam.updateProjectionMatrix();
 const px=settings.quality===2?2048:1536;
 sun.shadow.mapSize.set(px,px);sun.shadow.normalBias=.021;sun.shadow.bias=-.000091;
 sun.castShadow=!menu&&settings.quality>0;
 const edgeLight=new T.DirectionalLight(0x9cdcff,menu?2.45:forest?.31:.58);edgeLight.position.set(-5,5,menu?-3:5);stage.add(edgeLight);
 let v=[],r=random(3);
 for(let i=0;i<2200;i++){const x=r()*34-17,y=r()*20-10,z=r()*34-17;v.push(x,y,z,x+.048,y+(region===2?.046:.33),z)}
 precip=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(v,3)),new T.LineBasicMaterial({color:0xd9f4ff,transparent:true,opacity:region===2?.72:.25,depthWrite:false}));
 precip.visible=!golden&&!forest&&region!==1;precip.frustumCulled=false;stage.add(precip);precip.userData.snow=region===2;
 if(forest)addForestLight()
}
function atmosphere(dt,time){
 sky.position.copy(camera.position);
 if(mode!=='home'&&player){
  const center=sun.target.position;
  center.set(Math.round(camera.position.x),0,Math.round(camera.position.z));
  sun.position.copy(center).add(sun.userData.offset);
  if(special.patrolFlight||special.fires)animateCity(time);
  if(special.treeBatches)updateWoodlandDistance();
  if(special.forest)updateForestLight(time);
  if(special.exhaust){special.exhaust.smoke.visible=settings.quality!==0;if(settings.quality)windOverStacks(time)}
 }
 const a=precip.geometry.attributes.position;
 if(precip.visible){
 precip.position.copy(camera.position);const drop=dt*(precip.userData.snow?1.8:15);
 const count=2*Math.round(a.count*.5*resolution*resolution);
 precip.geometry.setDrawRange(0,count);
 for(let i=0;i<count;i+=2){let y=a.getY(i)-drop;if(y<-10)y+=20;a.setY(i,y);a.setY(i+1,y+(precip.userData.snow?.046:.33))}
 a.needsUpdate=true
 }
 if(chopper){chopper.position.y=11.6+Math.sin(time)*.29;rotor.rotation.y=time*22}
}
function skyline(p,menu,r){
 for(let i=0;i<76;i++){
 let x=(r()-.5)*180,z=-34-r()*105,h=8+r()*38;
 if(menu){h*=.55+.45*clamp(Math.abs(x-12)/39,0,1);if(z>-65)h*=.49}
 else{z+=10;if(i%2)z=-z;if(Math.abs(x)<76&&Math.abs(z)<91)z=Math.sign(z||1)*(95+r()*24)}
 const w=4+r()*10;
 box(p,x,h/2-5,z,w,h,9,windowsMat(i%3));
 box(p,x,h-5,z,w*.6,2.3,6,0x26373e);
 if(i%3===0){cyl(p,x,h-2,z,.085,6,ink);ball(p,x,h+1,z,.17,.17,.17,lit(0xff4420));glow(p,x,h+1,z,3,0xff4720)}
 }
}
function helicopter(p){
 let g=group(p,2,11,-22);g.rotation.set(-.04,.46,-.14);g.scale.setScalar(.68);
 ball(g,0,0,0,2.85,1.21,1.13,ink);ball(g,-1.69,.13,0,1.35,1.02,1.025,0x243945);
 box(g,0,.98,0,3.28,.65,1.48,ink);
 between(g,V(1,0,0),V(7,1,0),.34,ink);box(g,6.7,1.59,0,.73,2.55,.16,ink).rotation.z=-.42;
 cyl(g,0,1.36,0,.12,1,ink);rotor=group(g,0,1.82,0);
 for(let i=0;i<2;i++)box(rotor,0,0,0,13,.05,.22,ink).rotation.y=i*pi/2;
 for(let s of [-1,1]){box(g,0,-1.43,s*.92,4,.09,.09,ink);for(let x of [-1,1])between(g,V(x,0,0),V(x,-1.46,s*.92),.07,ink)}
 glow(g,7,2.9,0,1.7,0xff3d16,1.4);glow(g,-2,-.81,0,2.8,0xe3f6ff,1.6);
 const shaft=new T.Mesh(new T.ConeGeometry(3,19,24,1,true),new T.MeshBasicMaterial({color:0xd7faff,transparent:true,opacity:.08,depthWrite:false,blending:T.AdditiveBlending}));
 shaft.rotation.z=-.42;shaft.position.set(-5.85,-9.41,0);g.add(shaft);return g
}
function menuScene(){
 lighting(0,true);camera.fov=52;camera.updateProjectionMatrix();camera.position.set(0,3.2,9);camera.rotation.set(.025,0,0,'YXZ');
 const p=backdrop;skyline(p,true,random(27));
 for(let s of [-1,1]){
 const x=s*13;
 box(p,x,3,-11,6,21,8,windowsMat(1));
 box(p,x,13.7,-11,5,.9,6,ink);cyl(p,x,17,-11,.065,7,ink);
 for(let i=0;i<4;i++){const y=9.6-i*1.52;
 label(p,'PORT'[i],x-s*2.95,y,-6.84,1.31,1.49,'#ffb48e','#9c261d');glow(p,x-s*2.95,y,-6.6,4.4,0xff3f19,.6)}
 }
 for(let i=0;i<6;i++)for(let j=0;j<18;j++){
 const pt=k=>V(3.2+k*.87,5.6+i*.12-2.7*Math.sin(pi*k/18),3-k*1.6);
 between(p,pt(j),pt(j+1),.012,ink)
 }
 box(p,0,1.5,6,15,.36,5,road);box(p,0,1.91,3.78,15,.56,.52,wall);
 for(let k=0;k<12;k++)box(p,k-.5,2.21,3.78,.974,.07,.63,0x343b3e);
 for(let x of [-1,2.88]){cyl(p,x,3,3.5,.04,2,ink);glow(p,x,4,3.5,1.7,0xff5620);ball(p,x,4,3.5,.07,.09,.07,lit(0xffb258))}
 chopper=helicopter(stage);bake(p);
 hero=soldier(stage,true);hero.root.position.set(.92,1.45,7.04);hero.root.scale.setScalar(1.17);hero.root.rotation.y=.48;
 const lamp=new T.PointLight(0xff5726,4,2.3);lamp.position.set(2.15,3.8,6.73);stage.add(lamp);
 glow(stage,-.1,2.44,-5,9,0xff7034,.65);
 atmosphere(0,0)
}

const poolMat=new T.MeshBasicMaterial({map:glowMap,color:0xff9a5c,transparent:true,opacity:.65,depthWrite:false,blending:T.AdditiveBlending});
function puddle(p,x,z,w,d){
 const o=face(p,x,.025,z,w,d,poolMat);o.rotation.x=-pi/2;return o
}
function streetLamp(p,x,z,s){
 cyl(p,x,3,z,.064,6,gunmetal);box(p,x+s*.84,6,z,1.8,.09,.09,edge);
 box(p,x+s*1.6,5.93,z,.87,.16,.31,ink);box(p,x+s*1.6,5.83,z,.73,.05,.27,lit(0xffdaae));
 glow(p,x+s*1.6,5.77,z,4.6,0xffac55,.8);puddle(p,x+s*1.6,z,8,11)
}
function container(p,x,z,w,h,d,m){
 box(p,x,h/2,z,w,h,d,m);
 for(let side of [-1,1]){
 for(let sign of [-1,1])box(p,x+side*(w/2-.06),h/2,z+sign*d/2,.13,h,.15,gunmetal);
 box(p,x+side*w*.32,h/2,z+d/2+.033,.045,h,.064,edge);
 box(p,x,h/2+side*(h*.5-.088),z+d/2+.045,w,.15,.076,gunmetal)
 }
 cargoMarkings(p,x,h*.5,z,w,h,d)
}
function truck(p,x,z){
 const g=group(p,x,0,z);box(g,0,.51,0,2.1,.3,4.45,ink);
 box(g,0,1.27,.77,2.14,1.35,2.74,cloth);
 box(g,0,1.17,-1.23,2,1.29,1.51,nylon);
 box(g,0,1.43,-1.25,2.035,.52,1.23,0x172b33);
 for(let s of [-1,1]){
 for(let a of [-1,1]){
  cyl(g,s*1.01,.44,1.48*a,.43,.28,ink).rotation.z=pi/2;
  cyl(g,s*1.16,.44,1.48*a,.265,.045,0x646665).rotation.z=pi/2;
  cyl(g,s*1.19,.44,1.48*a,.143,.05,nylon).rotation.z=pi/2;
  for(let k=0;k<8;k++)cyl(g,s*1.195,.44+.197*Math.sin(k*pi/4),1.48*a+.197*Math.cos(k*pi/4),.027,.023,ink).rotation.z=pi/2
 }
 box(g,s*.46,1.21,2.155,.87,.91,.053,0x192321);
 box(g,s*.46,1.52,2.19,.78,.28,.036,0x283e45);
 box(g,s*.46,1.13,2.191,.32,.045,.042,edge);
 box(g,s*1.08,1.46,-1.62,.26,.18,.33,gunmetal);
 box(g,s*.63,.86,-2.004,.49,.21,.019,lit(0xffe6bc));
 box(g,s*.61,1.921,-.086,.081,.11,3.54,gunmetal);
 box(g,s*.83,.74,2.17,.23,.14,.08,lit(0xff3e19));glow(g,s*.83,.74,2.22,1.45,0xff3611);
 for(let j=0;j<4;j++)box(g,s*1.08,1.28,-.43+j*.73,.045,1.41,.054,ink)
 }
}
function lena(parent,x,z,role='lena'){
 const g=group(parent,x,0,z);
 const main=({lena:0xad4f29,patient:0x628a90,doctor:0x94b6ae,archivist:0x806039,soldier:0x434a36,finch:0x263937})[role]||0x535f70;
 const jacket=coatFabric(main),skin=role==='witness'?0xac6954:0xd19270;
 
 const upper=group(g,0,1.035,0);
 ball(upper,0,.142,0,.223,.318,.158,jacket);
 ball(upper,0,-.055,0,.227,.152,.162,jacket);
 for(let j=0;j<4;j++)ball(upper,0,.012+j*.082,0,.237-j*.003,.091,.169,jacket);
 cyl(upper,0,.406,0,.061,.159,skin);
 const head=group(upper,0,.527,-.029);
 for(let j=0;j<3;j++)ball(upper,0,.342+j*.026,0,.183,.053,.191,j===1?0x566967:cloth);
 box(upper,0,.12,-.171,.014,.46,.012,0x262724);
 box(upper,0,.266,-.183,.017,.044,.007,0xb7aa86);
 const limbs=[],arms=[];
 for(const side of [-1,1]){
  const arm=group(upper,side*.216,.287,0);arms.push(arm);
  ball(arm,0,-.105,0,.093,.198,.108,jacket);
  ball(arm,0,-.332,-.022,.075,.176,.085,jacket).rotation.x=.15;
  cyl(arm,0,-.46,-.04,.071,.055,nylon);
  ball(arm,0,-.515,-.057,.05,.083,.061,skin);
  for(let f=0;f<4;f++)ball(arm,side*.02,-.568,-.092+f*.023,.018,.054,.014,skin);
  const leg=group(g,side*.111,.925,0);limbs.push(leg);
  ball(leg,0,-.215,0,.119,.306,.125,0x2d3c4b);
  ball(leg,side*.016,-.59,.012,.097,.285,.106,0x253543);
  cyl(leg,side*.016,-.79,.018,.102,.179,0x221f1c);
  ball(leg,side*.016,-.849,-.05,.104,.073,.165,0x322f2c)
 }
 g.userData={limbs,arms,head,upper};
 fitPortrait(g,role==='lena'||role==='finch');
 sceneCostume(g,role);
 return g
}
function harbor(p,r){
 for(let i=0;i<8;i++){
 const x=(i%2?-1:1)*(72+r()*12),z=r()*92-46,h=14+r()*18;
 box(p,x,h/2,z,1,h,1,0x975339);box(p,x,h,z,27,1.04,1.2,0xbe663b);
 for(let s of [-1,1]){
 between(p,V(x,h+4,z),V(x+12*s,h,z),.106,ink);
 between(p,V(x,h*.7,z),V(x+s*4,0,z),.34,0xbc6c3e)
 }
 cyl(p,x,h+2,z,.2,6,0xcd7133);cyl(p,x+8,h*.68,z,.057,h*.65,ink);
 box(p,x+8,h*.37,z,6,2.54,2.7,i%2?red:steel);glow(p,x,h+5,z,4,0xff6833)
 }
}
function addObstacle(x,z,w,d,h){solids.push({x,z,w:w/2,d:d/2,h})}
function arena(){
 const {ch,step,region,rows,type,area,side}=mission,r=random(9+ch*11+step);
 lighting(region,false);const p=backdrop;special.lods=[];
 if(region===0&&!special.boulevard)skyline(p,false,r);
 if(special.boulevard)ridgeBackdrop(p);
 if(region===1&&!special.forest){harbor(p,r);craneLine(p)}
 if(region!==0&&!special.forest)exhaustStacks(p,region===2);
 if(region===2)mountain(p,r);
 const floor=floorFinish(special.forest?'trail':region===2?'drift':'asphalt');
 ground=face(p,0,0,0,140,165,floor);ground.rotation.x=-pi/2;ground.castShadow=false;
 const tint=region===2?0x627381:0xb9a779;
 if(!special.forest&&!special.course&&region!==2)for(let j=-72;j<=72;j+=5){
 for(let s of [-1,1])box(p,s*2.44,.012,j,.102,.018,2.81,tint)
 }
 if(!mini||isChallenge()){districtScenery(p);if(!special.forest&&!special.course)districtDetails(p)}
 if(special.course)roadFurniture(p);
 else for(let j=0;j<9;j++)for(let i=0;i<9;i++){
 const a=rows[j][i],x=(i-4)*5,z=(j-4)*5;
 if(a==='#'){
 const height=region===0?5.8+r()*5:3.05;
 if(special.forest||region===2)fieldOffice(p,x,z,(i+2*j)%9,region===2);
 else if(region===1)container(p,x,z,4.45,height,4.2,r()>.5?red:steel);
 else{
 cityFacade(p,x,z,height,i+j+ch);
 box(p,x,height/2,z,4.45,height,4.2,masonry((i+j+ch)%6));box(p,x,height+.1,z,4.63,.24,4.42,region===2?snow:gunmetal);
 box(p,x,1.33,z+2.106,1.84,2.64,.036,steel);
 box(p,x,2.73,z+2.16,1.13,.09,.19,lit(0xffdfa1));glow(p,x,2.75,z+2.3,2.5,0xffb674);
 if(height>5)for(let s of [-1,1])shopWindow(p,x+s*1.1,4.2,z+2.12,1.22,i+j+s);
 box(p,x,2.96,z+2.48,4.59,.18,.89,0x343b3c);
 label(p,['DINER','BELL','WARDEN','RIVERSIDE','HOTEL','DOCKS'][(ch+i+j*2)%6],x,2.72,z+2.922,3.4,.51,'#ffc57d','#392424');
 }
 addObstacle(x,z,4.45,4.2,height)
 }else if(a==='c'){
 cargoBox(p,x,z,region!==2);
 addObstacle(x,z,2.88,1.54,1.34)
 }else if(a==='T'){const detail=group(stage,x,0,z);special.lods.push({x,z,detail});
 for(const s of [-1,1])for(const a of [-1,1])cyl(detail,s*1.16,.44,1.48*a,.22,.034,edge).rotation.z=pi/2;
 if(!special.forest&&region!==2)label(detail,'R • 17',0,.81,2.17,.82,.22);
 if(special.forest||region===2)fieldTruck(p,x,z);else truck(p,x,z);addObstacle(x,z,2.33,4.5,2)}
 else if(a==='o'){
 const o=group(stage,x,0,z);cyl(o,0,.54,0,.37,1.08,0xb63822);
 for(let h of [.07,.38,.76,1.07])cyl(o,0,h,0,.39,.045,ink);
 cyl(o,0,.61,0,.376,.156,0xe29d3b);
 barrels.push({x,z,o,alive:true})
 }else if(a==='+'){supply(x,z)}
 else if(a==='p'&&mini!=='siege'&&(ch>0||j<7||i>5))spawnGuard(x,z,false)
 }
 if(!special.course){if(type==='K')spawnGuard(0,-24,true);supply(-17,25)}
 tripMarkers(p);
 if(!special.course){
 const gate=type==='E'?'TRAM':type==='F'?'DETENTION':'NORTH';
 box(p,0,1.94,-77.4,8,3.85,.21,steel);label(p,gate,0,3.61,-77.22,5.6,.88);
 for(let x of [-4,4]){box(p,x,2,-77.2,.16,4,.2,lit(0xff8933));glow(p,x,3,-77,3.5,0xff7222)}
 }
 for(let {x,z,y=0} of actorRoutePoints()){
 const o=group(stage,x,0,z);box(o,0,.6,0,1.1,1.21,.77,gunmetal);
 box(o,0,1.23,0,1.18,.108,.83,ink);
 box(o,0,1.56,0,.905,.57,.55,steel);box(o,0,1.58,0,.924,.332,.57,lit(0xff9b54));
 if(type==='D'||type==='B'){cyl(o,0,2.5,0,.052,1.61,ink);ball(o,0,3,0,.66,.66,.153,0xbdb7a5).rotation.x=.74}
 if(type==='R'){
 const captive=lena(o,.83,0);
 captive.rotation.y=pi; captive.scale.setScalar(.91);
 for(let k=0;k<6;k++)cyl(o,k*.22+.28,1,.46,.021,2,ink)
 }
 if(type==='I')label(o,'DATA '+(nodes.length+1),0,1.01,.41,1,.28);
 if(type==='S'||type==='H'){
 cyl(o,0,2.8,0,.043,2.7,ink);
 for(let i=0;i<4;i++)box(o,0,3.8-i*.25,0,.56+i*.13,.038,.034,edge);
 glow(o,0,4.2,0,1.8,0xff3113)
 }
 glow(o,0,1.7,.3,2.52,0xff8539);o.position.y=y;nodes.push({x,z,y,o})
 }
 if(special.forest&&isChallenge())forestBarrier(p);
 if(special.forest||region===2)plantWoodland(region===2);
 if(!mini)placeArchive();
 decorateMission();rainDetail();syncFlags();if(isChallenge())challengeSetup();else actionSetup();
 if(ch===17&&!special.final&&!special.course){
 const tram=group(p,0,0,-29);
 box(tram,0,1.42,0,6.42,2.7,1.1,0x985434);
 for(let k of [-2.4,-1.2,1.2,2.4])box(tram,k,1.87,.59,1.08,1.12,.15,0x172b35);
 box(tram,0,1.23,.61,1.14,2.32,.18,0x18272c);
 for(let s of [-1,1])between(tram,V(s*1.1,3,0),V(s*1.1,27,-75),.067,ink)
 }
 if(type==='F'||type==='E')daughter=lena(stage,0,type==='F'?-26:27);
 if(type==='F')daughter.rotation.y=pi;
 if(type==='E'&&special.course)daughter.position.set(player.x+1,0,player.z+1);
 if(!special.course)label(p,area.toUpperCase(),0,3.56,76.4,9,.93).rotation.y=pi;
 if(!special.forest&&region!==2)for(let i=0;i<112;i++){
 let x=(r()-.5)*43,z=(r()-.5)*56;
 mesh(p,woodlandAsset('urbanRock',()=>new T.DodecahedronGeometry(1,0)),i%2?0x454745:0x686865,x,.001,z,.018+r()*.066,.017,.024+r()*.108).rotation.y=r()*pi
 }
 special.shelters=solids.filter(o=>o.shelter);
 bake(p);updateGroundShadows();
}
function supply(x,z){
 const o=group(stage,x,0,z);box(o,0,.36,0,1.34,.66,.89,0x294a3a);
 box(o,0,.66,0,1.42,.09,.93,ink);box(o,0,.71,0,.82,.046,.83,lit(0x5cccc1));
 label(o,'SUPPLY',0,.372,.452,1.23,.32,'#7cffe7','#152322');glow(o,0,.9,0,2,0x59efcb);
 supplies.push({x,z,o})
}

