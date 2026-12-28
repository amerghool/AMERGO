import test from 'node:test'
import assert from 'node:assert/strict'
import {shapes} from './lips.js'
test('speech shapes skip silence and pause between words',()=>{
 const s=new Float32Array(8000)
 s.fill(.2,0,2000);s.fill(.2,6000)
 const f=shapes(s,8000,'بو')
 assert.equal(f.length,40)
 assert.equal(f[0][2],'seal')
 assert.ok(f.slice(10,30).every(([a,b,c])=>a===1&&!b&&c==='rest'))
 assert.equal(f.at(-1)[2],'round')
})
test('different articulation targets for Arabic and English',()=>{
 const s=new Float32Array(8000).fill(.18)
 for(const pair of [['ف','v'],['ث','th'],['ي','ee'],['ب','p'],['و','oo']])assert.deepEqual(...pair.map(t=>shapes(s,8000,t)[0]))
 assert.ok(shapes(s,8000,'و')[0][1]<0)
 assert.ok(shapes(s,8000,'ي')[0][1]>0)
})
