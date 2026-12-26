import test from 'node:test';import assert from 'node:assert/strict';import {unitsFor,pilotQuestions} from './units.js';import {correct,tracks} from './engine.js';
test('nine reviewed first-term indexes, no invented second-term units, only first unit open',()=>{
 for(let g=1;g<=9;g++){const u=unitsFor(g,1);assert.equal(u.length,6);assert.equal(new Set(u.map(x=>x.title)).size,6);assert.deepEqual(u.map(x=>x.status),['pilot',...Array(5).fill('index_only')]);assert.deepEqual(unitsFor(g,2),[])}
});
test('135 original questions, unique IDs, valid answer options and typed recall for every grade',()=>{
 const ids=new Set();
 for(let g=1;g<=9;g++){for(const t of tracks){const qs=pilotQuestions(g,t.id);assert.equal(qs.length,t.id==='grammar'?3:6);for(const q of qs){assert.ok(!ids.has(q.id));ids.add(q.id);assert.ok(correct(q,q.answer));if(q.type==='choice'){assert.ok(q.options.includes(q.answer));assert.equal(new Set(q.options).size,3)}}if(t.id!=='grammar')assert.equal(qs.filter(q=>q.type==='typing').length,3)}}
 assert.equal(ids.size,135)
});
