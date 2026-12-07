import {cp,writeFile} from 'node:fs/promises';
import {firebaseConfigScript} from './firebase-config.js';
import './build-firebase.js';
if (process.env.RITMO_REQUIRE_FIREBASE === '1' && !process.env.RITMO_FIREBASE_CONFIG)
  throw new Error('Configura primero la variable RITMO_FIREBASE_CONFIG del repositorio.');
const config = firebaseConfigScript();
await cp('web','dist/pages',{recursive:true});
await writeFile('dist/pages/config.js',config);
await writeFile('dist/pages/.nojekyll','');
console.log('Web instalable preparada en dist/pages.');
