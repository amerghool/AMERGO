import {dictionaryCatalog} from './dictionary.js'
export const clean=s=>String(s||'').toLowerCase().trim().replace(/[\u064b-\u065f\u0670ـ]/g,'').replace(/[إأآ]/g,'ا').replace(/[؟?!.،,]+$/,'').replace(/\s+/g,' ')
function distance(a,b){
 const row=Array.from({length:b.length+1},(_,i)=>i)
 for(let i=1;i<=a.length;i++){
  let prev=row[0];row[0]=i
  for(let j=1;j<=b.length;j++){
   const v=row[j]
   row[j]=Math.min(prev+Number(a[i-1]!==b[j-1]),1+v,1+row[j-1]);prev=v
  }
 }
 return row[b.length]
}
export function searchWords(rows,input){
 const k=clean(input)
 if(!k)return rows.slice(0,12)
 const hits=[]
 for(const row of rows){
  let rank=Infinity
  for(const term of [row.word,...row.meanings]){
   const s=clean(term)
   if(s===k)rank=0
   else if(s.startsWith(k))rank=Math.min(rank,1)
   else if(s.includes(k))rank=Math.min(rank,2)
   else if(k.length>3&&Math.abs(s.length-k.length)<=2){
    const n=distance(s,k)
    if(n<=(k.length>6?2:1))rank=Math.min(rank,2+n)
   }
  }
  if(Number.isFinite(rank))hits.push({row,rank})
 }
 return hits.sort((a,b)=>a.rank-b.rank).slice(0,12).map(h=>h.row)
}
export function localAnswer(input){
 const k=clean(input)
 if(/^(hello|hi|hey|اهلا|ازيك|السلام عليكم)$/.test(k))return 'Hello! How are you today?'
 if(/^(i am|i.m) (fine|good|great|happy)/.test(k))return 'Great! What do you like to do after school?'
 if(/\bin\b.*\bon\b/.test(k))return 'in لما الحاجة تكون جوّه مكان، وon لما تكون على سطحه. The pen is in the bag. The book is on the desk.'
 if(/^she go to school every day$/.test(k))return 'She goes to school every day. مع she في المضارع البسيط بنستخدم goes.'
 if(/المضارع البسيط|present simple/.test(k))return 'بنستخدمه للعادات والحقائق. I read every day. جرّب تكمل الجملة دي، He ___ every day. (read)'
 if(k==='reads')return 'He reads every day. خد بالك من حرف s مع he.'
 if(/talk about hobbies/.test(k))return 'What is your favourite hobby?'
 const key=k.replace(/^(معني |معنى |يعني ايه |ما معنى |ترجم |what does |what is |define )/,'').replace(/^كلمه |^كلمة | mean$/g,'')
 const word=dictionaryCatalog().get(key)
 if(word)return word.word+' — '+word.meanings.join('، ')
 if(/[ء-ي]/.test(key)){
  const found=searchWords([...dictionaryCatalog().values()],key).filter(w=>w.meanings.some(m=>clean(m)===key))
  if(found.length)return found.slice(0,3).map(w=>w.word).join(' · ')
 }
 return ''
}
