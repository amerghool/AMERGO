import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import {examRequest} from './tests.js'

test('all four companion asset aliases and public friends images resolve to local files',async()=>{
 const window={}
 runInNewContext(await readFile('assets.js','utf8'),{window})
 const aliases=window.AMERGO_ASSETS
 for(const key of ['guide','focus','mark','sound','amero','gogo']){
  assert.match(aliases[key],/^\/people\/.+\.svg$/)
  assert.match(await readFile(aliases[key].slice(1),'utf8'),/<svg\b/)
 }
 const page=await readFile('friends.html','utf8')
 for(const [,src] of page.matchAll(/<img[^>]*src="([^"]+)"/g))assert.ok((await readFile(src.slice(1))).length>0)
})
test('exam network and non-JSON errors use clear Arabic retry messages',async()=>{
 const original=globalThis.fetch
 try{
  globalThis.fetch=async()=>{throw new TypeError('Failed to fetch')}
  await assert.rejects(examRequest(async()=> 'fixture',{action:'list'}),/تعذر الاتصال بخدمة الاختبارات/)
  globalThis.fetch=async()=>new Response('<html>Service failure</html>',{status:502})
  await assert.rejects(examRequest(async()=> 'fixture',{action:'list'}),/خدمة الاختبارات غير متاحة مؤقتًا/)
 }finally{globalThis.fetch=original}
})
