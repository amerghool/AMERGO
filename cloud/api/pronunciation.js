import {dictionaryCatalog} from '../dictionary.js';
import {dictionaryRecord} from '../pronunciation.js';
const records=new Map(),pending=new Map();
const json=(status,value)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':status===200?'public, max-age=86400, s-maxage=604800':'no-store'}});
const keyOf=w=>String(w||'').trim().toLowerCase();
// An independent Wiktionary/Commons lookup verifies the exact recording's license.
const wikiHeaders={'User-Agent':'AMERGO/1.0 (https://amergo.vercel.app; educational pronunciation)','Accept':'application/json'};
const trusted=(value,host)=>{try{const u=new URL(value);return u.protocol==='https:'&&u.hostname===host?u.href:null}catch{return null}};
const plain=v=>String(v||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').trim().slice(0,240);
export function englishAudioFiles(wikitext){
 const section=String(wikitext||'').split(/^==English==\s*$/m)[1]?.split(/^==[^=].*?==\s*$/m)[0]||'';
 return [...new Set([...section.matchAll(/\{\{audio\|en\|([^|{}\n]+(?:\.ogg|\.oga|\.mp3|\.wav))(?=\||\}\})/gi)].map(m=>m[1].trim()))].sort((a,b)=>rank(a)-rank(b)).slice(0,3);
}
function rank(name){return /(?:en[-_ ](?:uk|gb)|british)/i.test(name)?0:/(?:en[-_ ]us|american)/i.test(name)?1:2}
async function wikiRecord(word,fetcher){
 const r=await fetcher('https://en.wiktionary.org/w/api.php?'+new URLSearchParams({action:'parse',page:word,prop:'wikitext',format:'json',formatversion:'2'}),{headers:wikiHeaders,signal:AbortSignal.timeout(2000),redirect:'error'});
 if(!r.ok)return null;
 const files=englishAudioFiles((await r.json()).parse?.wikitext);if(!files.length)return null;
 const response=await fetcher('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',titles:files.map(f=>'File:'+f).join('|'),prop:'imageinfo',iiprop:'url|extmetadata',format:'json',formatversion:'2'}),{headers:wikiHeaders,signal:AbortSignal.timeout(2000),redirect:'error'});
 if(!response.ok)return null;
 const pages=(await response.json()).query?.pages||[];
 for(const page of [...pages].sort((a,b)=>rank(a.title||'')-rank(b.title||''))){
  const i=page.imageinfo?.[0],m=i?.extmetadata;if(!i||!m)continue;
  const audio=trusted(i.url,'upload.wikimedia.org'),source=trusted(i.descriptionurl,'commons.wikimedia.org'),license=trusted(m.LicenseUrl?.value,'creativecommons.org'),licenseName=plain(m.LicenseShortName?.value),author=plain(m.Artist?.value);
  if(audio&&source&&license&&licenseName&&author)return {audio,source,license,licenseName,author,ipa:'',accent:rank(page.title)===0?'uk':rank(page.title)===1?'us':'other'};
 }
 return null;
}
async function primaryRecord(word,fetcher){
 const r=await fetcher('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(word),{signal:AbortSignal.timeout(2200),redirect:'error'});
 return r.ok?dictionaryRecord(await r.json()):null;
}
async function getRecord(word,fetcher){
 if(records.has(word))return records.get(word);
 if(pending.has(word))return pending.get(word);
 const task=(async()=>{try{
  const rec=await Promise.any([primaryRecord(word,fetcher),wikiRecord(word,fetcher)].map(p=>p.then(r=>{if(!r)throw Error('No licensed recording');return r})));
  if(records.size>=400)records.delete(records.keys().next().value);records.set(word,rec);return rec;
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
  return new Response(bytes,{headers:{'Content-Type':type.startsWith('audio/')?type:type.startsWith('application/ogg')?'audio/ogg':'audio/mpeg','Cache-Control':'public, max-age=86400, s-maxage=604800'}});
 }catch{return json(502,{error:'Recording temporarily unavailable'})}
}
export default {fetch:handler};
