// AI extension is supplementary vocabulary only. Unit grammar is source-bound and not free-generated.
import {createClient} from '@supabase/supabase-js';
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from '../config.js';
import {unitsFor} from '../units.js';
import {scopeBank} from '../practice.js';
const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
const norm=x=>String(x??'').trim().toLowerCase().replace(/\s+/g,' ');
const safeSentence=/^[A-Za-z0-9 ,.'!?_():;\-]+$/;
const escapeRegex=s=>s.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&');
export function validateGenerated(raw,targets){
 if(!Array.isArray(raw?.questions))return [];
 const map=new Map(targets.map(x=>[x.id,x])),seen=new Set(),sentences=new Set();
 return raw.questions.slice(0,10).flatMap(q=>{
 const v=map.get(q?.targetId),sentence=typeof q?.sentence==='string'?q.sentence.trim():'',a=norm(q?.answer);
 if(!v||seen.has(v.id)||a!==norm(v.answer)||sentence.length<14||sentence.length>180||!safeSentence.test(sentence)||(sentence.match(/___/g)||[]).length!==1||sentences.has(norm(sentence))||norm(sentence)===norm(v.word)||/\b(?:kill|porn|suicide|fuck)\b/i.test(sentence))return [];
 const outside=sentence.replace('___',' ');
 if(new RegExp('(^|[^A-Za-z])'+escapeRegex(v.answer)+'([^A-Za-z]|$)','i').test(outside))return [];
 if(!Array.isArray(q.options)||q.options.length<3||q.options.length>4)return [];
 const options=q.options.map(x=>String(x).trim());
 const allowed=new Set((v.options||[]).map(norm));
 if(new Set(options.map(norm)).size!==options.length||!options.some(x=>norm(x)===a)||options.some(x=>!allowed.has(norm(x))))return [];
 const reviewed=options.map(x=>v.options.find(y=>norm(y)===norm(x)));
 seen.add(v.id);sentences.add(norm(sentence));
 return [{id:'ai-'+crypto.randomUUID(),track:v.track,unit:v.unit,level:2,type:'choice',word:sentence,answer:v.answer,options:reviewed,prompt:v.track==='grammar'?'اختر الصيغة الصحيحة في سياق جديد':'اختر الكلمة التي تُكمل المعنى',explanation:v.explanation,generated:true,scope:'supplementary',teacherApproved:false}];
 });
}
export function targetsFor(grade,unit,track){
 const bank=scopeBank(grade,1,unit,track),pool=bank.filter(q=>q.type==='choice'&&q.track!=='grammar'&&q.level===1&&q.options?.length>=3&&/^[A-Za-z][A-Za-z '\-]{0,59}$/.test(q.answer));
 const unique=[...new Map(pool.map(q=>[q.track+':'+q.answer.toLowerCase(),q])).values()];
 for(let i=unique.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[unique[i],unique[j]]=[unique[j],unique[i]]}
 if(track!=='all')return unique.slice(0,8);
 const out=[];for(const k of ['words','verbs'])out.push(...unique.filter(q=>q.track===k).slice(0,3));return out.slice(0,9);
}
export async function handler(request,{env=process.env,fetcher=fetch,clientFactory=createClient}={}){
 if(request.method!=='POST')return reply(405,{error:'Method not allowed'});
 const token=request.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];if(!token)return reply(401,{error:'Sign in'});
 if(!env.GROQ_API_KEY||env.AMERGO_AI_ENABLED!=='true')return reply(503,{error:'AI unavailable'});
 try{
  const cl=clientFactory(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:'Bearer '+token}}});
  const {data,error}=await cl.auth.getUser(token);if(error||!data?.user?.email_confirmed_at||data.user.is_anonymous)return reply(401,{error:'Verified account required'});
  const raw=await request.text();if(raw.length>400)return reply(400,{error:'Invalid input'});const {grade,unit,track}=JSON.parse(raw);
  if(!Number.isInteger(grade)||grade<1||grade>9||!Number.isInteger(unit)||unit<0||unit>6||!['all','words','verbs','grammar'].includes(track))return reply(400,{error:'Invalid scope'});
  const targets=targetsFor(grade,unit,track);if(!targets.length)return reply(409,{error:'No suitable targets'});
  const quota=await cl.rpc('amergo_take_feature_quota',{feature_name:'practice'});if(quota.error||quota.data!==true)return reply(429,{error:'AI usage limit; continue offline'});
  const title=unit?unitsFor(grade,1)[unit-1]?.title:'term one review';
  const prompt=`Write NEW contextual multiple-choice English questions for Egyptian grade ${grade}, topic ${title}. For each supplied target create a natural sentence with exactly one ___ blank. Use only options in that target, and the EXACT target answer unchanged. Write a context where ONE answer is unambiguously correct semantically and grammatically; if any other option could reasonably fit, revise the sentence, or omit that target. Never include the answer elsewhere in the sentence. For grammar use the reviewed rule and the same inflection, but a DIFFERENT sentence from the original. For vocabulary/verbs use meaning and context (not direct translation, no generic "I like ___" or "This is a ___"). Age-appropriate concrete situations, no personal info, no offensive or dangerous content. Use 3 or 4 existing options including answer. Self-check each question. Return strictly JSON {"questions":[{"targetId":"exact id","sentence":"...", "answer":"exact answer","options":["..","..",".."]}]}. Targets: ${JSON.stringify(targets.map(q=>({id:q.id,track:q.track,original:q.word,answer:q.answer,options:q.options,rule:q.explanation})))}`;
  const upstream=await fetcher('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+env.GROQ_API_KEY},body:JSON.stringify({model:'openai/gpt-oss-120b',messages:[{role:'system',content:'You are an expert Egyptian school English assessment writer. Return valid JSON only. Prioritize unambiguous, context-rich questions.'},{role:'user',content:prompt}],response_format:{type:'json_object'},reasoning_effort:'medium',max_completion_tokens:2500,temperature:.3}),signal:AbortSignal.timeout(25000)});
  if(!upstream.ok)return reply(502,{error:'AI unavailable'});
  const d=await upstream.json();const generated=JSON.parse(d.choices?.[0]?.message?.content||'');const questions=validateGenerated(generated,targets);
  return questions.length?reply(200,{questions}):reply(502,{error:'No valid questions'});
 }catch{return reply(502,{error:'AI unavailable'})}
}
export default {fetch:handler};
