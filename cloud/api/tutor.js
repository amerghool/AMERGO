import {createClient} from '@supabase/supabase-js';
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from '../config.js';
import {validate,providerRequest} from '../server/tutor-core.js';
const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
export async function handler(request,{env=process.env,fetcher=fetch,clientFactory=createClient}={}){
 const token=request.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
 if(!token)return reply(401,{error:'سجل الدخول أولًا.'});
 const client=clientFactory(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:'Bearer '+token}}});
 try{
  const {data,error}=await client.auth.getUser(token);
  if(error||!data?.user||data.user.is_anonymous||!data.user.email_confirmed_at)return reply(401,{error:'يرجى تأكيد الحساب وتسجيل الدخول.'});
  const allowed=(env.AMERGO_AI_TEST_EMAILS||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
  let adultAllowed=allowed.includes(String(data.user.email||'').toLowerCase());
  if(!adultAllowed){const admin=await client.rpc('amergo_admin_summary');adultAllowed=!admin.error&&Number.isInteger(admin.data?.students)&&Number.isInteger(admin.data?.questions);}
  const enabled=env.AMERGO_AI_ENABLED==='true'&&!!env.GROQ_API_KEY&&adultAllowed;
  const voice=enabled&&env.AMERGO_ENABLE_VOICE==='true';
  if(request.method==='GET')return reply(200,{enabled,voice,adultTestOnly:true});
  if(request.method!=='POST')return reply(405,{error:'طلب غير مدعوم.'});
  if(!enabled)return reply(503,{error:'المحادثة الحرة متاحة لحسابات البالغين المصرح بها فقط أو الخدمة غير متاحة مؤقتًا.'});
  const declared=Number(request.headers.get('content-length')||0);
  if(declared>1500000)return reply(413,{error:'الملف كبير جدًا.'});
  const raw=await request.text();if(raw.length>1500000)return reply(413,{error:'الملف كبير جدًا.'});
  let body;try{body=JSON.parse(raw)}catch{return reply(400,{error:'طلب غير صالح.'})}
  const input=validate(body);if(!input)return reply(400,{error:'راجع حدود الرسالة وموافقة الاختبار.'});
  if(input.action!=='chat'&&!voice)return reply(403,{error:'الصوت غير مفعّل في هذه النسخة.'});
  const qu=await client.rpc('amergo_take_ai_quota');
  if(qu.error)return reply(503,{error:'تعذر التحقق من حد الاستخدام.'});
  if(qu.data!==true)return reply(429,{error:'وصلت للحد اليومي للتجربة. حاول غدًا.'});
  const p=providerRequest(input);
  const upstream=await fetcher('https://api.groq.com/openai/v1/'+p.path,{method:'POST',headers:{...p.headers,Authorization:'Bearer '+env.GROQ_API_KEY},body:p.body,signal:AbortSignal.timeout(25000)});
  if(!upstream.ok)return reply(upstream.status===429?429:502,{error:'أميرجو AI غير متاح مؤقتًا. جرّب لاحقًا.'});
  if(input.action==='speech'){
   const audio=await upstream.arrayBuffer();
   if(audio.byteLength>4*1024*1024)return reply(502,{error:'الرد الصوتي كبير جدًا.'});
   return new Response(audio,{headers:{'Content-Type':'audio/wav','Cache-Control':'no-store'}});
  }
  const d=await upstream.json();
  const text=input.action==='chat'?d.choices?.[0]?.message?.content:d.text;
  if(typeof text!=='string'||!text.trim())return reply(502,{error:'لم يصل رد واضح.'});
  return reply(200,{text:text.trim().slice(0,1500)});
 }catch{return reply(502,{error:'تعذر الاتصال الآن. حاول مرة أخرى.'})}
}
export default {fetch:handler};
