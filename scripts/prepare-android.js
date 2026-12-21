import {mkdir,readFile,writeFile,copyFile,readdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {homedir} from 'node:os';
import {createHash} from 'node:crypto';
import {firebaseConfigScript} from './firebase-config.js';
import './build-firebase.js';
const source=resolve(process.argv[2]||join(homedir(),'Desktop','files','Ritmo_Android'));
const target=resolve('dist/android-patch');
await mkdir(join(target,'ritmo'),{recursive:true});
const publicPages=['privacidad.html','eliminar-cuenta.html'];
for(const name of await readdir('web')) {
  if(name.endsWith('.js')||name.endsWith('.css')||name==='index.html'||name==='ritmo-icon.svg'||publicPages.includes(name))
    await copyFile(join('web',name),join(target,'ritmo',name));
}
await writeFile(join(target,'ritmo','config.js'),firebaseConfigScript());
const java=await readFile(join(source,'android/app/src/main/java/com/juancarniz/ritmo/MainActivity.java'),'utf8');
const anchor='case "/settings.css":';
if(!java.includes(anchor)) throw Error('No se reconoce la ruta de recursos de Android.');
const routes=['app.css','gym-core.js','progress.js','progress.css','config.js','firebase-client.js','legal.css',...publicPages];
const additions=routes.filter(name=>!java.includes(`case "/${name}":`)).map(name=>`case "/${name}":\n                `).join('');
await writeFile(join(target,'MainActivity.java'),java.replace(anchor,additions+anchor));
const changes=(await readdir(join(target,'ritmo'))).map(name=>({from:'ritmo/'+name,to:'android/app/src/main/assets/ritmo/'+name}));
changes.push({from:'MainActivity.java',to:'android/app/src/main/java/com/juancarniz/ritmo/MainActivity.java'});
for(const change of changes) {
  try { change.before=createHash('sha256').update(await readFile(join(source,change.to))).digest('hex'); }
  catch(error) { if(error.code!=='ENOENT') throw error; change.before=null; }
}
await writeFile(join(target,'manifest.json'),JSON.stringify({source,changes},null,2));
console.log('Actualización Android preparada en '+target);
