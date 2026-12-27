import test from 'node:test'
import assert from 'node:assert/strict'
import {makeMaze,move} from './adventure.js'
test('every maze has a connected legal route, no locked backtracking or free exploration',()=>{
 for(let k=0;k<200;k++){
 const m=makeMaze(),seen=new Set([20])
 for(const i of seen)for(const j of m.links[i]){
 assert.ok(m.links[j].includes(i))
 assert.equal(Math.abs(i%5-j%5)+Math.abs(Math.floor(i/5)-Math.floor(j/5)),1)
 seen.add(j)
 }
 assert.equal(seen.size,25)
 const j=m.links[20][0]
 assert.equal(move(m,4,true),false)
 assert.equal(move(m,j,false),false)
 assert.ok(move(m,j,true));assert.ok(move(m,20,false));assert.equal(m.steps,1)
 }
})
