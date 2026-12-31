import test from 'node:test'
import assert from 'node:assert/strict'
import {cards,challenge,gameModes} from './arcade.js'
import {practiceBank} from './practice.js'
test('shared games keep old supported links; new links validate grade, term, unit and game',()=>{
 assert.deepEqual(challenge('9-6-1-9876'),[9,6,1,9876])
 assert.deepEqual(challenge('9-1-6-3-9876'),[9,6,3,9876,1])
 assert.deepEqual(challenge('1-2-0-0-42'),[1,0,0,42,2])
 for(const v of ['0-1-1-42','9-7-1-0','1-1-2-0','1-2-1-1-42','1-1-0-3-42','1-1-1-2-42','1-1-1-1234567890','1-1-1-2#name'])assert.equal(challenge(v),null)
})
test('all nine grades and active unit/term game rounds use the corresponding word bank',()=>{
 for(let g=1;g<=9;g++)for(const t of [1,2])for(let u=t===1?1:0;u<=(t===1?6:0);u++)for(const {id:m} of gameModes){
  const deck=cards(g,u,m,9876,t),bank=practiceBank(g,t,u,'words')
  assert.ok(deck.length>=3,[g,t,u,m])
  assert.deepEqual(deck,cards(g,u,m,9876,t))
  assert.ok(deck.every(q=>bank.includes(q)&&q.options.includes(q.answer)))
  assert.equal(new Set(deck.map(q=>q.answer)).size,deck.length)
 }
})
