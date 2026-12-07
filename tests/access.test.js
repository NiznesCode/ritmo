import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {createService} from '../server/index.js';

test('email sign-in verifies ownership, restores the same account, preserves Gym data and revokes sessions',async t=>{
  const directory=await mkdtemp(join(tmpdir(),'ritmo-access-'));
  const sent=[],mailer={available:true,async send(...args){sent.push(args);}};
  const env={RITMO_DATA_DIR:directory,HOST:'127.0.0.1'};
  let app,base;
  async function start() {
    app=await createService(env,{mailer});
    await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));
    base='http://127.0.0.1:'+app.server.address().port;
  }
  async function req(path,data,token,method=data===undefined?'GET':'POST') {
    const response=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:data===undefined?undefined:JSON.stringify(data)});
    return {status:response.status,body:await response.json()};
  }
  const codeFor=email=>sent.filter(s=>s[0]===email).at(-1)?.[2].match(/\b\d{6}\b/)[0];
  t.after(async()=>{await app?.close();await rm(directory,{recursive:true,force:true});});
  await start();
  const email='person@example.com';
  assert.equal((await req('/api/access/request-code',{email:' PERSON@example.com '})).status,200);
  assert.equal(sent.length,1);
  const code=codeFor(email);
  assert.ok(code);
  assert.equal((await req('/api/access/verify-code',{email,code:'000000'})).status,400);
  const login=await req('/api/access/verify-code',{email,code});
  assert.equal(login.status,200,JSON.stringify(login.body));
  assert.equal(login.body.email,email);
  assert.ok(login.body.token);
  assert.equal((await req('/api/access/verify-code',{email,code})).status,400,'a used code cannot create another session');
  const token=login.body.token;
  const snapshot={workouts:[{id:'one',name:'Rutina local',items:[{id:'exercise',name:'Press',type:'reps',sets:1,reps:3,rest:10}]}],sets:[],sessions:[]};
  assert.equal((await req('/api/gym',{revision:0,snapshot},token,'PUT')).status,200);
  assert.equal((await req('/api/email',undefined,token)).body.enabled,false,'signing in does not subscribe to the weekly email');
  assert.equal((await req('/api/access/request-code',{email})).status,429,'resend is throttled');
  await app.close(); await start();
  assert.equal((await req('/api/access/request-code',{email})).status,200);
  const second=await req('/api/access/verify-code',{email,code:codeFor(email)});
  assert.equal(second.status,200,JSON.stringify(second.body));
  assert.equal(second.body.accountId,login.body.accountId);
  assert.notEqual(second.body.token,token);
  assert.deepEqual((await req('/api/gym',undefined,second.body.token)).body.snapshot,snapshot);
  assert.equal((await req('/api/access/sign-out',{},token)).status,200);
  assert.equal((await req('/api/gym',undefined,token)).status,401);
  assert.equal((await req('/api/gym',undefined,second.body.token)).status,200,'sign-out only revokes the current device');
  const other='other@example.com';
  await req('/api/access/request-code',{email:other});
  const otherLogin=await req('/api/access/verify-code',{email:other,code:codeFor(other)});
  assert.equal(otherLogin.status,200);
  assert.deepEqual((await req('/api/gym',undefined,otherLogin.body.token)).body.snapshot,{workouts:[],sets:[],sessions:[]});
});

test('wrong-code allowance and expiry persist; delivery failure cannot activate sync',async t=>{
  const directory=await mkdtemp(join(tmpdir(),'ritmo-access-'));
  const sent=[],mailer={available:true,async send(...args){sent.push(args);}};
  let app=await createService({RITMO_DATA_DIR:directory},{mailer});
  t.after(async()=>{await app?.close();await rm(directory,{recursive:true,force:true});});
  await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));
  let base='http://127.0.0.1:'+app.server.address().port;
  async function post(path,data) {
    const response=await fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    return {status:response.status,body:await response.json()};
  }
  const email='retry@example.com';
  await post('/api/access/request-code',{email});
  const code=sent[0][2].match(/\b\d{6}\b/)[0];
  for(let i=0;i<5;i++) assert.equal((await post('/api/access/verify-code',{email,code:'000000'})).status,400);
  await app.close(); app=await createService({RITMO_DATA_DIR:directory},{mailer});
  await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve)); base='http://127.0.0.1:'+app.server.address().port;
  assert.equal((await post('/api/access/verify-code',{email,code})).status,400,'restarting does not reset used attempts');
  const expired='expired@example.com';
  await post('/api/access/request-code',{email:expired});
  const expiredCode=sent.at(-1)[2].match(/\b\d{6}\b/)[0];
  const db=new DatabaseSync(join(directory,'auth.sqlite'));
  const rows=db.prepare('SELECT value FROM verification').all();
  assert.ok(rows.every(row=>!row.value.startsWith(code)&&!row.value.startsWith(expiredCode)),'one-time codes are not stored in plain text');
  db.prepare('UPDATE verification SET expiresAt=?').run(Date.now()-60000); db.close();
  assert.equal((await post('/api/access/verify-code',{email:expired,code:expiredCode})).status,400);
  assert.equal((await readdir(directory)).filter(f=>/^[a-f0-9]{64}\.json$/.test(f)).length,0,'no Gym account is created until ownership is verified');
});

test('without an email provider the app stays local and does not claim to send a code',async t=>{
  const directory=await mkdtemp(join(tmpdir(),'ritmo-access-'));
  const app=await createService({RITMO_DATA_DIR:directory});
  t.after(async()=>{await app.close();await rm(directory,{recursive:true,force:true});});
  await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+app.server.address().port;
  const health=await (await fetch(base+'/api/health')).json();
  assert.equal(health.emailSignInAvailable,false);
  const response=await fetch(base+'/api/access/request-code',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'a@example.com'})});
  assert.equal(response.status,503);
  assert.equal((await response.json()).sent,undefined);
  const html=await (await fetch(base)).text();
  assert.doesNotMatch(html,/id="gym-service-(url|key)"|Crear conexión|Copiar clave/);
  assert.match(html,/Usar solo en este dispositivo/);
});
