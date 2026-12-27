import test from 'node:test'
import assert from 'node:assert/strict'
import {phrases} from './server/phrases.js'
import {playParts} from './play-parts.js'
test('Arabic and English voice turns preserve sentence order',async()=>{
 const text='اسمع الجملة دي. '.repeat(30).trim()
 const parts=phrases(text)
 assert.equal(parts.join(' '),text)
 assert.ok(parts.every(p=>p.length<=200))
 let finished=0
 const audio={play:async()=>{},onended:()=>finished++}
 await playParts(audio,{audio:'first',continuation:['second']},assert.fail)
 assert.match(audio.src,/first$/)
 await audio.onended()
 assert.match(audio.src,/second$/)
 assert.equal(finished,0)
 audio.onended()
 assert.equal(finished,1)
})
