'use strict';

function estimate(area,windows){
  if(!Number.isInteger(area)||area<1||area>120||!Number.isInteger(windows)||windows<0||windows>12)return null;
  const floor=Math.max(120*area,6500);
  const glass=windows?Math.max(windows*900,1800):0;
  return {floor,glass,total:floor+glass};
}
function rules(row){
  const [bell,moon,tree,train]=[0,1,2,3].map(id=>row.indexOf(id));
  return [tree+1===train,(bell===0||bell===3)&&Math.abs(bell-train)>1,moon<tree];
}
function exchange(row,first,second){
  const copy=row.slice();
  [copy[first],copy[second]]=[row[second],row[first]];
  return copy;
}
function cash(cents){
  return (cents/100).toFixed(cents%100===0?0:2).replace('.',',')+' $';
}
function start(){
  const $=id=>document.getElementById(id);
  const output=(id,txt)=>{$(id).textContent=txt};
  const area=$('area');
  let panes=1;
  function showQuote(){
    const sqm=area.valueAsNumber;
    const r=estimate(sqm,panes);
    if(!r)return;
    const size=sqm+' м²';
    output('squares',size);
    area.style.setProperty('--pos',(100*(sqm-1)/119)+'%');
    area.setAttribute('aria-valuetext',size);
    output('windows',panes);
    $('minus').disabled=panes===0;
    $('plus').disabled=panes===12;
    output('floorCost',cash(r.floor));
    output('glassCost',cash(r.glass));
    output('price',cash(r.total));
    output('areaInfo',size+' × 1,20 $'+(sqm*120<r.floor?' · минимум':''));
    const quantity=panes===1?'1 окно':panes<5?panes+' окна':panes+' окон';
    output('glassInfo',!panes?'Без мытья окон':quantity+(panes===1?' · минимум':' × 9 $'));
  }
  $('plus').onclick=()=>{panes=Math.min(12,panes+1);showQuote()};
  $('minus').onclick=()=>{panes=Math.max(0,panes-1);showQuote()};
  $('clearQuote').onclick=()=>{panes=1;area.value='60';showQuote()};
  area.oninput=showQuote;
  showQuote();

  const labels=['Бубенец','Луна','Ёлка','Поезд'];
  const original=[3,0,2,1];
  let order=original.slice(),selected=-1;
  const cups=original.map((_,position)=>{
    const button=document.createElement('button');
    button.type='button';
    const icon=document.createElement('img');
    icon.alt='';
    const name=document.createElement('span');
    button.append(icon,name);
    button.onclick=()=>choose(position);
    $('cups').append(button);
    return {button,icon,name};
  });
  function draw(){
    cups.forEach(({button,icon,name},i)=>{
      const cup=order[i];
      icon.src='cup-'+cup+'.svg';
      name.textContent=labels[cup];
      button.setAttribute('aria-pressed',String(i===selected));
      button.setAttribute('aria-label',(i+1)+' из 4. '+labels[cup]);
    });
  }
  function say(text,state=''){
    output('feedback',text);
    $('feedback').dataset.state=state;
  }
  const prompt='Выберите две чашки, чтобы поменять их местами.';
  function choose(n){
    const first=selected;
    selected=-1;
    if(n===first)say('Выбор отменён. '+prompt);
    else if(first<0){
      selected=n;
      say('Выбрана чашка «'+labels[order[n]]+'». Выберите вторую.');
    }else{
      order=exchange(order,first,n);
      say('На месте '+(first+1)+' теперь «'+labels[order[first]]+'», на месте '+(n+1)+' — «'+labels[order[n]]+'».');
    }
    draw();
  }
  function hint(open){
    $('hint').hidden=!open;
    $('tip').setAttribute('aria-expanded',String(open));
    output('tip',open?'Скрыть':'Подсказка');
  }
  $('tip').onclick=()=>hint($('hint').hidden);
  $('check').onclick=()=>{
    selected=-1;
    draw();
    const wrong=rules(order).indexOf(false);
    if(wrong===-1){
      hint(false);
      say('Верно! Все три приметы совпали. Буфет можно открывать.','ok');
    }else{
      const clue=['Проверьте первую примету. Сразу за ёлкой должен стоять поезд.','Проверьте бубенец. Он стоит с краю и не соседствует с поездом?','Осталась третья примета. Луна должна стоять левее ёлки.'];
      say(clue[wrong],'err');
    }
  };
  $('clearGame').onclick=()=>{selected=-1;order=original.slice();draw();hint(false);say(prompt)};
  draw();
}
if(typeof document!=='undefined')start();
if(typeof module!=='undefined')module.exports={estimate,rules,exchange,cash};
