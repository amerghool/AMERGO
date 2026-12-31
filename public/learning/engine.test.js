import test from 'node:test';import assert from 'node:assert/strict';import {tier,questions,tracks,correct,fresh,applyAttempt,dueQuestions,mastery,shuffled} from './engine.js';
test('nine grades, three age bands and three complete practice categories',()=>{for(let g=1;g<=9;g++)for(let t of tracks){let a=questions(g,t.id);if(t.id==='grammar'&&[1,2,4,8].includes(g)){assert.equal(a.length,0);continue}assert.ok(a.length>=3);assert.equal(new Set(a.map(q=>q.id)).size,a.length);for(let q of a)assert.ok(correct(q,q.answer));}assert.equal(tier(1),'little');assert.equal(tier(6),'junior');assert.equal(tier(9),'advanced')});
test('grading, XP cannot be collected twice for the same item',()=>{let q=questions(7,'words')[0];let x=applyAttempt(fresh(),q,false,1000);assert.equal(x.xp,0);x=applyAttempt(x,q,true,2000);assert.equal(x.xp,10);x=applyAttempt(x,q,true,3000);assert.equal(x.xp,10);assert.equal(mastery(x.attempts,'words'),100)});
test('review schedule reschedules incorrect answer and excludes undued items',()=>{let q=questions(1,'words')[0];let s=applyAttempt(fresh(),q,false,0);assert.equal(dueQuestions(s,1,1).length,0);assert.equal(dueQuestions(s,1,600000).length,1);assert.equal(dueQuestions(s,9,600000).length,0)});
test('all choices contain a correct answer and letter games are solvable',()=>{for(let g=1;g<=9;g++)for(let t of tracks)for(let q of questions(g,t.id)){if(q.options)assert.ok(q.options.includes(q.answer));if(q.letters)assert.equal([...q.letters].sort().join(''),[...q.answer].sort().join(''));}assert.deepEqual(shuffled([1,2,3],8),shuffled([1,2,3],8))});
test('partial mastery uses the complete category denominator',()=>{let qs=questions(7,'words');let x=applyAttempt(fresh(),qs[0],true,1000);assert.equal(mastery(x.attempts,'words',qs.length),Math.round(100/qs.length))});

test('awarded points survive the recent history limit and a later miss',()=>{
 const q=questions(7,'words')[0];
 let state=applyAttempt(fresh(),q,true);
 for(let i=0;i<501;i++)state=applyAttempt(state,{id:'other',track:'words'},false);
 state=applyAttempt(state,q,false);
 assert.equal(applyAttempt(state,q,true).xp,10);
});
