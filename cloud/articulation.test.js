import test from 'node:test'
import assert from 'node:assert/strict'
import {shapes} from './lips.js'
test('Uneven speech runs respect pauses and separate mouth positions',()=>{
 const input=new Float32Array(400).fill(.2)
 input.fill(0,60,150)
 const frames=shapes(input,400,'oo m')
 assert.equal(frames.length,40)
 assert.ok(frames.slice(0,6).every(x=>x[2]==='round'))
 assert.ok(frames.slice(6,15).every(x=>x[2]==='rest'))
 assert.ok(frames.slice(15).every(x=>x[2]==='seal'))
})
