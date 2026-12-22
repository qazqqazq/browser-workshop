'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {reconcile}=require('./rules.js');
const read=code=>({type:'scan',code});
const confirm=code=>({type:'same',code});
const run=seq=>reconcile(Array.from(seq,read));
test('both valid codes are necessary regardless of order',()=>{
 assert.equal(run('').result,'incomplete');
 assert.equal(run('Б').result,'incomplete');
 for(const s of ['АБ','БА'])assert.equal(run(s).result,'matched');
});
test('two beeps are not two packages',()=>{
 const res=run('АА');assert.equal(res.unique,1);assert.deepEqual(res.missing,['Б']);assert.equal(res.result,'inspect');
});
test('a late scan cannot resolve a repeated label',()=>{
 assert.equal(run('ААБ').result,'inspect');
 const seq=[read('А'),read('А'),read('Б'),confirm('А')];
 assert.equal(reconcile(seq).result,'matched');
 assert.equal(reconcile([...seq,read('А')]).result,'inspect');
 assert.equal(reconcile([...seq,read('Б'),{type:'collision',code:'Б'}]).result,'blocked');
});
test('overlapping issues require separate checks',()=>{
 const seq=[read('А'),read('Б'),read('А'),read('Б')];
 assert.deepEqual(reconcile([...seq,confirm('Б')]).pending,['А']);
 assert.equal(reconcile([...seq,confirm('Б'),confirm('А')]).result,'matched');
});
test('a foreign code, an invalid confirmation or an unknown action blocks this run',()=>{
 for(const bad of [null,{},confirm('А'),read('A'),read('В'),{type:'edit',code:'Б'},read('sample-private-field')]){
   let a=reconcile([bad,read('А'),read('Б')]);assert.equal(a.result,'blocked');assert.ok(!JSON.stringify(a).includes('sample-private-field'));
 }
});
test('scan sequences up to seven steps never exceed the number of expected packages',()=>{
 const trial=s=>{
   const r=run(s);
   assert.equal(r.unique,Number(s.includes('А'))+Number(s.includes('Б')));
   assert.equal(r.reads,s.length);
   assert.equal(r.result==='matched',['АБ','БА'].includes(s));
   if(s.length<7)for(const c of 'АБХ')trial(s+c);
 };
 trial('');
});
