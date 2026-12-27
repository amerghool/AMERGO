import {motion,stopMotion} from './lips.js';
import {recordedClip} from './recorded-coach.js';
import {deviceVoice,speakCoach} from './pronunciation.js';
let current=null,sequence=0;
const cache=new Map();
export function systemVoicePlaying(){return !!(current&&!current.paused&&!current.ended)||!!globalThis.speechSynthesis?.speaking}
export function stopSystemVoice(){stopMotion();sequence++;if(current){current.pause();current=null}globalThis.speechSynthesis?.cancel()}
export async function playSystemVoice(text,language,{grade=6,term=1,token=null,preferEgyptian=true,volume=.85,pal=null}={}){
 stopSystemVoice();const id=sequence;
 if(language==='ar'&&typeof Audio==='function'){
  const clip=recordedClip(text,pal);
  if(clip)try{current=new Audio(clip);
  if(Number.isInteger(pal)&&pal>=0&&pal<6){
   current.preservesPitch=false
   current.playbackRate=[1.12,.94,.87,1.18,1.04,1][pal]
  }
  current.volume=Math.max(0,Math.min(1,volume));await current.play();if(id===sequence)motion(current,globalThis.document?.querySelector?.('.arcade[open]')?'.arcade .coach, .arcade .arc-guide':'.coach');return id===sequence?'elevenlabs-recorded':'cancelled'}catch{if(id!==sequence)return 'cancelled'}
 }
 if(language==='ar'&&preferEgyptian&&deviceVoice(text,'ar-EG',volume))return 'egyptian';
 const key=language+':'+text;
 if(token&&typeof Audio==='function'){
  try{
   let url=cache.get(key);
   if(!url){const auth=await token();if(id!==sequence)return 'cancelled';if(auth){
    const resp=await fetch('/api/voice',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+auth},body:JSON.stringify({text,language,grade,term}),signal:AbortSignal.timeout(18000)});
    if(resp.ok){const blob=await resp.blob();if(blob.size>44&&blob.size<4194304){url=URL.createObjectURL(blob);if(cache.size>=24){const old=cache.keys().next().value;URL.revokeObjectURL(cache.get(old));cache.delete(old)}cache.set(key,url)}}
   }}
   if(id!==sequence)return 'cancelled';
   if(url){current=new Audio(url);current.volume=Math.max(0,Math.min(1,volume));await current.play();if(id===sequence)motion(current,globalThis.document?.querySelector?.('.arcade[open]')?'.arcade .coach, .arcade .arc-guide':'.coach');return id===sequence?(language==='ar'?'groq-ar-sa':'groq-en'):'cancelled'}
  }catch{}
 }
 if(id!==sequence)return 'cancelled';
 return language==='ar'?speakCoach(text,volume):deviceVoice(text,'en-GB',volume)?'device-en':'unavailable';
}
export const voiceLabel=kind=>({'elevenlabs-recorded':'صوت أميرو · ElevenLabs',egyptian:'صوت مصري من الجهاز','groq-ar-sa':'صوت Groq عربي (سعودي)','groq-en':'صوت Groq إنجليزي','device-en':'صوت إنجليزي من الجهاز',arabic:'صوت عربي بديل من الجهاز',unavailable:'الصوت غير متاح الآن',loading:'جارٍ تجهيز الصوت…'}[kind]||'');
