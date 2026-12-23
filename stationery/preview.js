'use strict';
const by=id=>document.getElementById(id);
by('sign').innerHTML=Paper.sign();
by('menu').innerHTML=Paper.menu();
function resize(n){
 const limit=Number(n.dataset.fit),base=Number(n.getAttribute('font-size')),mid=Number(n.dataset.mid),s=n.textContent;
 const width=txt=>{n.textContent=txt;return Math.max(n.getComputedTextLength(),n.getBBox().width)};
 const native=width(s);
 let best=[s],lineW=native;
 if(native>limit*1.35){
  let a=s.split(' ');
  for(let i=1;i<a.length;i++){
    const lines=[a.slice(0,i).join(' '),a.slice(i).join(' ')];
    const widest=Math.max(...lines.map(width));
    if(widest<lineW){best=lines;lineW=widest;}
  }
 }
 const allowedHeight=limit===372?47:limit===474?47:40;
 const max=best.length>1?allowedHeight:base;
 const font=Math.min(max,Math.floor(base*.965*limit/Math.max(1,lineW)));
 n.textContent='';
 n.setAttribute('font-size',font);
 for(const [i,t] of best.entries()){
  const span=document.createElementNS(n.namespaceURI,'tspan');
  span.setAttribute('x',n.getAttribute('x'));span.setAttribute('y',mid+font*(.325+(i-(best.length-1)/2)*1.02));
  span.textContent=t;n.append(span);
 }
 return font;
}
function draw(scope){
 const input=by(scope+'-name'),v=input.value.trim().replace(/\s+/gu,' '),name=v||input.defaultValue;
 const views=scope==='guest'?['place']:['tag','card'];
 let small=false,multi=false;
 for(const id of views){
  by(id).innerHTML=Paper[id](name);
  const el=by(id).querySelector('text[data-fit]');
  const z=resize(el);
  small=small||z<24;
  multi=multi||el.children.length>1;
 }
 by(scope).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(name===b.dataset.val)));
 by(scope).querySelector('.status').textContent=!v?'Showing a sample name.':small?'This name needs a larger layout. Try a shorter form.':multi?'Two lines keep the full name legible.':'The name fits on one line.';
}
for(const key of ['guest','baby']){
 const input=by(key+'-name');
 input.addEventListener('input',()=>draw(key));
 by(key).querySelectorAll('button').forEach(b=>b.onclick=()=>{input.value=b.dataset.val;draw(key)});
 draw(key);
}
document.fonts.ready.then(()=>{draw('baby');draw('guest')});
