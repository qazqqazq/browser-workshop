'use strict';
const fs=require('node:fs'),path=require('node:path');
const {samples,check,timeline}=require('./decide.js');
const labels=['Manual start','Synthetic timers','Preview queue','Read updated records','Check before release','Compare decisions'];
const code=['',String(samples)+'\n'+String(timeline)+'\nreturn [{json:timeline()}];',
  String(check)+'\nconst {timers,initial,edits}=$input.first().json;return [{json:{timers,initial,edits,before:check(timers,initial)}}];',
  'const {timers,initial,edits,before}=$input.first().json;return [{json:{timers,initial,current:edits,before}}];',
  String(check)+'\nconst {timers,initial,current,before}=$input.first().json;return [{json:{before,after:check(timers,current,initial)}}];',
  'const {before,after}=$input.first().json;const count=a=>a.filter(r=>r.route==="draft").length;return [{json:{draftsBefore:count(before),draftsAfter:count(after),before,after}}];'
];
const wf={
  name:'Follow-up • preflight demo',
  nodes:labels.map((name,i)=>({name,id:'ff70c182-028a-4f52-ab1a-e8dd8a2dfcf'+i,
    position:[-510+225*i,20],type:i?'n8n-nodes-base.code':'n8n-nodes-base.manualTrigger',typeVersion:i?2:1,parameters:i?{mode:'runOnceForAllItems',jsCode:code[i]}:{} })),
  connections:Object.fromEntries(labels.slice(0,-1).map((name,i)=>[name,{main:[[{node:labels[i+1],type:'main',index:0}]]}])),
  active:false, settings:{executionOrder:'v1'},pinData:{},tags:[]
};
fs.writeFileSync(path.join(__dirname,'follow-up.json'),JSON.stringify(wf,null,2)+'\n');
