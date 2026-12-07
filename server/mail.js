import '../web/gym-core.js';
import {randomInt,randomBytes} from 'node:crypto';
import {hash} from './store.js';
const core=globalThis.RitmoGym;
export function zonedParts(now,timeZone) {
  return Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(now).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
}
export function dueWeek(now,timeZone) {
  const p=zonedParts(now,timeZone), key=`${p.year}-${p.month}-${p.day}`;
  const day=new Date(key+'T12:00:00Z');
  // Catch up later in the week if the service was unavailable on Monday morning.
  if(day.getUTCDay()===1 && Number(p.hour)<9) return null;
  const monday=new Date(day); monday.setUTCDate(day.getUTCDate()-(day.getUTCDay()+6)%7);
  const end=new Date(monday); end.setUTCDate(end.getUTCDate()-1);
  const start=new Date(end); start.setUTCDate(start.getUTCDate()-6);
  return {from:start.toISOString().slice(0,10),to:end.toISOString().slice(0,10)};
}
export function createMailer(env) {
  const available=Boolean(env.RITMO_MAIL_ENDPOINT&&env.RITMO_MAIL_TOKEN&&env.RITMO_MAIL_FROM&&env.RITMO_PUBLIC_URL);
  if(available) {
    const url=new URL(env.RITMO_MAIL_ENDPOINT);
    if(url.protocol!=='https:' && !(env.NODE_ENV==='test'&&url.hostname==='127.0.0.1')) throw Error('El proveedor de correo necesita HTTPS.');
    if(new URL(env.RITMO_PUBLIC_URL).protocol!=='https:' && env.NODE_ENV!=='test') throw Error('RITMO_PUBLIC_URL debe usar HTTPS para el correo.');
  }
  return {
    available,
    async send(to,subject,text,idempotencyKey) {
      if(!available) throw Object.assign(Error('El servicio de correo todavía no está configurado.'),{status:503});
      const response=await fetch(env.RITMO_MAIL_ENDPOINT,{method:'POST',
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+env.RITMO_MAIL_TOKEN,'Idempotency-Key':idempotencyKey},
        body:JSON.stringify({from:env.RITMO_MAIL_FROM,to:[to],subject,text}),signal:AbortSignal.timeout(15000)});
      if(!response.ok) throw Object.assign(Error('El proveedor no pudo enviar el correo. Vuelve a intentarlo más tarde.'),{status:502});
    }
  };
}
export async function requestEmail(account,body,mailer,now=Date.now()) {
  if(!mailer.available) throw Object.assign(Error('El servicio de correo todavía no está configurado.'),{status:503});
  if(body.consent!==true || typeof body.email!=='string' || body.email.length>254 ||
    !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(body.email)) throw Object.assign(Error('Confirma un correo electrónico válido.'),{status:400});
  try { new Intl.DateTimeFormat('es',{timeZone:body.timeZone}).format(); }
  catch { throw Object.assign(Error('Zona horaria inválida.'),{status:400}); }
  if(typeof body.timeZone!=='string') throw Object.assign(Error('Falta la zona horaria.'),{status:400});
  if(account.email?.requestedAt && now-account.email.requestedAt<60000) throw Object.assign(Error('Espera un minuto antes de solicitar otro código.'),{status:429});
  const code=String(randomInt(100000,1000000)), nonce=randomBytes(16).toString('hex');
  await mailer.send(body.email,'Confirma tu correo semanal de Ritmo',`Tu código de confirmación es ${code}. Caduca en 15 minutos.\n\nSi no lo has solicitado, puedes ignorar este mensaje.`,nonce);
  account.email={...(account.email||{}),requestedAt:now,pending:{email:body.email,timeZone:body.timeZone,
    codeHash:hash(nonce+code),nonce,expires:now+15*60000,attempts:0}};
}
export function verifyEmail(account,body,now=Date.now()) {
  const pending=account.email?.pending;
  if(!pending || pending.expires<now || pending.attempts>=5) return 'El código ha caducado. Solicita otro.';
  pending.attempts++;
  if(body.consent!==true || !/^\d{6}$/.test(body.code||'') || hash(pending.nonce+body.code)!==pending.codeHash) return 'Código incorrecto.';
  account.email={email:pending.email,timeZone:pending.timeZone,enabled:true,confirmedAt:now,
    requestedAt:account.email.requestedAt,unsubscribeToken:randomBytes(32).toString('hex'),lastWeek:null};
  return null;
}
export async function sendDue(account,id,mailer,publicURL,now=new Date()) {
  if(!mailer.available||!account.email?.enabled) return false;
  const pref=account.email, week=dueWeek(now,pref.timeZone);
  if(!week||pref.lastWeek===week.from) return false;
  // Do not send a summary for a period before the subscription existed.
  if(now.getTime()-pref.confirmedAt<60000) return false;
  const subscriptionDay=zonedParts(new Date(pref.confirmedAt),pref.timeZone);
  if(`${subscriptionDay.year}-${subscriptionDay.month}-${subscriptionDay.day}`>week.to) return false;
  const link=new URL('/unsubscribe',publicURL);
  link.searchParams.set('id',id); link.searchParams.set('token',pref.unsubscribeToken);
  const text=core.weeklyText(account.snapshot,week.from,week.to)+`\n\nPuedes dar de baja este correo en ${link.href}`;
  await mailer.send(pref.email,'Tu semana en Ritmo',text,`ritmo-${id}-${pref.confirmedAt}-${week.from}`);
  pref.lastWeek=week.from;
  return true;
}
