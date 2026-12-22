'use strict';
// Single training station, one order, one stage and a fixed two-box plan.
function reconcile(log) {
  const planned=['А','Б'],seen=new Set(),pending=new Set(),rows=[];
  let blocked=false,reads=0;
  for(const entry of log){
    const scan=entry&&entry.type==='scan',key=entry?.code;
    let action='Нужна сверка',tone='warn';
    if(scan){
      reads++;
      if(!planned.includes(key)){action='Кода нет в плане';blocked=true}
      else if(seen.has(key)){pending.add(key);action='Повтор кода'}
      else{seen.add(key);action='Учтено один раз';tone='ok'}
    }else if(entry?.type==='same'&&pending.has(key)){
      pending.delete(key);action='Та же коробка';tone='ok';
    }else if(entry?.type==='collision'&&pending.has(key)){
      blocked=true;action='Две одинаковые этикетки';
    }else{blocked=true}
    rows.push({step:rows.length+1,source:scan?'Сканер':'Сверка',box:planned.includes(key)?key:'Другая',action,tone});
  }
  const missing=planned.filter(c=>!seen.has(c));
  const result=blocked?'blocked':pending.size?'inspect':missing.length?'incomplete':'matched';
  return {reads,unique:seen.size,pending:[...pending],missing,rows,result};
}
if(typeof module!=='undefined')module.exports={reconcile};
