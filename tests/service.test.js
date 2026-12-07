import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createService} from '../server/index.js';

const workout={id:'w',name:'Rutina',items:[{id:'e',name:'Press',type:'reps',sets:2,rest:10,reps:3}]};
const record={id:'s',sessionId:'session',exerciseId:'e',workoutId:'w',name:'Press',weight:null,reps:3,seconds:null,
  date:'2026-12-06',timestamp:'2026-12-06T10:00:00.000Z'};
test('authenticated storage, CAS, privacy, email opt-in, unsubscribe and durable restart',async t=>{
  const directory=await mkdtemp(join(tmpdir(),'ritmo-service-'));
  const sent=[],mailer={available:true,async send(...args){sent.push(args);}};
  const env={RITMO_DATA_DIR:directory,RITMO_PUBLIC_URL:'https://ritmo.example',HOST:'127.0.0.1'};
  let app=await createService(env,{mailer});
  await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));
  let base='http://127.0.0.1:'+app.server.address().port;
  async function req(path,method='GET',data,key) {
    const response=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(key?{Authorization:'Bearer '+key}:{})},
      body:data===undefined?undefined:JSON.stringify(data)});
    return {status:response.status,body:await response.json()};
  }
  t.after(async()=>{ await app.close(); await rm(directory,{recursive:true,force:true}); });
  const a=await req('/api/accounts','POST',{}),b=await req('/api/accounts','POST',{});
  assert.equal(a.status,201); const key=a.body.key;
  assert.equal((await req('/api/gym')).status,401);
  const snapshot={workouts:[workout],sets:[record],sessions:[]};
  assert.equal((await req('/api/gym','PUT',{revision:0,snapshot},key)).status,200);
  assert.equal((await req('/api/gym','PUT',{revision:0,snapshot},key)).status,409);
  assert.equal((await req('/api/gym','GET',undefined,b.body.key)).body.snapshot.sets.length,0);
  assert.equal((await req('/api/gym','PUT',{revision:1,snapshot:{...snapshot,pomodoro:{work:25}}},key)).status,400);
  assert.equal((await req('/api/gym','PUT',{revision:1,snapshot:{...snapshot,sets:[{...record,weight:-1}]}},key)).status,400);
  assert.equal((await req('/api/gym','PUT',{revision:1,snapshot:{...snapshot,sets:[{...record,date:'2026-02-30'}]}},key)).status,400);
  const competing=await Promise.all([req('/api/gym','PUT',{revision:1,snapshot},key),req('/api/gym','PUT',{revision:1,snapshot},key)]);
  assert.deepEqual(competing.map(r=>r.status).sort(),[200,409]);
  const denied=await fetch(base+'/api/gym',{headers:{Origin:'https://untrusted.example',Authorization:'Bearer '+key}});
  assert.equal(denied.status,403);
  const cached=await fetch(base+'/api/gym',{headers:{Authorization:'Bearer '+key}});
  assert.equal(cached.headers.get('cache-control'),'no-store');
  assert.equal((await req('/api/email/request','POST',{email:'a@example.com',consent:false,timeZone:'Europe/Madrid'},key)).status,400);
  assert.equal((await req('/api/email/request','POST',{email:'a@example.com',consent:true,timeZone:'Europe/Madrid'},key)).status,200);
  assert.equal((await req('/api/email','GET',undefined,key)).body.enabled,false);
  const code=sent[0][2].match(/\b\d{6}\b/)[0];
  assert.equal((await req('/api/email/verify','POST',{code,consent:true},key)).status,200);
  assert.equal((await req('/api/email','GET',undefined,key)).body.enabled,true);
  const accountId=(await import('../server/store.js')).hash(key);
  const account=await app.store.load(accountId);
  const unsubscribe=`/unsubscribe?id=${accountId}&token=${account.email.unsubscribeToken}`;
  assert.equal((await fetch(base+unsubscribe)).status,200);
  assert.equal((await req('/api/email','GET',undefined,key)).body.enabled,true,'email link scanners cannot unsubscribe with GET');
  assert.equal((await fetch(base+unsubscribe,{method:'POST'})).status,200);
  assert.equal((await req('/api/email','GET',undefined,key)).body.enabled,false);
  await app.close();
  app=await createService(env,{mailer});
  await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve)); base='http://127.0.0.1:'+app.server.address().port;
  assert.deepEqual((await req('/api/gym','GET',undefined,key)).body.snapshot,snapshot);
});
test('unconfigured mail remains off and public registration requires explicit configuration',async t=>{
  const directory=await mkdtemp(join(tmpdir(),'ritmo-service-'));
  const app=await createService({RITMO_DATA_DIR:directory,HOST:'0.0.0.0'});
  t.after(async()=>{await app.close();await rm(directory,{recursive:true,force:true});});
  await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+app.server.address().port;
  const health=await (await fetch(base+'/api/health')).json();
  assert.equal(health.emailAvailable,false);
  assert.equal((await fetch(base+'/api/accounts',{method:'POST'})).status,403);
});
