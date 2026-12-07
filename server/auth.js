import {betterAuth} from 'better-auth';
import {emailOTP,bearer} from 'better-auth/plugins';
import {getMigrations} from 'better-auth/db/migration';
import {DatabaseSync} from 'node:sqlite';
import {readFile,writeFile,chmod} from 'node:fs/promises';
import {join} from 'node:path';
import {randomBytes,createHmac} from 'node:crypto';

export async function createAccess(directory,env,mailer,origins) {
  const secretPath=join(directory,'auth-secret');
  let secret=env.RITMO_AUTH_SECRET;
  if(!secret) {
    try { secret=await readFile(secretPath,'utf8'); }
    catch(error) {
      if(error.code!=='ENOENT') throw error;
      secret=randomBytes(48).toString('hex');
      await writeFile(secretPath,secret,{flag:'wx',mode:0o600});
    }
  }
  if(secret.length<32) throw Error('RITMO_AUTH_SECRET necesita al menos 32 caracteres.');
  const file=join(directory,'auth.sqlite');
  const database=new DatabaseSync(file);
  await chmod(file,0o600);
  database.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  try {
    const auth=betterAuth({
      appName:'Ritmo',
      baseURL:env.RITMO_PUBLIC_URL||`http://${env.HOST||'127.0.0.1'}:${env.PORT||8787}`,
      secret,database,trustedOrigins:origins,
      session:{expiresIn:60*60*24*30,updateAge:60*60*24},
      rateLimit:{enabled:true,storage:'database',window:60,max:30},
      plugins:[bearer(),emailOTP({
        otpLength:6,expiresIn:600,allowedAttempts:5,storeOTP:'hashed',
        async sendVerificationOTP({email,otp,type}) {
          if(type!=='sign-in') throw Error('Este acceso solo admite códigos de inicio de sesión.');
          await mailer.send(email,'Tu código para entrar en Ritmo',
            `Tu código para entrar en Ritmo es ${otp}. Caduca en 10 minutos y solo se puede usar una vez.\n\nSi no lo has solicitado, ignora este mensaje.`,
            createHmac('sha256',secret).update(email+':'+otp).digest('hex'));
        }
      })]
    });
    const {runMigrations}=await getMigrations(auth.options);
    await runMigrations();
    return {auth,close:()=>database.close()};
  } catch(error) { database.close(); throw error; }
}
