'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {example,triage}=require('./batch.js');
const one=example()[0];
const read=records=>triage(records).map(r=>r.route);
test('Each sample receives one decision',()=>{
  const results=triage(example());
  assert.deepEqual(read(example()),['draft','ignore','ignore','review','hold','review','review','draft','hold','hold']);
  assert.equal(results[1].reason,'event_replay');
  assert.equal(results[2].reason,'repeat_quote');
  assert.equal(results[7].reason,'priority_request');
});
test('No reply for a withdrawn or missing request even when order reverses',()=>{
  for(const requested of [false,null,undefined,0,'true',1]){
    const changed={...one,eventId:'next',requested};
    for (const sample of [[one,changed],[changed,one]]) assert.deepEqual(read(sample),['hold','hold']);
  }
});
test('A reused event ID for a different request blocks both',()=>{
  assert.deepEqual(read([one,{...one,quoteId:'Q-102'}]),['review','review']);
});
test('An edited quote cannot trigger two drafts',()=>{
  for (const field of [{area:61},{service:'deep'},{urgency:'rush'}]){
    assert.deepEqual(read([one,{...one,...field}]),['review','review']);
  }
});
test('Only integer areas in [1,500] are accepted',()=>{
  for(const area of [0,1.3,501,Infinity,NaN,null,undefined,'70']) assert.equal(read([{...one,area}])[0],'review');
  for(const area of [1,500])assert.equal(read([{...one,area}])[0],'draft');
});
test('Only recognized identifiers and options reach the output',()=>{
  for (const sample of [{eventId:null},{quoteId:' Q-101'},{eventId:'a'.repeat(64)},{service:'other'},{urgency:'x'}])
    assert.equal(read([{...one,...sample}])[0],'review');
  assert.deepEqual(read([null,false,[],undefined]),['hold','hold','hold','hold']);
  assert.deepEqual(triage([]),[]);
  assert(!JSON.stringify(triage([{...one,note:'not-for-output'}])).includes('not-for-output'));
});
test('Reordered batches keep one draft per eligible quote',()=>{
  const sample=example();
  for(let i=0;i<sample.length;i++) {
    sample.push(sample.shift());
    assert.deepEqual(triage(sample).filter(x=>x.route==='draft').map(x=>x.quoteId).sort(),['Q-101','Q-105']);
  }
});
test('Export matches the tested functions and is inactive',()=>{
  const flow=require('./quote-intake.json');
  assert.equal(flow.active,false);
  assert.equal(flow.nodes.length,4);
  assert(flow.nodes[1].parameters.jsCode.startsWith(String(example)));
  assert(flow.nodes[2].parameters.jsCode.startsWith(String(triage)));
  assert(!flow.nodes.some(x=>x.credentials));
});
test('The n8n run and the browser route all ten records identically',()=>{
  const result=require('./example-result.json');
  assert.equal(result.status,'success');
  assert.deepEqual(result.output.rows,triage(example()));
  assert.deepEqual(result.output.counts,{draft:2,review:3,hold:3,ignore:2});
});
