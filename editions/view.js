'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const ids=new Set();
 const pickers=new Map();
 let category='Все', preview=false;
 const options=document.querySelectorAll('.options__item');
 function refresh(){
  $('amount').textContent=ids.size;
  $('review').disabled=!ids.size;
  $('picked').textContent=ids.size?'Выбрано работ — '+ids.size+'. Письмо останется в браузере.':'Можно отметить до шести работ. Письмо останется в браузере.';
  for(const [id,button] of pickers)button.setAttribute('aria-pressed',String(ids.has(id)));
 }
 function toggle(id) {
  if(ids.has(id))ids.delete(id);else ids.add(id);
  refresh();
  $('live').textContent='Выбрано работ — '+ids.size;
 }
 function draw(){
  const found=filterPrints(category,$('query').value,ids,false);
  $('art').replaceChildren();pickers.clear();
  for(const p of found){
   const fragment=$('card').content.cloneNode(true);
   const img=fragment.querySelector('img');
   img.src='art/'+p.id+'.svg';img.alt=p.alt;
   fragment.querySelector('h2').textContent=p.title;
   fragment.querySelector('p').textContent=p.type;
   const button=fragment.querySelector('button');
   button.setAttribute('aria-label','В подборке «'+p.title+'»');
   button.addEventListener('click',()=>toggle(p.id));
   pickers.set(p.id,button);
   $('art').append(fragment);
  }
  $('empty').hidden=found.length!==0;
  $('live').textContent='Найдено работ — '+found.length;
  for(const button of options)button.setAttribute('aria-pressed',String(button.textContent===category));
  refresh();
 }
 function display(){
  const panel=$('inside');
  panel.replaceChildren();
  $('heading').textContent=preview?'Пример письма':'Подборка · '+ids.size;
  $('clear').hidden=preview||!ids.size;
  $('switch').textContent=!ids.size?'К работам':preview?'Изменить выбор':'Посмотреть письмо';
  if(!ids.size){
   const hint=document.createElement('p');
   hint.textContent='Подборка пока пуста. Нажмите плюс рядом с названием работы, чтобы добавить её.';
   panel.append(hint);
  } else if (preview){
   const frame=document.createElement('iframe');
   frame.setAttribute('sandbox','');frame.title='Письмо с выбранными работами';
   frame.srcdoc=renderLetter(ids);
   panel.append(frame);
  } else {
   listPrints(ids).forEach((p,index)=>{
    const row=document.createElement('article');
    const art=document.createElement('img');art.src='art/'+p.id+'.svg';art.alt='';
    const title=document.createElement('strong');title.textContent=p.title;
    const del=document.createElement('button');del.type='button';del.textContent='Убрать';del.className='link';
    del.setAttribute('aria-label','Убрать «'+p.title+'»');
    del.addEventListener('click',()=>{
     toggle(p.id);display();
     const successors=panel.querySelectorAll('button');
     (successors[Math.min(index,successors.length-1)]||$('switch')).focus();
    });
    row.append(art,title,del);panel.append(row);
   });
  }
  panel.scrollTop=0;
 }
 function openDialog(seeLetter){preview=seeLetter&&ids.size>0;display();$('dialog').showModal()}
 for(const button of options)button.addEventListener('click',()=>{category=button.textContent;draw()});
 $('query').addEventListener('input',draw);
 $('again').addEventListener('click',()=>{category='Все';$('query').value='';draw();$('query').focus()});
 $('clear').addEventListener('click',()=>{ids.clear();refresh();display();$('switch').focus()});
 $('switch').addEventListener('click',()=>{if(!ids.size){$('dialog').close();return}preview=!preview;display()});
 $('close').addEventListener('click',()=>$('dialog').close());
 $('dialog').addEventListener('close',()=>{if(!$('dialog').open)$('inside').replaceChildren()});
 $('open').addEventListener('click',()=>openDialog(false));
 $('review').addEventListener('click',()=>openDialog(true));
 draw();
})();
