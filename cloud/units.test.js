import test from 'node:test';import assert from 'node:assert/strict';import {unitsFor,unitQuestions,pilotQuestions} from './units.js';import {correct,tracks} from './engine.js';
test('all 54 first-term units have supplementary practice, no speculative term-two units',()=>{
 for(let g=1;g<=9;g++){const u=unitsFor(g,1);assert.equal(u.length,6);assert.equal(new Set(u.map(x=>x.title)).size,6);assert.ok(u.every(x=>x.status==='practice'));assert.deepEqual(unitsFor(g,2),[])}
});
test('810 original questions, unique IDs, valid choice options and typed recall',()=>{
 const ids=new Set();
 for(let g=1;g<=9;g++)for(let u=1;u<=6;u++)for(const t of tracks){const qs=unitQuestions(g,t.id,u);assert.equal(qs.length,t.id==='grammar'?3:6);for(const q of qs){assert.ok(!ids.has(q.id));ids.add(q.id);assert.ok(correct(q,q.answer));assert.ok(q.explanation);if(q.type==='choice'){assert.ok(q.options.includes(q.answer));assert.equal(new Set(q.options).size,3)}}if(t.id!=='grammar')assert.equal(qs.filter(q=>q.type==='typing').length,3)}
 assert.equal(ids.size,810);assert.deepEqual(pilotQuestions(7,'words'),unitQuestions(7,'words',1));
});
