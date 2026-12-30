import {createClient} from '@supabase/supabase-js';
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from '../config.js';

// Live-call reply for the amergo ai tab: Amer answers what the learner
// actually said. Groq server-side only; Supabase-authenticated and
// limited by the shared study_chat daily quota. This is not a direct
// Gemini Live call and the client says so.
const json=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});

export function liveReplyInput(body){
 if(!body||typeof body.learnerText!=='string')return null;
 const learnerText=body.learnerText.trim();
 const characterNameEn=typeof body.characterNameEn==='string'&&body.characterNameEn.trim()?body.characterNameEn.trim().slice(0,30):'Amer';
 if(!learnerText||learnerText.length>500)return null;
 const history=Array.isArray(body.history)?body.history.slice(-12):[];
 const lines=[];
 for(const line of history){
  if(!line||!['learner','tutor'].includes(line.role)||typeof line.text!=='string'||!line.text.trim()||line.text.length>500)return null;
  lines.push((line.role==='learner'?'Learner':characterNameEn)+': '+line.text.trim());
 }
 return {learnerText,characterNameEn,historyText:lines.join('\n')};
}

export async function handler(request,{env=process.env,fetcher=fetch,clientFactory=createClient}={}){
 if(request.method!=='POST')return json(405,{ok:false,error:'طلب غير مدعوم.'});
 const token=request.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
 if(!token)return json(401,{ok:false,error:'سجل الدخول أولًا.'});
 if(!env.GROQ_API_KEY||env.AMERGO_AI_ENABLED!=='true')return json(503,{ok:false,error:'amergo ai غير متاح مؤقتًا.'});
 try{
  const raw=await request.text();if(raw.length>16000)return json(400,{ok:false,error:'الرسالة طويلة.'});
  let body;try{body=JSON.parse(raw)}catch{return json(400,{ok:false,error:'طلب غير صالح.'})}
  const input=liveReplyInput(body);if(!input)return json(400,{ok:false,error:'راجع حدود الرسالة.'});
  const client=clientFactory(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:'Bearer '+token}}});
  const {data,error}=await client.auth.getUser(token);
  if(error||!data?.user||data.user.is_anonymous||!data.user.email_confirmed_at)return json(401,{ok:false,error:'يرجى تأكيد الحساب وتسجيل الدخول.'});
  const quota=await client.rpc('amergo_take_feature_quota',{feature_name:'study_chat'});
  if(quota.error||quota.data!==true)return json(429,{ok:false,error:'بلغت خدمة AI حد الاستخدام اليومي. جرّب غدًا.'});
  const payload={model:'openai/gpt-oss-120b',messages:[
   {role:'system',content:`You are ${input.characterNameEn}, a warm English-speaking friend and tutor for an Egyptian school student learning English. Speak in simple, natural English: at most 3 short sentences total. Never use a generic script that could fit any message; always respond to what this learner actually said. If the learner spoke Arabic, kindly help them say it in English. Encourage, never mock mistakes. This is a school learning conversation: never solicit, repeat, or retain personal information, addresses, phone numbers, passwords, school names, or photos, and keep everything age-appropriate. Return JSON only: {"replyEn":"...","helperAr":"...","correctionAr":"..."}`},
   {role:'user',content:[`Conversation so far:\n${input.historyText||'(this is the first thing the learner says)'}`,
    `The learner just said: "${input.learnerText}"`,
    'Reply to that exact message. Mention or react to a specific detail the learner said, so it is clear you understood them. If they asked a question, answer it. If they made one clear grammar mistake, gently include the corrected form in your reply. End with exactly one short follow-up question that continues this conversation.',
    'helperAr: one short hint in simple Egyptian Arabic that helps the learner answer your follow-up question, with an English sentence starter when useful.',
    'correctionAr: if there was a clear grammar mistake, one short simple-Arabic note naming the wrong form and the right form; otherwise an empty string.'].join('\n\n')}
  ],response_format:{type:'json_object'},reasoning_effort:'low',temperature:.4,max_completion_tokens:500};
  const upstream=await fetcher('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+env.GROQ_API_KEY,'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(25000)});
  if(!upstream.ok)return json(upstream.status===429?429:502,{ok:false,error:'amergo ai غير متاح مؤقتًا. جرّب لاحقًا.'});
  const d=await upstream.json();
  let parsed;try{parsed=JSON.parse(d.choices?.[0]?.message?.content||'')}catch{parsed=null}
  if(!parsed||typeof parsed.replyEn!=='string'||!parsed.replyEn.trim())return json(502,{ok:false,error:'لم يصل رد واضح.'});
  return json(200,{ok:true,replyEn:parsed.replyEn.trim().slice(0,500),
   helperAr:typeof parsed.helperAr==='string'?parsed.helperAr.trim().slice(0,220):'',
   correctionAr:typeof parsed.correctionAr==='string'?parsed.correctionAr.trim().slice(0,220):''});
 }catch{return json(502,{ok:false,error:'تعذر الاتصال الآن. حاول مرة أخرى.'})}
}
export default {fetch:handler};
