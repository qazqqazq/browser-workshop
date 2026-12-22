const test=require('node:test');
const assert=require('node:assert/strict');
const {newOrder,route,sequences}=require('./routing.js');
for(const [name,steps] of Object.entries(sequences))test('Single job after '+name,()=>{
 const initial=newOrder(), end=steps.reduce(route,initial);
 assert.deepEqual(initial,newOrder());
 assert.equal(end.state,'shipped');assert.equal(end.jobs,1);assert.equal(end.attempts,1);
 assert.equal(end.notices,['timeout','rejected'].includes(name)?1:0);
});
test('Reject unpaid, incomplete or incorrect book files',()=>{
 for(const steps of [[],[{kind:'paid',id:1}],sequences.rejected.slice(0,2)]){
  const end=route(steps.reduce(route,newOrder()),{kind:'send'});
  assert.equal(end.attempts,0);assert.equal(end.jobs,0);
 }
});
test('Repeated payments and a different event for the same item',()=>{
 const end=sequences.duplicate.reduce(route,newOrder());
 assert.equal(end.held,2);assert.equal(end.events.length,2);
});
test('Uncertain request cannot be retried on timeout alone',()=>{
 let state=sequences.timeout.slice(0,3).reduce(route,newOrder());
 for (let i=0;i<5;i++) {
   state=route(state,{kind:'reconcile'});state=route(state,{kind:'send'});
 }
 assert.equal(state.state,'unknown');assert.equal(state.attempts,1);assert.equal(state.jobs,0);
 state=route(state,{kind:'reconcile',confirmedAbsent:true});
 state=route(state,{kind:'send'});
 assert.equal(state.attempts,2); assert.equal(state.jobs,1);
});
test('A shipped order stays final',()=>{
 const sent=sequences.normal.reduce(route,newOrder());
 const result=Object.values(sequences).flat().reduce(route,sent);
 assert.equal(result.jobs,1); assert.equal(result.attempts,1);assert.equal(result.state,'shipped');
});
