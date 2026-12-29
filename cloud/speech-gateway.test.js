import test from 'node:test'
import assert from 'node:assert/strict'
import {synthesizeSpeech,cachedSpeech} from './server/speech.js'
const env={AMERGO_ENABLE_VOICE:'true',GROQ_API_KEY:'test'}
const wave=()=>new Response('RIFF'+'a'.repeat(68))
test('approved clips reuse audio without upstream calls; arbitrary tutor replies do not cache',async()=>{
 let calls=0
 const fetcher=async()=>{calls++;return wave()}
 const fixed='فكّر في زمن الجملة قبل الاختيار.'
 const a=await synthesizeSpeech(fixed,'ar',3,env,fetcher,{approved:true})
 const b=await synthesizeSpeech(fixed,'ar',3,env,fetcher,{approved:true})
 assert.equal(a,b);assert.equal(calls,1)
 const personalized='A private tutor answer for this turn.'
 await synthesizeSpeech(personalized,'en',0,env,fetcher)
 assert.equal(cachedSpeech(personalized,'en',0,env),undefined)
 assert.equal(calls,2)
})
test('provider errors do not produce fake audio or use a hidden external fallback',async()=>{
 const calls=[]
 const result=await synthesizeSpeech('Hello','en',0,{...env,VERCEL_ENV:'production'},async url=>{calls.push(url);return new Response('',{status:403})})
 assert.equal(result,null);assert.deepEqual(calls,['https://api.groq.com/openai/v1/audio/speech'])
})
