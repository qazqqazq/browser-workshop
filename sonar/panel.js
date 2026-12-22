'use strict';
const by=id=>document.getElementById(id);
const {start,slots,missions,categories,assess,equip,swap}=Gear;
const initial=()=>({gear:start.slice(),mission:1,row:1,col:1});
let state=initial();
function icon(r,c){
 const main=['#89c4c6','#f5a156','#9bd9ab'][c],shadow=['#43737a','#9b4b28','#426950'][c];
 const rect=(x,y,w,h,rx,col)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+col+'"/>';
 const circle=(x,y,R,col)=>'<circle cx="'+x+'" cy="'+y+'" r="'+R+'" fill="'+col+'"/>';
 const plate='#152f34',silver='#a4b9b6',iron='#44565b',edge='#71888d',gold='#ecb576';
 let markup='';
 if(r===0){
   markup='<g transform="rotate(-23 55 38)">'+rect(12,21,74,37,8,plate)+rect(13,25,48,30,3,iron)+rect(17,26,45,19,3,main)+rect(17,26,45,4,0,'#fff3c9')+rect(11,26,7,27,2,edge)+rect(24,22,6,36,1,plate)+rect(28,24,3,29,1,edge)+rect(33,50,24,9,2,shadow)+rect(36,16,19,5,2,edge);
   for(let n=0;n<=c;n++)markup+=rect(39+n*6,33,3,9,1,shadow);
   markup+=rect(58,15,20,48,4,plate)+rect(58,16,20,39,4,edge)+rect(59,18,18,30,2,iron)+rect(59,19,16,6,2,silver);
   markup+='<g transform="translate(79 39) scale(.74 1)">'+circle(0,0,26,plate)+circle(0,0,24,main)+circle(0,1,21,shadow)+circle(0,0,19,plate)+circle(0,0,14,'#287a81')+circle(0,-2,11,'#57d3d4')+circle(3,-5,7,'#c1fff4')+circle(-8,7,2,'white')+'</g></g>';
 }else if(r===1){
   markup='<g transform="rotate(18 53 39)">'+rect(27,8,56,64,10,plate)+rect(26,6,54,60,8,shadow)+rect(26,6,54,55,8,main)+rect(29,8,47,50,5,plate)+rect(23,23,5,17,1,edge)+rect(80,29,5,9,2,silver)+circle(52,30,20,iron)+circle(52,30,17,plate)+circle(52,30,14,'#145850')+circle(52,30,10,'#1c7660')+circle(52,30,7,'#133b36')+'<path d="M37 30H67M52 15V45M52 30 63 19" fill="none" stroke="#81d8aa" stroke-width="1"/><path d="M52 30 64 19A16 16 0 0 1 66 36Z" fill="#91f6b6" opacity=".58"/>'+circle(57,24,1.8,'#9bffd3')+circle(47,33,2,'#d7f085')+rect(35,51,17,4,1,edge);
   for(let n=0;n<3;n++)markup+=circle(57+n*6,53,2,n<=c?gold:iron);
   markup+='</g>';
 }else{
   markup='<g transform="rotate(22 53 37)">';
   const qty=c+1;
   for(let n=0;n<qty;n++){
     const x=54-(qty*20+5)/2+n*20;
     markup+=rect(x+5,4,13,8,2,silver)+rect(x,10,23,58,5,plate)+rect(x+2,11,19,51,4,shadow)+rect(x+2,13,15,47,4,main)+rect(x+4,15,4,43,2,'#f2dfbe')+rect(x,14,22,6,1,iron)+rect(x+2,14,14,3,1,silver)+rect(x,53,22,6,1,iron)+rect(x+2,53,12,3,1,silver)+rect(x+8,23,9,26,2,plate)+rect(x+10,25,5,21,1,'#73eabd');
   }
   markup+=rect(41,28,26,18,3,plate)+rect(43,30,22,13,2,iron)+'<path d="M55 30 49 37H54L52 43 60 35H55L58 30Z" fill="#ffdb88"/></g>';
 }
 return '<svg viewBox="0 0 108 78" aria-hidden="true" focusable="false">'+markup+'</svg>';
}
function init(){
 by('cells').innerHTML=categories.map((name,i)=>'<div><div class="labels" id="rack-'+i+'">'+name+'<span>0'+(i+1)+'</span></div><div class="rack" role="group" aria-labelledby="rack-'+i+'">'+slots[i].map((s,j)=>'<button type="button" class="slot" data-row="'+i+'" data-col="'+j+'"><span class="level" aria-hidden="true">'+'<i></i>'.repeat(j+1)+'</span><span class="on" aria-hidden="true" hidden>✓</span>'+icon(i,j)+'<span>'+s[0]+'</span></button>').join('')+'</div></div>').join('');
}
init();
const cells=[...document.querySelectorAll('.slot')];
const selected=()=>cells[3*state.row+state.col];
function choose(row,col,focus=false){
 state={...state,row,col};
 render();
 if(focus)selected().focus();
}
function meter(label,value,target,was,limit=false){
 const low=limit ? value>target : value<target;
 const change=was===value?'':'<em>'+was+' → </em>';
 const lines=Array.from({length:limit?14:12},(_,i)=>'<i class="'+(i<value?'filled ':'')+(i+1===target?'threshold':'')+'"></i>').join('');
 return '<div class="'+(low?'short':'')+'"><div class="metric">'+label+'<strong>'+change+value+'<small> / '+target+'</small></strong></div><div class="track" aria-hidden="true">'+lines+'</div></div>';
}
const scrollHere=id=>{if(matchMedia('(max-width:700px)').matches)by(id).scrollIntoView({block:'nearest'});};
function alternative(r,c){
 const name=slots[r][c][0];by('hint').textContent='Выбрать «'+name+'» →';by('hint').hidden=false;
 by('hint').onclick=()=>{choose(r,c,true);scrollHere('card')};
}
function render(){
 const {gear,row,col,mission}=state;
 const m=missions[mission],old=assess(gear,mission),candidate=swap(gear,row,col),next=assess(candidate,mission);
 const item=slots[row][col],current=gear[row]===col,issue=next.missing[0];
 by('zone').textContent=m.name;by('objective').textContent=m.goal;by('num').textContent='0'+(mission+1);
 document.title=m.name+' · Глубина / Игровой интерфейс';
 cells.forEach((b,k)=>{
   const i=Math.floor(k/3),j=k%3,installed=gear[i]===j,chosen=i===row&&j===col;
   b.setAttribute('aria-pressed',String(chosen));b.querySelector('.on').hidden=!installed;
   b.setAttribute('aria-label',slots[i][j][0]+(installed?', установлено':'')+', '+['свет','эхо','питание'][i]+' '+slots[i][j][1]+(i<2?', расход '+slots[i][j][2]:''));
 });
 let message='';
 const button=by('apply'),hint=by('hint'),suggestion=Gear.hint(gear,row,col,mission);
 hint.hidden=true;hint.onclick=null;
 if(!next.fits){
   message='Не хватает энергии. '+(next.power===-1?(suggestion[0]===1?'Выберите менее мощный эхолот.':'Выберите менее мощную оптику.'):'Нужен блок на '+next.used+' ед. или больше.');
 } else if(issue){
   message='Для маршрута не хватает '+(issue.slot?'сигнала':'света')+'.';
 }else message=current?'Комплект готов к экспедиции.':'С этим модулем можно отправляться.';
 if(suggestion)alternative(...suggestion);
 const disabled=(!next.fits||(current&&!next.ready));
 if(!current&&old.ready&&hint.hidden){hint.hidden=false;hint.textContent='К текущему комплекту';hint.onclick=()=>choose(row,gear[row],true);}
 button.setAttribute('aria-disabled',String(disabled));
 button.textContent=!next.fits?'Недостаточно энергии':current?(next.ready?'Начать экспедицию  →':'Установлено'):'Установить «'+item[0]+'»';
 by('card').innerHTML='<div class="chosen"><div class="item-title">'+categories[row]+' / 0'+(col+1)+'<span>'+(row===2?'Запас '+item[1]:'Расход '+item[2])+'</span></div><h2>'+item[0]+'</h2><p>'+item[3]+'</p></div><div class="stats"><div class="stats-h">'+(current?'Текущий комплект':'После замены')+'</div>'+meter('Свет',next.light,m.light,old.light)+meter('Сигнал',next.echo,m.echo,old.echo)+meter('Энергия',next.used,next.cap,old.used,true)+'</div><div class="state '+(next.ready?'ok':'short')+'"><b aria-hidden="true">'+(next.ready?'✓':'!')+'</b><span>'+message+'</span></div>';
}
const modal=by('modal');
function show(heading,contents){
 by('modal-heading').textContent=heading;by('body').innerHTML=contents;
 if(!modal.open)modal.showModal();by('close').focus();
}
by('close').onclick=()=>modal.close();
function startMission(){
 if(!assess(state.gear,state.mission).ready)return;
 show('Маршрут открыт','<p>Экспедиция «'+missions[state.mission].name+'» началась. Все требования выполнены.</p><p><strong>'+state.gear.map((n,i)=>slots[i][n][0]).join(' · ')+'</strong></p><p>На этом заканчивается прототип меню. Попробуйте подобрать снаряжение для другого маршрута.</p><button id="another" class="cta">Сменить маршрут</button>');
 by('another').onclick=chooseRoute;
}
function apply(){
 const {row,col,gear,mission}=state;
 if(gear[row]===col){startMission();return;}
 if(!assess(swap(gear,row,col),mission).fits)return;
 state.gear=equip(gear,row,col,mission);
 render();scrollHere('actions');
}
by('apply').onclick=apply;
function chooseRoute(){
 show('Маршрут',missions.map((m,i)=>'<button class="choice '+(state.mission===i?'active':'')+'" data-id="'+i+'">'+m.name+(state.mission===i?' ✓':'')+'<span>Свет от '+m.light+' · Сигнал от '+m.echo+'</span></button>').join(''));
 by('body').querySelectorAll('[data-id]').forEach(btn=>btn.onclick=()=>{
  state.mission=Number(btn.dataset.id);choose(state.row,state.gear[state.row]);modal.close();scrollHere('zone');
 });
}
by('change').onclick=chooseRoute;
by('help').onclick=()=>show('Как играть','<p>Соберите комплект для маршрута. <strong>Свет и сигнал</strong> должны достичь отметок. <strong>Расход энергии</strong> должен укладываться в ёмкость блока питания.</p><p>Выберите модуль и посмотрите, как изменятся показатели. Нажмите «Установить», чтобы применить замену. Если энергии мало, сначала поставьте более мощный блок и вернитесь к нужному модулю.</p><p>Галочка отмечает установленное, рамка — выбранное. Перемещайтесь стрелками по модулям, Enter установит выбранный. Esc закрывает окно.</p>');
by('notes').onclick=()=>show('Как устроено меню','<p><strong>Сценарий.</strong> На маршруте «Разлом Эхо» игроку нужен более сильный сигнал. Модуль «Дельта» подошёл бы, но перегрузил бы блок питания. Подсказка ведёт к «Вольту», а после установки предлагает вернуться к «Дельте».</p><p><strong>Состояния.</strong> Предпросмотр не затрагивает снаряжение. Проверка при установке защищает рабочий комплект от перегрузки. Галочка, цифры и пояснение дублируют цветовые сигналы.</p><p><strong>Прототип.</strong> Самостоятельная демонстрация на HTML, CSS, SVG и JavaScript. Статистика вымышленная. Используется только память вкладки.</p>');
by('restart').onclick=()=>{state=initial();render();scrollHere('zone')};
cells.forEach(b=>{
 const r=Number(b.dataset.row),c=Number(b.dataset.col);
 b.onclick=()=>{choose(r,c);scrollHere('card')};
 b.onkeydown=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const d={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];
  if(d){e.preventDefault();choose((r+d[0]+3)%3,(c+d[1]+3)%3,true)}
  if(e.key==='Enter'){e.preventDefault();if(e.repeat)return;if(selected()!==b)choose(r,c);else apply()}
 };
});
render();
