import {unitQuestions,unitsFor} from './units.js';
import {additionalTerms} from './lexicon.js';
import {moreTerms} from './more-content.js';
import {bigTerms} from './big-vocab.js';
import {generatedGrammar} from './grammar-bank.js';
import {tracks,questions as demo} from './engine.js';
export const levels=['سهل','متوسط','صعب'];
export const todayKey=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo'}).format(new Date());
const uniq=a=>[...new Set(a)];
const mixOptions=(answer,others)=>[answer,...uniq(others).filter(x=>x!==answer).slice(0,3)];
function basePracticeBank(grade,term,unit,track){
 if(term!==1){
  if(track==='grammar')return [];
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
 if(track==='grammar'){
  // Unit-scoped, original rule exercises from the single source registry.
  // Hard typing is used only with an explicit base-word cue; otherwise
  // choices remain available to avoid marking legitimate alternative answers wrong.
  return generatedGrammar(grade,unit).flatMap(q=>[
   q,
   {...q,id:q.id+'-apply',level:1,prompt:'اختر الصيغة المناسبة',options:[...q.options.slice(1),q.options[0]]},
   q.cue?{...q,id:q.id+'-master',level:2,type:'typing',word:q.word+' ('+q.cue+')',options:null,prompt:'اكتب الصيغة الصحيحة للكلمة بين القوسين'}:
    {...q,id:q.id+'-master',level:2,prompt:'ثبّت القاعدة: اختر الإجابة الصحيحة',options:[q.options[1],q.options[0],q.options[2]]}
  ]);
 }
 const original=unitQuestions(grade,track,unit);
 const base=original.filter(q=>q.id.endsWith('-meaning')).map(q=>({en:q.word,ar:q.answer,id:q.id.slice(0,-8),example:(()=>{const e=original.find(x=>x.id===q.id.slice(0,-8)+'-recall')?.explanation||'';return /[=ء-ي]/.test(e)?'':e})()}));
 const seen=new Set(base.map(x=>x.en.toLowerCase()));
 const extra=[...additionalTerms(grade,unit,track).map(([en,ar])=>({en,ar,example:'',pos:track==='verbs'?'فعل':'اسم'})),
  ...moreTerms(grade,unit,track).map(([en,ar,example])=>({en,ar,example:example||'',pos:track==='verbs'?'فعل':'اسم'})),
  ...bigTerms(grade,unit,track).map(([en,ar,example,pos])=>({en,ar,example:example||'',pos}))]
  .filter(({en})=>{const k=en.toLowerCase();if(seen.has(k))return false;seen.add(k);return true})
  .map((item,i)=>({...item,id:'g'+grade+'-t1-u'+unit+'-'+track+'-x'+i}));
 const items=[...base,...extra];
 return items.flatMap(({en,ar,id,example,pos})=>{
  const e=items.filter(x=>x.en!==en&&x.ar!==ar);
  const meaning={id:id+'-meaning',unit,track,level:0,type:'choice',prompt:'ما المعنى الصحيح؟',word:en,answer:ar,options:mixOptions(ar,e.map(x=>x.ar)),audio:en,example:example||'',pos:pos||(track==='verbs'?'فعل':'اسم'),explanation:en+' = '+ar+(example?' · '+example:'')};
  const reverse={...meaning,id:id+'-reverse',level:1,prompt:'اختر الكلمة بالإنجليزية',word:ar,answer:en,options:mixOptions(en,e.map(x=>x.en)),audio:null};
  const recall={...meaning,id:id+'-recall',level:2,type:'typing',prompt:'اكتب بالإنجليزية من ذاكرتك',word:ar,answer:en,options:null,audio:null};
  return [meaning,reverse,recall];
 });
}
// Additional original retrieval exercises; existing IDs and mastery remain unchanged.
const practiceCache=new Map();
export function practiceBank(grade,term,unit,track){
 const cacheKey=grade+'-'+term+'-'+unit+'-'+track;
 if(practiceCache.has(cacheKey))return practiceCache.get(cacheKey);
 const result=buildPracticeBank(grade,term,unit,track).map(q=>q.track==='grammar'?q:{...q,grade,term,scope:'supplementary',teacherApproved:false});
 practiceCache.set(cacheKey,result);
 return result;
}
function buildPracticeBank(grade,term,unit,track){
 const base=basePracticeBank(grade,term,unit,track);
 if(term!==1||track==='grammar')return base;
 const meanings=base.filter(q=>q.id.endsWith('-meaning'));
 const extra=meanings.flatMap(q=>{
  const distractors=meanings.filter(x=>x.id!==q.id&&x.answer!==q.answer);
  const options=mixOptions(q.answer,distractors.map(x=>x.answer));
  if(options.length<3)return [];
  const out=[{...q,id:q.id+'-listen',level:1,word:'استمع ثم اختر المعنى',prompt:'استمع إلى الكلمة واختر معناها',options,audio:q.word},
  {...q,id:q.id+'-spell',level:2,type:'typing',word:'استمع ثم اكتب',prompt:'استمع واكتب الكلمة بالإنجليزية',answer:q.word,options:null,audio:q.word}];
  // Added solvable exercise types from each word's example sentence:
  // completion (cloze), sentence ordering (typing), and listening to a
  // full sentence. All use the original lesson screen, immediate
  // correction, explanation, XP, and mastery flow.
  const example=q.example||'';
  if(example){
   const escaped=q.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
   const blanked=example.replace(new RegExp('\\b'+escaped+'\\b','i'),'___');
   if(blanked!==example){
    const wordOptions=mixOptions(q.word,distractors.map(x=>x.word));
    if(wordOptions.length>=3)out.push({...q,id:q.id+'-cloze',level:1,prompt:'أكمل الجملة بالكلمة الصحيحة',word:blanked,answer:q.word,options:wordOptions,audio:null,explanation:example+' · '+q.word+' = '+q.answer});
   }
   const words=example.replace(/[.?!]+$/,'').split(/\s+/).filter(Boolean);
   if(words.length>=3){
    const shuffledWords=[...words.slice(1),words[0]].join(' / ');
    out.push({...q,id:q.id+'-order',level:2,type:'typing',prompt:'رتّب الكلمات واكتب الجملة كاملة بالإنجليزية',word:shuffledWords,answer:words.join(' '),options:null,audio:null,explanation:example});
    const sentenceOptions=mixOptions(example,distractors.map(x=>x.example).filter(Boolean));
    if(sentenceOptions.length>=3)out.push({...q,id:q.id+'-listen-sentence',level:1,prompt:'استمع إلى الجملة واختر الجملة التي سمعتها',word:'استمع ثم اختر الجملة',answer:example,options:sentenceOptions,audio:example,explanation:example+' · '+q.word+' = '+q.answer});
   }
  }
  return out;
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
