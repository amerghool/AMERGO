// This generative endpoint sends only curated topic/word data to Groq, never student text, audio, email or identifiers.
import {createClient} from '@supabase/supabase-js';
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from '../config.js';
import {unitsFor} from '../units.js';
import {scopeBank} from '../practice.js';
import {MODELS} from '../server/tutor-core.js';
const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
export function validateGenerated(raw,targets){
 if(!Array.isArray(raw?.questions))return [];
 const map=new Map(targets.map(x=>[x.answer.toLowerCase(),x]));const seen=new Set();
 return raw.questions.slice(0,8).flatMap((q,i)=>{
  const a=typeof q?.answer==='string'?q.answer.trim().toLowerCase():'',v=map.get(a),sentence=typeof q?.sentence==='string'?q.sentence.trim():'';
  if(!v||seen.has(a)||sentence.length<8||sentence.length>180||!(/^[A-Za-z0-9 ,.'!?_()\-]+$/.test(sentence))||(sentence.match(/___/g)||[]).length!==1||sentence.replace('___','').toLowerCase().includes(a))return [];
  seen.add(a);return [{id:'ai-'+crypto.randomUUID(),track:v.track,unit:v.unit,level:2,type:'typing',word:sentence,answer:v.answer,prompt:'أكمل الجملة باستخدام الكلمة المناسبة: '+v.word,explanation:v.answer+' = '+v.word,generated:true}];
 });
}
export async function handler(request,{env=process.env,fetcher=fetch,clientFactory=createClient}={}){
 if(request.method!=='POST')return reply(405,{error:'Method not allowed'});
 const token=request.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
 if(!token)return reply(401,{error:'Sign in'});
 if(!env.GROQ_API_KEY||env.AMERGO_AI_ENABLED!=='true')return reply(503,{error:'AI unavailable'});
 try{
  const cl=clientFactory(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:'Bearer '+token}}});
  const {data,error}=await cl.auth.getUser(token);
  if(error||!data?.user?.email_confirmed_at||data.user.is_anonymous)return reply(401,{error:'Verified account required'});
  const raw=await request.text();if(raw.length>400)return reply(400,{error:'Invalid input'});
  let body;try{body=JSON.parse(raw)}catch{return reply(400,{error:'Invalid JSON'})}
  const {grade,unit,track}=body||{};if(!Number.isInteger(grade)||grade<1||grade>9||!Number.isInteger(unit)||unit<0||unit>6||!['all','words','verbs','grammar'].includes(track))return reply(400,{error:'Invalid scope'});
  // Grammar-only generation is held back until reviewed; fallback practice stays available.
  const terms=scopeBank(grade,1,unit,track==='grammar'?'all':track).filter(q=>q.level===2&&q.track!=='grammar'&&q.answer.length>1&&/^[A-Za-z -]+$/.test(q.answer));
  const targets=[...new Map(terms.map(q=>[q.answer.toLowerCase(),q])).values()].sort(()=>Math.random()-.5).slice(0,8);
  if(targets.length<2)return reply(409,{error:'No suitable vocabulary'});
  const quota=await cl.rpc('amergo_take_ai_quota');if(quota.error||quota.data!==true)return reply(429,{error:'AI usage limit; continue offline'});
  const title=unit?unitsFor(grade,1)[unit-1].title:'term one review';
  const prompt='Write simple, safe English cloze practice for age/grade '+grade+' and topic '+title+'. Use exactly these target words, unchanged: '+targets.map(x=>x.answer).join(', ')+'. Each sentence must have exactly one blank ___ and correct answer must be the exact target, same spelling and inflection. Avoid names, private information, sensitive subjects, and unsafe advice. Return JSON only: {"questions":[{"sentence":"I see a ___ near the tree.","answer":"bird"}]}.';
  const upstream=await fetcher('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+env.GROQ_API_KEY},body:JSON.stringify({model:MODELS.chat,messages:[{role:'system',content:'You are a curriculum practice generator. Return valid JSON, short and age appropriate.'},{role:'user',content:prompt}],response_format:{type:'json_object'},max_completion_tokens:900,temperature:.5}),signal:AbortSignal.timeout(25000)});
  if(!upstream.ok)return reply(502,{error:'AI unavailable'});
  const d=await upstream.json();let generated;try{generated=JSON.parse(d.choices?.[0]?.message?.content||'')}catch{return reply(502,{error:'Invalid output'})}
  const questions=validateGenerated(generated,targets);return questions.length?reply(200,{questions}):reply(502,{error:'No valid questions'});
 }catch{return reply(502,{error:'AI unavailable'})}
}
export default {fetch:handler};
