import {dictionaryCatalog,parseDictionary} from '../dictionary.js';
const cache=new Map(),reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':status===200?'public, max-age=300, s-maxage=3600':'no-store'}});
export async function handler(req,{fetcher=fetch}={}){
 if(req.method!=='GET')return reply(405,{error:'Method not allowed'});
 const word=new URL(req.url).searchParams.get('word')?.toLowerCase().trim();
 if(!word||!dictionaryCatalog().has(word))return reply(400,{error:'اختر كلمة من قاموس المنهج'});
 if(cache.has(word))return reply(200,cache.get(word));
 try{
 const r=await fetcher('https://freedictionaryapi.com/api/v1/entries/en/'+encodeURIComponent(word)+'?translations=true',{signal:AbortSignal.timeout(6500)});
 if(!r.ok)return reply(r.status===404?404:503,{error:'القاموس الإضافي غير متاح الآن'});
 const d=parseDictionary(await r.json(),word);if(!d)return reply(404,{error:'لا توجد تفاصيل إضافية'});
 if(cache.size>=200)cache.delete(cache.keys().next().value);cache.set(word,d);return reply(200,d);
 }catch{return reply(503,{error:'القاموس الإضافي غير متاح الآن'})}
}
export default {fetch:handler};
