import {castURL} from './cast.js';
import {motion,stopMotion} from './lips.js';
import {recordedClip} from './recorded-coach.js';
import {playParts} from './play-parts.js';

let current=null,sequence=0,pending=null;
const cache=new Map();
export function systemVoicePlaying(){return !!(current&&!current.paused&&!current.ended)}
export function stopSystemVoice(){stopMotion();sequence++;pending?.abort();pending=null;try{globalThis.speechSynthesis?.cancel()}catch{}if(current){current.onended=null;current.onplaying=null;current.pause();current=null}}
async function playClip(url,id,text,volume,slow){
 if(!url||typeof Audio!=='function'||id!==sequence)return false;
 const audio=new Audio(url);current=audio;
 audio.volume=Math.max(0,Math.min(1,volume));audio.preservesPitch=true;audio.playbackRate=slow?.76:1;
 try{await audio.play()}catch{if(current===audio)current=null;return false}
 if(id!==sequence){audio.pause();return false}
 try{motion(audio,globalThis.document?.querySelector?.('.arcade[open]')?'.arcade .coach, .arcade .arc-guide':'.rival, .den .my-pal, .playfield .actor, .playfield .game-host, .coach, .go-result',text)}catch{}
 return true;
}
// Play only a validated response from the authenticated study endpoint.
export async function playGeneratedVoice(body,{volume=.85}={}){
 if(!body?.audio||typeof Audio!=='function')return false;
 const parts=[body.audio,...(body.continuation||[])];
 if(parts.length>12||parts.some(s=>typeof s!=='string'||s.length>4200000||!/^[A-Za-z0-9+/]+={0,2}$/.test(s)))return false;
 stopSystemVoice();const id=sequence,audio=new Audio();current=audio;audio.volume=Math.max(0,Math.min(1,volume));
 audio.onplaying=()=>{if(id!==sequence){audio.pause();return}try{motion(audio,'.coach',audio.spokenPart||body.text)}catch{}};
 const failed=()=>{if(current===audio){audio.pause();current=null;stopMotion()}};
 try{await playParts(audio,body,failed);if(id!==sequence){audio.pause();return false}return true}catch{failed();return false}
}
export async function playSystemVoice(text,language,{grade=6,term=1,token=globalThis.window?.AMERGO_CLOUD?.getToken,volume=.85,pal=null,slow=false}={}){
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
   const resp=await fetch('/api/voice',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+auth},body:JSON.stringify({text,language,grade,term,pal}),signal:(pending=new AbortController()).signal});
   if(resp.ok){const blob=await resp.blob();if(id!==sequence)return 'cancelled';if(blob.size>44&&blob.size<4194304&&/^audio\//.test(blob.type)){url=URL.createObjectURL(blob);if(cache.size>=24){const old=cache.keys().next().value;URL.revokeObjectURL(cache.get(old).url);cache.delete(old)}provider=resp.headers.get('X-Amergo-Voice');cache.set(key,{url,provider})}}
  }}
  if(await playClip(url,id,text,volume,slow))return provider||(language==='ar'?'groq-ar-sa':'groq-en');
  if(url&&id===sequence){URL.revokeObjectURL(url);cache.delete(key)}
 }catch{}
 if(id!==sequence)return 'cancelled';
 // Fallback: without a cloud token, English words and sentences
 // use the device's own English voice, labelled honestly as such.
 if(language==='en'&&globalThis.speechSynthesis&&globalThis.SpeechSynthesisUtterance){
  try{
   const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=slow?.72:.95;u.volume=Math.max(0,Math.min(1,volume));
   const voices=speechSynthesis.getVoices?.()||[];const v=voices.find(x=>/^en[-_]/i.test(x.lang));if(v)u.voice=v;
   const started=await new Promise(resolve=>{let done=false;const finish=v=>{if(!done){done=true;resolve(v)}};u.onstart=()=>finish(true);u.onerror=()=>finish(false);speechSynthesis.speak(u);setTimeout(()=>finish(speechSynthesis.speaking||speechSynthesis.pending),1200)});
   if(started&&id===sequence)return 'device-en';
  }catch{}
 }
 return id!==sequence?'cancelled':'unavailable';
}
export const voiceLabel=kind=>({'ar-EG-ShakirNeural':'شاكِر · مصري','en-GB-RyanNeural':'Ryan · British English','en-US-GuyNeural':'Guy · American English','elevenlabs-recorded':'تسجيل جاهز','groq-ar-sa':'صوت Groq عربي (سعودي)','groq-en':'صوت Groq إنجليزي','device-en':'صوت الجهاز الإنجليزي',unavailable:'الصوت غير متاح الآن',loading:'جارٍ تجهيز الصوت…'}[kind]||'');
