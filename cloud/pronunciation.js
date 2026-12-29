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
const bundled=new Map([
 ['achieve',['En-us-achieve.ogg','us','Dvortygirl','3.0']],
 ['identity',['EN-AU_ck1_identity.ogg','au','Commander Keane','4.0']]
])
const cache=new Map(),inflight=new Map(),preloaded=new Map();
const keyOf=w=>String(w||'').trim().toLowerCase();
export function cachedPronunciation(word){const entry=cache.get(keyOf(word));return entry&&entry.until>Date.now()?entry.value:undefined}
export async function lookupPronunciation(word,fetcher=fetch){
 if(!/^[A-Za-z][A-Za-z '-]{0,59}$/.test(word))return null;
 const key=keyOf(word),known=cachedPronunciation(key);
 if(bundled.has(key)&&fetcher===globalThis.fetch){
  const [file,accent,author,version]=bundled.get(key)
  return {audio:'/words/'+key+'.ogg',source:'https://commons.wikimedia.org/wiki/File:'+file,accent,author,license:'https://creativecommons.org/licenses/by-sa/'+version+'/',licenseName:'CC BY-SA '+version}
 }
 if(known!==undefined)return known;if(inflight.has(key))return inflight.get(key);
 const request=(async()=>{let rec=null;try{
  const r=await fetcher('/api/pronunciation?word='+encodeURIComponent(key),{signal:AbortSignal.timeout(4700)});if(r.ok){const d=await r.json(),expected='/api/pronunciation?word='+encodeURIComponent(key)+'&audio=1';if(d.audio===expected&&safeURL(d.source,'commons.wikimedia.org')&&safeURL(d.license,'creativecommons.org'))rec=d}
 }catch{}finally{if(cache.size>=300)cache.delete(cache.keys().next().value);cache.set(key,{value:rec,until:Date.now()+(rec?86400000:120000)});inflight.delete(key)}return rec})();
 inflight.set(key,request);return request;
}

// Only public, attributed dictionary recordings. Never persist student or AI audio.
const pendingAudio=new Map()
async function prepareRecording(rec){
 const key=rec.audio
 if(preloaded.has(key))return preloaded.get(key)
 if(pendingAudio.has(key))return pendingAudio.get(key)
 const work=(async()=>{
  let db,hit
  try{db=await globalThis.caches?.open('amergo-words-v1');hit=await db?.match(key)}catch{}
  const response=hit||await fetch(key,{credentials:'omit',signal:AbortSignal.timeout(4000)})
  if(response.status!==200||!response.headers.get('content-type')?.startsWith('audio/'))throw Error('audio')
  const file=await response.blob()
  if(!file.size||file.size>1600000)throw Error('size')
  if(!hit&&db)try{
   await db.put(key,new Response(file))
   const keys=await db.keys()
   await Promise.all(keys.slice(0,Math.max(0,keys.length-80)).map(k=>db.delete(k)))
  }catch{}
  if(preloaded.size>=16){
   const first=preloaded.keys().next().value
   URL.revokeObjectURL(preloaded.get(first));preloaded.delete(first)
  }
  const url=URL.createObjectURL(file)
  preloaded.set(key,url)
  return url
 })()
 pendingAudio.set(key,work)
 try{return await work}finally{pendingAudio.delete(key)}
}
export async function preloadPronunciations(words){
 const unique=[...new Set(words.filter(w=>typeof w==='string'&&/^[A-Za-z][A-Za-z '-]{0,59}$/.test(w)))].slice(0,8)
 for(let i=0;i<unique.length;i+=3)await Promise.all(unique.slice(i,i+3).map(async w=>{
  const r=await lookupPronunciation(w)
  if(r&&typeof Audio==='function')await prepareRecording(r).catch(()=>{})
 }))
}
export function recordingPlayer(rec,volume=.85,slow=false){
 const a=new Audio(preloaded.get(rec.audio)||rec.audio)
 a.volume=Math.max(0,Math.min(1,volume))
 a.preservesPitch=true
 a.playbackRate=slow?0.76:1
 return a
}
