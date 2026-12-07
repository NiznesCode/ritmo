import {build} from 'esbuild';
await build({
  entryPoints:['client/firebase-client.js'],
  outfile:'web/firebase-client.js',
  bundle:true,
  minify:true,
  format:'iife',
  target:'es2020'
});
