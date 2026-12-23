const test=require('node:test');
const assert=require('node:assert/strict');
const calls=require('./mix.js');
test('Both observed mix choices, counterfactual and intermediate values',()=>{
  assert.equal(16/20*100,80);assert.equal(56/80*100,70);
  assert.equal(16/80*100,20);assert.equal(2/20*100,10);
  assert.deepEqual(calls(80),{time:56,price:2,total:58,delta:26});
  assert.deepEqual(calls(20),{time:14,price:8,total:22,delta:-10});
  assert.equal(calls(80).total-calls(20).total,36);
  for(let n=0;n<=100;n+=10){
    assert.equal(calls(n).total,10+n*.6);
    assert.equal(calls(n).delta,-22+n*.6);
  }
  for(const n of [NaN,-10,5,111,'80',null,10.5,undefined])assert.throws(()=>calls(n),RangeError);
});
