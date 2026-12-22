'use strict';
const byId=id=>document.getElementById(id);
let log=[],checkCode=null;
const read=code=>({type:'scan',code});
function show(){
  const data=reconcile(log),message={
    matched:['Оба кода сверены','План по этикеткам совпал. Перед отгрузкой отдельно проверьте содержимое коробок, их количество и состояние.'],
    incomplete:['Отмечены ещё не все места',data.missing.length===2?'В журнале пусто. Нажмите на коробку А или Б, чтобы начать сверку.':'Нет отметки для коробки '+data.missing[0]+'. Найдите её и проверьте код.'],
    blocked:['Проверка остановлена','Отложите спорные коробки для ручной сверки. Один лишний код или повторная этикетка на другой коробке требуют отдельного решения. В учебной смене можно начать заново.'],
    inspect:['Повтор кода '+data.pending[0],(data.missing.length?'В журнале ещё нет кода '+data.missing[0]+'. ':'')+'Какой случай разберём? Сотрудник повторно считал одну этикетку или обнаружил код '+data.pending[0]+' на разных коробках?']
  }[data.result];
  checkCode=data.result==='inspect'?data.pending[0]:null;
  byId('options').hidden=!checkCode;
  byId('title').textContent=message[0];byId('description').textContent=message[1];
  byId('status').className='note '+data.result;
  byId('nscan').textContent=data.reads;byId('nbox').textContent=data.unique+' из 2';
  for(const [code,id] of [['А','scanA'],['Б','scanB']]){
    byId(id).textContent=data.missing.includes(code)?'Нет отметки':data.pending.includes(code)?'Код повторился':'Код есть в плане ✓';
  }
  for(const b of document.querySelectorAll('.scan'))b.disabled=data.result==='blocked'||data.reads>=24;
  byId('meter').textContent=data.reads>=24?'Лимит учебной смены':'Событий · '+data.rows.length;
  const root=byId('history');root.replaceChildren();
  for(const row of data.rows){
    let el=document.createElement('tr');el.className=row.tone;
    for(const text of [row.step,row.source,row.box,row.action]){const e=document.createElement('td');e.textContent=text;el.append(e)}
    root.append(el);
  }
  byId('log').scrollTop=byId('log').scrollHeight;
}
function play(s){log=Array.from(s,read);show()}
for(const el of document.querySelectorAll('[data-play]'))el.onclick=()=>play(el.dataset.play);
for(const el of document.querySelectorAll('[data-read]'))el.onclick=()=>{log.push(read(el.dataset.read));show()};
for(const type of ['same','collision'])byId(type).onclick=()=>{if(checkCode){log.push({type,code:checkCode});show()}};
byId('reset').onclick=()=>play('');
play('ААБ');
