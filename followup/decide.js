'use strict';
// All customers, times and records in this example are fictitious.
function samples() {
  const qt=(n,changes={})=>({org:'North',branch:'B1',quote:'Q'+n,step:1,version:2,
    permission:true,status:'open',fresh:true,claim:'none',...changes});
  return [
    {event:'T01',row:qt(41)}, {event:'T02',row:qt(42)},
    {event:'T03',row:qt(43,{status:'accepted'})},
    {event:'T04',row:qt(44,{permission:false})},
    {event:'T05',row:qt(45,{fresh:false})},
    {event:'T06',row:qt(46,{claim:'unknown'})},
    {event:'T01',row:qt(41)}
  ];
}
// The timer contains only the stable IDs of the step it is waking up.
// Keep the highest previously observed revision. Fail closed on disagreement.
function check(timers,latest,prior=[]) {
  const allowed=['org','branch','quote','step','version','permission','status','fresh','claim'];
  const id=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,48}$/.test(s);
  const number=n=>Number.isSafeInteger(n)&&n>0;
  const makeKey=r=>r&&id(r.org)&&id(r.branch)&&id(r.quote)&&number(r.step)?
    JSON.stringify([r.org,r.branch,r.quote,r.step]):null;
  const queues=new Map(), repeats=new Set(), events=new Map(), conflicts=new Set();
  const previouslyStopped=new Set(), unsettled=new Set();
  for(const row of prior){
    if(row?.permission!==true||['replied','booked','accepted','closed'].includes(row?.status)||row?.claim==='complete')previouslyStopped.add(makeKey(row));
    if(row?.claim!=='none')unsettled.add(makeKey(row));
  }
  for(const t of timers) {
    const event=t?.event, key=makeKey(t?.row);
    if(!id(event))continue;
    if(events.has(event)&&events.get(event)!==key)conflicts.add(event);
    events.set(event,key);
  }
  for(const t of timers) {
    if(conflicts.has(t?.event))conflicts.add(makeKey(t?.row));
  }
  for(const row of [...prior,...latest]) {
    const key=makeKey(row);
    if(!key)continue;
    const slot=queues.get(key)||{seen:null,invalid:false,contradiction:false,current:false};
    if(!number(row.version))slot.invalid=true;
    else if(!slot.seen||slot.seen.version<row.version) {
      slot.seen=row;slot.contradiction=false;
    } else if(slot.seen.version===row.version&&allowed.some(field=>slot.seen[field]!==row[field]))slot.contradiction=true;
    queues.set(key,slot);
  }
  for(const row of latest) {
    const slot=queues.get(makeKey(row));
    if(slot?.seen&&slot.seen.version===row.version)slot.current=true;
  }
  return timers.map((t,i)=>{
    const event=t?.event, key=makeKey(t?.row), bag=queues.get(key), row=bag?.seen;
    function answer(route,reason){
      return {timer:i+1,quote:key?t.row.quote:null,event:id(event)?event:null,
        revision:number(row?.version)?row.version:null,route,reason};
    }
    if(!key||!id(event))return answer('review','bad_timer');
    if(conflicts.has(key))return answer('review','event_conflict');
    if(repeats.has(key))return answer('ignore','same_step');
    repeats.add(key);
    if(!row||!bag.current||bag.invalid||bag.contradiction)return answer('review','no_current_record');
    if(row.permission!==true)return answer('stop','no_permission');
    if(['replied','booked','accepted','closed'].includes(row.status))return answer('stop',row.status);
    if(row.status!=='open'||row.fresh!==true)return answer('review','refresh_needed');
    if(row.claim==='complete')return answer('stop','done');
    if(previouslyStopped.has(key))return answer('stop','earlier_stop');
    if(row.claim!=='none'||unsettled.has(key))return answer('review','uncertain_attempt');
    return answer('draft','unanswered');
  });
}
function timeline(){
  const timers=samples(),initial=timers.slice(0,6).map(t=>t.row);
  const edits=initial.map((row,i)=>i===0?{...row,status:'replied',version:3}:i===1?{...row,status:'booked',version:3}:row);
  return {timers,initial,edits};
}
if(typeof module!=='undefined')module.exports={samples,check,timeline};
