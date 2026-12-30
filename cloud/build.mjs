import {build,transform} from 'esbuild';
import {mkdir,copyFile,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {iconPNG} from './icons.mjs';
await mkdir('dist',{recursive:true});
await build({entryPoints:['account.js'],bundle:true,format:'esm',minify:true,outfile:'dist/account.bundle.js'});
for(const file of ['privacy.html','index.html','styles.css','journey.css','identity.css','manifest.webmanifest','offline.html'])await copyFile(file,'dist/'+file);

for(const file of ['styles.css','journey.css','identity.css']){const source=await readFile(file,'utf8');await writeFile('dist/'+file,(await transform(source,{loader:'css',minify:true})).code)}
await mkdir('dist/fonts',{recursive:true});for(const f of ['kufi-regular.woff2','kufi-bold.woff2','english-regular.woff','english-bold.woff','KUFI-LICENSE.txt','NOTO-LICENSE.txt','MANROPE-LICENSE.txt','INTER-LICENSE.txt'])await copyFile('fonts/'+f,'dist/fonts/'+f);
await mkdir('dist/icons',{recursive:true});await copyFile('icons/mark.svg','dist/icons/mark.svg');for(const n of [180,192,512])await writeFile('dist/icons/icon-'+n+'.png',iconPNG(n));
const version=createHash('sha256').update(await readFile('dist/account.bundle.js')).update(await readFile('dist/styles.css')).update(await readFile('dist/journey.css')).update(await readFile('dist/identity.css')).update(await readFile('dist/index.html')).update(await readFile('dist/manifest.webmanifest')).update(await readFile('sw.js')).update(iconPNG(512)).update(iconPNG(192)).update(iconPNG(180)).update(await readFile('fonts/kufi-regular.woff2')).update(await readFile('fonts/kufi-bold.woff2')).update(await readFile('fonts/english-regular.woff')).update(await readFile('fonts/english-bold.woff')).digest('hex').slice(0,12);await writeFile('dist/sw.js',(await readFile('sw.js','utf8')).replace('__BUILD__',version));
import {cp} from 'node:fs/promises';await cp('cast','dist/cast',{recursive:true});

await build({entryPoints:['worlds.js'],bundle:true,format:'esm',minify:true,outfile:'dist/worlds.bundle.js'});
await build({entryPoints:['chess-worker.js'],bundle:true,minify:true,outfile:'dist/chess-worker.bundle.js'});
await build({entryPoints:['friends-show.js'],bundle:true,format:'esm',minify:true,outfile:'dist/friends.bundle.js'})
for(const name of ['friends.html','friends.css'])await copyFile(name,'dist/'+name)
await import('./compile-listening.mjs')
await cp('lfm','dist/lfm',{recursive:true})
await cp('tales','dist/tales',{recursive:true})
await cp('people','dist/people',{recursive:true})
await cp('words','dist/words',{recursive:true})
