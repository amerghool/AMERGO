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
const cache=new Map();
export async function lookupPronunciation(word,fetcher=fetch){
 if(!/^[A-Za-z][A-Za-z '-]{0,59}$/.test(word))return null;
 const key=word.toLowerCase().trim();if(cache.has(key))return cache.get(key);
 try{const r=await fetcher('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(key),{signal:AbortSignal.timeout(6000)});if(!r.ok)return null;const rec=dictionaryRecord(await r.json());if(rec)cache.set(key,rec);return rec}catch{return null}
}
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
