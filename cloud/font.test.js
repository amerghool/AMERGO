import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
test('self-hosted font families are bundled and cached by PWA',async()=>{
 const css=await readFile('styles.css','utf8'),sw=await readFile('sw.js','utf8'),build=await readFile('build.mjs','utf8');
 for(const f of ['kufi-regular.woff2','kufi-bold.woff2','english-regular.woff','english-bold.woff']){
  assert.equal((await readFile('fonts/'+f)).subarray(0,4).toString(),f.endsWith('.woff2')?'wOF2':'wOFF');
  assert.ok(css.includes('/fonts/'+f));assert.ok(sw.includes('/fonts/'+f));assert.ok(build.includes(f));
 }
 assert.match(css,/Amergo Arabic/);assert.match(css,/Amergo English/);assert.doesNotMatch(css,/fonts\.googleapis\.com/);
});

