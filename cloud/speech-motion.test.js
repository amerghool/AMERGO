import test from 'node:test'
import assert from 'node:assert/strict'
import {power} from './lips.js'
import {bookAudio} from './book-audio.js'
import {recordedClip,cheersList} from './recorded-coach.js'
test('speech envelope closes on silence',()=>assert.deepEqual(power([0,0,.5,.5,0,0],80),[0,1,0]))
test('five character cues are locally available',()=>{assert.equal(new Set(cheersList.map(recordedClip)).size,5);for(const s of cheersList)assert.match(recordedClip(s),/^data:audio\/mpeg/)})
test('the script link never crosses terms',()=>{
 const b={officialBookUrl:'https://example.org/book.pdf'}
 for(let grade=7;grade<10;grade++)for(let unit=1;unit<=6;unit++){
 assert.match(bookAudio({grade,term:1},{unit,n:2},b),/#page=10[4-8]/)
 assert.equal(bookAudio({grade,term:2},{unit,n:2},b),'')
 }
})
test('all six success voices have distinct bundled audio',()=>{
 const samples=[...cheersList,'صح كده!'].map(recordedClip)
 assert.equal(new Set(samples).size,6)
 for(const sample of samples)assert.ok(sample?.length>5000)
})
