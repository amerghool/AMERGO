import test from 'node:test'
import assert from 'node:assert/strict'
import {Chess} from 'chess.js'
import {chooseMove} from './chess-room.js'
import {chatSession} from './amergo-session.js'
import {identity,instruction} from './server/teacher.js'
import {studyInput} from './api/study-chat.js'
test('chat keeps recent pairs across modes while staying under API limits',()=>{
 const session=chatSession()
 for(let n=0;n<20;n++){
  const messages=session.next('a'.repeat(600))
  assert.ok(studyInput({grade:7,consent:true,messages}))
  assert.equal(messages[0].role,'user')
  session.save(messages,'b'.repeat(1000))
 }
 assert.equal(session.next('hi').at(-2).role,'assistant')
 session.reset();assert.equal(session.next('hi').length,1)
 assert.match(identity('إنت مين؟'),/أميرجو AI/);assert.match(identity("What's your name?"),/Amergo AI/)
 assert.notEqual(instruction(2,'quiz'),instruction(9,'quiz'))
})
test('computer sees mate and does not alter board while calculating',()=>{
 const game=new Chess()
 for(const m of ['f3','e5','g4'])game.move(m)
 const before=game.fen(),m=chooseMove(game)
 assert.equal(before,game.fen());game.move(m);assert.ok(game.isCheckmate())
})
