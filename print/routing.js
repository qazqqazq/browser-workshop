/*
 * Browser-only state diagram for one paid book per order. The order and
 * provider identifiers are synthetic. No API is called and there is no storage.
 */
'use strict';
function newOrder() {
  return {state:'created', events:[], attempts:0, jobs:0, notices:0, held:0, history:[]};
}
function route(previous, action) {
  const x = {...previous,events:[...previous.events],history:[...previous.history]};
  const log = (label,reason,kind='normal')=>{
    x.history.push({label,reason,kind});
    return x;
  };
  if (action.kind==='paid') {
    if (x.events.includes(action.id)) {
      x.held++;
      return log('Repeated notification ignored','This payment event was already recorded. No new print request.','hold');
    }
    x.events.push(action.id);
    if (x.state!=='created') {
      x.held++;
      return log('Existing order recognized','A new event ID points to the same order and book. The existing job keeps its state.','hold');
    }
    x.state='paid';
    return log('Payment confirmed','Waiting for one cover PDF and one interior PDF.');
  }
  if (action.kind==='files') {
    if (!['paid','rejected'].includes(x.state))return log('Files ignored','Only a paid order waiting for files can accept artwork.','hold');
    if (!action.ok) {
      x.state='rejected';x.notices++;
      return log('File check failed','The simulated cover has the wrong dimensions. One alert was queued and printing is on hold.','warn');
    }
    x.state='ready';
    return log('Two files passed','The simulated print checks passed for the cover and interior.');
  }
  if (action.kind==='send') {
    if(x.state!=='ready'){
      x.held++;
      return log('Submission blocked', x.state==='unknown'?'Check the provider’s records first. The previous request may have succeeded.':'The order is outside the ready state. No additional print request.','hold');
    }
    x.attempts++;
    if (action.timeout) {
      x.state='unknown';x.notices++;
      return log('No response from printer','The result is unknown. An alert requests reconciliation before any retry.','warn');
    }
    x.jobs++;x.state='accepted';
    return log('Print job confirmed','The mock printer assigned job P-2048. Further submissions are blocked.','ok');
  }
  if (action.kind==='reconcile'&&x.state==='unknown') {
    if(action.found){
      x.jobs++;x.state='accepted';
      return log('Existing job found','The printer’s records contain job P-2048. It was linked without another submission.','ok');
    }
    if(action.confirmedAbsent){
      x.state='ready';
      return log('Printer confirmed no job','A controlled retry is allowed after a definitive negative response.','hold');
    }
    return log('Still unresolved','No definitive evidence. Printing remains on hold.','warn');
  }
  if(action.kind==='shipped'&&x.state==='accepted') {
    x.state='shipped';
    return log('Shipment recorded','A tracking update is ready for the shop. No customer message was sent.','ok');
  }
  return log('No change','This action does not apply to the current order.','hold');
}
const sequences={
 normal:[{kind:'paid',id:1},{kind:'files',ok:true},{kind:'send'},{kind:'shipped'}],
 duplicate:[{kind:'paid',id:1},{kind:'files',ok:true},{kind:'send'},{kind:'paid',id:1},{kind:'paid',id:2},{kind:'shipped'}],
 rejected:[{kind:'paid',id:1},{kind:'files',ok:false},{kind:'files',ok:true},{kind:'send'},{kind:'shipped'}],
 timeout:[{kind:'paid',id:1},{kind:'files',ok:true},{kind:'send',timeout:true},{kind:'send'},{kind:'reconcile',found:true},{kind:'shipped'}]
};
if(typeof module!=='undefined')module.exports={newOrder,route,sequences};
