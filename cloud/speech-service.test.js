import test from 'node:test'
import assert from 'node:assert/strict'
import {azureVoice} from './server/azure.js'
import {handler} from './api/study-chat.js'
const env={AZURE_SPEECH_KEY:'test',AZURE_SPEECH_REGION:'eastus',AMERGO_ENABLE_VOICE:'true',AMERGO_AI_ENABLED:'true',GROQ_API_KEY:'fake'}
test('hosted speech escapes markup and never forwards keys to malformed regions',async()=>{
 assert.equal(await azureVoice('hi','en',{...env,AZURE_SPEECH_REGION:'x.invalid'},assert.fail),null)
 for(const language of ['ar','en']){
  let calls=0
  const r=await azureVoice('A&B <break/>',language,env,async(url,opts)=>{
   calls++;assert.equal(url,'https://eastus.tts.speech.microsoft.com/cognitiveservices/v1')
   assert.match(opts.body,/A&amp;B &lt;break\/&gt;/)
   return new Response('ID3'+'a'.repeat(200),{headers:{'Content-Type':'audio/mpeg'}})
  })
  assert.equal(calls,1);assert.equal(r.voice,language==='ar'?'ar-EG-ShakirNeural':'en-GB-RyanNeural')
 }
})
test('retry speaks the same reply without asking the model again, rejects edits',async()=>{
 let chats=0,up=false
 const clientFactory=()=>({auth:{getUser:async()=>({data:{user:{id:'learner',email_confirmed_at:'yes'}}})},rpc:async()=>({data:true})})
 const fetcher=async url=>{
  if(url.includes('/chat/completions')){chats++;return Response.json({choices:[{message:{content:'أهلًا'}}]})}
  if(!up)return new Response(null,{status:503})
  return new Response('ID3'+'b'.repeat(150),{headers:{'Content-Type':'audio/mpeg'}})
 }
 const send=input=>handler(new Request('https://example.org',{method:'POST',headers:{authorization:'Bearer test'},body:JSON.stringify({consent:true,grade:7,pal:5,messages:[{role:'user',content:'hi'}],...input})}),{env,fetcher,clientFactory})
 const first=await (await send({})).json()
 assert.ok(first.retry);up=true
 assert.equal((await send({reply:'different',retry:first.retry})).status,403)
 const second=await (await send({reply:first.text,retry:first.retry})).json()
 assert.equal(second.voice,'ar-EG-ShakirNeural');assert.equal(second.text,first.text);assert.equal(chats,1)
})
