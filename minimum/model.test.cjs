const assert=require('node:assert/strict');
const test=require('node:test');
const quote=require('./model');
test('one visit, three rules',()=>{
 for (const [locale,expect] of [['en',[5700,6500,7400,8300,1800]],['ru',[350000,400000,450000,500000,100000]]]){
  const {list,visit,clean,each,difference}=quote(40,1,locale);
  assert.deepEqual([list,visit,clean,each,difference],expect);
 }
});
test('all allowed inputs match an independent shortfall calculation',()=>{
 for(const currency of ['en','ru'])for(let a=1;a<=500;++a)for(let w=0;w<100;++w){
  const q=quote(a,w,currency);
  const [clean,win,cm,wm]=currency==='ru'?[a*7500,w*50000,400000,100000]:[a*120,w*900,6500,1800];
  const shortfall=cm>clean?cm-clean:0;
  assert.equal(q.visit,clean+win+(shortfall>win?shortfall-win:0));
  assert.equal(q.clean,clean+win+shortfall);
  assert.equal(q.each,clean+win+shortfall+(w===1?wm-win:0));
  assert.ok(q.difference>=0&&q.each>=q.clean&&q.clean>=q.visit&&q.visit>=q.list);
  if(w===0)assert.equal(q.visit,q.each);
  if(a>=55&&w!==1)assert.equal(q.list,q.each);
 }
});
test('no charge for missing or invalid parameters',()=>{
 for(const p of [[0,2],[501,0],[12,-1],[12,100],[5.01,2],[1,1.9],[null,1],['20',4],[15,undefined],[NaN,0],[15,1,'de']])assert.equal(quote(...p),null);
});
