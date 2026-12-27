import test from 'node:test'
import assert from 'node:assert/strict'
import {lessons} from './lessons.js'
import {companion} from './companion.js'
test('54 term-one units have increasing PDF anchors',()=>{
 let count=0
 for(let g=1;g<=9;g++){
 let last=0
 for(let u=1;u<=6;u++){
 const rows=lessons(g,u);assert.ok(rows.length)
 for(const row of rows){assert.ok(row.page>last&&row.title);last=row.page;count++}
 }}
 assert.equal(count,257)
})
test('live tutor pauses microphone during reply, resumes and closes after ten seconds',async t=>{
 const els={},dialog={open:true,showModal(){},close(){this.open=false;this.onclose()},classList:{add(){},remove(){}},remove(){},querySelector(k){return els[k]??={}}}
 let mic,voice,clock
 globalThis.document={createElement:()=>dialog,body:{append(){}}}
 globalThis.window={SpeechRecognition:class{start(){mic=this;this.onstart()}abort(){this.stopped=true}}}
 globalThis.Audio=class{play(){voice=this;return Promise.resolve()}pause(){}}
 t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>({audio:'UklGRg==',text:'Try again.'})}))
 t.mock.method(globalThis,'setTimeout',(fn,ms)=>{assert.equal(ms,10000);clock=fn})
 companion(1,'',7,{getToken:async()=>'test'},null,.8)
 els['.primary'].onclick();const first=mic
 first.onresult({resultIndex:0,results:[{isFinal:true,0:{transcript:'help'}}]})
 assert.ok(first.stopped);await new Promise(resolve=>setImmediate(resolve));assert.match(voice.src,/^data:audio/);voice.onended();assert.notEqual(mic,first);clock();assert.ok(mic.stopped);assert.ok(!dialog.open)
})
