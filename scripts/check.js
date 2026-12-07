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
const html=await readFile('web/index.html','utf8');
for(const [,file] of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) {
  if(file.startsWith('http')) continue;
  await readFile(join('web',file)).catch(()=>{failures++;console.error('Falta '+file);});
}
if(failures) process.exitCode=1;
else console.log('Sintaxis y recursos de la web correctos.');
