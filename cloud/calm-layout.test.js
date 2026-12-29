import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {iconPNG} from './icons.mjs'
test('launcher uses the centered safe-area artwork and refreshed cache URLs',async()=>{
 const svg=await readFile('icons/launcher.svg','utf8')
 const [,x,y,k]=svg.match(/translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)/).map(Number)
 // The approved source mark occupies 136 × 106 units in a 204 × 204 tile.
 assert.ok(Math.abs(x+68*k-102)<2)
 assert.ok(Math.abs(y+53*k-102)<2)
 assert.ok(k*136/204<0.56)
 for(const n of [180,192,512]){
  const b=iconPNG(n);assert.equal(b.readUInt32BE(16),n);assert.equal(b.readUInt32BE(20),n)
 }
 const manifest=JSON.parse(await readFile('manifest.webmanifest','utf8'))
 assert.ok(manifest.icons.every(i=>i.src.endsWith('?v=v7')))
 assert.match(await readFile('index.html','utf8'),/icon-180\.png\?v=v7/)
})
test('feature deep links do not depend on hidden menu controls',async()=>{
 const app=await readFile('app.js','utf8')
 const entry=app.slice(app.lastIndexOf('if(entry){'))
 assert.match(entry,/entry==='dictionary'\)openDictionary/)
 assert.match(entry,/entry==='arcade'\)arcade/)
 assert.match(entry,/entry==='chess'\)openChess/)
 assert.doesNotMatch(entry,/querySelector\(selector\)/)
})
