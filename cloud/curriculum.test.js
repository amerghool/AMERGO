import test from 'node:test';import assert from 'node:assert/strict';import {curriculum,officialBook} from './curriculum.js';
test('18 grade-term records, nine official term-one source links, no speculative term-two links',()=>{
 assert.equal(curriculum.length,18);
 for(let g=1;g<=9;g++){let first=officialBook(g,1),second=officialBook(g,2);assert.equal(first.sourceStatus,'listed_by_ministry');assert.ok(first.officialBookUrl.startsWith('https://elearnningcontent.blob.core.windows.net/'));assert.equal(second.officialBookUrl,null);assert.equal(second.sourceStatus,'not_listed_at_review');assert.equal(first.contentStatus,'unit_index_reviewed')}
 assert.equal(officialBook(10,1),null);
});

import {unitsFor} from './units.js'
import {lessons} from './lessons.js'
import {lessonContent} from './lesson-content.js'
import {scopeBank} from './practice.js'
test('grade and term routing is consistent for every official unit and lesson; foundational drills are age-gated',()=>{
 let lessonCount=0
 for(let g=1;g<=9;g++){
  const book=officialBook(g,1),stage=g<=6?'Primary':'Prepratory',n=g<=6?g:g-6
  assert.ok(book.officialBookUrl.includes('/'+stage+'/'+stage+n+'/Term1/'),book.officialBookUrl)
  assert.equal(unitsFor(g,1).length,6)
  assert.equal(unitsFor(g,2).length,0)
  assert.ok(scopeBank(g,2,0).every(q=>q.unit===0))
  for(const u of unitsFor(g,1))for(const lesson of lessons(g,u.number)){
   lessonCount++
   const c=lessonContent(g,u.number,lesson.n)
   assert.equal(c.lesson.title,lesson.title)
   assert.ok(c.words.length&&c.exercises.length)
   assert.ok(c.exercises.every(q=>q.unit===u.number&&q.id.startsWith('g'+g+'-t1-u'+u.number+'-')),g+' '+u.number+' '+lesson.n)
   if(g<=2)assert.ok(c.verbFormLevel===1&&c.exercises.every(q=>!/-past$|-participle$|-hard-/.test(q.id)))
   if(g<=5)assert.ok(c.verbFormLevel<=2)
  }
 }
 assert.equal(lessonCount,257)
})
