import test from 'node:test';
import assert from 'node:assert/strict';
import '../web/gym-core.js';
import {dueWeek,sendDue,requestEmail,verifyEmail} from '../server/mail.js';
import {hash} from '../server/store.js';
const core=globalThis.RitmoGym;
const empty=core.emptySnapshot;
test('removed exercises are cleaned locally and from a remote snapshot without deleting other entries',()=>{
  const removed='  CuLo   con  CaCa ';
  const reverse='Caca con culo';
  const kept={id:'press',name:'Press inclinado'};
  const removedItem={id:'old',name:removed};
  const base={
    workouts:[{id:'one',name:'Pecho',items:[removedItem,kept]},{id:'two',name:'Mi rutina',items:[{name:reverse}]}],
    sets:[{id:'a',sessionId:'mixed',name:removed},{id:'b',sessionId:'mixed',name:kept.name},
      {id:'c',sessionId:'only-removed',name:reverse}],
    sessions:[{id:'mixed'},{id:'only-removed'},{id:'no-series'}]
  };
  const clean=core.cleanSnapshot(base);
  assert.deepEqual(clean.workouts.map(w=>w.items),[[kept],[]]);
  assert.deepEqual(clean.sets.map(s=>s.id),['b']);
  assert.deepEqual(clean.sessions.map(s=>s.id),['mixed','no-series']);
  assert.equal(base.workouts[0].items.length,2);
  assert.equal(core.cleanSnapshot(clean),clean);
  assert.deepEqual(core.mergeSnapshots(core.cleanSnapshot(base),clean,core.cleanSnapshot(base)).snapshot,clean);
  assert.deepEqual(core.cleanGymHistory([{id:'mixed',sets:base.sets.slice(0,2)},
    {id:'removed',sets:[base.sets[2]]}]),[{id:'mixed',sets:[base.sets[1]]}]);
});
test('calendar uses Monday, handles year boundaries and leap February',()=>{
  assert.deepEqual(core.periodRange('2027-01-03','week'),{from:'2026-12-28',to:'2027-01-03'});
  assert.deepEqual(core.periodRange('2028-02-29','month'),{from:'2028-02-01',to:'2028-02-29'});
  assert.equal(core.shiftPeriod('2026-12-31','month',1),'2027-01-01');
});
test('concurrent series survive and deleted routines do not resurrect',()=>{
  const b={...empty(),workouts:[{id:'one',name:'A'}]};
  const l={...empty(),sets:[{id:'local'}]};
  const r={...b,sets:[{id:'remote'}]};
  const result=core.mergeSnapshots(b,l,r);
  assert.equal(result.conflicts.length,0);
  assert.deepEqual(result.snapshot.workouts,[]);
  assert.deepEqual(result.snapshot.sets.map(s=>s.id),['local','remote']);
});
test('conflicting routines require a decision and both sets remain',()=>{
  const b={...empty(),workouts:[{id:'one',name:'A'}]};
  const l={...empty(),workouts:[{id:'one',name:'B'}],sets:[{id:'a'}]};
  const r={...empty(),workouts:[{id:'one',name:'C'}],sets:[{id:'b'}]};
  assert.equal(core.mergeSnapshots(b,l,r).conflicts.length,1);
  const result=core.mergeSnapshots(b,l,r,'remote');
  assert.equal(result.snapshot.workouts[0].name,'C');
  assert.equal(result.snapshot.sets.length,2);
});
test('summary counts null weight separately from zero and includes only selected dates',()=>{
  const sets=[{sessionId:'a',date:'2026-12-01',reps:3,weight:null},
    {sessionId:'a',date:'2026-12-01',reps:4,weight:0},
    {sessionId:'b',date:'2026-12-02',seconds:10,weight:2.5},
    {sessionId:'c',date:'2027-01-01',reps:50,weight:5}];
  assert.deepEqual(core.summarize(sets,'2026-12-01','2026-12-31'),{sessions:2,days:2,sets:3,reps:7,seconds:10,withWeight:2});
  const text=core.weeklyText({sets},'2026-12-01','2026-12-31');
  assert.match(text,/3 series, 7 repeticiones y 10 segundos/);
  assert.doesNotMatch(text,/<table|\||mejor|peor|objetivo|deberías/i);
});
test('Monday delivery follows subscription timezone, including DST and catch-up',()=>{
  assert.equal(dueWeek(new Date('2026-12-07T07:59:00Z'),'Europe/Madrid'),null);
  assert.deepEqual(dueWeek(new Date('2026-12-07T08:00:00Z'),'Europe/Madrid'),{from:'2026-11-30',to:'2026-12-06'});
  assert.deepEqual(dueWeek(new Date('2026-07-06T07:00:00Z'),'Europe/Madrid'),{from:'2026-06-29',to:'2026-07-05'});
  assert.deepEqual(dueWeek(new Date('2026-12-08T10:00:00Z'),'Europe/Madrid'),{from:'2026-11-30',to:'2026-12-06'});
});
test('email requires consent and verification; bad codes use persistent attempt allowance',async()=>{
  const sent=[],mailer={available:true,async send(...args){sent.push(args);}};
  const account={email:{enabled:false}};
  await assert.rejects(()=>requestEmail(account,{email:'a@example.com',consent:false,timeZone:'Europe/Madrid'},mailer));
  await requestEmail(account,{email:'a@example.com',consent:true,timeZone:'Europe/Madrid'},mailer,100000);
  assert.equal(account.email.enabled,false);
  assert.equal(verifyEmail(account,{code:'000000',consent:true},100001),'Código incorrecto.');
  assert.equal(account.email.pending.attempts,1);
  const code=sent[0][2].match(/\b\d{6}\b/)[0];
  assert.equal(verifyEmail(account,{code,consent:true},100002),null);
  assert.equal(account.email.enabled,true);
  assert.equal(account.email.pending,undefined);
});
test('weekly mail is opt-in and does not send the same week twice',async()=>{
  const sent=[],mailer={available:true,async send(...args){sent.push(args);}};
  const account={snapshot:empty(),email:{enabled:false,email:'a@example.com',timeZone:'Europe/Madrid',
    confirmedAt:+new Date('2026-12-01T10:00:00Z'),unsubscribeToken:'b'.repeat(64)}};
  const now=new Date('2026-12-07T09:00:00Z');
  assert.equal(await sendDue(account,'a'.repeat(64),mailer,'https://ritmo.example',now),false);
  account.email.enabled=true;
  assert.equal(await sendDue(account,'a'.repeat(64),mailer,'https://ritmo.example',now),true);
  assert.equal(await sendDue(account,'a'.repeat(64),mailer,'https://ritmo.example',now),false);
  assert.equal(sent.length,1);
  assert.match(sent[0][2],/unsubscribe\?id=/);
});
