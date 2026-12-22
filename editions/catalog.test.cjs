const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {collection,filterPrints,listPrints}=require('./catalog.js');
const {renderLetter}=require('./letter.js');
const file=src=>fs.readFileSync(path.join(__dirname,src),'utf8');

test('Filters combine category and normalized Russian text',()=>{
 const ids=new Set(['sun','dots']);
 assert.deepEqual(filterPrints('Все','  КЛЁВЕР ',ids,false).map(p=>p.id),['flower']);
 assert.equal(filterPrints('Пейзажи',' клевер ',ids,false).length,0);
 assert.deepEqual(filterPrints('Геометрия','',ids,true).map(p=>p.id),['sun']);
 assert.equal(filterPrints('Все','',ids,false).length,6);
 assert.equal(ids.size,2);
});
test('Every unique print has local artwork and descriptive text',()=>{
 assert.equal(new Set(collection.map(p=>p.id)).size,6);
 for(const p of collection) {assert.match(file('art/'+p.id+'.svg'),/<svg/);assert.ok(p.alt.length>14)}
});
test('Every possible selection produces only the expected titles, in gallery order',()=>{
 for(let mask=0;mask<64;mask++){
  const expected=collection.filter((p,i)=>mask&(1<<i));
  const ids=new Set(expected.map(p=>p.id).reverse().concat(['unknown','<script>']));
  const html=renderLetter(ids);
  assert.deepEqual(listPrints(ids),expected);
  assert.equal(!html, !expected.length);
  assert.deepEqual([...html.matchAll(/<h2 [^>]+>(.*?)<\/h2>/g)].map(m=>m[1]),expected.map(p=>p.title));
  assert.doesNotMatch(html,/<script|<form|<img|<iframe|http:|https:|mailto:|unknown/i);
  assert.equal((html.match(/<table /g)||[]).length,(html.match(/<\/table>/g)||[]).length);
 }
});
test('Static sample matches the gallery preview',()=>{
 assert.equal(file('example.html'),renderLetter(new Set(['flower','wave','steps'])));
});
