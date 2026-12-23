'use strict';
const fs=require('node:fs'),path=require('node:path');
const {test}=require('node:test'),a=require('node:assert/strict');
const {compare,report,csv,rows,reference}=require('./compare.cjs');
test('the offline example runs the tested logic',()=>{
 const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
 a.ok(read('index.html').includes(read('compare.cjs')))
});
test('same distinct count does not imply matching membership',()=>{
 const s=report();a.equal(s.expected,6);a.equal(s.distinct,6);a.equal(s.matched,5);a.equal(s.ok,false);
 a.deepEqual(s.duplicates[0].lines,[2,3]);a.equal(s.missing[0].code,'В-205');a.equal(s.extra[0].code,'В-207');
});
test('independent edits can be reviewed and reversed without deleting rows',()=>{
 for(const dup of [false,true])for(const number of [false,true]){
  const s=report({dup,number});a.equal(s.ok,dup&&number);a.equal(s.active,dup?6:7);a.equal(s.distinct,6);
  a.equal(s.matched,number?6:5);a.equal(s.repeated,dup?0:1);a.deepEqual(s.items.map(x=>x.value),rows);
  const c=csv(s);a.equal(c.split('\r\n').length,9+Number(!number));a.match(c,/"7";"В-207";/);a.equal(c.includes('Исключена'),dup);a.equal(c.includes('Исправлен номер'),number);
 }
});
test('check every sequence of up to six rows with three expected numbers and one extra',()=>{
 const ids=reference.slice(0,4),p=ids.slice(0,3);let n=0;
 function check(r){
  const res=compare(p,r);n++;
  a.equal(res.ok,JSON.stringify([...r].sort())===JSON.stringify(p));
  a.equal(res.extra.length,Number(r.includes(ids[3])));a.equal(res.missing.length,p.filter(x=>!r.includes(x)).length);
  a.equal(res.repeated,r.filter((id,i)=>r.indexOf(id)!==i).length);a.equal(res.distinct,res.matched+res.extra.length);
  if(r.length<6)for(let k of ids)check([...r,k]);
 }
 check([]);a.equal(n,5461);
});
test('invalid inputs and unknown rows are rejected',()=>{
 for(const x of ['','205','B-205','=B3','В-201\n','В-201;','В-201,','  В-202',null])a.throws(()=>compare(reference,[x]));
 for(const obj of [{0:null},{8:'В-201'},{1:'xxx'},{'01':null}])a.throws(()=>compare(reference,rows,obj));
 a.throws(()=>compare([...reference,reference[0]],rows));
});