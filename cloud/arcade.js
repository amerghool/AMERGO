import {openPage} from './pages.js'
import {practiceBank} from './practice.js'
import {unitsFor} from './units.js'
import {shuffled,GRADES} from './engine.js'
import {castLine} from './cast.js'
import {playSystemVoice,stopSystemVoice} from './system-voice.js'
import {effect} from './sfx.js'
import {dockIcon} from './nav-art.js'

export const gameModes=[
 {id:0,title:'وصّلها',tip:'اربط الكلمة بالمعنى الصحيح',icon:'match',guide:0},
 {id:1,title:'حروف مبعثرة',tip:'رتّب حروف الكلمة',icon:'letters',guide:4},
 {id:3,title:'بطاقات الذاكرة',tip:'اكتشف الأزواج المتطابقة',icon:'memory',guide:3}
]
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function challenge(value){
 const modern=/^([1-9])-([12])-([0-6])-([013])-([0-9]{1,9})$/.exec(value||'')
 if(modern){
  const [g,t,u,m,s]=modern.slice(1).map(Number)
  return (t===1?u>=1:u===0)?[g,u,m,s,t]:null
 }
 const legacy=/^([1-9])-([1-6])-([01])-([0-9]{1,9})$/.exec(value||'')
 return legacy?legacy.slice(1).map(Number):null
}
export function cards(g,u,mode,seed,term=1){
 if(!gameModes.some(x=>x.id===mode)||!Number.isInteger(g)||g<1||g>9||![1,2].includes(term)||!Number.isInteger(u)||(term===1?u<1||u>6:u!==0))return []
 const bank=practiceBank(g,term,u,'words').filter(q=>q.type==='choice'&&q.level===0&&/^[a-z]+(?: [a-z]+)*$/i.test(q.word))
 const picked=[]
 for(const q of shuffled(bank,seed)){
  if(!picked.some(p=>p.word===q.word||p.answer===q.answer))picked.push(q)
  if(picked.length===4)break
 }
 return picked
}
export function arcade(grade,unit,prefs={},shared=null,term=1,initialMode=null){
 const dlg=document.createElement('section')
 dlg.className='arcade';dlg.dir='rtl';dlg.setAttribute('aria-label','ألعاب أميرجو')
 document.body.append(dlg)
 let mode,seed,deck,order,selected=[],done=[],miss=0,index=0,note='',locked=false,timer,muted=prefs.coachVoice===false
 if(shared)[grade,unit,mode,seed,term=1]=shared
 const units=unitsFor(grade,term)
 unit=units.some(u=>u.number===unit)?unit:units[0]?.number??0
 const game=()=>gameModes.find(g=>g.id===mode)
 dlg.onclose=()=>{clearTimeout(timer);stopSystemVoice();dlg.remove();if(shared)location.replace(location.pathname)}
 function voice(event){
  if(!muted)playSystemVoice(castLine(game().guide,event),'ar',{volume:prefs.voiceVolume??.85,pal:game().guide,grade,term})
 }
 function frame(body){
  dlg.innerHTML='<div class="arc-head">'+(mode==null?'':'<button data-act="back">'+dockIcon('chev',18)+' الألعاب</button>')+'<button data-act="mute" aria-pressed="'+muted+'">'+dockIcon(muted?'mute':'volume',18)+(muted?'شغّل الصوت':'اكتم الصوت')+'</button></div>'+body
 }
 function lobby(){
  mode=null;stopSystemVoice()
  frame('<label class="game-unit">'+esc(GRADES[grade-1])+' · '+(term===1?'الترم الأول <select aria-label="الوحدة">'+units.map(u=>'<option '+(u.number===unit?'selected':'')+' value="'+u.number+'">الوحدة '+u.number+'</option>').join('')+'</select>':'تدريب عام غير مرتبط بالمنهج الرسمي')+'</label><div class="game-list">'+
   gameModes.map(g=>'<button class="game-option" data-act="play" data-n="'+g.id+'"><span class="game-symbol">'+dockIcon(g.icon,30)+'</span><span><b>'+g.title+'</b><small>'+g.tip+'</small></span>'+dockIcon('chev',20)+'</button>').join('')+'</div>')
  const picker=dlg.querySelector('select')
  if(picker)picker.onchange=e=>unit=Number(e.target.value)
 }
 function begin(m,s){
  if(!gameModes.some(g=>g.id===m))return
  stopSystemVoice();mode=m;seed=s;deck=cards(grade,unit,m,s,term)
  order=shuffled(deck.map((_,i)=>i),seed+65)
  if(m===3)order=shuffled(deck.flatMap((_,i)=>[i,i+10]),seed+65)
  done=[];selected=[];miss=index=0;note='';locked=false
  draw();if(!shared&&deck.length)voice('start')
 }
 const button=(a,n,t,cls='',off=false)=>'<button dir="auto" data-act="'+a+'" data-n="'+n+'" class="'+cls+'" '+(off?'disabled':'')+'>'+esc(t)+'</button>'
 function draw(){
  const q=deck[index],finished=index===deck.length,g=game()
  let body=''
  if(!deck.length)body='<p role="status">لا توجد كلمات كافية لهذه الجولة.</p>'
  else if(finished)body='<h2>أتممت الجولة!</h2><p>أتقنت '+index+' من '+deck.length+' · محاولات إضافية '+miss+'</p>'+button('play',mode,'جولة جديدة','arc-next')
  else if(mode===0)body='<div class="pairs">'+deck.map((x,j)=>button('pair',j,x.word,selected[0]===j?'picked':'',done.includes(j))+button('pair',order[j]+10,deck[order[j]].answer,selected[0]===order[j]+10?'picked':'',done.includes(order[j]))).join('')+'</div>'
  else if(mode===1){
   const letters=shuffled([...q.word.replaceAll(' ','')],seed+index)
   const built=selected.map(k=>letters[k]).join('')
   body='<h2>'+esc(q.answer)+'</h2><div dir="ltr" class="arc-built">'+esc(built||'…')+'</div><div class="tiles" dir="ltr">'+letters.map((v,j)=>button('letter',j,v,'',selected.includes(j))).join('')+'</div>'+button('undo',0,'تراجع','',!selected.length)
  }else{
   body='<div class="arc-memory">'+order.map((n,j)=>{
    const complete=done.includes(n%10),revealed=complete||selected.includes(j)
    return '<button data-act="flip" data-n="'+j+'" aria-label="'+(complete?'تم التطابق':revealed?esc(n<10?deck[n].word:deck[n%10].answer):'بطاقة '+(j+1))+'" '+(complete?'disabled':'')+' class="'+(complete?'matched':revealed?'revealed':'')+'">'+(revealed?esc(n<10?deck[n].word:deck[n%10].answer):dockIcon('memory',24))+'</button>'
   }).join('')+'</div>'
  }
  frame('<div class="arc-guide"><span class="game-symbol">'+dockIcon(g.icon,32)+'</span><div><b>'+g.title+'</b><small>'+g.tip+'</small><progress aria-label="التقدم" value="'+index+'" max="'+Math.max(1,deck.length)+'"></progress></div></div><div class="arc-board">'+body+'</div><div role="status">'+esc(note)+'</div>'+(deck.length?button('share',0,'شارك التحدي','arc-share')+'<div class="share-result"></div>':''))
 }
 function check(ok){
  locked=true;note=ok?'أحسنت!':'جرّب مرة أخرى';if(!ok)miss++
  if(prefs.sound!==false)effect(ok?'correct':'wrong')
  draw();dlg.querySelector('.arc-board').classList.add(ok?'hit':'oops')
  voice(ok?(index+1===deck.length?'done':'correct'):'wrong')
  timer=setTimeout(()=>{
   if(ok){if(mode===0)done.push(selected[0]%10);if(mode===3)done.push(order[selected[0]]%10);index++}
   selected=[];locked=false;note='';draw()
  },ok?720:1200)
 }
 dlg.onclick=async e=>{
  const b=e.target.closest('[data-act]');if(!b)return
  const a=b.dataset.act,n=Number(b.dataset.n)
  if(a==='back'){clearTimeout(timer);if(shared||initialMode!==null)dlg.close();else lobby();return}
  if(a==='mute'){muted=!muted;if(muted)stopSystemVoice();b.setAttribute('aria-pressed',muted);b.innerHTML=dockIcon(muted?'mute':'volume',18)+(muted?'شغّل الصوت':'اكتم الصوت');return}
  if(a==='share'){
   const url=location.origin+location.pathname+'?game='+[grade,term,unit,mode,seed].join('-')
   try{if(navigator.share)return await navigator.share({title:'أميرجو',text:'جرّب '+game().title+' معايا!',url})
    await navigator.clipboard.writeText(url);b.textContent='تم نسخ الرابط'
   }catch(err){if(err.name==='AbortError')return;const input=document.createElement('input');input.value=url;input.readOnly=true;dlg.querySelector('.share-result')?.replaceChildren(input);input.select()}
   return
  }
  if(locked)return
  if(a==='play')begin(n,Math.floor(Math.random()*1e9))
  if(a==='pair'){
   if(done.includes(n%10))return
   if(!selected.length||Math.floor(n/10)===Math.floor(selected[0]/10)){selected=[n];draw()}
   else check(n%10===selected[0]%10)
  }
  if(a==='undo'){selected.pop();draw()}
  if(a==='letter'){
   selected.push(n)
   const word=deck[index].word.replaceAll(' ','')
   const letters=shuffled([...word],seed+index)
   if(selected.length===word.length)check(selected.map(k=>letters[k]).join('')===word)
   else draw()
  }
  if(a==='flip'&&!selected.includes(n)&&!done.includes(order[n]%10)){
   selected.push(n);draw()
   if(selected.length===2)check(order[selected[0]]%10===order[selected[1]]%10)
  }
 }
 if(shared)begin(mode,seed);else if(initialMode!==null)begin(initialMode,Math.floor(Math.random()*1e9));else lobby()
 openPage(dlg,'arcade','ألعاب أميرجو')
}
