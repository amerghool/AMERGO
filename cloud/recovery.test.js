import test from 'node:test'
import assert from 'node:assert/strict'
import {searchWords,localAnswer} from './local-help.js'
import {dictionaryCatalog} from './dictionary.js'
import {handler} from './api/study-chat.js'
test('local search, typo suggestions and short learning replies',()=>{
 const rows=[...dictionaryCatalog().values()]
 assert.equal(searchWords(rows,'identty')[0].word,'identity')
 assert.equal(searchWords(rows,'سَيَّارَة')[0].word,'car')
 assert.match(localAnswer('يعني إيه identity؟'),/هوية/)
 assert.equal(localAnswer('random input here'),'')
})
test('temporary upstream outage retries a smaller model, preserving auth and quota',async()=>{
 const models=[]
 const result=await handler(new Request('https://example.org/api/study-chat',{method:'POST',headers:{authorization:'Bearer local','content-type':'application/json'},body:JSON.stringify({grade:7,consent:true,mode:'explain',messages:[{role:'user',content:'Explain the simple past'}]})}),{
 env:{GROQ_API_KEY:'test',AMERGO_AI_ENABLED:'true'},
 clientFactory:()=>({auth:{getUser:async()=>({data:{user:{id:'test',email_confirmed_at:'yes'}}})},rpc:async()=>({data:true})}),
 fetcher:async(url,req)=>{models.push(JSON.parse(req.body).model);return models.length===1?new Response('',{status:503}):Response.json({choices:[{message:{content:'I played yesterday.'}}]})}})
 assert.equal((await result.json()).text,'I played yesterday.')
 assert.equal(models[1],'openai/gpt-oss-20b')
})
