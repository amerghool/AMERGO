// AI chooses only from pre-reviewed Egyptian Arabic encouragement. It receives no student identifiers or responses.
import {createClient} from '@supabase/supabase-js';
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from '../config.js';
import {prompts} from '../coach.js';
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
 const options=(grade<=3?prompts.little:prompts.older)[event];
 const r=await fetcher('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+env.GROQ_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:MODELS.chat,messages:[{role:'system',content:'Choose one index, JSON only: {"index":0}. Choose from the supplied safe Egyptian Arabic encouragement.'},{role:'user',content:JSON.stringify({grade,event,streak,options})}],response_format:{type:'json_object'},max_completion_tokens:128,temperature:.2}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)return reply(502,{error:'Unavailable'});const result=await r.json();const index=JSON.parse(result.choices?.[0]?.message?.content||'{}').index;
 if(!Number.isInteger(index)||!options[index])return reply(502,{error:'Invalid selection'});
 return reply(200,{text:options[index]});
 }catch{return reply(502,{error:'Unavailable'})}
}
export default {fetch:handler};
