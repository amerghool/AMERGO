import test from 'node:test'
import assert from 'node:assert/strict'
import {handler} from './api/study-chat.js'
import {passage} from './passages.js'
import {lessons} from './lessons.js'
test('all lessons have answerable short passages',()=>{
 for(let g=1;g<=9;g++)for(let u=1;u<=6;u++)for(const l of lessons(g,u)){
 const qs=passage(g,l);assert.ok(qs.length>=3)
 for(const q of qs){assert.ok(q.script.includes(q.answer));assert.ok(q.options.includes(q.answer));assert.ok(new Set(q.options).size>=3)}
 }
})
test('authenticated audio transcription and five different voices',async()=>{
 const voices=new Set(),env={AMERGO_ENABLE_VOICE:'true',AMERGO_AI_ENABLED:'true',GROQ_API_KEY:'test'}
 const clientFactory=()=>({auth:{getUser:async()=>({data:{user:{email_confirmed_at:true}}})},rpc:async()=>({data:true})})
 const fetcher=async(url,r)=>{
 if(url.endsWith('transcriptions'))return Response.json({text:'hello'})
 if(url.endsWith('speech')){voices.add(JSON.parse(r.body).voice);return new Response('RIFF'+'a'.repeat(48))}
 return Response.json({choices:[{message:{content:'Hello there!'}}]})
 }
 const request=(body,type)=>handler(new Request('https://example.org',{method:'POST',body,headers:{authorization:'Bearer test','content-type':type}}),{clientFactory,env,fetcher})
 assert.equal((await (await request('sample','audio/webm')).json()).text,'hello')
 for(let pal=0;pal<5;pal++){
 const r=await request(JSON.stringify({grade:7,consent:true,pal,messages:[{role:'user',content:'Hello'}]}),'application/json')
 assert.ok((await r.json()).audio)
 }
 assert.equal(voices.size,5)
})
