(function(root,make){
 if(typeof module==='object'&&module.exports)module.exports=make();else root.Rail=make();
})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict';
const stations={
 k:[132,517,'Кухня'],p:[433,373,'Парк'],o:[433,666,'Озеро'],
 f:[741,517,'Фонтан'],m:[1050,373,'Мельница'],b:[1050,666,'Мост'],l:[1350,517,'Маяк']
};
const tracks={kp:2,ko:3,pm:6,pf:3,ob:2,of:1,fm:2,fb:5,ml:3,bl:2};
function next(name){return Object.keys(tracks).filter(k=>k[0]===name).map(i=>i[1]);}
function read(path){
 if(typeof path!=='string'||path[0]!=='k'||path.length>5)return null;
 const lines=[];
 let cost=0;
 for(let i=1;i<path.length;i++){
  const k=path[i-1]+path[i];
  if(!Object.hasOwn(tracks,k))return null;
  lines.push(k);cost+=tracks[k];
 }
 return {path,cost,lines,complete:path.at(-1)==='l',nodes:path.split('').map(i=>stations[i][2]),choices:next(path.at(-1))};
}
return {stations,tracks,read,next};
});
