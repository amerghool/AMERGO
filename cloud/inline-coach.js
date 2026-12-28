import {localExample} from './nano.js'
import {normalize} from './engine.js'

// Restricted Damerau-Levenshtein alignment, preserving the actual edit positions.
export function edits(input,answer){
 const a=normalize(input),b=normalize(answer)
 if(!b||a.length>90||b.length>90)return []
 const d=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i||j))
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
  d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+Number(a[i-1]!==b[j-1]))
  if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],1+d[i-2][j-2])
 }
 let i=a.length,j=b.length
 const out=[]
 while(i||j){
  if(i&&j&&a[i-1]===b[j-1]){i--;j--;continue}
  if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]&&d[i][j]===d[i-2][j-2]+1){
   i-=2;j-=2;out.unshift({kind:'swap',i,j});continue
  }
  if(i&&j&&d[i][j]===d[i-1][j-1]+1){i--;j--;out.unshift({kind:'replace',i,j});continue}
  if(j&&d[i][j]===d[i][j-1]+1){j--;out.unshift({kind:'missing',i,j});continue}
  i--;out.unshift({kind:'extra',i,j})
 }
 return out
}
export function hint(input,target,live=false){
 const a=normalize(input),b=normalize(target)
 if(!a||!b||a.length>90||!/^[-a-z ']+$/.test(b))return ''
 if(/[؀-ۿ]/.test(a))return 'حوّل الكيبورد للإنجليزي وجرّب تاني.'
 if(a===b)return 'مظبوط! اضغط تحقّق علشان تسجّل الإجابة.'
 if(live&&b.startsWith(a))return a.length===b.length-1?'فاضل حرف واحد.':''
 let end=b.length
 if(live&&a.length<b.length-1){
  end=a.length
  for(const n of [a.length-1,a.length+1]){
   if(n>0&&edits(a,b.slice(0,n)).length<edits(a,b.slice(0,end)).length)end=n
  }
 }
 const changes=edits(a,b.slice(0,end))
 if(!changes.length)return ''
 if(changes.length>2)return 'راجع معنى الكلمة وجرّب تكتبها من الأول.'
 const {kind,i,j}=changes[0],pos=i+1
 const label=c=>c===' '?'مسافة':'الحرف '+c.toUpperCase()
 if(kind==='swap')return 'بدّل مكان الحرفين رقم '+pos+' و'+(pos+1)+'.'
 if(kind==='missing')return (live?'فيه حرف ناقص': 'ناقص '+label(b[j]))+(i===a.length?' في الآخر.':' في المكان رقم '+pos+'.')
 if(kind==='extra')return 'فيه حرف زيادة في المكان رقم '+pos+'.'
 return live?'راجع الحرف رقم '+pos+'.':'في المكان رقم '+pos+' اكتب '+label(b[j])+'.'
}
export function recall(bank,cards){
 const items=new Map()
 for(const q of bank)if(q.type==='typing'&&q.track==='words'&&!q.audio&&typeof q.answer==='string'&&/^[-a-z ']+$/i.test(q.answer)&&!items.has(normalize(q.answer)))items.set(normalize(q.answer),q)
 return [...items.values()].sort((a,b)=>(cards[a.id]?.wins??.5)-(cards[b.id]?.wins??.5)).slice(0,10)
}
export function lessonContext(q,answer){
 const typed=q.type==='typing'
 const mistakes=typed?edits(answer,q.answer):[]
 const error=typed?(mistakes.length>2?'different word':mistakes.map(x=>x.kind+' at '+(x.i+1)).join(', ')):'incorrect choice'
 // Never forward free text entered by a student.
 return JSON.stringify({exercise:String(q.word).slice(0,200),task:String(q.prompt).slice(0,110),correctAnswer:String(q.answer).slice(0,90),error,choice:!typed&&q.options?.includes(answer)?String(answer).slice(0,90):undefined})
}
export async function explainInline(q,answer,grade,token){
 const example=await localExample(q)
 if(example)return [q.explanation,example].filter(Boolean).join(' · ')
 const auth=await token?.()
 if(!auth)throw Error('login')
 const response=await fetch('/api/study-chat',{method:'POST',headers:{Authorization:'Bearer '+auth,'Content-Type':'application/json'},signal:AbortSignal.timeout(15000),body:JSON.stringify({grade,consent:true,mode:'explain',inline:true,messages:[{role:'user',content:lessonContext(q,answer)}]})})
 const result=await response.json()
 if(!response.ok||result.discard||!result.text)throw Error('unavailable')
 return result.text
}
