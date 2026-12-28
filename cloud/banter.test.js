import test from 'node:test'
import assert from 'node:assert/strict'
import {toneFor,quip} from './banter.js'
test('only approved cues render and no student answer is sent',async t=>{
 const l={master:{retry:false},selected:'private',streak:1}
 t.mock.method(globalThis,'fetch',async(url,r)=>{
  assert.ok(!r.body.includes('private'))
  return Response.json({text:'unreviewed'})
 })
 const tone=await toneFor(l,7,async()=>'token',new AbortController().signal)
 assert.equal(tone,'play')
 assert.equal(quip(0,tone,0),'الكلمة عاملة نفسها مستخبية؟')
 l.master.retry=true
 assert.equal(await toneFor(l,7,null),'calm')
})
