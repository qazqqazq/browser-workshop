'use strict';
// Synthetic fixture. A quote ID identifies one request, never a person.
function example() {
  const request = (eventId, quoteId, service, area, requested = true, urgency = 'normal') =>
    ({ eventId, quoteId, service, area, requested, urgency });
  return [
    request('E-01', 'Q-101', 'regular', 60),
    request('E-01', 'Q-101', 'regular', 60),
    request('E-02', 'Q-101', 'regular', 60),
    request('E-03', 'Q-102', 'deep', null),
    request('E-04', 'Q-103', 'regular', 33, false),
    request('E-05', 'Q-104', 'deep', 77),
    request('E-06', 'Q-104', 'deep', 97),
    request('E-07', 'Q-105', 'post-renovation', 84, true, 'rush'),
    request('E-08', 'Q-106', 'regular', 52),
    request('E-09', 'Q-106', 'regular', 52, false),
  ];
}
// Deterministic two-pass routing for one batch. Only allow-listed summary fields
// can reach the output. Nothing here contacts a customer or persistent store.
function triage(records) {
  function validId(value) {
    return typeof value === 'string' && /^[a-z0-9][a-z0-9_-]{0,62}$/i.test(value);
  }
  const groups = new Map(), owners = new Map(), blocked = new Set();
  const normalized = records.map(raw => {
    const row = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const id = validId(row.quoteId) ? row.quoteId : null;
    const event = validId(row.eventId) ? row.eventId : null;
    const fieldsOk = ['regular','deep','post-renovation'].includes(row.service) &&
      Number.isInteger(row.area) && row.area >= 1 && row.area <= 500 &&
      ['normal','rush'].includes(row.urgency);
    const signature = fieldsOk ? JSON.stringify([row.service,row.area,row.urgency]) : null;
    if (event) {
      if (owners.has(event) && owners.get(event) !== id) blocked.add(event);
      owners.set(event,id);
    }
    const clean = {id,event,signature,requested:row.requested === true,priority:row.urgency === 'rush'};
    if (id) {
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push(clean);
    }
    return clean;
  });
  const decisions = new Map();
  for (const [id, rows] of groups) {
    let result;
    if (rows.some(x => !x.requested)) result = ['hold','no_reply_requested'];
    else if (rows.some(x => !x.event || !x.signature)) result = ['review','invalid_fields'];
    else if (rows.some(x => blocked.has(x.event))) result = ['review','event_id_conflict'];
    else if (new Set(rows.map(x => x.signature)).size > 1) result = ['review','changed_quote'];
    else result = ['draft',rows[0].priority ? 'priority_request' : 'ready_for_review'];
    decisions.set(id,result);
  }
  const handled = new Set(), seen = new Set();
  return normalized.map(({id,event,requested}, i) => {
    let [route,reason] = id ? decisions.get(id) : requested ? ['review','invalid_fields'] : ['hold','no_reply_requested'];
    if (route === 'draft') {
      if (handled.has(id)) {
        route='ignore';
        reason=seen.has(event) ? 'event_replay' : 'repeat_quote';
      }
      seen.add(event);
      handled.add(id);
    }
    return {row:i+1,quoteId:id,eventId:event,route,reason};
  });
}
if (typeof module !== 'undefined') module.exports = {example,triage};
