import test from 'node:test';
import assert from 'node:assert/strict';
import {voiceProfile} from './server/voice-profile.js';
import {edgeReply} from './server/edge.js';
import {handler as chat} from './api/study-chat.js';
import {handler as voice} from './api/voice.js';
import {castLine,castURL} from './cast.js';
import {approvedSpeech} from './voice-catalog.js';
import {playSystemVoice,stopSystemVoice} from './system-voice.js';
import {recordedPhrases} from './coach.js';
const env={GROQ_API_KEY:'test',AMERGO_AI_ENABLED:'true',AMERGO_ENABLE_VOICE:'true'};
const clientFactory=()=>({auth:{getUser:async()=>({data:{user:{id:'test',email_confirmed_at:'yes'}}})},rpc:async()=>({data:true})});
const make=(url,body)=>new Request('https://example.invalid'+url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer mock'},body:JSON.stringify(body)});
const wav=()=>{const bytes=new Uint8Array(64);bytes.set([82,73,70,70]);return new Response(bytes)};
test('six visual roles use specific stable voices in both languages',()=>{
 for(const lang of ['ar','en'])assert.equal(new Set([0,1,2,3,4,5].map(i=>voiceProfile(i)[lang])).size,6)
 assert.equal(new Set([0,1,2,3,4,5].map(i=>voiceProfile(i).pitch)).size,6);
});
test('signed Egyptian voice receives only fixed prosody presets',async()=>{
 const results=[];
 for(const pal of [0,2,3])await edgeReply('أهلًا',{...env,AMERGO_EDGE_TTS:'true',VERCEL_PROJECT_PRODUCTION_URL:'example.org'},async(url,opt)=>{const b=JSON.parse(opt.body);assert.equal(b.voice,'ar-EG-ShakirNeural');assert.equal(b.rate,voiceProfile(pal).rate);assert.equal(opt.headers['x-signature'].length,64);results.push(b.pitch);return new Response(new Uint8Array(256),{headers:{'Content-Type':'audio/mpeg'}})},pal);
 assert.equal(new Set(results).size,3);
});
test('chat and fixed narration select the same male voice for each character',async()=>{
 for(const pal of [0,2,3]){
  const getVoice=async(url,opt)=>{assert.match(url,/audio\/speech$/);assert.equal(JSON.parse(opt.body).voice,voiceProfile(pal).ar);return wav()};
  const r=await chat(make('/api/study-chat',{consent:true,grade:8,pal,messages:[{role:'user',content:'أنت مين؟'}]}),{env,clientFactory,fetcher:getVoice});assert.equal(r.status,200);assert.equal((await r.json()).voice,voiceProfile(pal).ar);
  const text=castLine(pal,'start');assert.ok(castURL(text,pal));assert.ok(approvedSpeech({text,language:'ar'}));
  const a=await voice(make('/api/voice',{text,language:'ar',pal}),{env,clientFactory,fetcher:getVoice});assert.equal(a.status,200);
 }
});
test('a late playback cannot restart after cancellation',async()=>{
 const original=globalThis.Audio;let resolve,old;
 try{globalThis.Audio=class{constructor(){old=this}play(){this.paused=false;return new Promise(r=>resolve=r)}pause(){this.paused=true}};const promise=playSystemVoice(recordedPhrases.correct[0],'ar');await new Promise(r=>setImmediate(r));stopSystemVoice();resolve();assert.equal(await promise,'cancelled');assert.equal(old.paused,true)}finally{globalThis.Audio=original;stopSystemVoice()}
});
test('present perfect hint is deterministic and narrates the actual clue',async()=>{
 const r=await chat(make('/api/study-chat',{consent:true,grade:9,pal:2,hint:true,quickHint:true,readAloud:true,messages:[{role:'user',content:JSON.stringify({skill:'grammar',exercise:'She has ___ her confidence this year.',format:'choice'})}]}),{env,clientFactory,fetcher:async(url,opt)=>{assert.match(url,/audio\/speech$/);assert.match(JSON.parse(opt.body).input,/التصريف الثالث/);return wav()}})
 const d=await r.json();assert.equal(r.status,200);assert.match(d.text,/التصريف الثالث/);assert.ok(d.audio);assert.equal(d.voice,'sultan')
})
