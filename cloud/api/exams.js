import {randomUUID} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from '../config.js';
import {standardTests,buildQuestions,validateDefinition,safeQuestion,objectiveResult} from '../exam-bank.js';
import {handler as gradeAnswer} from '../server/grade-answer.js';
import {personal} from '../server/personal.js';

const json=(status,data)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const view=a=>a&&({id:a.test_id,title:a.definition.title,questions:a.questions.map(safeQuestion),answers:a.answers,results:a.results});
export async function handler(req,{env=process.env,clientFactory=createClient,fetcher=fetch}={}){
 if(req.method!=='POST')return json(405,{error:'طلب غير مدعوم.'});
 const token=req.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
 if(!token)return json(401,{error:'سجل الدخول.'});
 if(!env.AMERGO_EXAM_KEY)return json(503,{error:'الاختبارات غير متاحة مؤقتًا.'});
 try{
  const raw=await req.text();if(raw.length>55000)return json(400,{error:'الطلب طويل.'});
  const p=JSON.parse(raw);
  const c=clientFactory(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:'Bearer '+token}}});
  const u=await c.auth.getUser(token);
  if(u.error||!u.data?.user?.email_confirmed_at||u.data.user.is_anonymous)return json(401,{error:'أكد حسابك.'});
  const rpc=async(cmd,payload)=>{const r=await c.rpc('amergo_exam_access',{server_key:env.AMERGO_EXAM_KEY,cmd,p:payload});if(r.error)throw r.error;return r.data};
  if(p.action==='publish'){
   const admin=await c.rpc('amergo_admin_summary');if(admin.error||!admin.data)return json(403,{error:'للمدير فقط.'});
   const {grade,term,title,scope,count,types,marksEach}=p.definition||{};
   const definition={id:randomUUID(),grade,term,title,scope,count,types:[...new Set(types||[])],marksEach};
   if(!validateDefinition(definition))return json(400,{error:'راجع إعدادات الاختبار.'});
   if(buildQuestions(grade,scope,count,definition.types,marksEach,definition.id).length!==count)return json(400,{error:'لا توجد أسئلة كافية لهذا النطاق؛ قلل العدد.'});
   await rpc('publish',{id:definition.id,definition});return json(200,{ok:true});
  }
  if(['list','start'].includes(p.action)){
   if(!Number.isInteger(p.grade)||p.grade<1||p.grade>9||![1,2].includes(p.term))return json(400,{error:'صف أو ترم غير صالح.'});
   const list=await rpc('list',{grade:p.grade,term:p.term});
   const definitions=[...standardTests(p.grade,p.term),...list.definitions];
   if(p.action==='list')return json(200,{definitions,attempts:list.attempts});
   const definition=definitions.find(d=>d.id===p.id);
   if(!definition)return json(404,{error:'اختبار غير متاح.'});
   if(list.attempts.some(a=>a.id===p.id))return json(200,{attempt:view(await rpc('read',{id:p.id}))});
   const questions=buildQuestions(definition.grade,definition.scope,definition.count,definition.types,definition.marksEach,randomUUID());
   if(questions.length!==definition.count)return json(409,{error:'بنك الأسئلة غير مكتمل.'});
   return json(200,{attempt:view(await rpc('start',{id:p.id,definition,questions}))});
  }
  if(typeof p.id!=='string'||p.id.length>80)return json(400,{error:'اختبار غير صالح.'});
  const a=await rpc('read',{id:p.id});
  if(!a)return json(404,{error:'المحاولة غير موجودة.'});
  if(p.action==='submit'){
   if(a.answers)return json(200,{attempt:view(a)});
   if(!Array.isArray(p.answers)||p.answers.length!==a.questions.length||p.answers.some((x,i)=>typeof x!=='string'||x.length>800||(a.questions[i].type==='free'&&personal.test(x))))return json(400,{error:'راجع الإجابات واحذف أي بيانات شخصية أو روابط.'});
   const answers=p.answers.map(x=>x.trim());
   if(a.questions.some((q,i)=>q.type==='free'&&answers[i])&&p.consent!==true)return json(400,{error:'موافقة التصحيح الذكي مطلوبة.'});
   const results=a.questions.map((q,i)=>objectiveResult(q,answers[i]));
   return json(200,{attempt:view(await rpc('submit',{id:p.id,answers,results}))});
  }
  if(p.action==='grade'){
   if(!a.answers)return json(409,{error:'سلّم الاختبار أولًا.'});
   const i=p.index,q=a.questions[i];
   if(!Number.isInteger(i)||!q||q.type!=='free')return json(400,{error:'سؤال غير صالح.'});
   if(a.results[i]!==null)return json(200,{attempt:view(a)});
   const answer=a.answers[i];
   if(personal.test(answer))return json(400,{error:'تحتوي الإجابة على بيانات شخصية.'});
   const res=await gradeAnswer(new Request(req.url,{method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify({grade:a.definition.grade,questionAr:q.prompt,promptEn:q.promptEn,expectedAr:q.expectedAr,studentAnswer:answer,maxMarks:q.marks})}),{env,clientFactory,fetcher,internal:true});
   const body=await res.json();
   if(!res.ok||!body.ok)return json(res.status,{error:body.error||'التصحيح مؤجل؛ حاول لاحقًا.'});
   const result={score:body.score,feedback:personal.test(body.feedbackAr)?'راجع إجابتك مع المعلم.':body.feedbackAr,corrected:personal.test(body.correctedEn)?'':body.correctedEn};
   return json(200,{attempt:view(await rpc('grade',{id:p.id,index:i,result}))});
  }
  if(p.action==='read')return json(200,{attempt:view(a)});
  return json(400,{error:'طلب غير صالح.'});
 }catch{return json(503,{error:'تعذر الاتصال بالاختبارات؛ حاول مرة أخرى.'});}
}
export default {fetch:handler};
