const assert=require('node:assert/strict');
const test=require('node:test');
const {read,tracks,next}=require('./rail');
test('the six routes use all ten segments, only one uses 10 and only one is shortest',()=>{
 const all=[],segments=new Set();
 function find(path){
  const q=read(path);
  q.lines.forEach(s=>segments.add(s));
  if(q.complete){assert.deepEqual(q.choices,[]);all.push(q);return}
  for(const key of q.choices)find(path+key);
 }
 find('k');
 assert.equal(segments.size,10);
 assert.deepEqual(all.map(q=>q.cost).sort((a,b)=>a-b),[7,9,10,11,11,12]);
 assert.deepEqual(all.filter(q=>q.cost===10).map(i=>i.path),['kpfml']);
 assert.deepEqual(all.filter(q=>q.cost===7).map(i=>i.path),['kobl']);
});
test('rejects disallowed moves and stops at the last station',()=>{
 for(const path of ['','f','kl','kf','kpo','koob','kpfl','kofo','kpmll',1,null])assert.equal(read(path),null);
 assert.deepEqual(next('k'),['p','o']);assert.equal(read('k').cost,0);assert.equal(read('kpfml').complete,true);
 for(const [s,n] of Object.entries(tracks))assert.ok(Number.isInteger(n)&&n>0);
});
