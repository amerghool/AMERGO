import test from 'node:test';
import assert from 'node:assert/strict';
import {unitCurriculum,curriculumCoverage} from './curriculum-rules.js';
import {generatedGrammar,ruleInformation} from './grammar-bank.js';
import {scopeBank} from './practice.js';
import {lessonContent} from './lesson-content.js';
import {lessons} from './lessons.js';
import {targetsFor} from './api/generate-practice.js';
test('all 108 grade/term/unit positions have explicit source or pending status',()=>{
 const all=curriculumCoverage();assert.equal(all.length,108);
 assert.equal(all.filter(x=>x.status==='source-backed-unit').length,29);
 for(const c of all){
  assert.equal(c.teacherApproved,false);
  assert.equal(c.lessonMapping,'pending');
  if(c.status==='source-backed-unit'){
   assert.match(c.source.url,/^https:\/\/storage\.gps\.com\.eg\/qrs\/pdf\//);
   assert.ok(c.ruleIds.length);
   for(const id of c.ruleIds)assert.ok(ruleInformation(id),id);
  }else assert.equal(c.ruleIds.length,0);
 }
});
test('no old, unverified, cross-grade or cross-term grammar leaks to the practice bank',()=>{
 for(const c of curriculumCoverage()){
  const items=scopeBank(c.grade,c.term,c.unit,'grammar');
  assert.equal(items.length>0,c.ruleIds.length>0);
  for(const q of items){
   assert.equal(q.grade,c.grade);assert.equal(q.term,c.term);assert.equal(q.unit,c.unit);
   assert.ok(c.ruleIds.includes(q.ruleId),q.id);assert.equal(q.scope,'unit');
   assert.equal(q.source.url,c.source.url);assert.match(q.id,/^moasser-v1-/);
   assert.equal(q.teacherApproved,false);
   if(q.type==='choice'){assert.equal(q.options.length,3);assert.equal(new Set(q.options).size,3);assert.ok(q.options.includes(q.answer))}
   if(q.type==='typing')assert.ok(q.cue,q.id);
  }
 }
 assert.deepEqual(unitCurriculum(6,1,1).ruleIds,['present-full']);
 assert.deepEqual(unitCurriculum(5,1,3).ruleIds,['past-full']);
 assert.deepEqual(unitCurriculum(7,1,2).ruleIds,['can','continuous']);
 assert.deepEqual(unitCurriculum(9,1,2).ruleIds,['conditional-3']);
 assert.deepEqual(targetsFor(9,1,'grammar'),[]);
});
test('unit evidence never becomes an invented lesson-level grammar or conjugation',()=>{
 for(let g=1;g<=9;g++)for(let u=1;u<=6;u++)for(const l of lessons(g,u)){
  const c=lessonContent(g,u,l.n);
  assert.equal(c.hasGrammar,false);assert.equal(c.grammar,null);
  assert.equal(c.verbFormLevel,1);assert.equal(c.grammarExercises.length,0);
  assert.ok(c.exercises.every(q=>q.track!=='grammar'&&!q.id.endsWith('-participle')&&!q.id.endsWith('-hard-verb-context')&&!q.id.endsWith('-past')));
 }
});
test('original focused rule questions and difficulty variants stay linked',()=>{
 const bank=generatedGrammar(9,1);
 assert.ok(bank.length>=18);
 assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
 assert.ok(bank.every(q=>q.word.includes('___')&&q.explanation&&q.source));
 const practice=scopeBank(9,1,1,'grammar');
 assert.equal(practice.length,bank.length*3);
 assert.ok([0,1,2].every(level=>practice.some(q=>q.level===level)));
});
