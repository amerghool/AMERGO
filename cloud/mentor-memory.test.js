import test from 'node:test'
import assert from 'node:assert/strict'
import {learningPlan,duel} from './mentor-memory.js'
const bank=Array.from({length:16},(_,i)=>({id:'q'+i,track:['words','verbs','grammar','listen'][i%4],level:i%3}))
test('memory is isolated, prioritizes mistakes, then due, then corrected questions',()=>{
 const s={attempts:[{id:'q14',ok:false}],cards:{q14:{wins:0},q9:{wins:1,due:1}}}
 let plan=learningPlan(s,bank,10)
 assert.equal(plan.guide,2)
 assert.equal(plan.summaries[2].wrong,1)
 assert.equal(learningPlan({cards:{}},bank).summaries[2].wrong,0)
 s.cards.q14={wins:1,due:20}
 plan=learningPlan(s,bank,10)
 assert.equal(plan.guide,1)
 assert.equal(plan.summaries[2].recovered,1)
 assert.equal(plan.summaries[2].wrong,0)
})
test('boss includes four skills and ten unique questions, no padding for small banks',()=>{
 const plan=learningPlan({cards:{q14:{wins:0}}},bank)
 const items=duel(plan)
 assert.equal(new Set(items.map(q=>q.id)).size,10)
 assert.equal(new Set(items.map(q=>q.track)).size,4)
 assert.ok(items.some(q=>q.id==='q14'))
 assert.equal(duel(learningPlan({cards:{}},bank.slice(0,2))).length,2)
})
test('a rematch changes the draw but preserves priority questions',()=>{
 const plan=learningPlan({cards:{q14:{wins:0}}},bank)
 const a=duel(plan,()=>0),b=duel(plan,()=>.99)
 assert.ok(a.some(q=>q.id==='q14')&&b.some(q=>q.id==='q14'))
 const larger=learningPlan({cards:{}},Array.from({length:60},(_,i)=>({...bank[i%16],id:'item'+i})))
 assert.notDeepEqual(duel(larger,()=>0),duel(larger,()=>.99))
})
