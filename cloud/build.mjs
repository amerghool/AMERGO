import {build} from 'esbuild';
import {mkdir,copyFile,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {iconPNG} from './icons.mjs';
await mkdir('dist',{recursive:true});
await build({entryPoints:['account.js'],bundle:true,format:'esm',minify:true,outfile:'dist/account.bundle.js'});
for(const file of ['index.html','styles.css','manifest.webmanifest','offline.html'])await copyFile(file,'dist/'+file);

await mkdir('dist/icons',{recursive:true});for(const n of [180,192,512])await writeFile('dist/icons/icon-'+n+'.png',iconPNG(n));
const version=createHash('sha256').update(await readFile('dist/account.bundle.js')).digest('hex').slice(0,12);await writeFile('dist/sw.js',(await readFile('sw.js','utf8')).replace('__BUILD__',version));
