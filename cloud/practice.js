import {unitQuestions,unitsFor} from './units.js';
import {additionalTerms} from './lexicon.js';
import {tracks,questions as demo} from './engine.js';
export const levels=['سهل','متوسط','صعب'];
export const todayKey=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo'}).format(new Date());
const uniq=a=>[...new Set(a)];
const mixOptions=(answer,others)=>[answer,...uniq(others).filter(x=>x!==answer).slice(0,3)];
function basePracticeBank(grade,term,unit,track){
 if(term!==1){
  const bank=demo(grade,track);
  return bank.flatMap(q=>{
   if(q.type!=='choice')return [{...q,level:2,unit:0,audio:q.audio===q.answer?null:q.audio}];
   const easy={...q,level:0,unit:0};
   if(track==='words'){
    const reverse={...easy,word:q.answer,answer:q.word,audio:null};
    const options=mixOptions(q.word,bank.filter(x=>x.type==='choice').map(x=>x.word));
    return [easy,{...reverse,id:q.id+'-med',level:1,prompt:'اختر الكلمة بالإنجليزية',options},
      {...reverse,id:q.id+'-hard',level:2,type:'typing',prompt:'اكتب الكلمة بالإنجليزية من ذاكرتك',options:null}];
   }
   const written={...easy,type:'typing',options:null,prompt:track==='verbs'?'اكتب التصريف الثاني (Past Simple)':'اكتب الجزء الناقص بالإنجليزية'};
   return [easy,{...written,id:q.id+'-med',level:1},{...written,id:q.id+'-hard',level:2}];
  });
 }
 const original=unitQuestions(grade,track,unit);
 if(track==='grammar')return original.flatMap(q=>[
  {...q,unit,level:0},
  {...q,id:q.id+'-recall',unit,level:1,type:'typing',options:null,prompt:'اكتب الجزء الناقص بالإنجليزية'},
  {...q,id:q.id+'-master',unit,level:2,type:'typing',options:null,prompt:'أكمل الجملة من غير اختيارات (تثبيت)'}
 ]);
 const base=original.filter(q=>q.id.endsWith('-meaning')).map(q=>({en:q.word,ar:q.answer,id:q.id.slice(0,-8)}));
 const seen=new Set(base.map(x=>x.en.toLowerCase()));
 const extra=additionalTerms(grade,unit,track).filter(([en])=>{const k=en.toLowerCase();if(seen.has(k))return false;seen.add(k);return true}).map(([en,ar],i)=>({en,ar,id:'g'+grade+'-t1-u'+unit+'-'+track+'-x'+i}));
 const items=[...base,...extra];
 return items.flatMap(({en,ar,id})=>{
  const e=items.filter(x=>x.en!==en&&x.ar!==ar);
  const meaning={id:id+'-meaning',unit,track,level:0,type:'choice',prompt:'ما المعنى الصحيح؟',word:en,answer:ar,options:mixOptions(ar,e.map(x=>x.ar)),audio:en,explanation:en+' = '+ar};
  const reverse={...meaning,id:id+'-reverse',level:1,prompt:'اختر الكلمة بالإنجليزية',word:ar,answer:en,options:mixOptions(en,e.map(x=>x.en)),audio:null};
  const recall={...meaning,id:id+'-recall',level:2,type:'typing',prompt:'اكتب بالإنجليزية من ذاكرتك',word:ar,answer:en,options:null,audio:null};
  return [meaning,reverse,recall];
 });
}
// Additional original retrieval exercises; existing IDs and mastery remain unchanged.
export function practiceBank(grade,term,unit,track){
 const base=basePracticeBank(grade,term,unit,track);
 if(term!==1||track==='grammar')return base;
 const meanings=base.filter(q=>q.id.endsWith('-meaning'));
 const extra=meanings.flatMap(q=>{
  const distractors=meanings.filter(x=>x.id!==q.id&&x.answer!==q.answer);
  const options=mixOptions(q.answer,distractors.map(x=>x.answer));
  if(options.length<3)return [];
  return [{...q,id:q.id+'-listen',level:1,word:'استمع ثم اختر المعنى',prompt:'استمع إلى الكلمة واختر معناها',options,audio:q.word},
  {...q,id:q.id+'-spell',level:2,type:'typing',word:'استمع ثم اكتب',prompt:'استمع واكتب الكلمة بالإنجليزية',answer:q.word,options:null,audio:q.word}];
 });
 return [...base,...extra];
}
export function scopeBank(g,t,unit,track='all'){
 return (t===1?(unit?[unit]:[1,2,3,4,5,6]):[0]).flatMap(u=>(track==='all'?tracks.map(x=>x.id):[track]).flatMap(k=>practiceBank(g,t,u,k)));
}
export function dailyLevel(state,bank,day=todayKey()){
 const completed=new Set((state.daily?.day===day?state.daily.ids:[])||[]);
 for(let i=0;i<3;i++){const qs=bank.filter(q=>q.level===i);if(qs.length&&qs.some(q=>!completed.has(q.id)))return i}
 return 2;
}
export function round(state,bank,day=todayKey(),limit=12){
 const level=dailyLevel(state,bank,day),done=new Set((state.daily?.day===day?state.daily.ids:[])||[]);
 const current=bank.filter(q=>q.level===level),newQs=current.filter(q=>!done.has(q.id));
 return {level,exhausted:!newQs.length&&level===2,qs:(newQs.length?newQs:current).slice(0,limit)};
}
