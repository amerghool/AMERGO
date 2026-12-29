const worlds=[
 ['مدينة المستقبل','#143fa0','#35c8fc','#7ceaff'],
 ['غابة الأسرار','#075b4f','#6ed796','#d6fa92'],
 ['أعماق البحار','#063783','#18b9c4','#7ef9ed'],
 ['قمم الجليد','#34528d','#a1cbff','#f7fdff'],
 ['محطة النجوم','#26166c','#694ae2','#ffae68'],
 ['قلعة التحدّي','#873254','#fa9252','#ffdb72']]
export function landscape(n){
 const [title,a,b,c]=worlds[n-1]
 let scene=''
 for(let j=0;j<11;j++){
  const x=12+j*36,h=18+(j*23)%47
  const tower='<path d="M-14 0V-'+h+'h28V0" fill="'+a+'"/><path d="M0 0V-'+h+'h14V0" opacity=".22"/><path d="M-9 -12v-9m0 -5v-6" stroke="#ffdf95" stroke-width="5"/>'
  const art=[
   tower+'<path d="M-14 -'+h+'l14 -9 14 9" fill="'+c+'"/>',
   '<path d="M0 2v-30" stroke="'+a+'" stroke-width="7"/><path d="M-24 -12L0 -78 24 -12Z" fill="'+c+'"/><path d="M0 -78V-12H24Z" fill="'+a+'" opacity=".6"/>',
   '<path d="M0 0q-13 -20 2 -49M1 -18l13 -15M-4 -22l-14 -10" fill="none" stroke="'+(j%2?c:'#ffa48b')+'" stroke-linecap="round" stroke-width="6"/><circle cy="-64" r="4" fill="none" stroke="white"/>',
   '<path d="M-60 0L0 -82 60 0" fill="'+c+'"/><path d="M0 -82V0H60" fill="#93b4e8"/><path d="M-24 -49L0 -82 23 -50 8 -56 0 -47 -8 -55" fill="white"/>',
   '<circle cy="-50" r="20" fill="'+(j%2?c:'#9d80ff')+'"/><ellipse cy="-50" rx="31" ry="6" fill="none" stroke="white" stroke-width="3" transform="rotate(-25 0 -50)"/>',
   tower+'<path d="M-19 -'+h+'l19 -31 19 31" fill="'+c+'"/>'
  ][n-1]
  if(n!==5||j%3===1)scene+='<g transform="translate('+x+' 115) scale('+(0.58+h/110)+')">'+art+'</g>'
 }
 return '<div class="vista" data-world="'+n+'" style="--sky:'+a+'"><svg viewBox="0 0 390 130" aria-hidden="true"><defs><linearGradient id="w'+n+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs><rect width="390" height="130" fill="url(#w'+n+')"/><circle cx="300" cy="55" r="30" fill="'+c+'"/>'+scene+'<path d="M0 105Q90 85 180 110T390 96V130H0Z" fill="'+a+'"/></svg><b>'+title+'</b></div>'
}
export function personal(s,bank,now=Date.now()){
 const items=bank.filter(q=>s.cards[q.id]).sort((a,b)=>s.cards[a.id].wins-s.cards[b.id].wins||s.cards[a.id].due-s.cards[b.id].due)
 const queue=items.filter(q=>!s.cards[q.id].wins||s.cards[q.id].due<=now)
 const picks=queue.slice(0,12).map(q=>{
  const w=s.cards[q.id].wins
  if(q.track==='words'&&q.level===0&&q.type==='choice'&&w>0&&/^[a-z ]+$/i.test(q.word))
   return {...q,type:'typing',prompt:'اكتب الكلمة بالإنجليزية من الذاكرة',answer:q.word,word:q.answer,audio:null}
  return q
 })
 return {picks,count:queue.length,learned:items.filter(q=>s.cards[q.id].wins>0).length}
}
const gear=[['بداية',0,''],['نجمة',12,'⭐'],['نظارة',24,'🕶️'],['تاج',45,'👑'],['رائد فضاء',70,'🚀'],['بحّار',8,'⚓'],['فنان',18,'🎨'],['بطل الدوري',35,'🏅'],['عامر',50,'⚡']]
export function balance(s){return Math.floor(s.xp/10)+5*(s.chests||0)-(s.owned||[]).reduce((a,i)=>a+(gear[i]?.[1]||0),0)}
export function locker(s,i){
 if(!gear[i])return
 s.owned??=[]
 if(i&&!s.owned.includes(i)){if(balance(s)<gear[i][1])return;s.owned.push(i)}
 s.gear=i
}
export function buddy(s,faces){
 const stage=s.xp>=600?3:s.xp>=150?2:1
 return '<span data-gear-id="'+(s.gear||0)+'" data-guide="'+(s.pal??5)+'" class="my-pal stage-'+stage+'">'+faces(s.pal??5)+'<i>'+(gear[s.gear]?.[2]||'')+'</i></span>'
}
export function room(s,faces,pals,learned,tab=0,plan=""){
 const milestones=Math.floor(s.xp/100)
 return '<section class="den panel"><nav class="calm-tabs">'+['رفيقي','المتجر','إنجازاتي'].map((t,i)=>'<button data-den-tab="'+i+'" aria-pressed="'+(i===tab)+'">'+t+'</button>').join('')+'</nav>'+(tab===0?''+buddy(s,faces)+'<h3>'+pals[s.pal??5]+' · '+(s.xp>=600?'أسطورة':s.xp>=150?'مغامر':'مستكشف')+'</h3><div class="cast-row">'+[0,1,3,4,5].map(i=>{const name=pals[i];return '<button data-pal="'+i+'" aria-pressed="'+(([0,1,5,3,4,5][s.pal??5])===i)+'">'+faces(i)+['الكلمات','الأفعال','القواعد','الاستماع','التحديات','المراجعة'][i]+'</button>'}).join('')+'</div><button class="primary" data-teach="'+(s.pal??5)+'">ابدأ تدريبك الشخصي</button>':tab===1?'<h3>متجر الرفاق · '+balance(s)+' 🪙</h3><p>كل ١٠ نقاط بعملة، وكل ١٠٠ نقطة بتفتح صندوق فيه ٥ عملات.</p><button class="primary" data-loot '+(milestones>(s.chests||0)?'':'disabled')+'>افتح صندوق المكافأة</button><div class="gear">'+gear.map(([label,cost,g],i)=>'<button data-gear="'+i+'" aria-pressed="'+((s.gear||0)===i)+'" '+(cost>balance(s)&&!s.owned?.includes(i)?'disabled':'')+'>'+g+' '+label+' · '+((s.gear||0)===i?'مُختار':!cost||s.owned?.includes(i)?'ارتدِ':cost+' 🪙')+'</button>').join('')+'</div>':plan+'<h3>إنجازاتك</h3><p>'+[1,10,50,100].map(n=>(learned>=n?'🏅':'○')+' '+n).join('　')+'</p><button class="secondary" data-certificate '+(learned<10?'disabled':'')+'>شهادة إنجاز بعد ١٠ أسئلة مختلفة</button>')+'</section>'
}
