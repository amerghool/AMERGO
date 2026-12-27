// Keep only complete dialogue pairs. No transcript is persisted.
export function context(history,question){
 const messages=[{role:'user',content:question}]
 let size=question.length
 for(let n=history.length-2;n>=0&&messages.length<7;n-=2){
  const pair=history.slice(n,n+2)
  size+=pair[0].content.length+pair[1].content.length
  if(size>5000)break
  messages.unshift(...pair)
 }
 return messages
}
export function chatSession(){
 let history=[]
 return {
  mode:'explain',
  next(question){return context(history,question)},
  save(turns,answer){history=[...turns,{role:'assistant',content:answer}]},
  reset(){history=[]}
 }
}
