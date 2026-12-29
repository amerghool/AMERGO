import {azureReady} from '../server/azure.js'
import {cachedSpeech,synthesizeSpeech} from '../server/speech.js'
import {createClient} from '@supabase/supabase-js';
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from '../config.js';
import {approvedSpeech} from '../voice-catalog.js';
const reply=(status,error)=>new Response(JSON.stringify({error}),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
export async function handler(req,{env=process.env,fetcher=fetch,clientFactory=createClient}={}){
 if(req.method!=='POST')return reply(405,'Method not allowed');
 const token=req.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];if(!token)return reply(401,'سجل الدخول');
 if(env.AMERGO_AI_ENABLED!=='true'||env.AMERGO_ENABLE_VOICE!=='true'||(!env.GROQ_API_KEY&&!azureReady(env)))return reply(503,'النطق السحابي غير متاح');
 try{
 const raw=await req.text();if(raw.length>1000)return reply(400,'طلب غير صالح');
 const input=JSON.parse(raw),pal=Number.isInteger(input?.pal)&&input.pal>=0&&input.pal<6?input.pal:null;
 const item=approvedSpeech(input);if(!item)return reply(400,'النطق متاح للمحتوى التعليمي المعتمد فقط');
 const client=clientFactory(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:'Bearer '+token}}});
 const {data,error}=await client.auth.getUser(token);if(error||!data?.user?.email_confirmed_at||data.user.is_anonymous)return reply(401,'أكد حسابك');
 let cached=cachedSpeech(item.text,item.language,pal,env)
 if(!cached){
  const quota=await client.rpc('amergo_take_ai_quota');if(quota.error||quota.data!==true)return reply(429,'حد خدمة الصوت مؤقتًا؛ التدريب مستمر');
  cached=await synthesizeSpeech(item.text,item.language,pal,env,fetcher,{approved:true});
 }
 if(!cached||cached.parts.length!==1)return reply(502,'تعذر توليد النطق الآن');
 const voice=cached.provider==='groq'?(item.language==='ar'?'groq-ar-sa':'groq-en'):cached.voice;
 return new Response(cached.parts[0],{headers:{'Content-Type':cached.mime,'Cache-Control':'no-store','X-Amergo-Voice':voice,'X-Amergo-Speech-Provider':cached.provider}});
 }catch{return reply(502,'تعذر تشغيل النطق السحابي')}
}
export default {fetch:handler};
