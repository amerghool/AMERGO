// Free Dictionary API exposes licensed Wiktionary/Commons pronunciation recordings.
const safeURL=(v,host)=>{try{const u=new URL(v);return u.protocol==='https:'&&u.hostname===host?u.href:null}catch{return null}};
export function dictionaryRecord(entries,accent='uk'){
 const files=Array.isArray(entries)?entries.flatMap(e=>(e.phonetics||[]).map(p=>({...p,word:e.word}))):[];
 const valid=files.flatMap(p=>{
  const audio=safeURL(p.audio,'api.dictionaryapi.dev')||safeURL(p.audio,'upload.wikimedia.org'),source=safeURL(p.sourceUrl,'commons.wikimedia.org'),license=safeURL(p.license?.url,'creativecommons.org');
  if(!audio||!source||!license||!p.license?.name)return [];
  return [{audio,source,license,licenseName:p.license.name,ipa:p.text||'',accent:/-uk\./i.test(audio)?'uk':/-us\./i.test(audio)?'us':/-au\./i.test(audio)?'au':'other'}]
 });
 return valid.find(p=>p.accent===accent)||valid.find(p=>p.accent==='uk')||valid.find(p=>p.accent==='us')||valid[0]||null;
}
// Keep positive and short negative results; prefetch only known curriculum words.
const cache=new Map(),inflight=new Map(),preloaded=new Map();
const keyOf=w=>String(w||'').trim().toLowerCase();
export function cachedPronunciation(word){const entry=cache.get(keyOf(word));return entry&&entry.until>Date.now()?entry.value:undefined}
export async function lookupPronunciation(word,fetcher=fetch){
 if(!/^[A-Za-z][A-Za-z '-]{0,59}$/.test(word))return null;
 const key=keyOf(word),known=cachedPronunciation(key);if(known!==undefined)return known;if(inflight.has(key))return inflight.get(key);
 const request=(async()=>{let rec=null;try{
  const r=await fetcher('/api/pronunciation?word='+encodeURIComponent(key),{signal:AbortSignal.timeout(4700)});if(r.ok){const d=await r.json(),expected='/api/pronunciation?word='+encodeURIComponent(key)+'&audio=1';if(d.audio===expected&&safeURL(d.source,'commons.wikimedia.org')&&safeURL(d.license,'creativecommons.org'))rec=d}
 }catch{}finally{if(cache.size>=300)cache.delete(cache.keys().next().value);cache.set(key,{value:rec,until:Date.now()+(rec?86400000:120000)});inflight.delete(key)}return rec})();
 inflight.set(key,request);return request;
}
export async function preloadPronunciations(words){
 const unique=[...new Set(words.filter(w=>typeof w==='string'&&/^[A-Za-z][A-Za-z '-]{0,59}$/.test(w)))].slice(0,8);
 for(let i=0;i<unique.length;i+=3)await Promise.all(unique.slice(i,i+3).map(async w=>{const r=await lookupPronunciation(w);if(r&&typeof Audio==='function'&&!preloaded.has(r.audio)){if(preloaded.size>=12){const k=preloaded.keys().next().value;preloaded.get(k)?.pause();preloaded.delete(k)}const a=new Audio(r.audio);a.preload='auto';a.load();preloaded.set(r.audio,a)}}));
}
export function recordingPlayer(rec,volume=.85){const a=preloaded.get(rec.audio)||new Audio(rec.audio);preloaded.delete(rec.audio);a.volume=Math.max(0,Math.min(1,volume));return a}
export function deviceVoice(word,lang='en-GB',volume=.85){
 if(!globalThis.speechSynthesis||!globalThis.SpeechSynthesisUtterance)return false;
 const voices=speechSynthesis.getVoices(),voice=voices.find(x=>x.lang.toLowerCase()===lang.toLowerCase());
 if(lang==='ar-EG'&&!voice)return false;
 const u=new SpeechSynthesisUtterance(word);u.lang=lang;if(voice)u.voice=voice;u.rate=.85;u.volume=Math.max(0,Math.min(1,volume));speechSynthesis.cancel();speechSynthesis.speak(u);return true;
}
export function speakCoach(text,volume=.85){
 if(deviceVoice(text,'ar-EG',volume))return 'egyptian';
 if(!globalThis.speechSynthesis||!globalThis.SpeechSynthesisUtterance)return 'unavailable';
 const voice=speechSynthesis.getVoices().find(v=>/^ar(?:-|_)/i.test(v.lang));
 if(!voice)return 'unavailable';
 const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=.88;u.volume=Math.max(0,Math.min(1,volume));speechSynthesis.cancel();speechSynthesis.speak(u);return 'arabic';
}
