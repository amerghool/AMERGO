import {createClient} from '@supabase/supabase-js';
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from '../config.js';
import {guidedOptions} from '../conversation.js';
import {MODELS} from '../server/tutor-core.js';
const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
export async function handler(req,{env=process.env,fetcher=fetch,clientFactory=createClient}={}){
 const token=req.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];if(req.method!=='POST'||!token)return reply(401,{error:'Sign in'});
 if(!env.GROQ_API_KEY||env.AMERGO_AI_ENABLED!=='true')return reply(503,{error:'Unavailable'});
 try{
 const raw=await req.text();if(raw.length>128)return reply(400,{error:'Bad request'});const body=JSON.parse(raw);
 if(Object.keys(body).some(k=>!['topic','option','grade'].includes(k))||!Number.isInteger(body.grade)||body.grade<1||body.grade>9)return reply(400,{error:'Bad request'});
 const options=guidedOptions(body.topic,body.option);if(!options)return reply(400,{error:'Bad option'});
 const client=clientFactory(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:'Bearer '+token}}});
 const {data,error}=await client.auth.getUser(token);if(error||!data?.user?.email_confirmed_at||data.user.is_anonymous)return reply(401,{error:'Verified account required'});
 const quota=await client.rpc('amergo_take_ai_quota');if(quota.error||quota.data!==true)return reply(429,{error:'Quota'});
 const r=await fetcher('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+env.GROQ_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:MODELS.chat,messages:[{role:'system',content:'Choose the most appropriate reviewed response index. Return JSON object {"index":0} only.'},{role:'user',content:JSON.stringify({topic:body.topic,option:body.option,grade:body.grade,options})}],response_format:{type:'json_object'},max_completion_tokens:100,temperature:.2}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)return reply(502,{error:'Unavailable'});const v=JSON.parse((await r.json()).choices?.[0]?.message?.content||'{}').index;
 if(!Number.isInteger(v)||!options[v])return reply(502,{error:'Invalid selection'});return reply(200,{text:options[v]});
 }catch{return reply(502,{error:'Unavailable'})}
}
export default {fetch:handler};
