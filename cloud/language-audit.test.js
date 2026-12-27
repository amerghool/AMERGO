import test from 'node:test';
import assert from 'node:assert/strict';
import {scopeBank} from './practice.js';
import {dictionaryCatalog} from './dictionary.js';
test('Both terms: answers, language, listening clues and choice consistency',()=>{
 for(let grade=1;grade<=9;grade++)for(const term of [1,2]){
  for(const q of scopeBank(grade,term,0)){
   assert.ok(q.answer?.trim(),q.id);
   if(q.type==='typing'){
    assert.doesNotMatch(q.answer,/[ء-ي]/,q.id);
    if(q.id.endsWith('-spell')){assert.equal(q.audio,q.answer,q.id);assert.match(q.prompt,/استمع/);assert.notEqual(q.word,q.answer,q.id)}else assert.notEqual(q.audio,q.answer,q.id);
    assert.doesNotMatch(q.prompt,/اختر/,q.id);
   }
   if(q.type==='choice'){
    assert.ok(q.options.includes(q.answer),q.id);
    assert.ok(new Set(q.options).size>=2,q.id);
   }
  }
 }
});
test('Arabic meanings exclude conjugated English verb forms',()=>{
 for(const entry of dictionaryCatalog().values())for(const text of entry.meanings)assert.match(text,/[ء-ي]/);
 assert.ok(!dictionaryCatalog().get('go').meanings.includes('went'));
});
