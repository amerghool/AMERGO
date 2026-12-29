import {azureVoice,azureReady} from '../server/azure.js'
import {edgeReply} from '../server/edge.js'
import {voiceProfile} from '../server/voice-profile.js'
import {createClient} from '@supabase/supabase-js';
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from '../config.js';
import {approvedSpeech} from '../voice-catalog.js';
import {providerRequest} from '../server/tutor-core.js';
const reply=(status,error)=>new Response(JSON.stringify({error}),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
const cache=new Map(); // reviewed phrases only; not student content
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
 const key=item.language+':'+(pal??'default')+':'+item.text;let cached=cache.get(key);
 if(!cached){
  const quota=await client.rpc('amergo_take_ai_quota');if(quota.error||quota.data!==true)return reply(429,'حد خدمة الصوت مؤقتًا؛ التدريب مستمر');
  const az=await azureVoice(item.text,item.language,env,fetcher,pal)
  if(az)cached={bytes:az.bytes,mime:'audio/mpeg',voice:az.voice}
  else{
  const edge=item.language==='ar'?await edgeReply(item.text,env,fetcher,pal):null;
  if(edge)cached={bytes:Buffer.from(edge.audio,'base64'),mime:'audio/mpeg',voice:edge.voice};
  else{
  if(!env.GROQ_API_KEY)return reply(503,'تعذّر النطق')
  const p=providerRequest({action:'speech',...item});
  p.body=JSON.stringify({...JSON.parse(p.body),voice:voiceProfile(pal)[item.language]});
  const upstream=await fetcher('https://api.groq.com/openai/v1/'+p.path,{method:'POST',headers:{...p.headers,Authorization:'Bearer '+env.GROQ_API_KEY},body:p.body,signal:AbortSignal.timeout(16000)});
  if(!upstream.ok)return reply(502,'تعذر توليد النطق الآن');
  const bytes=await upstream.arrayBuffer();if(bytes.byteLength<44||bytes.byteLength>4*1024*1024||String.fromCharCode(...new Uint8Array(bytes,0,4))!=='RIFF')return reply(502,'رد صوتي غير صالح');
  cached={bytes,mime:'audio/wav',voice:item.language==='ar'?'groq-ar-sa':'groq-en'}
  }}
  if(cache.size>=16)cache.delete(cache.keys().next().value);cache.set(key,cached);
 }
 return new Response(cached.bytes,{headers:{'Content-Type':cached.mime,'Cache-Control':'no-store','X-Amergo-Voice':cached.voice}});
 }catch{return reply(502,'تعذر تشغيل النطق السحابي')}
}
export default {fetch:handler};
