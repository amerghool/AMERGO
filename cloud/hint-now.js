const fold=v=>String(v??'').normalize('NFKD').toLowerCase().replace(/[\p{M}ـ]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
export function safeTip(text,q){
 if(typeof text!=='string'||text.length>230||text.length<6||/(?:https?:|www\.|[<>@]|الاجابة هي|الإجابة هي|الخيار (?:الأول|الثاني|الثالث|الرابع)|اختار رقم)/i.test(text))return false
 const normalized=' '+fold(text)+' '
 return ![q.answer,...(q.options||[])].some(x=>{
  const a=fold(x)
  return a&&(normalized.includes(' '+a+' ')||(/[ء-ي]/.test(a)&&a.length>=3&&normalized.includes(a)))
 })
}
// Derive safe grammar clues from visible sentence markers, not a model guess.
export function grammarCue(q){
 const sentence=String(q?.word??q?.exercise??'')
 if(!['grammar','verbs'].includes(q?.track??q?.skill))return ''
 if(/\b(?:has|have)\s+_{2,}/i.test(sentence))return 'بعد have أو has، فكّر في التصريف الثالث للفعل.'
 if(/\bhad\s+_{2,}/i.test(sentence))return 'بعد had، فكّر في التصريف الثالث للفعل.'
 if(/\b(?:will|can|could|should|must|might|may)\s+_{2,}/i.test(sentence))return 'بعد الفعل المساعد هنا، فكّر في الفعل في صورته الأصلية.'
 if(/\b(?:did|didn.t|does|doesn.t|do|don.t)\s+_{2,}/i.test(sentence))return 'بعد الفعل المساعد في السؤال أو النفي، فكّر في الصورة الأصلية للفعل.'
 if(/\b(yesterday|ago|last)\b/i.test(sentence))return 'حدّد علامة الماضي في الجملة. هل فيه فعل مساعد قبل الفراغ؟'
 return ''
}
export function quickTip(q){
 const cue=grammarCue(q);if(cue)return cue
 if(q.script){
  if(/^When/i.test(q.prompt))return 'كلمة When بتسأل عن الوقت. ركّز في اسم اليوم في أول جملة.'
  if(/^Who/i.test(q.prompt))return 'اسمع اللي بعد with علشان تعرف مين كان معاها.'
  if(/problem/i.test(q.prompt))return 'ركّز على آخر جملتين. إيه اللي حصل قبل ما يلاقوا الحل؟'
  if(/together/i.test(q.prompt))return 'ركّز على الفعل اللي بييجي بعد they.'
 }
 if(q.script||q.id?.endsWith('-listen'))return 'اسمع الجملة كاملة، وحدّد مين بيتكلم وإيه اللي حصل.'
 if(q.type==='typing'&&/^[a-z]{3,}$/i.test(q.answer))return 'الكلمة فيها '+q.answer.length+' حروف. جرّب تقسّمها لمقاطع قبل ما تكتبها.'
 if(q.track==='verbs')return 'دوّر على كلمة تدلّ على الزمن، وبعدها فكّر في تصريف الفعل.'
 if(q.track==='grammar')return /\b(yesterday|ago|last)\b/i.test(q.word)?'حدّد علامة الماضي في الجملة. هل فيه فعل مساعد قبل الفراغ؟':'حدّد الفاعل وزمن الجملة قبل ما تقارن الاختيارات.'
 return 'جرّب تتخيّل الكلمة في موقف من يومك، واستبعد المعاني اللي مش مناسبة.'
}
export async function requestTip(q,pal,grade,getToken,signal,readAloud=false){
 const token=await getToken?.()
 if(!token||signal.aborted)return ''
 const content=JSON.stringify({skill:q.track,task:String(q.prompt).slice(0,110),exercise:String(q.script?"Listen for a clue. Explain the question word only.":q.word).slice(0,240),format:q.type})
 const r=await fetch('/api/study-chat',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},signal,body:JSON.stringify({grade,pal,hint:true,quickHint:true,readAloud,consent:true,mode:'explain',messages:[{role:'user',content}]})})
 if(!r.ok)return ''
 const d=await r.json()
 return !d.discard&&safeTip(d.text,q)?{...d,text:d.text.trim()}:''
}
