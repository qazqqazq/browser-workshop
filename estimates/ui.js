'use strict';
const byId=id=>document.getElementById(id);
const screens={
 fence:{tab:'Метры и площадь',title:'Расчёт стоимости забора',
 intro:'Сравните два способа расчёта. Из общей длины вычитаются проёмы. Высота влияет на сумму при оплате за квадратный метр.',
 caption:'Посмотрите, как меняется итог при смене единицы измерения. В примере ставка за погонный метр включает монтаж.',
 fields:[['rule','Способ расчёта','length',{length:'Пог. м · с монтажом',panel:'За м² · модель А',panelB:'За м² · модель Б'}],['size','Общая длина, м','24'],['opening','Ширина проёмов, м','4'],['height','Высота, м','2']]},
 sections:{tab:'Секции',title:'Секции городского ограждения',
 intro:'Введите длины двух отдельных участков без проёмов. Пример покажет количество секций и их стоимость для каждой модели.',
 caption:'Ширина секции — один метр. Даже если два неполных участка в сумме дают целое число, крайние секции нужно рассчитывать отдельно.',
 fields:[['model','Выберите вариант','a',{a:'Модель А · 1 065 ₽ за секцию',b:'Модель Б · 1 165 ₽ за секцию'}],['size','Первый участок, м','10'],['second','Второй участок, м','8']]},
 volume:{tab:'Оптовая скидка',title:'Оптовый заказ материалов',
 intro:'Введите площадь и цену за квадратный метр. Если условия двух скидок пересекаются, калькулятор покажет обе суммы для уточнения.',
 caption:'Пример шкалы скидок на объём. Сравните 299, 300 и 301 м². На границе диапазонов решение остаётся за менеджером.',
 fields:[['size','Площадь, м²','300'],['price','Стоимость за м², ₽','1000']]},
 cleaning:{tab:'Уборка по прайсу',title:'Расчёт по таблице цен',
 intro:'Выберите тип уборки и укажите площадь. Для промежуточного значения без тарифа калькулятор предложит уточнить стоимость.',
 caption:'Для регулярной уборки 60 м² повторный вызов даёт скидку 10%. Для 65 м² в примере нет отдельной строки, поэтому цена требует уточнения.',
 fields:[['service','Вид уборки','regular',{regular:'Регулярная',deep:'Генеральная'}],['size','Площадь, м²','60'],['repeat','Повторный вызов · скидка 10%',true,'check']]},
 windows:{tab:'Состав уборки',title:'Какие работы входят в цену?',
 intro:'Пример для генеральной уборки. В базовую стоимость уже входит обычная мойка окон. Доплату можно выбрать отдельно.',
 caption:'Условный тариф — 30 ₽ за м² с минимумом 6 000 ₽. Отдельный вариант с доплатой помогает согласовать объём работ до заказа.',
 fields:[['size','Площадь, м²','500'],['options','Работы с окнами','standard',{standard:'Обычная мойка · включена',extra:'Доп. работы · +1 500 ₽'}]]}
};
let mode, timer;
function tag(name,text){const m=document.createElement(name);if(text!=null)m.textContent=text;return m}
for (const [id,screen] of Object.entries(screens)){
 const a=tag('a',screen.tab);a.href='#'+id;document.querySelector('nav').append(a);
}
function display(){
 mode=Object.hasOwn(screens,location.hash.slice(1))?location.hash.slice(1):'fence';
 for(const a of document.querySelectorAll('nav a')){
  if(a.hash==='#'+mode)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
 const screen=screens[mode];
 document.title=screen.title+' · Демо';
 for(const id of ['title','caption','intro'])byId(id).textContent=screen[id];
 byId('fields').replaceChildren();hideText(true);
 for(const [id,title,value,options] of screen.fields){
  const label=tag('label');label.htmlFor=id;
  let input;
  if(options==='check'){
    label.className='check';input=tag('input');input.type='checkbox';input.checked=value;label.append(input,tag('span',title));
  }else{
    if(options){
      input=tag('select');label.className='wide';
      for(const [val,title] of Object.entries(options))input.add(new Option(title,val));
    }else{
      input=tag('input');input.type='text';input.inputMode='decimal';input.maxLength=10;input.autocomplete='off';input.spellcheck=false;
    }
    input.value=value;label.append(tag('span',title),input);
  }
  input.id=id;input.oninput=update;input.onchange=update;byId('fields').append(label);
 }
 if(mode==='fence')byId('height').parentElement.className='wide';
 update();
}
function sketch(values){
 const lines=(w,h)=>'<rect x="0" y="0" width="'+w+'" height="'+h+'" rx="2"/>';
 let svg='';
 if(mode==='fence'||mode==='sections'){
   const fence=mode==='fence',n=fence?qty(values.size):1,fr=fence&&n?Math.min(.83,(qty(values.opening,10000,true)||0)/n):0;
   const h=fence?Math.min(83,Math.max(28,(qty(values.height,10)||0)/3)):48;
   const start=fence?33:26;
   const end=448-start;
   const gap=fence?fr*(end-start):values.second==='0'?0:20;
   const left=fence?start+(end-start-gap)*.65:start+(end-start-gap)*.56;
   svg='<path d="M12 109H436" stroke="#79918e" stroke-width="1.5"/>';
   for(const [x,x2] of gap?[[start,left],[left+gap,end]]:[[start,end]]){
     const y=108-h;
     const count=Math.max(2,Math.round((x2-x)/17));
     let d='M'+x+' '+(y+6)+'H'+x2+'M'+x+' '+(108-7)+'H'+x2;
     for(let i=0;i<=count;i++){const pos=x+(x2-x)*i/count;d+=' M'+pos+' '+y+' V108'}
     const alt=fence?values.rule==='panelB':values.model==='b';
     if(alt){d+=' M'+x+' '+(108-7);for(let i=1;i<=count;i++)d+=' L'+(x+(x2-x)*i/count)+' '+(i%2?y+6:101)}
     svg+='<path stroke="#26595a" stroke-width="3" fill="none" stroke-linecap="round" d="'+d+'"/>';
   }
   if(gap>8)svg+='<path stroke="#a46318" stroke-width="2" d="M'+left+' 120h'+gap+'m0 -4v8M'+left+' 116v8"/>';
 }else if(mode==='volume'){
   const volume=qty(values.size)||0;
   const rates=[[100,300,10],[300,500,12],[500,1000,15],[1000,10000,20]];
   svg=rates.map(([a,b,d],i)=>{
    const x=22+104*i,h=d*4,y=104-h,selected=volume/100>=a&&volume/100<=b;
    return '<g transform="translate('+x+' '+y+')" fill="'+(selected?'#305b58':'#cbdad2')+'">'+lines(92,h)+'<text x="46" y="26" text-anchor="middle" fill="'+(selected?'#fff':'#274943')+'" font-size="18">'+d+'%</text></g><text x="'+(x+46)+'" y="125" text-anchor="middle" fill="#365153" font-size="13">'+(i===3?'1000+':a+'–'+b)+' м²</text>';
   }).join('');
 }else if(mode==='cleaning'){
   const data=values.service==='regular'?[40,50,60,70,80]:[50,60,70,80,90],size=qty(values.size);
   svg=data.map((q,i)=>'<g transform="translate('+(20+i*83)+' 38)" fill="'+(q*100===size?'#26595a':'#d2dfd8')+'">'+lines(75,61)+'<text x="37.5" y="37" text-anchor="middle" font-size="18" fill="'+(q*100===size?'#fff':'#224f50')+'">'+q+' м²</text></g>').join('');
 }else{
   svg='<g transform="translate(126 15)" stroke="#305b58" stroke-width="4" fill="none"><rect x="0" y="0" width="196" height="99" rx="4"/><path d="M98 0v99M-9 101h214M30 33l-14 16m25-10L24 58m140-20-16 20"/></g><g fill="#b47218"><path d="M320 7q0 18 18 19-18 2-18 20 0-18-18-20 18-1 18-19Z"/>'+(values.options==='extra'?'<path d="M100 48q0 18 18 19-18 2-18 20 0-18-18-20 18-1 18-19ZM348 50q0 13 13 14-13 1-13 14 0-13-13-14 13-1 13-14Z"/>':'')+'</g>';
 }
 byId('art').innerHTML='<svg viewBox="0 0 448 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+svg+'</svg>';
}
function hideText(off){byId('message').hidden=off;byId('view').textContent=off?'Показать текст':'Скрыть текст'}
function update(){
 if(mode==='cleaning')byId('repeat').disabled=byId('service').value!=='regular';
 const values=Object.fromEntries(screens[mode].fields.map(([id])=>[id,byId(id).type==='checkbox'?byId(id).checked:byId(id).value]));
 const r=estimate(mode,values),bad=Boolean(r.error),summary=bad?'Проверьте значения':r.cents===null?'Нужно уточнить':(r.prefix||'')+rubles(r.cents);
 byId('lines').replaceChildren();byId('lines').hidden=bad;
 byId('calculatedTotal').dataset.state=bad||r.cents===null?'review':'amount';byId('calculatedTotal').textContent=summary;
 byId('note').textContent=r.error||r.note;byId('notice').textContent='';clearTimeout(timer);
 for(const b of ['copy','view','print'])byId(b).disabled=bad;
 if(bad){hideText(true);byId('message').value='';byId('art').replaceChildren();return}
 for(const [key,value] of r.details){
   const line=tag('div');line.className='line';line.append(tag('dt',key),tag('dd',value));byId('lines').append(line);
 }
 byId('message').value=[screens[mode].title+' · демо',...r.details.map(r=>r.join(' — ')),'Ориентир — '+summary,r.note,'Подтвердите, пожалуйста, итоговую стоимость.'].join('\n');
 sketch(values);
}
byId('reset').onclick=display;
byId('print').onclick=()=>window.print();
byId('view').onclick=()=>hideText(!byId('message').hidden);
byId('copy').onclick=async()=>{
 if(!byId('message').value)return;
 let copied=false;
 try{await navigator.clipboard.writeText(byId('message').value);copied=true}catch{}
 if(!copied){
   hideText(false);byId('message').select();try{copied=document.execCommand('copy')}catch{}
 }
 byId('notice').textContent=copied?'Текст скопирован.':'Скопируйте выделенный текст вручную.';
 clearTimeout(timer);timer=setTimeout(()=>byId('notice').textContent='',4500)
};
addEventListener('hashchange',display);display();
