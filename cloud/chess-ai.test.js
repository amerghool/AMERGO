import test from 'node:test'
import assert from 'node:assert/strict'
import {Chess} from 'chess.js'
import {strategy} from './chess-ai.js'
for(const level of ['easy','medium','hard'])test('legal chess reply: '+level,()=>{
 const g=new Chess();for(const m of ['f3','e5','g4'])g.move(m)
 const fen=g.fen(),m=strategy(g,level,400)
 assert.equal(fen,g.fen());assert.ok(g.moves().includes(m))
 if(level!=='easy')assert.equal(m,'Qh4#')
})
