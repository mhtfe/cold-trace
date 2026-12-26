'use strict';
// The renderer and the server use the same metre coordinates and half-extents.
function squadMap(index){
 const walls=[], roofs=[];
 function add(kind,x,z,width,depth,h,bottom=0){
  walls.push({kind,x,z,w:width/2,d:depth/2,h,bottom,roof:bottom>0})
 }
 for(const side of [-1,1]){
  add('edge',31*side,0,2,76,4.6);
  add('edge',0,37*side,60,2,4.6);
 }
 function shed(x,z){
  roofs.push({x,z});
  for(const s of [-1,1]){
   add('brick',x+s*5,z,.34,10,4);
   for(const d of [-1,1])add('brick',x+3.45*s,z+d*5,3.3,.32,4)
  }
  add('roof',x,z,10.5,10.5,4.2,3.95);
  add('crate',x-3,z,2,3,1.3)
 }
 for(const side of [-1,1]){
  const at=(kind,x,z,w,d,h)=>add(kind,x*side,z*side,w,d,h);
  if(index===0){
   shed(17*side,12*side);
   at('truck',6,7,2.4,4.5,2);
   at('brick',-16,14,9,5,6);
   at('crate',-7,1,4,2,1.26);
   at('crate',17,-4,4,2,1.24);
   at('brick',-10,25,5,5,7)
  }else if(index===1){
   at('cargo',-7,8,4.45,11,3);
   at('cargo',15,11,4.45,14,3);
   at('cargo',-21,6,4.45,9,6);
   at('cargo',6,22,4.45,8,3);
   at('crate',-14,0,4,2,1.36);
   at('crate',0,5,3,2,1.12);
   at('crate',19,-19,5,2,1.3)
  }else{
   shed(-15*side,17*side);
   at('brick',-4,9,8,3,4);
   at('truck',8,7,2.4,4.5,2);
   at('crate',12,-1,3,3,1.16);
   at('brick',20,8,6,6,4);
   at('crate',8,24,4,2,1.28)
  }
  at('crate',-21,25,4,2,1.22)
 }
 const starts=[[-1.4,16],[1.4,16],[-1.4,19],[1.4,19]];
 const gates=[[-26,-31],[0,-31],[26,-31],[27,0],[-27,0],[26,31],[-26,31],[0,31]];
 return {index,walls,roofs,starts,gates}
}
if(typeof module!=='undefined'&&module.exports)module.exports=squadMap;
