import {build} from 'esbuild';
import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
await build({entryPoints:['account.js'],bundle:true,format:'esm',minify:true,outfile:'dist/account.bundle.js'});
for(const file of ['index.html','styles.css'])await copyFile(file,'dist/'+file);
