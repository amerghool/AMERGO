import {dictionaryCatalog} from '../dictionary.js';
import {dictionaryRecord} from '../pronunciation.js';
const records=new Map(),pending=new Map();
const json=(status,value)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':status===200?'public, max-age=86400, s-maxage=604800':'no-store'}});
const keyOf=w=>String(w||'').trim().toLowerCase();
async function getRecord(word,fetcher){
 if(records.has(word))return records.get(word);
 if(pending.has(word))return pending.get(word);
 const task=(async()=>{try{
  const r=await fetcher('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(word),{signal:AbortSignal.timeout(3500),redirect:'error'});
  if(!r.ok)return null;
  const rec=dictionaryRecord(await r.json());if(rec){if(records.size>=400)records.delete(records.keys().next().value);records.set(word,rec)}return rec;
 }catch{return null}finally{pending.delete(word)}})();pending.set(word,task);return task;
}
export async function handler(req,{fetcher=fetch}={}){
 if(req.method!=='GET')return json(405,{error:'Method not allowed'});
 const u=new URL(req.url),word=keyOf(u.searchParams.get('word'));if(!dictionaryCatalog().has(word))return json(400,{error:'Unknown curriculum word'});
 const rec=await getRecord(word,fetcher);if(!rec)return json(404,{error:'No licensed recording'});
 if(u.searchParams.get('audio')!=='1')return json(200,{...rec,audio:'/api/pronunciation?word='+encodeURIComponent(word)+'&audio=1'});
 try{
  const r=await fetcher(rec.audio,{signal:AbortSignal.timeout(4500),redirect:'error'});
  if(!r.ok)return json(502,{error:'Recording temporarily unavailable'});
  const type=r.headers.get('content-type')||'',declared=Number(r.headers.get('content-length')||0);
  if(!/^(audio\/|application\/ogg|application\/octet-stream)/i.test(type)||declared>750000)return json(502,{error:'Invalid audio'});
  const bytes=await r.arrayBuffer();if(bytes.byteLength<100||bytes.byteLength>750000)return json(502,{error:'Invalid audio'});
  return new Response(bytes,{headers:{'Content-Type':type.startsWith('audio/')?type:'audio/mpeg','Cache-Control':'public, max-age=86400, s-maxage=604800'}});
 }catch{return json(502,{error:'Recording temporarily unavailable'})}
}
export default {fetch:handler};
