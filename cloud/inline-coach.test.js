import test from 'node:test'
import assert from 'node:assert/strict'
import {hint,edits,recall,lessonContext} from './inline-coach.js'
import {scopeBank} from './practice.js'
test('local guidance distinguishes typical spelling errors',()=>{
 for(const [word,kind] of [['tabelt','swap'],['tblet','missing'],['tabblet','extra'],['tablat','replace']])assert.equal(edits(word,'tablet')[0].kind,kind)
 assert.equal(hint('tab','tablet',true),'')
 assert.match(hint(' TABLET ','tablet',true),/مظبوط/)
 assert.match(hint('شاشة','screen',true),/كيبورد/)
})
test('no free text in model input',()=>{
 assert.ok(!lessonContext({word:'شاشة',type:'typing',answer:'screen'},'private text').includes('private'))
})
test('all first term units support unique assisted recall with priority for misses',()=>{
 for(let g=1;g<=9;g++)for(let n=1;n<=6;n++){
  const qs=scopeBank(g,1,n,'words'),batch=recall(qs,{})
  assert.equal(new Set(batch.map(q=>q.answer)).size,10)
  const id=batch[7].id
  assert.equal(recall(qs,{[id]:{wins:0}})[0].id,id)
 }
})
