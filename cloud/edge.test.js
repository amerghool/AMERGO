import test from 'node:test'
import assert from 'node:assert/strict'
import {edgeReply} from './server/edge.js'
test('Arabic assistant replies use signed POST and fall back on service errors',async()=>{
 const env={VERCEL_PROJECT_PRODUCTION_URL:'example.org',GROQ_API_KEY:'test',AMERGO_ENABLE_VOICE:'true'}
 let called=false
 assert.equal(await edgeReply("hello",env,async()=>{called=true}),null)
 assert.equal(called,false)
 env.AMERGO_EDGE_TTS="true"
 const result=await edgeReply('أهلاً',env,async(url,r)=>{
 assert.equal(url,'https://example.org/api/speak');assert.equal(r.method,'POST')
 assert.equal(r.headers['x-signature'].length,64)
 assert.equal(JSON.parse(r.body).voice,'ar-EG-ShakirNeural')
 return new Response(new Uint8Array(256),{headers:{'Content-Type':'audio/mpeg'}})
 })
 assert.equal(result.mime,'audio/mpeg')
 assert.equal(await edgeReply('hello',env,async()=>new Response('',{status:502})),null)
})
