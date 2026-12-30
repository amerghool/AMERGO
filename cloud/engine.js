export const GRADES=['الأول الابتدائي','الثاني الابتدائي','الثالث الابتدائي','الرابع الابتدائي','الخامس الابتدائي','السادس الابتدائي','الأول الإعدادي','الثاني الإعدادي','الثالث الإعدادي'];
export const tier=g=>g<=3?'little':g<=6?'junior':'advanced';
export const normalize=s=>String(s??'').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/[.?!]+$/,'');
export const correct=(q,a)=>(Array.isArray(q.answer)?q.answer:[q.answer]).some(v=>normalize(v)===normalize(a));
export function mastery(attempts,track,total){let a=attempts.filter(x=>x.track===track);if(!a.length)return 0;let latest=new Map();for(let x of a)latest.set(x.id,x.ok);return Math.min(100,Math.round(100*[...latest.values()].filter(Boolean).length/Math.max(total||latest.size,1)))}
export function applyAttempt(state,question,ok,now=Date.now()){
 const key=question.id, old=state.cards[key]||{wins:0,interval:0};const wins=ok?old.wins+1:0;const intervals=[1,3,7,14,30];const interval=ok?intervals[Math.min(wins-1,4)]:0;
 const due=now+(ok?interval*86400000:10*60000);
 const before=old.earned===true||state.attempts.some(a=>a.id===key&&a.ok)||old.wins>0;
 return {...state,attempts:[...state.attempts,{id:key,track:question.track,ok,at:now}].slice(-500),xp:state.xp+(ok?(question.level===2?15:question.level===1?12:10):0),cards:{...state.cards,[key]:{wins,interval,due,track:question.track,earned:before||ok}},days:[...new Set([...state.days,new Date(now).toLocaleDateString('en-CA')])]};
}
export const fresh=()=>({xp:0,attempts:[],cards:{},days:[]});
export const tracks=[{id:'words',name:'الكلمات',desc:'استمع، افهم، ثم اكتب من ذاكرتك',icon:'book',color:'purple'},{id:'verbs',name:'الأفعال',desc:'اكتشف الأفعال وتعلّم استخدامها',icon:'bolt',color:'blue'},{id:'grammar',name:'القواعد',desc:'كوّن جملة صحيحة خطوة بخطوة',icon:'puzzle',color:'gold'}];
function q(id,track,type,prompt,word,answer,options,explanation,extra={}){return {id,track,type,prompt,word,answer,options,explanation,...extra}}
const W={
 little:[['apple','تفاحة','I eat an apple.'],['book','كتاب','This is my book.'],['sun','شمس','The sun is bright.']],
 junior:[['discover','يكتشف','We discover new places.'],['protect','يحمي','We protect animals.'],['improve','يحسّن','I improve my English.']],
 advanced:[['achieve','يحقق','Work hard to achieve your goals.'],['responsibility','مسؤولية','Taking care of a pet is a responsibility.'],['environment','البيئة','We should protect the environment.']]
};
export function questions(grade,track){
 let t=tier(grade), prefix=t+'-'+track+'-',out=[];
 if(track==='words'){
  const list=W[t];list.forEach(([en,ar,example],i)=>{
   out.push(q(prefix+i+'-meaning',track,'choice','ما معنى هذه الكلمة؟',en,ar,[ar,...list.filter((_,j)=>i!==j).map(x=>x[1])],en+' = '+ar,{audio:en,example}));
   if(i===0)out.push(q(prefix+i+'-build',track,'letters','رتّب الحروف لتكوين الكلمة',ar,en,null,'الكلمة الصحيحة: '+en,{letters:[...en].sort().join('')}));
   out.push(q(prefix+i+'-recall',track,'typing','اكتب الكلمة بالإنجليزية من ذاكرتك',ar,en,null,example,{audio:en}));
  });
 }else if(track==='verbs'){
 const sets=t==='little'?[['run','يجري','I run every day.'],['eat','يأكل','I eat an apple.'],['read','يقرأ','I read a book.']]:[['go','يذهب','went','gone'],['write','يكتب','wrote','written'],['see','يرى','saw','seen']];
 sets.forEach((a,i)=>{
  out.push(q(prefix+i+'-base',track,'typing','اكتب الفعل بالإنجليزية',a[1],a[0],null,a[0]+' = '+a[1],{audio:a[0]}));
  if(t!=='little'){out.push(q(prefix+i+'-past',track,'choice','اختر التصريف الثاني (Past Simple)',a[0],a[2],[a[0],a[3],a[2]],a[0]+' → '+a[2]+' → '+a[3]));if(t==='advanced')out.push(q(prefix+i+'-participle',track,'typing','اكتب التصريف الثالث (V3)',a[0],a[3],null,a[0]+' – '+a[2]+' – '+a[3]));}
  else out.push(q(prefix+i+'-sentence',track,'choice','اختر الفعل المناسب للجملة',a[2].replace(a[0],'_____'),a[0],sets.map(x=>x[0]),a[2]));
 });
 }else{
 const sets=t==='little'?[['I ___ happy.','am',['am','is','are'],'نستخدم am مع I.'],['She ___ a cat.','has',['have','has','am'],'نستخدم has مع She.'],['They ___ friends.','are',['is','am','are'],'نستخدم are مع They.']]:t==='junior'?[['He ___ to school every day.','goes',['go','goes','going'],'مع he في المضارع البسيط نضيف s أو es للفعل.'],['They ___ football yesterday.','played',['play','plays','played'],'yesterday تدل على الماضي البسيط.'],['Look! She ___ a book.','is reading',['reads','is reading','read'],'نستخدم المضارع المستمر لحدث يجري الآن.']]:[['If it rains, we ___ at home.','will stay',['stayed','will stay','staying'],'First conditional: If + present simple, will + base verb.'],['The letter ___ yesterday.','was written',['wrote','was written','is writing'],'المبني للمجهول في الماضي: was/were + V3.'],['I have ___ my homework.','finished',['finish','finished','finishing'],'Present perfect: have/has + past participle.']];
 sets.forEach(([sentence,ans,options,why],i)=>out.push(q(prefix+i,track,'choice','أكمل الجملة الصحيحة',sentence,ans,options,why)));
 }
 return out;
}
export function dueQuestions(state,grade,now=Date.now()){return tracks.flatMap(t=>questions(grade,t.id)).filter(q=>state.cards[q.id]?.due<=now)}
export function shuffled(xs,seed=1){let a=[...xs];let n=seed>>>0;for(let i=a.length-1;i>0;i--){n=(n*1664525+1013904223)>>>0;let j=n%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a}
