'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {estimate,qty}=require('./rules.js');
const fence={size:'24',opening:'4',height:'2',rule:'length'};
test('Do not add linear and area-based tariffs',()=>{
 assert.equal(estimate('fence',fence).cents,8000000);
 assert.equal(estimate('fence',{...fence,rule:'panel'}).cents,16000000);
 assert.equal(estimate('fence',{...fence,rule:'panelB'}).cents,20800000);
 assert.equal(estimate('fence',{...fence,rule:'panel',height:'1,85',size:'24.5'}).cents,15170000);
});
test('Reject incomplete dimensions and invalid openings',()=>{
 for(const size of [0,null,'-3','abc','',1,4,0.008])assert(estimate('fence',{...fence,size}).error);
 assert(estimate('fence',{...fence,opening:30}).error);
 for(const a of ['++1','0.001','1 2','3e2',-1,'1.2.3',{},'10000.01'])assert.equal(qty(a),null);
 assert.equal(qty('0,01'),1);
});
test('Independent sections round per run, excluding zero-length optional run',()=>{
 const calc=(size,second,model='a')=>estimate('sections',{size,second,model});
 assert.equal(calc(10,8).cents,1917000);
 assert.equal(calc(10,8,'b').cents,2097000);
 assert.equal(calc('3.2','2,8').cents,745500);
 assert.equal(calc(6,0).cents,639000);
 assert(calc('','3').error);
});
test('Escalate conflicting volume prices and show both outcomes',()=>{
 const cost=size=>estimate('volume',{size,price:'1000'}).cents;
 for(const n of [99,300,500,1000])assert.equal(cost(n),null);
 for(const [a,d] of [[100,10],[299.99,10],[300.01,12],[499,12],[501,15],[999,15],[1001,20],[10000,20]])assert.equal(cost(a),Math.round(a*1000*(100-d)));
 const sample=estimate('volume',{size:300,price:1000});assert.equal(sample.details.length,5);
 assert.equal(estimate('volume',{size:10000,price:1000000}).cents,800000000000);
});
test('No assumptions for gaps in a table, discount only on eligible service',()=>{
 const price=(size,service='regular',repeat=true)=>estimate('cleaning',{size,service,repeat}).cents;
 assert.equal(price(60),180000);assert.equal(price(60,'regular',false),200000);
 assert.equal(price(60,'deep'),190000);assert.equal(price(65),null);assert.equal(price(90),null);
 assert.equal(price(100),null);assert.equal(price(110,'deep'),385000);assert.equal(price(90,'deep'),280000);
});
test('Base cost includes standard windows exactly once',()=>{
 const cost=(size,options='standard')=>estimate('windows',{size,options}).cents;
 assert.equal(cost(15),600000);assert.equal(cost(500),1500000);
 assert.equal(cost(200,'extra'),750000);assert.equal(cost(500,'extra'),1650000);
});
test('All 500 whole areas respect the charge floor and fixed add-on',()=>{
 for(let size=1;size<=500;size++){
  const base=estimate('windows',{size,options:'standard'}).cents;
  const plus=estimate('windows',{size,options:'extra'}).cents;
  assert.equal(base,100*Math.max(6000,30*size));assert.equal(plus-base,150000);
 }
});
