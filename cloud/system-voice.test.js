import test from 'node:test'
import assert from 'node:assert/strict'
import {playSystemVoice,stopSystemVoice} from './system-voice.js'

test('cloud fallback uses the signed-in session, never calls the API for guests, and cancels stale playback',async()=>{
 const original={window:globalThis.window,Audio:globalThis.Audio,fetch:globalThis.fetch}
 let requests=0,started
 globalThis.Audio=class {
  constructor(src){this.src=src;this.paused=true}
  async play(){if(!this.src?.startsWith('blob:'))throw Error('recording unavailable');this.paused=false}
  pause(){this.paused=true}
 }
 try{
  delete globalThis.window
  globalThis.fetch=async()=>{requests++;throw Error('guest must not call voice API')}
  assert.equal(await playSystemVoice('guest','en'),'unavailable')
  assert.equal(requests,0)
  globalThis.window={AMERGO_CLOUD:{getToken:async()=> 'session-test'}}
  globalThis.fetch=async(url,options)=>{
   requests++
   assert.equal(url,'/api/voice')
   assert.equal(options.headers.Authorization,'Bearer session-test')
   assert.equal(JSON.parse(options.body).pal,2)
   return new Response(new Uint8Array(64),{headers:{'Content-Type':'audio/mpeg','X-Amergo-Voice':'test-cloud'}})
  }
  assert.equal(await playSystemVoice('أهلًا يا بطل، يلا نتعلم سوا','ar',{pal:2}),'test-cloud')
  assert.equal(await playSystemVoice('أهلًا يا بطل، يلا نتعلم سوا','ar',{pal:2}),'test-cloud')
  assert.equal(requests,1)
  const ready=new Promise(resolve=>{started=resolve})
  globalThis.fetch=async(url,{signal})=>new Promise((resolve,reject)=>{
   signal.addEventListener('abort',()=>reject(new Error('cancelled')),{once:true});started(signal)
  })
  const playing=playSystemVoice('cancel me','en')
  const signal=await ready
  stopSystemVoice()
  assert.equal(signal.aborted,true)
  assert.equal(await playing,'cancelled')
 }finally{
  stopSystemVoice()
  for(const [key,val] of Object.entries(original)){if(val===undefined)delete globalThis[key];else globalThis[key]=val}
 }
})
