'use strict';
// Tileable height fields, independent of the random sequence used for combat.
function terrainNoise(size,seed,periods){
 const rand=random(seed),values=new Float32Array(size*size);
 for(const [nx,ny,amplitude] of periods){
  const grid=Float32Array.from({length:nx*ny},()=>rand()-.5);
  for(let y=0;y<size;y++){
   const v=y*ny/size,j=Math.floor(v),t=(v-j)**2*(3-2*(v-j));
   const a=j*nx,b=((j+1)%ny)*nx;
   for(let x=0;x<size;x++){
    const u=x*nx/size,i=Math.floor(u),k=(i+1)%nx,f=(u-i)**2*(3-2*(u-i));
    values[y*size+x]+=mix(mix(grid[a+i],grid[a+k],f),mix(grid[b+i],grid[b+k],f),t)*amplitude
   }
  }
 }
 return values
}
function reliefMap(canvas,strength){
 const w=canvas.width,h=canvas.height;
 const src=canvas.getContext('2d').getImageData(0,0,w,h).data;
 const data=new Uint8ClampedArray(src.length);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;
  const dx=(src[4*(y*w+(x+w-1)%w)]-src[4*(y*w+(x+1)%w)])*strength;
  const dy=(src[4*((y+1)%h*w+x)]-src[4*((y+h-1)%h*w+x)])*strength;
  const k=127/Math.sqrt(1+dx*dx+dy*dy);
  data[i]=128+dx*k;data[i+1]=128+dy*k;data[i+2]=128+k;data[i+3]=255
 }
 const map=tex(paint(w,h,c=>c.putImageData(new ImageData(data,w,h),0,0)));
 map.colorSpace=T.NoColorSpace;return map
}
function weatheredSurface(tone,type){
 const bark=type==='bark',sheet=type==='sheet',metal=type==='steel',fabric=type==='fabric';
 const size=512,r=random(833+tone),base=[tone>>16,(tone>>8)&255,tone&255];
 const mottle=terrainNoise(size,45+tone,[[5,4,36],[11,11,26],[28,22,18],[89,76,15],[185,160,20]]);
 const stains=terrainNoise(size,128+tone,[[18,3,44],[45,5,40],[134,16,22],[256,35,22]]);
 const image=paint(size,size,(c,w,h)=>{
  const im=c.createImageData(w,h),a=im.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x,n=mottle[i],l=stains[i];
   const rib=x%16;
   let d=(r()-.5)*24+(.63*n+.43*l);
   let rust=0;
   if(sheet){
    d+=rib===1?-55:rib===2?-22:rib<9?5:rib===9?39:-15;
    rust=clamp((l*.6+n*.68+y*.066-40)/16,0,1)
   }else if(bark){
    d+=l*.73-.65*Math.max(0,27-Math.abs(l+n*.32)*1.5)
   }else if(metal){
    d=d*.4+(r()-.5)*11
   }else if(fabric){
    d=.29*d+((x+Math.floor(y/3))%5===1?-20:y%3===0?10:1)
   }
   for(let j=0;j<3;j++)a[4*i+j]=mix(base[j]+d,[117,60,31][j]+n*.5,rust);
   a[4*i+3]=255
  }
  c.putImageData(im,0,0);
  if(sheet)for(const y of [8,252,504])for(let x=5;x<size;x+=32){
   c.fillStyle='#26190fd9';c.fillRect(x,y,3,3);c.fillStyle='#eee6c5a1';c.fillRect(x,y,2,1)
  }
  if(metal||bark)for(let k=0;k<(bark?2500:290);k++){
   const x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);
   if(bark){
    for(let j=1;j<=6;j++)c.lineTo(x+r()*4,y+6*j);
    c.strokeStyle=k%3?'#1a120c45':'#e9cca221';c.lineWidth=.6+r()*3
   }else{
    c.lineTo(x+r()**3*29,y+r()*5);c.strokeStyle=k%3?'#c3cad450':'#1711108a';c.lineWidth=.75
   }
   c.stroke()
  }
 });
 const map=tex(image),normalMap=reliefMap(image,bark?.02:fabric?.011:metal?.005:.009);
 return new T.MeshStandardMaterial({map,normalMap,roughness:metal?.4:sheet?.61:.89,metalness:metal?.45:sheet?.22:0})
}
const groundLibrary=new Map();
const courseAtlas=new T.CanvasTexture(paint(2,1024,()=>{}));
courseAtlas.colorSpace=T.NoColorSpace;
courseAtlas.generateMipmaps=false;courseAtlas.minFilter=T.LinearFilter;
const goldAmount={value:0};
const contactAtlas=new T.CanvasTexture(paint(1024,1024,()=>{}));
contactAtlas.colorSpace=T.NoColorSpace;
function updateGroundShadows(){
 const data=courseAtlas.image.getContext('2d'),image=data.createImageData(2,1024);
 for(let i=0;i<1024;i++){
  const z=(i+.5)*165/1024-82.5;
  const u=(special.course?.axis(z)||0)*3+128;
  for(let k=0;k<2;k++){
   image.data[8*i+4*k]=Math.floor(u);
   image.data[8*i+4*k+1]=(u-Math.floor(u))*255;
   image.data[8*i+4*k+3]=255
  }
 }
 data.putImageData(image,0,0);courseAtlas.needsUpdate=true;
 goldAmount.value=special.golden?1:0;
 const c=contactAtlas.image.getContext('2d');
 c.fillStyle='#fff';c.fillRect(0,0,1024,1024);
 c.save();c.scale(1024/140,1024/165);c.translate(70,82.5);
 // The ground's local positive V points north. Bake only stationary occluders.
 const occluders=solids.filter(o=>o.h>0&&(!o.roof||o.bottom>3)&&!o.dynamic);
 for(const [amount,opacity] of [[1.12,.11],[.62,.17],[.24,.27],[.085,.36]]){
  c.fillStyle='rgba(0,0,0,'+opacity+')';
  for(const o of occluders){
   const f=amount*Math.min(1,.3+Math.min(o.w,o.d)*.9+o.h*.045);
   c.fillRect(o.x-o.w-f,o.z-o.d-f,2*(o.w+f),2*(o.d+f))
  }
 }
 c.restore();contactAtlas.needsUpdate=true
}
function groundGrain(kind){
 const dirt=kind==='trail',ice=kind==='drift',w=1024;
 const r=random(8452);
 const fields=terrainNoise(w,637,[[4,4,36],[9,9,28],[16,18,26],[35,31,20],[72,66,21],[128,130,17],[256,263,19],[510,498,18]]);
 const base=ice?[196,211,219]:dirt?[91,75,60]:[61,68,72];
 const image=paint(w,w,c=>{
  const im=c.createImageData(w,w),a=im.data;
  for(let i=0;i<fields.length;i++){
   const f=fields[i];
   const d=(ice?.67:dirt?1:.75)*f+(r()-.5)*(ice?22:dirt?56:64);
   for(let k=0;k<3;k++)a[i*4+k]=base[k]+d;
   a[i*4+3]=255
  }
  c.putImageData(im,0,0);
  if(ice)return;
  for(let j=0;j<(dirt?27700:13500);j++){
   const x=r()*w,y=r()*w,s=.4+r()**4*(dirt?5:2.5);
   const v=r(),t=r()*pi;
   c.fillStyle='#16151686';c.beginPath();c.ellipse(x,y+s*.36,s*1.14,s*.78,t,0,2*pi);c.fill();
   c.fillStyle=v<.2?'#484844bd':v<.47?'#ad9f89af':v<.75?'#64594cbf':'#95928d94';
   c.beginPath();c.ellipse(x,y,s,s*.62,t,0,2*pi);c.fill();
   c.fillStyle='#e7e2ca70';c.fillRect(x-.32*s,y-.39*s,s*.82,.51)
  }
  if(dirt){
   for(let j=0;j<1150;j++){
    const x=r()*w,y=r()*w,t=r()*pi,s=2+r()**2*16;
    c.lineWidth=r()*1.1+.4;c.strokeStyle=j%3?'#271910ad':'#cf9957c0';
    c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(t)*s,y+Math.cos(t)*s);c.stroke()
   }
  }else{
   for(let j=0;j<9;j++){
    let x=r()*w,y=r()*w,t=r()*pi;c.beginPath();c.moveTo(x,y);
    for(let k=0;k<48;k++){
     t+=r()*1.6-.81;x+=Math.cos(t)*8+r()*4;y+=Math.sin(t)*10;c.lineTo(x,y)
    }
    c.lineWidth=4;c.strokeStyle='#191d1f42';c.stroke();c.lineWidth=1.1;c.strokeStyle='#131317b9';c.stroke()
   }
  }
 });
 const map=tex(image),normalMap=reliefMap(image,ice?.013:dirt?.014:.009);
 for(const t of [map,normalMap]){t.repeat.set(140/5,165/5);t.anisotropy=8}
 return {map,normalMap}
}
const terrainTiles=new Map();
function floorFinish(kind,reflective=false){
 const key=kind+Number(reflective);
 if(groundLibrary.has(key))return groundLibrary.get(key);
 if(!terrainTiles.has(kind))terrainTiles.set(kind,groundGrain(kind));
 const opts=terrainTiles.get(kind),ice=kind==='drift',dirt=kind==='trail';
 const mat=new T.MeshStandardMaterial({...opts,roughness:ice?.78:dirt?.87:.5,metalness:.015});
 mat.customProgramCacheKey=()=>key;
 mat.onBeforeCompile=shader=>{
  shader.uniforms.contactMap={value:contactAtlas};
  shader.uniforms.courseMap={value:courseAtlas};shader.uniforms.golden=goldAmount;
  shader.uniforms.street={value:reflection.texture};shader.uniforms.sizePx={value:screenSize};
  shader.fragmentShader='uniform sampler2D courseMap; uniform float golden; uniform sampler2D contactMap; uniform sampler2D street; uniform vec2 sizePx;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`
    #include <map_fragment>
    vec2 atlas=vMapUv/vec2(28.,33.);
    vec2 loc=(atlas-.5)*vec2(140.,165.);
    float contact=texture2D(contactMap,atlas).r;
    float grit=texture2D(map,vMapUv*.353).g;
    float mass=texture2D(map,vMapUv*.111).r;
    float fibers=texture2D(map,vMapUv*2.7).g;
    vec2 coords=texture2D(courseMap,vec2(.5,atlas.y)).rg;
    float center=(coords.r*255.+coords.g-128.)/3.;
    float bend=loc.x-center+.23*sin(loc.y*.24)+.1*cos(loc.y*.45);
    float lane=abs(abs(bend)-.97);
    float track=1.-smoothstep(.115,.34,lane+.16*(grit-.1));
    float path=1.-smoothstep(1.7,3.8,abs(bend)+1.4*grit);
    float lug=1.-smoothstep(.12,.43,abs(fract(loc.y*6.8+lane*2.8)-.5));
    float wet=0.;
    ${dirt?`
    float moss=(1.-path)*smoothstep(.041,.15,mass+.28*grit);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.95,.46),moss);
    diffuseColor.rgb*=clamp(.47+grit*2.55+mass*1.74+fibers*1.4,.36,1.72);
    diffuseColor.rgb*=1.-track*(.34+.23*lug);
    wet=(1.-smoothstep(.024,.058,mass*.61+grit*.39-.026*track))*(.25+.75*track);
    `:ice?`
    diffuseColor.rgb*=clamp(.59+grit*.32+mass*.31+fibers*.06,.53,1.19);
    diffuseColor.rgb*=1.-track*(.1+lug*.09);
    wet=.28*track;
    `:`
    diffuseColor.rgb*=clamp(.63+grit*3.1+mass*1.8+fibers*1.2,.51,1.48);
    wet=1.-smoothstep(.031,.075,mass*.67+grit*.33);
    `}
    diffuseColor.rgb*=mix(.12,1.,contact)*(1.-wet*.29);
   `)
   .replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor,.24,wet);
   `)
   .replace('#include <normal_fragment_maps>',`
    vec3 smoothNormal=normal;
    #include <normal_fragment_maps>
    normal=normalize(mix(normal,smoothNormal,wet*.85));
   `);
  if(reflective)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 p=gl_FragCoord.xy/sizePx;
    vec2 uv=vec2(p.x,1.0-p.y)+vec2(.004,.091)*(diffuseColor.g-.04)*(1.-wet*.71);
    float facing=1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);
    vec3 reflected=texture2D(street,uv).rgb;
    outgoingLight=mix(outgoingLight*.82,reflected,clamp((.06+.55*pow(facing,2.4))*(.35+wet)*contact,0.,.68));
    vec3 worldView=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
    vec3 worldNormal=inverseTransformDirection(normal,viewMatrix);
    vec3 skyRay=reflect(-worldView,worldNormal);
    vec3 sunVector=normalize(vec3(-.156,.22,-1.));
    float glint=pow(max(0.,dot(skyRay,sunVector)),44.);
    outgoingLight+=golden*contact*vec3(1.,.48,.152)*glint*(.04+wet*wet*.92)*(.22+grit*6.);
    outgoingLight+=golden*vec3(.027,.018,.012)*wet;

    #include <opaque_fragment>`)
 };
 groundLibrary.set(key,mat);return mat
}
