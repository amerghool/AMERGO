import {castURL} from './cast.js'
import {motion,stopMotion} from './lips.js';
import {recordedClip} from './recorded-coach.js';

let current=null,sequence=0;
const cache=new Map();
export function systemVoicePlaying(){return !!(current&&!current.paused&&!current.ended)}
export function stopSystemVoice(){stopMotion();sequence++;if(current){current.pause();current=null}}
export async function playSystemVoice(text,language,{grade=6,term=1,token=null,volume=.85,pal=null,slow=false}={}){
 stopSystemVoice();const id=sequence;
 if(language==='ar'&&typeof Audio==='function'){
  const path=castURL(text),clip=path||recordedClip(text,pal);
  if(clip)try{current=new Audio(clip);
  current.volume=Math.max(0,Math.min(1,volume));await current.play();if(id===sequence)motion(current,globalThis.document?.querySelector?.('.arcade[open]')?'.arcade .coach, .arcade .arc-guide':'.rival, .den .my-pal, .playfield .actor, .playfield .game-host, .coach, .go-result',text);return id===sequence?'elevenlabs-recorded':'cancelled'}catch{if(id!==sequence)return 'cancelled';}
 }
 const key=language+':'+text;
 if(token&&typeof Audio==='function'){
  try{
   let {url,provider}=cache.get(key)||{};
   if(!url){const auth=await token();if(id!==sequence)return 'cancelled';if(auth){
    const resp=await fetch('/api/voice',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+auth},body:JSON.stringify({text,language,grade,term}),signal:AbortSignal.timeout(18000)});
    if(resp.ok){const blob=await resp.blob();if(blob.size>44&&blob.size<4194304){url=URL.createObjectURL(blob);if(cache.size>=24){const old=cache.keys().next().value;URL.revokeObjectURL(cache.get(old).url);cache.delete(old)}provider=resp.headers?.get('X-Amergo-Voice');cache.set(key,{url,provider})}}
   }}
   if(id!==sequence)return 'cancelled';
   if(url){current=new Audio(url);current.preservesPitch=true;current.playbackRate=slow?.76:1;current.volume=Math.max(0,Math.min(1,volume));await current.play();if(id===sequence)motion(current,globalThis.document?.querySelector?.('.arcade[open]')?'.arcade .coach, .arcade .arc-guide':'.rival, .den .my-pal, .playfield .actor, .playfield .game-host, .coach, .go-result',text);return id===sequence?(provider||(language==='ar'?'groq-ar-sa':'groq-en')):'cancelled'}
  }catch{}
 }
 if(id!==sequence)return 'cancelled';
 return 'unavailable';
}
export const voiceLabel=kind=>({'ar-EG-ShakirNeural':'شاكِر · مصري','en-GB-RyanNeural':'Ryan · British English','elevenlabs-recorded':'تسجيل ElevenLabs','groq-ar-sa':'صوت Groq عربي (سعودي)','groq-en':'صوت Groq إنجليزي',unavailable:'الصوت غير متاح الآن',loading:'جارٍ تجهيز الصوت…'}[kind]||'');
