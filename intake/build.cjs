'use strict';
const fs = require('node:fs');
const {example,triage} = require('./batch.js');
const {join} = require('node:path');
const steps = ['Manual start', 'Ten sample events', 'Route quote requests', 'Summarize decisions'];
const code = [
  '',
  String(example)+'\nreturn example().map(json=>({json}));',
  String(triage)+'\nreturn triage($input.all().map(i=>i.json)).map((json,item)=>({json,pairedItem:{item}}));',
  'const rows=$input.all().map(r=>r.json);\nconst counts={draft:0, review:0, hold:0, ignore:0};\nfor(const r of rows)counts[r.route]++;\nreturn [{json:{processed:rows.length,counts,rows}}];'
];
const workflow = {
  name:'Quote intake • offline batch demo',
  nodes: steps.map((name,i)=>({
    parameters: i===0 ? {} : {mode:'runOnceForAllItems',jsCode:code[i]},
    id:'0b99a0f4-f272-4ed1-b170-a0fc1052e22'+i,
    name,
    type:i===0?'n8n-nodes-base.manualTrigger':'n8n-nodes-base.code',
    typeVersion:i===0?1:2, position:[-620+245*i,80]
  })),
  connections: Object.fromEntries(steps.slice(0,-1).map((name,i)=>[name,{main:[[{node:steps[i+1],type:'main',index:0}]]}])),
  active:false,
  settings:{executionOrder:'v1'},
  pinData:{},
  tags:[]
};
fs.writeFileSync(join(__dirname,'quote-intake.json'), JSON.stringify(workflow,null,2)+'\n');
