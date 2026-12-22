'use strict';
const byId=id=>document.getElementById(id);
const {timers,initial,edits}=timeline();
const queue=check(timers,initial);
const statusLabels={draft:'Draft',review:'Review',ignore:'Ignore',stop:'Stop',pending:'Pending',wait:'Paused'};
const labels={bad_timer:'Invalid timer',event_conflict:'Timer ID conflict',same_step:'Repeat of the first timer',no_current_record:'Check the current state',no_permission:'No contact permission',replied:'Customer already replied',booked:'Appointment confirmed',accepted:'Quote already accepted',closed:'Closed quote',refresh_needed:'Refresh the record first',done:'Already processed',uncertain_attempt:'Verify delivery before retrying',unanswered:'Open with permission',earlier_stop:'Blocked by a prior stop',pending:'Awaiting first check',wait:'Changed since the first check'};
const currentState=r=>r.status==='replied'?'Customer replied':r.status==='booked'?'Booked a visit':r.status==='accepted'?'Accepted':r.permission===false?'Opted out':r.fresh===false?'Outdated record':r.claim==='unknown'?'Prior attempt unclear':'No reply yet';
let started=false,reply=false,book=false,pass=false;
const put=(key,value)=>{byId(key).textContent=value};
function button(id,active,disabled,mark){
 const el=byId(id);el.classList.toggle('done',active);el.disabled=disabled;el.querySelector('span').textContent=active?'✓':mark;
}
function cell(row,content){
 const td=document.createElement('td');
 if(typeof content==='string')td.textContent=content;else td.append(content);
 row.append(td);
}
function display(){
 const now=initial.map((r,i)=>(i===0&&reply||i===1&&book)?edits[i]:r);
 const decisions=check(timers,now,initial);
 const displayRows=decisions.map((r,i)=>{
   if(!started)return {...r,route:'pending',reason:'pending'};
   if(!pass&&queue[i].route==='draft'&&r.route==='stop')return {...r,route:'wait',reason:'wait'};
   return r;
 });
 const n=type=>displayRows.filter(r=>r.route===type).length;
 const count=n('draft'),paused=n('wait');
 put('phase',!started?'Before the first check':pass?'Final check complete':paused?'Late change detected':'First check complete');
 put('count',started?count:timers.length);
 put('metric',!started?'timer events':count===1?'draft remaining':'drafts remaining');
 put('message',!started?'Run the queue to separate new drafts, stops, uncertain cases and duplicate events.':
 pass?(count?'Only open quotes remain. A person still needs to approve each draft.':'Both drafts are blocked. A customer who replied or booked will get no reminder.'):
 paused===2?'Two records changed. Recheck both before releasing any drafts.':
 reply?'Q41 replied. Its reminder is paused until the next check.':
 book?'Q42 booked a visit. Its reminder is paused until the next check.':
 'Q41 and Q42 qualify. The repeated Q41 timer produced no second draft.');
 put('caption',!started?'Six quotes · Seven timers':pass?'Final decisions':paused?'Latest updates':'Draft queue');
 put('result',!started?'This run reads six sample records. It never sends a message.':
 [count+' '+(count===1?'draft':'drafts'),n('stop')+' stopped',...(paused?[paused+' paused']:[]),n('review')+' for review',n('ignore')+' duplicate','0 sent'].join('   ·   '));
 const holder=byId('rows');holder.replaceChildren();
 for(const r of displayRows){
  const row=document.createElement('tr'), state=now.find(s=>s.quote===r.quote);
  if(state.version===3&&r.route!=='ignore')row.className='changed';
  const badge=document.createElement('span');badge.className='badge '+r.route;badge.textContent=statusLabels[r.route];
  cell(row,r.quote);cell(row,currentState(state));cell(row,badge);cell(row,labels[r.reason]);holder.append(row);
 }
 button('run',started,started,'1');button('reply',reply,!started||reply,'2');button('book',book,!started||book,'3');button('recheck',pass,!started||pass||!(book||reply),'4');
}
byId('run').onclick=()=>{started=true;display()};
byId('reply').onclick=()=>{reply=true;pass=false;display()};
byId('book').onclick=()=>{book=true;pass=false;display()};
byId('recheck').onclick=()=>{pass=true;display()};
byId('reset').onclick=()=>{started=book=reply=pass=false;display()};
const box=byId('player'),video=byId('video');
function watch(){
 if(location.hash!=='#watch'){if(box.open)box.close();return}
 if(!video.getAttribute('src'))video.src='replay.mp4';
 if(!box.open)box.showModal();
 video.currentTime=0;video.play().catch(()=>{});
}
byId('close').onclick=()=>box.close();
box.addEventListener('close',()=>{video.pause();if(location.hash==='#watch')history.replaceState(null,'',location.pathname+location.search)});
window.addEventListener('hashchange',watch);
display();watch();
