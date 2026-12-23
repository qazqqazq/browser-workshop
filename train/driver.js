'use strict';
const byId=id=>document.getElementById(id);
let path='k',best=Infinity,won=false;
const {read,stations,tracks}=Rail;
const points=(i)=>stations[i].slice(0,2).join(',');
const fuel=n=>n===1?'уголёк':n<5?'уголька':'угольков';
function draw(){
 const q=read(path);
 const last=path.at(-1),[x,y]=stations[last];
 const used=q.cost;
 const win=q.complete&&used===10;
 const route=path.split('').map(points).join(' ');
 if(q.complete)best=Math.min(best,used);
 won=won||win;
 byId('routeLayer').innerHTML=(path.length>1?'<polyline points="'+route+'" fill="none" stroke="#c23928" stroke-width="24" opacity=".23" stroke-linecap="round" stroke-linejoin="round"/>':'')+path.split('').map(k=>'<circle cx="'+stations[k][0]+'" cy="'+stations[k][1]+'" r="13" fill="#be3925"/>').join('')+'<circle cx="'+x+'" cy="'+y+'" r="28" stroke="#be3925" stroke-width="7" fill="none"/>';
 byId('sum').textContent=used+' из 10';
 byId('route').textContent=q.nodes.join(' → ');
 byId('formula').hidden=q.lines.length<2;
 byId('formula').textContent=q.lines.map(i=>tracks[i]).join(' + ')+' = '+used;
 document.querySelector('.panel').classList.toggle('over',used>10);
 document.querySelector('.progress').innerHTML=Array.from({length:10},(_,i)=>'<span class="'+(i<used?'used':'')+'"></span>').join('');
 byId('question').textContent=q.complete?(win?'Морс доставлен!':'Поезд у маяка'):'Куда поедем?';
 const ver=byId('verdict'),left=10-used;
 ver.hidden=!q.complete;ver.className=win?'ok':'warn';
 ver.textContent=!q.complete?'':win?'Ровно 10 угольков. Отличная работа, машинист!':left>0?'В запасе ещё '+left+' '+fuel(left)+'. Попробуй более длинный путь.':'На этот путь нужно на '+(-left)+' '+fuel(-left)+' больше. Попробуй другой маршрут.';
 const opts=byId('choose');opts.replaceChildren();
 for(const choice of q.choices){
  const n=tracks[last+choice],b=document.createElement('button');
  b.type='button';b.dataset.to=choice;b.textContent=stations[choice][2];
  const s=document.createElement('span');s.textContent='+'+n;b.append(s);
  b.setAttribute('aria-label',stations[choice][2]+', '+n+' '+fuel(n));
  b.onclick=()=>{path+=choice;draw();(opts.firstElementChild||byId('undo')).focus({preventScroll:true})};
  opts.append(b);
 }
 byId('undo').disabled=path.length===1;
 byId('reset').disabled=path.length===1;
 byId('bonus').textContent=best===7?(won?'Обе задачи решены. Экономный путь стоит 7 угольков.':'Самый экономный путь найден! Попробуй доехать на всех десяти угольках.'):(best<Infinity?'Лучший результат по расходу — '+best+'. Можно дешевле!':'Сможешь найти путь, на котором паровоз сожжёт меньше всего угольков?');
}
byId('reset').onclick=()=>{path='k';draw()};
byId('undo').onclick=()=>{if(path.length>1)path=path.slice(0,-1);draw()};
byId('print').onclick=()=>window.print();draw();