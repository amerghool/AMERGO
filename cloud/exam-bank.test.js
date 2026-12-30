import test from 'node:test';
import assert from 'node:assert/strict';
import {standardTests,buildQuestions,validateDefinition,safeQuestion,objectiveResult} from './exam-bank.js';
import {TEXTS} from './reading-content.js';
import {phrases} from './server/phrases.js';

test('all 63 term-one tests have exactly the promised count; no invented term two',()=>{
 for(let grade=1;grade<=9;grade++){
  assert.deepEqual(standardTests(grade,2),[]);
  for(const d of standardTests(grade,1)){
   assert.equal(validateDefinition(d),true);
   const qs=buildQuestions(grade,d.scope,d.count,d.types,d.marksEach,d.id);
   assert.equal(qs.length,d.count,d.id);
   for(const q of qs){
    assert.equal('answer' in safeQuestion(q),false);
    assert.equal('expectedAr' in safeQuestion(q),false);
    if(q.type==='free')assert.doesNotMatch(q.prompt,/ترجم الجملة إلى الإنجليزية/);
   }
  }
 }
});
test('free-only exam count and truthful pending scores',()=>{
 const qs=buildQuestions(9,{kind:'full'},30,['free'],1,'free');
 assert.equal(qs.length,30);assert.ok(qs.every(q=>q.type==='free'));
 assert.equal(objectiveResult(qs[0],'I like English.'),null);
 assert.equal(objectiveResult(qs[0],'').score,0);
 assert.equal(objectiveResult({type:'typing',answer:'went',marks:2},' Went! ').score,2);
});
test('every original reading passage is fully covered by bounded voice segments',()=>{
 for(const row of Object.values(TEXTS).flat()){
  const parts=phrases(row[2]);assert.ok(parts.every(x=>x.length<=200));
  assert.equal(parts.join(' '),row[2]);
 }
});
