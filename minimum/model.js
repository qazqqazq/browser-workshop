'use strict';
function compareMinimums(area,windows,locale='en'){
 if(!Number.isInteger(area)||!Number.isInteger(windows)||area<1||area>500||windows<0||windows>99||!['en','ru'].includes(locale))return null;
 const [perArea,perWindow,minimum,extraMin]=locale==='en'?[120,900,6500,1800]:[7500,50000,400000,100000];
 const base=area*perArea,extra=windows*perWindow,list=base+extra;
 const baseApplied=Math.max(base,minimum),extraApplied=windows>0?Math.max(extra,extraMin):0;
 const visit=Math.max(list,minimum),clean=baseApplied+extra,each=baseApplied+extraApplied;
 return {area,windows,perArea,perWindow,minimum,extraMin,base,extra,list,baseApplied,extraApplied,visit,clean,each,difference:each-visit};
}
if(typeof module!=='undefined')module.exports=compareMinimums;
