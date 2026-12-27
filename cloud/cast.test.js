import {test} from 'node:test'
import assert from 'node:assert/strict'
import {castLine,castURL} from './cast.js'
import {readdirSync} from 'node:fs'
test('each mascot uses its own recordings and rotates feedback',()=>{
 const files=readdirSync('cast')
 assert.equal(files.length,74)
 assert.ok(!files.includes('tayyar-04.mp3'))
 for(const [id,name] of ['finno','moug','barq','tayyar','gogo','amero'].entries()){
  for(const event of ['intro','correct','wrong','start','next','done']){
   let last
   for(let j=0;j<30;j++){
    const line=castLine(id,event),url=castURL(line)
    assert.ok(url.startsWith('/cast/'+name+'-')&&files.includes(url.slice(6)))
    if(event==='correct'||event==='wrong')assert.notEqual(last,line)
    last=line
   }
  }
 }
})
