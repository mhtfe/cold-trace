'use strict';
// Common base statistics for single player, rendering and the room server.
const weapons=[
 {name:'AR-36  /  CARBINE',mag:30,res:150,delay:.102,damage:34,reload:1.75,zoom:45,spread:.017},
 {name:'S9  /  SUPPRESSED',mag:14,res:84,delay:.23,damage:53,reload:1.35,zoom:49,spread:.011},
 {name:'M12  /  BREACHER',mag:7,res:49,delay:.77,damage:23,reload:2.1,zoom:54,spread:.063},
 {name:'VX  /  MARKSMAN',mag:8,res:48,delay:.84,damage:123,reload:2.25,zoom:18,spread:.004},
 {name:'MK-8  /  SUPPORT',mag:65,res:195,delay:.074,damage:30,reload:3.05,zoom:48,spread:.022}
];

weapons.forEach((w,i)=>{w.kind=i;w.code=w.name.split(' ')[0]});
const additions=[
 // model, receiver, magazine, reserve, recovery time, impact, reload, field of view, dispersion
 ['KITE-9',0,40,200,.063,21,1.42,52,.024],
 ['LR-7',3,5,40,1.18,169,2.38,12,.002],
 ['EMBER',2,2,56,.22,31,1.16,60,.082],
 ['R-44',1,6,54,.36,89,1.72,43,.013],
 ['NOMAD',0,24,144,.139,48,1.84,37,.015],
 ['MICA',1,20,140,.088,23,1.16,56,.023],
 ['HAWK',4,90,270,.093,38,3.54,44,.028],
 ['MISTRAL',0,32,192,.072,26,1.58,48,.018],
 ['CEDAR',3,15,105,.27,74,1.87,26,.008],
 ['TIDE-8',2,10,60,.39,18,2.31,50,.049],
 ['RAVEN',0,35,175,.083,28,1.73,44,.012],
 ['POLAR',4,48,240,.069,26,2.32,39,.019],
 ['MORSE',0,27,162,.068,38,1.46,36,.01],
 ['VIPER',3,4,36,1.4,212,2.8,9,.0015],
 ['BASILISK',2,14,70,.255,13,2.64,55,.058]
];
for(const [code,kind,mag,res,delay,damage,reload,zoom,spread] of additions){
 weapons.push({name:code,code,kind,mag,res,delay,damage,reload,zoom,spread})
}
if(typeof module!=='undefined'&&module.exports)module.exports=weapons;
