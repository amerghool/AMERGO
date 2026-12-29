// Amergo's cloud speech gateway: no device speech, no arbitrary shared cache.
// Only caller-approved fixed content may use the in-memory bounded audio cache.
import {azureVoice,azureReady} from './azure.js'
import {edgeReply} from './edge.js'
import {voiceProfile} from './voice-profile.js'
import {providerRequest} from './tutor-core.js'
import {phrases} from './phrases.js'

const cache=new Map()
const maxBytes=12*1024*1024
let cacheBytes=0
const sizeOf=result=>result.parts.reduce((n,b)=>n+b.length,0)
function cacheKey(text,language,pal,env){
 return JSON.stringify([language,pal,text,azureReady(env),env.AMERGO_EDGE_TTS==='true',!!env.GROQ_API_KEY])
}
export function cachedSpeech(text,language,pal,env){
 const key=cacheKey(text,language,pal,env),value=cache.get(key)
 if(value){cache.delete(key);cache.set(key,value)}
 return value
}
function remember(text,language,pal,env,value){
 const key=cacheKey(text,language,pal,env),size=sizeOf(value)
 if(size>maxBytes||cache.has(key))return
 while(cache.size>=48||cacheBytes+size>maxBytes){
  const oldest=cache.keys().next().value
  cacheBytes-=sizeOf(cache.get(oldest));cache.delete(oldest)
 }
 cache.set(key,value);cacheBytes+=size
}
const note=(provider,status)=>console.warn('[amergo-speech]',provider,status)
export async function synthesizeSpeech(text,language,pal,env,fetcher,{approved=false}={}){
 if(env.AMERGO_ENABLE_VOICE!=='true'||!text||text.length>1000)return null
 if(approved){const hit=cachedSpeech(text,language,pal,env);if(hit)return hit}
 let result=null
 const azure=await azureVoice(text,language,env,fetcher,pal)
 if(azure)result={provider:'azure',voice:azure.voice,mime:'audio/mpeg',parts:[azure.bytes]}
 else if(azureReady(env))note('azure','unavailable')
 if(!result&&env.AMERGO_EDGE_TTS==='true'){
  const edge=await edgeReply(text,env,fetcher,pal)
  if(edge)result={provider:'edge',voice:edge.voice,mime:'audio/mpeg',parts:[Buffer.from(edge.audio,'base64')]}
  else note('edge','unavailable')
 }
 if(!result&&env.GROQ_API_KEY){
  const voice=voiceProfile(pal)[language],parts=[]
  try{
   const signal=AbortSignal.timeout(9500)
   let size=0
   for(const phrase of phrases(text)){
    const req=providerRequest({action:'speech',language,text:phrase})
    const speech=await fetcher('https://api.groq.com/openai/v1/'+req.path,{
     method:'POST',headers:{...req.headers,Authorization:'Bearer '+env.GROQ_API_KEY},
     body:JSON.stringify({...JSON.parse(req.body),voice}),signal
    })
    if(!speech.ok){
     // Log only a whitelisted diagnostic code, never prompt, API response body or credentials.
     let code='unknown'
     try{
      const e=(await speech.json()).error||{}
      const known=['model_terms_required','model_not_found','invalid_request_error','invalid_value','rate_limit_exceeded','authentication_error','permission_denied','invalid_api_key']
      if(known.includes(e.code))code=e.code
      else if(/terms.*accept|accept.*terms/i.test(String(e.message)))code='model_terms_required'
      else if(/voice/i.test(String(e.message)))code='voice_invalid'
      else if(known.includes(e.type))code=e.type
     }catch{}
     note('groq',speech.status+':'+code);return null
    }
    const wav=Buffer.from(await speech.arrayBuffer());size+=wav.length
    if(size>3000000||wav.length<=44||wav.toString('ascii',0,4)!=='RIFF'){note('groq','invalid-audio');return null}
    parts.push(wav)
   }
   if(parts.length)result={provider:'groq',voice,mime:'audio/wav',parts}
  }catch(error){note('groq',error?.name==='TimeoutError'||error?.name==='AbortError'?'timeout':'request-failed')}
 }
 if(result&&approved)remember(text,language,pal,env,result)
 return result
}
