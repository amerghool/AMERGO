export function owner(q){
 if(q.track==='listen'||q.id.endsWith('-listen'))return 3
 return {words:0,verbs:1,grammar:2}[q.track]??4
}
// Reconstruct per-learner memory from existing saved practice. Never persist utterances.
export function learningPlan(state,bank,now=Date.now()){
 const misses=new Map()
 for(const a of state.attempts||[])if(!a.ok)misses.set(a.id,(misses.get(a.id)||0)+1)
 function priority(q){
  const card=state.cards[q.id]
  if(!card)return 20-q.level
  const errors=Math.min(8,misses.get(q.id)||0)
  return (!card.wins?100:card.due<=now?75:card.wins===1&&errors?45:5)+errors-Math.min(4,card.wins)
 }
 const ordered=[...new Map(bank.map(q=>[q.id,q])).values()].sort((a,b)=>priority(b)-priority(a))
 const summaries=Array.from({length:6},(_,i)=>{
  const items=i>=4?ordered:ordered.filter(q=>owner(q)===i)
  let wrong=0,due=0,learned=0,recovered=0
  for(const q of items){
   const card=state.cards[q.id]
   if(!card)continue
   if(!card.wins)wrong++
   else {learned++;if(card.due<=now)due++;if(misses.has(q.id))recovered++}
  }
  const questions=n=>n===1?'سؤال واحد':n===2?'سؤالان':n+' '+(n%100>=3&&n%100<=10?'أسئلة':'سؤالًا')
  const note=wrong?'نصلّح '+wrong+' من أخطائك':due?'حان وقت المراجعة · '+questions(due):recovered?'صحّحت '+recovered+' من أخطائك':learned?'إجابات صحيحة · '+questions(learned):'نبدأ أول تدريب؟'
  return {items,wrong,due,learned,recovered,note}
 })
 return {summaries,guide:ordered.length?owner(ordered[0]):5,ordered}
}
export function duel(plan,random=Math.random){
 const groups=plan.summaries.slice(0,4).map(s=>{
  const n=s.wrong+s.due
  const priority=s.items.slice(0,n)
  const pool=s.items.slice(n)
  // Keep the student's pending corrections, then mix levels for each rematch.
  const mixed=[]
  for(const level of [0,1,2]){
   const options=pool.filter(q=>q.level===level)
   if(options.length)mixed.push(options[Math.floor(random()*options.length)])
  }
  return [...priority,...mixed,...pool.filter(q=>!mixed.includes(q))]
 })
 const result=[]
 while(result.length<10&&groups.some(g=>g.length)){
  for(const g of groups)if(g.length&&result.length<10)result.push(g.shift())
 }
 return result
}
