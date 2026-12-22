'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {samples,check,timeline}=require('./decide.js');
const {timers,initial,edits}=timeline(),one=timers[0],x=initial[0];
function gate(changes={},prior=[]) {return check([one],[{...x,...changes}],prior)[0]}
test('the preview and final pass reflect the reply and the booking',()=>{
  const preview=check(timers,initial),last=check(timers,edits,initial);
  assert.deepEqual(preview.map(i=>i.route),['draft','draft','stop','stop','review','review','ignore']);
  assert.deepEqual(last.map(i=>i.reason),['replied','booked','accepted','no_permission','refresh_needed','uncertain_attempt','same_step']);
});
test('replays and redeliveries of the same step only produce one draft',()=>{
 const rows=Array.from({length:300},(_,i)=>({...one,event:'T'+(i%34)}));
 assert.equal(check(rows,[x]).filter(i=>i.route==='draft').length,1);
});
test('another org, branch or step is independent',()=>{
 const list=[x,{...x,org:'West',permission:false},{...x,branch:'B2',status:'booked'},{...x,step:2,claim:'complete'}];
 assert.deepEqual(check(list.map((row,i)=>({event:'Ta'+i,row})),list).map(v=>v.reason),['unanswered','no_permission','booked','done']);
});
test('an event ID collision prevents every involved step from being drafted',()=>{
  const r=check([one,{...timers[1],event:one.event},{...one,event:'BB'}],initial);
  assert.ok(r.every(t=>t.reason==='event_conflict'));
});
test('failed lookups, ambiguous revisions and rolled-back reads are held',()=>{
 for(const a of [[],[{...x,version:-5}],[{...x,version:'2'}],[x,{...x,status:'replied'}],[{...x,version:1}], [null]])assert.equal(check([one],a,[x])[0].reason,'no_current_record');
});
test('recorded terminal events survive stale open records in either order',()=>{
 for(const state of ['replied','booked','accepted','closed']){
  const current={...x,version:3,status:state};
  for(const r of [[x,current],[current,x]])assert.equal(check([one],r,[x])[0].reason,state);
  assert.equal(gate({},[current]).route,'review');
 }
});
test('unknowns and negative consent never draft and cannot leak source properties',()=>{
 for(const item of [{permission:'true'},{permission:null},{permission:0},{permission:false},{status:null},{claim:undefined},{claim:'started'},{fresh:1},{fresh:undefined},{claim:'complete'},{version:1.9}]){
  const res=gate({...item,name:'SAMPLE_PRIVATE_FIELD',address:'SAMPLE_PRIVATE_FIELD'});
  assert.notEqual(res.route,'draft');assert.ok(!JSON.stringify(res).includes('SAMPLE_PRIVATE_FIELD'));
 }
});
test('malformed timers cannot be released',()=>{
 const t=[null,{}, {event:'bad id',row:x},{...one,row:null},{...one,row:{...x,step:0}}];
 assert.ok(check(t,initial).every(q=>q.route==='review'));
});
test('the workflow uses only offline nodes and runs the same logic',()=>{
 const wf=require('./follow-up.json');
 let result;
 for(const n of wf.nodes) {
   assert.ok(['n8n-nodes-base.code','n8n-nodes-base.manualTrigger'].includes(n.type));
   if(n.type!=='n8n-nodes-base.code')continue;
   result=Function('$input',n.parameters.jsCode)({first:()=>({json:result})})[0].json;
 }
 assert.deepEqual(result,{draftsBefore:2,draftsAfter:0,before:check(timers,initial),after:check(timers,edits,initial)});
});
test('a later open flag cannot silently restart the same step after a stop',()=>{
  for(const old of [{permission:false},{claim:'complete'},{status:'replied'},{status:'booked'},{status:'accepted'},{claim:'unknown'}])assert.notEqual(gate({version:3},[{...x,...old}]).route,'draft');
});
