import test from 'node:test'
import assert from 'node:assert/strict'
import {safeTip,quickTip,requestTip} from './hint-now.js'
const q={id:'q',track:'words',type:'typing',word:'هوية',answer:'identity',prompt:'اكتب الكلمة'}
test('inline clue hides answers and all choices, including Arabic marks',()=>{
 assert.equal(safeTip('Try IDENTITY!',q),false)
 assert.equal(safeTip('هُوِيّة شخصية',{options:['هوية']}),false)
 assert.equal(safeTip('افتكر البطاقة اللي بتعرّف الناس بيك.',q),true)
 assert.ok(!quickTip(q).includes(q.answer))
})
test('hint request sends only exercise and filters the model reply',async t=>{
 t.mock.method(globalThis,'fetch',async(url,req)=>{
  assert.ok(!req.body.includes('identity'))
  assert.ok(!req.body.includes('private-typed'))
  assert.ok(JSON.parse(req.body).quickHint)
  return Response.json({text:'Try identity!'})
 })
 assert.equal(await requestTip({...q,selected:'private-typed'},0,7,async()=>'test',new AbortController().signal),'')
})
test('present-perfect hint uses the visible auxiliary instead of an invented tense',()=>{
 const q={track:'grammar',word:'She has ___ her confidence this year.',type:'choice',answer:'improved',options:['improved','improve','improving']}
 assert.match(quickTip(q),/التصريف الثالث/)
 assert.equal(safeTip(quickTip(q),q),true)
})
test('accepts only a safe hint voice response and requests narration when enabled',async t=>{
 const q={track:'grammar',word:'She has ___ her confidence this year.',type:'choice',answer:'improved',options:['improved','improve','improving']}
 t.mock.method(globalThis,'fetch',async(url,req)=>{assert.equal(JSON.parse(req.body).readAloud,true);return Response.json({text:quickTip(q),audio:'UklGRg=='})})
 const tip=await requestTip(q,2,9,async()=>'test',new AbortController().signal,true)
 assert.equal(tip.text,quickTip(q));assert.equal(tip.audio,'UklGRg==')
})
