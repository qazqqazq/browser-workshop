'use strict';
const get=id=>document.getElementById(id);
function update(){
 const n=Number(get('mix').value),{time,price,total,delta}=calls(n);
 get('share').textContent=n+' из 100';
 get('mix').setAttribute('aria-valuetext',n+' из 100 хотят выбрать время');
 get('total').textContent=total+'%';
 get('pieces').textContent=time+' + '+price+' = '+total+' из 100';
 get('verdict').textContent='Разница с первой неделей составляет '+(delta<0?'−':delta>0?'+':'')+Math.abs(delta)+' п. п.';
 document.querySelectorAll('[data-intent]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.intent)===n)));
}
document.querySelectorAll('[data-intent]').forEach(b=>b.onclick=()=>{get('mix').value=b.dataset.intent;update()});
get('mix').addEventListener('input',update);update();get('try').hidden=false;
