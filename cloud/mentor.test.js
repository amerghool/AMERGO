import test from 'node:test'
import assert from 'node:assert/strict'
import {mentors,mentorRole,introduction} from './mentor.js'
test('Coaches retain their curriculum roles and bilingual identities',()=>{
 assert.equal(mentors.length,6)
 assert.deepEqual([...new Set(mentors.map(m=>m[1]))].sort(),['Abdullah','Ahmed','Amer'])
 assert.equal(new Set(mentors.map(m=>m[3])).size,6)
 mentors.forEach(([name,en,topic,skill],id)=>{
  assert.ok(mentorRole(id).includes(skill))
  assert.ok(introduction(id,'مين؟').includes(name+' من أميرجو AI'))
  assert.ok(introduction(id,'مين؟').includes(topic))
  assert.ok(introduction(id,'Who are you?').includes(en+' from Amergo AI'))
 })
})
