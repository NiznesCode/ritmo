import http from 'node:http';
import {readFile,readdir,mkdir} from 'node:fs/promises';
import {resolve,dirname,extname,join,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {Store,hash} from './store.js';
import {validateSnapshot} from './schema.js';
import {createMailer,requestEmail,verifyEmail,sendDue} from './mail.js';
import {createAccess} from './auth.js';
import {firebaseConfigScript} from '../scripts/firebase-config.js';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png'};
const fail=(message,status=400)=>Object.assign(Error(message),{status});
const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b));

export async function createService(env=process.env,options={}) {
  const firebaseConfig = firebaseConfigScript(env.RITMO_FIREBASE_CONFIG || '');
  const host=env.HOST||'127.0.0.1';
  const directory=resolve(env.RITMO_DATA_DIR||join(root,'data'));
  const web=resolve(options.web||join(root,'web'));
  const store=new Store(directory); await store.init();
  let mailer;
  try { mailer=options.mailer||createMailer(env); } catch(error) { await store.close(); throw error; }
  const origins=(env.RITMO_ALLOWED_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean);
  let access;
  try { access=await createAccess(directory,env,mailer,origins); }
  catch(error) { await store.close(); throw error; }
  const allowRegistration=env.RITMO_ALLOW_REGISTRATION==='1'||(env.RITMO_ALLOW_REGISTRATION===undefined&&['127.0.0.1','localhost','::1'].includes(host));
  const limits=new Map();
  function limit(key,max,interval) {
    const now=Date.now(); let entry=limits.get(key);
    if(!entry||entry.until<=now) { entry={count:0,until:now+interval}; limits.set(key,entry); }
    if(++entry.count>max) throw fail('Demasiadas solicitudes. Vuelve a intentarlo más tarde.',429);
  }
  const cleanup=setInterval(()=>{ for(const [key,value] of limits) if(value.until<Date.now()) limits.delete(key); },60000);
  cleanup.unref();
  function json(res,status,body) { res.writeHead(status,{'Content-Type':types['.json']}); res.end(JSON.stringify(body)); }
  async function body(req) {
    const chunks=[]; let size=0;
    for await(const chunk of req) {
      size+=chunk.length;
      if(size>20*1024*1024) throw fail('El registro supera el tamaño permitido.',413);
      chunks.push(chunk);
    }
    try {
      const value=JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}');
      if(!value||typeof value!=='object'||Array.isArray(value)) throw Error('object required');
      return value;
    }
    catch { throw fail('JSON inválido.'); }
  }
  async function authenticate(req) {
    const key=req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
    if(!key) throw fail('Inicia sesión con tu correo para sincronizar.',401);
    // Keep existing installations working while their owners move to email sign-in.
    if(/^[a-f0-9]{64}$/.test(key)) {
      try { await store.load(hash(key)); return hash(key); }
      catch(error) { if(error.code!=='ENOENT') throw error; }
    }
    const session=await access.auth.api.getSession({headers:new Headers({authorization:'Bearer '+key}),query:{disableCookieCache:true}});
    if(!session?.user?.emailVerified) throw fail('Tu sesión ha caducado. Vuelve a entrar con tu correo.',401);
    return ensureGymAccount(session.user);
  }
  async function ensureGymAccount(user) {
    const id=hash('ritmo-user:'+user.id);
    await store.ensure(id,()=>({revision:0,snapshot:{workouts:[],sets:[],sessions:[]},email:{enabled:false},createdAt:Date.now()}));
    return id;
  }
  async function accessCall(action) {
    try { return await action(); }
    catch(error) {
      if(error.statusCode===429) throw fail('Has realizado demasiados intentos. Espera un minuto.',429);
      if(error.statusCode>=400&&error.statusCode<500) throw fail('El código es incorrecto o ha caducado. Compruébalo o solicita otro.',400);
      throw fail('No hemos podido completar el acceso. Inténtalo más tarde.',502);
    }
  }
  const server=http.createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self' https: http://localhost:* http://127.0.0.1:*; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'");
    try {
      const url=new URL(req.url,'http://localhost');
      const origin=req.headers.origin;
      const ownOrigin=(env.RITMO_PUBLIC_URL||`http://${req.headers.host}`);
      if(origin&&origin!==ownOrigin&&!origins.includes(origin)) throw fail('Este origen no tiene permiso de conexión.',403);
      if(origin) { res.setHeader('Access-Control-Allow-Origin',origin); res.setHeader('Vary','Origin'); }
      if(req.method==='OPTIONS') {
        res.writeHead(204,{'Access-Control-Allow-Methods':'GET,POST,PUT,OPTIONS','Access-Control-Allow-Headers':'Authorization,Content-Type'}); res.end(); return;
      }
      if(url.pathname==='/api/health'&&req.method==='GET') {
        json(res,200,{ok:true,emailAvailable:mailer.available,registrationAvailable:allowRegistration,emailSignInAvailable:mailer.available}); return;
      }
      if(url.pathname==='/config.js'&&req.method==='GET') {
        res.writeHead(200,{'Content-Type':types['.js']});
        res.end(firebaseConfig); return;
      }
      if(url.pathname==='/api/access/request-code'&&req.method==='POST') {
        limit('access-ip:'+req.socket.remoteAddress,15,3600000);
        if(!mailer.available) throw fail('El acceso por correo estará disponible próximamente. Puedes seguir usando Ritmo en este dispositivo.',503);
        const input=await body(req);
        if(typeof input.email!=='string'||input.email.length>254||!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(input.email.trim())) throw fail('Introduce un correo electrónico válido.');
        const email=input.email.trim().toLowerCase();
        limit('access-email:'+hash(email),1,60000);
        await accessCall(()=>access.auth.api.sendVerificationOTP({body:{email,type:'sign-in'}}));
        json(res,200,{sent:true}); return;
      }
      if(url.pathname==='/api/access/verify-code'&&req.method==='POST') {
        limit('verify-ip:'+req.socket.remoteAddress,60,60000);
        const input=await body(req);
        if(typeof input.email!=='string'||input.email.length>254||typeof input.code!=='string'||!/^\d{6}$/.test(input.code)) throw fail('Introduce el código de seis cifras que has recibido.');
        const result=await accessCall(()=>access.auth.api.signInEmailOTP({body:{email:input.email.trim().toLowerCase(),otp:input.code}}));
        const accountId=await ensureGymAccount(result.user);
        json(res,200,{token:result.token,email:result.user.email,accountId}); return;
      }
      if(url.pathname==='/api/access/sign-out'&&req.method==='POST') {
        const token=req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
        if(!token) throw fail('No hay una sesión iniciada.',401);
        await accessCall(()=>access.auth.api.signOut({headers:new Headers({authorization:'Bearer '+token})}));
        json(res,200,{signedOut:true}); return;
      }
      if(url.pathname==='/api/accounts'&&req.method==='POST') {
        if(!allowRegistration) throw fail('La creación de conexiones está desactivada en este servidor.',403);
        limit('register:'+req.socket.remoteAddress,5,3600000);
        const key=randomBytes(32).toString('hex'),id=hash(key);
        await store.save(id,{revision:0,snapshot:{workouts:[],sets:[],sessions:[]},email:{enabled:false},createdAt:Date.now()});
        json(res,201,{key}); return;
      }
      if(url.pathname==='/unsubscribe') {
        if(!['GET','POST'].includes(req.method)) throw fail('Método no permitido.',405);
        const id=url.searchParams.get('id'),token=url.searchParams.get('token');
        if(!/^[a-f0-9]{64}$/.test(id||'')||!/^[a-f0-9]{64}$/.test(token||'')) throw fail('Enlace inválido.',404);
        const account=await store.load(id).catch(()=>null);
        if(!account||!equal(account.email?.unsubscribeToken,token)) throw fail('Enlace inválido.',404);
        let text;
        if(req.method==='POST') {
          await store.update(id,a=>{ if(!equal(a.email?.unsubscribeToken,token)) throw fail('Enlace inválido.',404); a.email.enabled=false; delete a.email.pending; });
          text='<h1>Correo semanal desactivado</h1><p>Tus registros siguen guardados en Ritmo.</p>';
        } else text='<h1>Correo semanal de Ritmo</h1><form method="post"><button type="submit">Dar de baja el correo semanal</button></form>';
        res.writeHead(200,{'Content-Type':types['.html']});
        res.end('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Correo de Ritmo</title><link rel="stylesheet" href="/app.css"><main class="shell">'+text+'</main></html>'); return;
      }
      if(url.pathname.startsWith('/api/')) {
        limit('api:'+req.socket.remoteAddress,240,60000);
        const id=await authenticate(req);
        if(url.pathname==='/api/gym'&&req.method==='GET') {
          const a=await store.load(id); json(res,200,{revision:a.revision,snapshot:a.snapshot}); return;
        }
        if(url.pathname==='/api/gym'&&req.method==='PUT') {
          const input=await body(req);
          if(!Number.isSafeInteger(input.revision)||input.revision<0) throw fail('Revisión inválida.');
          if(Object.keys(input).some(k=>!['revision','snapshot'].includes(k))) throw fail('Solo se admite Gimnasio.');
          validateSnapshot(input.snapshot);
          const result=await store.update(id,a=>{
            if(a.revision!==input.revision) throw fail('Hay cambios de otro dispositivo.',409);
            a.snapshot=input.snapshot; a.revision++; a.updatedAt=Date.now();
            return {revision:a.revision,snapshot:a.snapshot};
          });
          json(res,200,result); return;
        }
        if(url.pathname==='/api/email'&&req.method==='GET') {
          const a=await store.load(id),e=a.email;
          json(res,200,{available:mailer.available,enabled:e?.enabled||false,email:e?.email||'',timeZone:e?.timeZone||null}); return;
        }
        if(url.pathname==='/api/email/request'&&req.method==='POST') {
          limit('mail:'+id,6,3600000);
          const input=await body(req);
          await store.update(id,a=>requestEmail(a,input,mailer)); json(res,200,{sent:true}); return;
        }
        if(url.pathname==='/api/email/verify'&&req.method==='POST') {
          const input=await body(req);
          // Persist failed attempts too, so reopening the page cannot reset the limit.
          const error=await store.update(id,a=>verifyEmail(a,input));
          if(error) throw fail(error); json(res,200,{enabled:true}); return;
        }
        if(url.pathname==='/api/email/disable'&&req.method==='POST') {
          await store.update(id,a=>{ a.email.enabled=false; delete a.email.pending; });
          json(res,200,{enabled:false}); return;
        }
        throw fail('Ruta no encontrada.',404);
      }
      if(!['GET','HEAD'].includes(req.method)) throw fail('Método no permitido.',405);
      const path=resolve(web,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
      if(!path.startsWith(web+sep)||!Object.hasOwn(types,extname(path))) throw fail('Archivo no encontrado.',404);
      let file;
      try { file=await readFile(path); } catch(error) { if(error.code==='ENOENT'||error.code==='EISDIR') throw fail('Archivo no encontrado.',404); throw error; }
      res.writeHead(200,{'Content-Type':types[extname(path)]}); res.end(req.method==='HEAD'?undefined:file);
    } catch(error) {
      if(!error.status) console.error('Error de servicio:',error.code||error.name);
      if(!res.headersSent) json(res,error.status||500,{error:error.status?error.message:'No se pudo completar la solicitud.'});
      else res.end();
    }
  });
  server.requestTimeout=30000; server.headersTimeout=15000;
  let sending=false;
  async function runWeekly(now=new Date()) {
    if(sending||!mailer.available) return;
    sending=true;
    try {
      for(const file of await readdir(directory)) {
        if(!/^[a-f0-9]{64}\.json$/.test(file)) continue;
        const id=file.slice(0,-5);
        try { await store.update(id,a=>sendDue(a,id,mailer,env.RITMO_PUBLIC_URL,now)); }
        catch(error) { console.error('No se pudo enviar un resumen semanal:',error.status||error.code||error.name); }
      }
    } finally { sending=false; }
  }
  const interval=setInterval(()=>runWeekly().catch(()=>console.error('No se pudo revisar el correo semanal.')),60000); interval.unref();
  let closed=false;
  return {server,store,runWeekly,host,
    async close() {
      if(closed) return; closed=true; clearInterval(interval); clearInterval(cleanup);
      if(server.listening) await new Promise(resolve=>server.close(resolve));
      await Promise.allSettled([...store.queues.values()]); access.close(); await store.close();
    }
  };
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  const app=await createService();
  const port=Number(process.env.PORT||8787);
  app.server.listen(port,app.host,()=>console.log(`Ritmo disponible en http://${app.host}:${port}`));
  app.server.on('error',async error=>{console.error(error.message);await app.close();process.exitCode=1;});
  for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>app.close().then(()=>process.exit()));
}
