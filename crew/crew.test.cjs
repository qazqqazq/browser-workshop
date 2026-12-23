const assert=require('node:assert/strict')
const test=require('node:test')
const {move,view,fresh,area,amount,guess,work,sites}=require('./logic.js')
const text=(s,msg)=>move(s,{text:msg})
const button=(s,id)=>({callback_data:s.rev+':'+id})
const choose=(s,id)=>move(s,button(s,id))
test('confirmed only, once, correcting each field',()=>{
 for(let j=0;j<work.length;j++)for(let k=0;k<sites.length;k++)for(let n of [1,10,89,100,2441,999999,1000000]){
  let s=fresh(0)
  for(const item of [{text:'Смена завершена'},{callback_data:'1:work'+j},{callback_data:'2:site'+k},{text:'5'}]){
   const res=move(s,item);assert.equal(res.stale,false);assert.equal(res.row,null);s=res.state
  }
  assert.equal(s.step,'summary')
  const expired=button(s,'save')
  s=choose(s,'edit').state
  s=text(s,amount(n)).state
  s=choose(s,'replace').state
  s=choose(s,'work'+((j+1)%4)).state
  s=choose(s,'relocate').state
  s=choose(s,'site'+((k+1)%3)).state
  assert.equal(move(s,expired).stale,true)
  const save=button(s,'save'), saved=move(s,save)
  assert.deepEqual(saved.row,{work:work[(j+1)%4],site:sites[(k+1)%3],amount:n})
  assert.equal(move(saved.state,save).row,null)
  assert.equal(choose(s,'cancel').row,null)
  assert.equal(move(choose(s,'cancel').state,save).row,null)
 }
})
test('areas with decimals and units, max 10000 square metres',()=>{
 for(const a of ['0','00,00','-5','1.0001','1,2,3','20000','10000,01','99кг','3 кв.м + 2 кв.м','4 или 5','12..2','2e5','1.234','2 м3','4 м², 2 м²','20-32','3/5','примерно 10 м²','около 30 м²','.5','1,','1.','4.5e9','20 шт.','=10','±10 м2','+12','50 см²','100 мм2'])assert.equal(area(a,true),null,a)
 for(const a of ['22,45','22.45','22,45м²','22.45 м2','22.45 кв. м','22.45 кв.м.','22,45 квадрата'])assert.equal(area(a,true),2245,a)
 assert.equal(area('корпус 3'),null)
 assert.equal(area('покрасили 20 м²'),2000)
})
test('small local classifier and limits',()=>{
 for(const [a,id] of [['сегодня положил плитку',0],['наклеили керамогранит',0],['шпаклевал стены',1],['шпатлевка',1],['покрасили потолки',2],['окрасили фасад',2],['на объекте север сделали стяжку',3],['стяжка',3],['Починили плиткорез',null],['отремонтировали плиткорез',null],['Привезли плитку',null],['Перевезли плитку',null],['Штукатурка',null],['Работали с краскопультом',null],['Покраска и плитка',null],['Поклейка обоев',null]])assert.equal(guess(a),id,a)
 for(const a of ['не красили','Планируем уложить плитку','пока не шпаклевали','будем шпатлевать','Покрасили 10 м²?','завтра стяжка',''])assert.equal(text(fresh(1),a).state.step,'blocked')
})
test('unknowns, site forms, callback tampering',()=>{
 for(const [i,t] of ['На Севере уложили плитку 6,5 м²','Парк, покрасили 22,4 м²','Берёзовая, сделали стяжку 2 м2'].entries()){
  const x=text(fresh(0),t)
  assert.equal(x.state.site,i)
  assert.equal(x.state.step,'summary')
  for(const b of view(x.state).buttons)assert.ok(Buffer.byteLength(b.callback_data)<65)
 }
 const s=text(fresh(0),'Парк и Север, покраска 20 м²').state
 assert.equal(s.site,null);assert.equal(s.amount,null)
 for(const k of ['save','site12','edit','replace','site-1','start','foo'])assert.equal(choose(s,k).stale,true)
 const a=text(fresh(0),'Север, плитка 0 м²').state
 assert.equal(a.step,'amount')
 for(const v of ['Покраска 8 м²','1;=1','<script>','Север','1,1 килограмма'])assert.equal(text(a,v).state.amount,null)
})
