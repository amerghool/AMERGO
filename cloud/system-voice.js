import {castURL} from './cast.js';
import {motion,stopMotion} from './lips.js';
import {recordedClip} from './recorded-coach.js';

let current=null,sequence=0;
const cache=new Map();
export function systemVoicePlaying(){return !!(current&&!current.paused&&!current.ended)}
export function stopSystemVoice(){stopMotion();sequence++;if(current){current.pause();current=null}}
async function playClip(url,id,text,volume,slow){
 if(!url||typeof Audio!=='function'||id!==sequence)return false;
 const audio=new Audio(url);current=audio;
 audio.volume=Math.max(0,Math.min(1,volume));audio.preservesPitch=true;audio.playbackRate=slow?.76:1;
 try{await audio.play()}catch{if(current===audio)current=null;return false}
 if(id!==sequence){audio.pause();return false}
 try{motion(audio,globalThis.document?.querySelector?.('.arcade[open]')?'.arcade .coach, .arcade .arc-guide':'.rival, .den .my-pal, .playfield .actor, .playfield .game-host, .coach, .go-result',text)}catch{}
 return true;
}
export async function playSystemVoice(text,language,{grade=6,term=1,token=null,volume=.85,pal=null,slow=false}={}){
 stopSystemVoice();const id=sequence;
 if(language==='ar'){
  const bundled=castURL(text,pal);
  if(await playClip(bundled,id,text,volume,slow))return 'elevenlabs-recorded';
  if(id!==sequence)return 'cancelled';
  if(await playClip(recordedClip(text,pal),id,text,volume,slow))return 'elevenlabs-recorded';
 }
 if(id!==sequence)return 'cancelled';
 const key=language+':'+(pal??'default')+':'+text;
 if(token&&typeof Audio==='function')try{
  let {url,provider}=cache.get(key)||{};
  if(!url){const auth=await token();if(id!==sequence)return 'cancelled';if(auth){
   const resp=await fetch('/api/voice',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+auth},body:JSON.stringify({text,language,grade,term,pal}),signal:AbortSignal.timeout(18000)});
   if(resp.ok){const blob=await resp.blob();if(id!==sequence)return 'cancelled';if(blob.size>44&&blob.size<4194304&&/^audio\//.test(blob.type)){url=URL.createObjectURL(blob);if(cache.size>=24){const old=cache.keys().next().value;URL.revokeObjectURL(cache.get(old).url);cache.delete(old)}provider=resp.headers.get('X-Amergo-Voice');cache.set(key,{url,provider})}}
  }}
  if(await playClip(url,id,text,volume,slow))return provider||(language==='ar'?'groq-ar-sa':'groq-en');
  if(url&&id===sequence){URL.revokeObjectURL(url);cache.delete(key)}
 }catch{}
 return id!==sequence?'cancelled':'unavailable';
}
export const voiceLabel=kind=>({'ar-EG-ShakirNeural':'شاكِر · مصري','en-GB-RyanNeural':'Ryan · British English','en-US-GuyNeural':'Guy · American English','elevenlabs-recorded':'تسجيل جاهز','groq-ar-sa':'صوت Groq عربي (سعودي)','groq-en':'صوت Groq إنجليزي',unavailable:'الصوت غير متاح الآن',loading:'جارٍ تجهيز الصوت…'}[kind]||'');
