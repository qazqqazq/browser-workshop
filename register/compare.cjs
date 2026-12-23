'use strict';
const Inventory=(()=>{
  const reference=Object.freeze(['В-201','В-202','В-203','В-204','В-205','В-206']);
  const rows=Object.freeze(['В-201','В-202','В-202','В-203','В-204','В-206','В-207']);
  function compare(plan,raw,corrections={}){
    const valid=s=>typeof s==='string'&&/^В-[0-9]{3}$/.test(s);
    if(!(Array.isArray(plan)&&plan.length&&plan.every(valid)&&new Set(plan).size===plan.length&&Array.isArray(raw)&&raw.every(valid)))throw TypeError('Неверные данные');
    for(let [k,v] of Object.entries(corrections)){
      if(!(Number.isInteger(+k)&&String(+k)===k&&+k>=1&&+k<=raw.length&&(v===null||valid(v))))throw TypeError('Неверная правка');
    }
    const items=raw.map((value,i)=>({line:i+1,value,current:Object.hasOwn(corrections,i+1)?corrections[i+1]:value}));
    const ids=items.map(x=>x.current).filter(x=>x!==null);
    const group=[...new Set([...plan,...ids])].map(code=>{
      const lines=items.filter(x=>x.current===code).map(x=>x.line),listed=plan.includes(code);
      const note=!listed?'Вне списка':!lines.length?'Пропущен':lines.length===1?'Совпадает':'Повтор';
      return {code,lines,listed,note,repeat:Math.max(0,lines.length-1)};
    });
    const extra=group.filter(g=>!g.listed),missing=group.filter(g=>!g.lines.length),duplicates=group.filter(g=>g.repeat>0);
    const distinct=new Set(ids).size, repeated=ids.length-distinct;
    return {group,items,expected:plan.length,active:ids.length,distinct,repeated,extra,missing,duplicates,matched:plan.length-missing.length,ok:!extra.length&&!missing.length&&!duplicates.length};
  }
  function report({dup=false,number=false}={}){
    const edit={};
    if(dup)edit[3]=null;
    if(number)edit[7]='В-205';
    return compare(reference,rows,edit);
  }
  function csv(s){
    const body=[['Строка','Исходный номер','После сверки','Решение','Результат сверки']];
    s.items.forEach(({line,value,current})=>{
      const g=s.group.find(k=>k.code===current);
      body.push([line,value,current||'',current===null?'Исключена из итога':current===value?'Без изменений':'Исправлен номер',!g?'Копия':g.note+(g.repeat&&!g.listed?' и повтор':'')]);
    });
    for(const g of s.missing)body.push(['','','','Нет в фактической ведомости',g.note+' '+g.code]);
    return '\ufeff'+body.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n')+'\r\n';
  }
  return {reference,rows,compare,report,csv};
})();
if(typeof module!=='undefined')module.exports=Inventory;