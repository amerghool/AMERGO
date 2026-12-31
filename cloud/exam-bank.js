import { lessons } from './lessons.js';
import { lessonContent } from './lesson-content.js';
import { scopeBank } from './practice.js';
import { unitsFor } from './units.js';
function seededShuffle(items, seedText) {
  let seed = 0;
  for (const ch of seedText) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function scopeLessons(grade, scope) {
  const out = [];
  const units = scope.kind === 'full' ? [1, 2, 3, 4, 5, 6] : [scope.unit];
  for (const unit of units) {
    for (const lesson of lessons(grade, unit)) {
      if (scope.kind === 'lesson' && lesson.n !== scope.from) continue;
      if (scope.kind === 'range' && (lesson.n < scope.from || lesson.n > scope.to)) continue;
      out.push({ unit, n: lesson.n, title: lesson.title });
    }
  }
  return out;
}

export function buildQuestions(grade, scope, count, types, marksEach, seedText) {
  const pool = [];
  const freePool = [];
  for (const { unit, n } of scopeLessons(grade, scope)) {
    const content = lessonContent(grade, unit, n);
    for (const q of content.exercises) {
      if (q.type === 'choice' && types.includes('choice')) pool.push({ ...q, marks: marksEach });
      if (q.type === 'typing' && types.includes('completion')) pool.push({ ...q, marks: marksEach });
    }
    if (types.includes('free')) {
      const term = content.words[0] || content.verbs[0];
      if (term?.example) {
        freePool.push({
          id: `free-sentence-g${grade}-u${unit}-l${n}`, type: 'free', marks: marksEach * 2,
          prompt: 'اكتب جملة إنجليزية صحيحة مستخدمًا الكلمة', word: term.en + ' = ' + term.ar, promptEn: term.en,
          expectedAr: `جملة صحيحة تستخدم كلمة ${term.en} بمعنى ${term.ar}`,
        });
        freePool.push({
          id: `free-paragraph-g${grade}-u${unit}-l${n}`, type: 'free', marks: marksEach * 2,
          prompt: 'اكتب فقرة قصيرة بالإنجليزية (٣ جمل) مستخدمًا الكلمة', word: term.en + ' = ' + term.ar,
          promptEn: term.en, expectedAr: `فقرة قصيرة صحيحة تستخدم ${term.en} في سياق مناسب لمستوى الصف`,
        });
      }
    }
  }
  // Unit/term practice may include unit-level reviewed-source topics;
  // single lessons may not claim those topics.
  if(scope.kind==='unit'||scope.kind==='full'){
    const grammar=scopeBank(grade,1,scope.kind==='unit'?scope.unit:0,'grammar');
    for(const q of grammar){
      if(q.level===0&&types.includes('choice')||q.type==='typing'&&types.includes('completion'))pool.push({...q,marks:marksEach});
    }
  }
  const objective = seededShuffle([...new Map(pool.map(q=>[q.id,q])).values()], seedText);
  const free = seededShuffle(freePool, seedText + '-free');
  const freeCount = types.includes('free') ? Math.min(free.length, (types.length===1 ? count : Math.max(1, Math.round(count / 5)))) : 0;
  const chosenFree=free.slice(0,Math.max(freeCount,count-objective.length));
  const questions = [...objective.slice(0, Math.max(0, count - chosenFree.length)), ...chosenFree];
  return seededShuffle(questions, seedText + '-order').map((q,i)=>({...q,id:'q'+i,options:q.options?seededShuffle(q.options,seedText+'-'+i):undefined}));
}


export function standardTests(grade,term){
 if(term!==1)return [];
 return [...unitsFor(grade,term).map(u=>({id:`t1-g${grade}-u${u.number}`,grade,term,title:'تدريب الوحدة '+u.number+': '+u.title,scope:{kind:'unit',unit:u.number},count:15,types:['choice','completion','free'],marksEach:1})),
 {id:`t1-g${grade}-full`,grade,term,title:'تدريب الترم الأول الشامل',scope:{kind:'full'},count:30,types:['choice','completion','free'],marksEach:1}];
}
export function validateDefinition(t){
 if(!t||!Number.isInteger(t.grade)||t.grade<1||t.grade>9||t.term!==1||typeof t.title!=='string'||!t.title.trim()||t.title.length>80||!Number.isInteger(t.count)||t.count<1||t.count>60||!Number.isInteger(t.marksEach)||t.marksEach<1||t.marksEach>10||!Array.isArray(t.types)||!t.types.length||t.types.some(x=>!['choice','completion','free'].includes(x)))return false;
 const s=t.scope;if(!s||!['full','unit','lesson','range'].includes(s.kind))return false;
 if(s.kind==='full')return true;
 if(!Number.isInteger(s.unit)||s.unit<1||s.unit>6)return false;
 const ns=lessons(t.grade,s.unit).map(l=>l.n);
 return s.kind==='unit'||(ns.includes(s.from)&&(s.kind==='lesson'||(ns.includes(s.to)&&s.from<=s.to)));
}
export const safeQuestion=q=>({id:q.id,type:q.type,prompt:q.prompt,word:q.word,options:q.options,marks:q.marks});
export const normalizeAnswer=x=>String(x??'').trim().toLowerCase().replace(/[.?!]+$/,'').replace(/\s+/g,' ');
export function objectiveResult(q,answer){
 if(q.type==='free')return answer.trim()?null:{score:0,feedback:'لم تُكتب إجابة.'};
 const ok=normalizeAnswer(answer)===normalizeAnswer(q.answer);
 return {score:ok?q.marks:0,feedback:ok?'إجابة صحيحة.':'الإجابة الصحيحة: '+q.answer+'.',corrected:q.explanation||''};
}
