import test from 'node:test'
import assert from 'node:assert/strict'
import {cards,challenge} from './arcade.js'
test('shared games validate every parameter and contain no student data',()=>{
 assert.deepEqual(challenge('9-6-2-9876'),[9,6,2,9876])
 for(const v of ['0-1-1-42','9-7-1-0','1-1-3-0','1-1-1-1234567890','1-1-1-2#name'])assert.equal(challenge(v),null)
})
test('all grade and unit game rounds are repeatable and have valid answers',()=>{
 for(let g=1;g<=9;g++)for(let u=1;u<=6;u++)for(let m=0;m<3;m++){
  const deck=cards(g,u,m,9876)
  assert.ok(deck.length>=3)
  assert.deepEqual(deck,cards(g,u,m,9876))
  assert.ok(deck.every(q=>q.options.includes(q.answer)))
  if(!m)assert.equal(new Set(deck.map(q=>q.answer)).size,deck.length)
 }
})
