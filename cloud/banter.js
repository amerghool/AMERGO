// The teacher picks a tone. Only reviewed lines can appear in student exercises.
const jokes=[
 ['الكلمة عاملة نفسها مستخبية؟','الحروف بتلعب استغماية؟','لسّه بتفكّر ولا نجيب عدسة؟'],
 ['الفعل هرب للماضي ولا إيه؟','نرجّع الزمن ثانية؟','الساعة عندك ماشية بالعكس؟'],
 ['القاعدة عاملة فيها لغز؟','نلبس نضّارة المحقّق؟','مين خبّى الفاعل؟'],
 ['الصوت جري مننا ولا إيه؟','نسمعها تاني بالراحة؟','ودانك في وضع الطيران؟'],
 ['لسّه قدّامك كتير ولا إيه؟','أجهّز الكاس ولا أستنى؟','هو السؤال طلب وقت مستقطع؟'],
 ['لسّه قدّامك كتير ولا إيه؟','نجيب شاي ولا نكمّل؟','أنا هنا، ما رحتش الفسحة!']
]
const calm=['أنا معاك، خد وقتك.','واحدة واحدة، هنفكّها سوا.','مفيش سباق، ركّز براحتك.']
const cheer=['فاضل خطوة وتفرق معاك!','يلا يا نجم، جرّب!','أنا مراهن عليك!']
export function quip(pal,tone,index){
 const lines=tone==='calm'?calm:tone==='cheer'?cheer:jokes[pal]
 return lines[index%lines.length]
}
export async function toneFor(l,grade,getToken,signal){
 const fallback=l.master.retry?'calm':l.streak>=3?'cheer':'play'
 if(!getToken)return fallback
 try{
  const token=await getToken()
  if(!token||signal.aborted)return fallback
  const context=l.master.retry?'retry':l.streak>=3?'streak':l.selected?'thinking':'waiting'
  const r=await fetch('/api/study-chat',{method:'POST',signal,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({grade,consent:true,coachingTone:true,mode:'explain',messages:[{role:'user',content:context}]})})
  if(!r.ok)return fallback
  const {text}=await r.json()
  return !l.master.retry&&['calm','play','cheer'].includes(text)?text:fallback
 }catch{return fallback}
}
