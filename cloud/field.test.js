import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {books,storybook} from './storybook.js'
import {locker,balance} from './journey.js'
import {recommend} from './community.js'
import {scopeBank} from './practice.js'
test('both books require comprehension, save unique endings and have audio',async()=>{
 const state={},node={}
 let saves=0
 storybook(node,state,()=>saves++,()=>'',9)
 const click=dataset=>node.onclick({target:{closest:()=>({dataset,hasAttribute:()=>false})}})
 for(const [book,answers] of [[0,[0,1,1,0]],[1,[0,0,1,0]]]){
  for(let i=0;i<4;i++){
   await click({book});await click({path:Math.floor(i/2)});await click({path:i%2});await click({path:1-answers[i]})
   assert.match(node.innerHTML,/اقرأ الجملة/)
   await click({path:answers[i]})
   assert.ok(node.innerHTML.includes(books[book][2][Math.floor(i/2)][2][i%2][4]))
  }
 }
 assert.equal(state.endings.length,8)
 assert.equal(saves,8)
 for(let i=0;i<52;i++)assert.ok(readFileSync('tales/'+String(i).padStart(3,'0')+'.mp3').length>1000)
})
test('reward can be equipped again without charging twice',()=>{
 const s={xp:80}
 locker(s,7);assert.equal(balance(s),8)
 locker(s,5);locker(s,0);locker(s,5)
 assert.equal(balance(s),0);assert.equal(s.gear,5)
})
test('teacher suggestions ignore resolved errors and unmatched questions',()=>{
 const q=scopeBank(9,1,0)[0]
 const x={id:q.id,at:1,ok:false}
 assert.equal(recommend([x],9).unit,q.unit)
 assert.equal(recommend([{...x,at:2,ok:true},x,{id:'unknown',ok:false}],9),undefined)
})
