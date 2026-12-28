import test from 'node:test'
import assert from 'node:assert/strict'
import {personal,balance,locker,landscape} from './journey.js'
test('misses precede due recall and future cards stay out',()=>{
 const bank=[{id:1,word:'read',answer:'يقرأ',track:'words',level:0,type:'choice'},{id:2},{id:3}]
 const {picks}=personal({cards:{1:{wins:2,due:4},2:{wins:0,due:15},3:{wins:1,due:20}}},bank,10)
 assert.deepEqual(picks.map(x=>x.id),[2,1])
 assert.equal(picks[1].answer,'read')
 assert.equal(bank[0].type,'choice')
})
test('cosmetics can only be bought once and within budget',()=>{
 const s={xp:70,chests:1}
 locker(s,2);assert.equal(balance(s),12)
 locker(s,1);locker(s,1);assert.equal(balance(s),0)
 assert.deepEqual(s.owned,[1])
})
test('six unique landscapes',()=>assert.equal(new Set([1,2,3,4,5,6].map(landscape)).size,6))
