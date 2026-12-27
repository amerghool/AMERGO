import test from 'node:test'
import assert from 'node:assert/strict'
import {approvedSpeech} from './voice-catalog.js'
import {passage} from './passages.js'
import {playSystemVoice} from './system-voice.js'
test('listening scripts are approved, arbitrary text stays blocked',()=>{
 for(let grade=1;grade<=9;grade++)for(let unit=1;unit<=6;unit++)for(let n=1;n<=6;n++){
 const text=passage(grade,{unit,n})[0].script
 assert.ok(approvedSpeech({text,language:'en',term:1,grade}))
 }
 assert.equal(approvedSpeech({text:'Not an approved listening script.',language:'en',term:1,grade:1}),null)
})
test('no speech engine on the device even if remote audio fails',async()=>{
 globalThis.speechSynthesis={getVoices:()=>assert.fail(),speak:()=>assert.fail(),cancel:()=>assert.fail()}
 globalThis.SpeechSynthesisUtterance=class{}
 for(const lang of ['ar','en'])assert.equal(await playSystemVoice('unknown',lang),'unavailable')
})
