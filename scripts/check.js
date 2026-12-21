import {readdir,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
let failures=0;
for(const directory of ['web','client','server','scripts','tests']) {
  for(const name of await readdir(directory)) {
    if(!name.endsWith('.js')) continue;
    const result=spawnSync(process.execPath,['--check',join(directory,name)],{encoding:'utf8'});
    if(result.status) { failures++; console.error(result.stderr); }
  }
}
for(const name of ['index.html','privacidad.html','eliminar-cuenta.html']) {
  const html=await readFile(join('web',name),'utf8');
  for(const [,url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if(url.startsWith('#') || /^[a-z]+:/i.test(url)) continue;
    const file=url.split(/[?#]/,1)[0];
    await readFile(join('web',file)).catch(()=>{failures++;console.error('Falta '+file+' enlazado desde '+name);});
  }
}
if(failures) process.exitCode=1;
else console.log('Sintaxis y recursos de la web correctos.');
