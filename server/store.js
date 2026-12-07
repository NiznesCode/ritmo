import {mkdir,readFile,writeFile,rename,open,unlink} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash,randomBytes} from 'node:crypto';

export const hash = value => createHash('sha256').update(value).digest('hex');
export class Store {
  constructor(directory) { this.directory=directory; this.queues=new Map(); }
  async init() {
    await mkdir(this.directory,{recursive:true,mode:0o700});
    try { this.lock = await open(join(this.directory,'.lock'),'wx',0o600); }
    catch { throw Error('El directorio de datos ya está en uso. Si hubo un cierre inesperado, comprueba que no hay otro servidor antes de retirar data/.lock.'); }
    await this.lock.writeFile(String(process.pid));
  }
  async close() { await this.lock?.close(); await unlink(join(this.directory,'.lock')).catch(()=>{}); }
  async load(id) { return JSON.parse(await readFile(join(this.directory,id+'.json'),'utf8')); }
  async save(id,value) {
    const temporary=join(this.directory,id+'.'+randomBytes(8).toString('hex')+'.tmp');
    const file = await open(temporary,'wx',0o600);
    try { await file.writeFile(JSON.stringify(value)); await file.sync(); } finally { await file.close(); }
    await rename(temporary,join(this.directory,id+'.json'));
  }
  async update(id,fn) {
    const prior=this.queues.get(id)||Promise.resolve();
    const next=prior.catch(()=>{}).then(async()=>{
      const value=await this.load(id);
      const result=await fn(value);
      await this.save(id,value);
      return result;
    });
    this.queues.set(id,next);
    try { return await next; } finally { if(this.queues.get(id)===next) this.queues.delete(id); }
  }
  async ensure(id,create) {
    const prior=this.queues.get(id)||Promise.resolve();
    const next=prior.catch(()=>{}).then(async()=>{
      try { return await this.load(id); }
      catch(error) { if(error.code!=='ENOENT') throw error; }
      const value=create(); await this.save(id,value); return value;
    });
    this.queues.set(id,next);
    try { return await next; } finally { if(this.queues.get(id)===next) this.queues.delete(id); }
  }
}
