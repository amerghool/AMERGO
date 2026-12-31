// Only the learning event, grade and streak leave the server.
import {createClient} from '@supabase/supabase-js';
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from '../config.js';
import {personal} from '../server/personal.js';
import {MODELS} from '../server/tutor-core.js';
const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
export async function handler(request,{env=process.env,fetcher=fetch,clientFactory=createClient}={}){
 const token=request.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];if(request.method!=='POST'||!token)return reply(401,{error:'Sign in'});
 if(!env.GROQ_API_KEY||env.AMERGO_AI_ENABLED!=='true')return reply(503,{error:'Unavailable'});
 try{
 const raw=await request.text();if(raw.length>180)return reply(400,{error:'Bad request'});const {grade,event,streak}=JSON.parse(raw);
 if(!Number.isInteger(grade)||grade<1||grade>9||!['start','correct','wrong','done'].includes(event)||!Number.isInteger(streak)||streak<0||streak>100)return reply(400,{error:'Bad request'});
 const client=clientFactory(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:'Bearer '+token}}});
 const {data,error}=await client.auth.getUser(token);if(error||!data?.user?.email_confirmed_at||data.user.is_anonymous)return reply(401,{error:'Verified account required'});
 const quota=await client.rpc('amergo_take_ai_quota');if(quota.error||quota.data!==true)return reply(429,{error:'Quota'});

 const r=await fetcher('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+env.GROQ_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:MODELS.chat,messages:[{role:'system',content:'Write one original, warm Egyptian Arabic encouragement for a child learning English. Match the event. For a mistake encourage another attempt. For completion celebrate effort. At most 14 words. No names, personal questions, insults, promises, numbers or claims about the answer. Output JSON {"text":"..."}.'},{role:'user',content:JSON.stringify({grade,event,streak})}],response_format:{type:'json_object'},max_completion_tokens:128,temperature:.85}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)return reply(502,{error:'Unavailable'});const result=await r.json();const text=JSON.parse(result.choices?.[0]?.message?.content||'{}').text;
 if(typeof text!=='string'||text.length>120||!text.trim()||text.trim().split(/\s+/).length>14||!/[ء-ي]/u.test(text)||!/^([ء-يً-ْ ،.!؟])+$/u.test(text)||personal.test(text))return reply(502,{error:'Invalid phrase'});
 return reply(200,{text:text.trim()});
 }catch{return reply(502,{error:'Unavailable'})}
}
export default {fetch:handler};
