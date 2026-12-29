import {openPage} from './pages.js'
import {practiceBank} from './practice.js'
import {shuffled,GRADES} from './engine.js'
import {castLine} from './cast.js'
import {playSystemVoice,stopSystemVoice} from './system-voice.js'
import {effect} from './sfx.js'
import sprites from './friends.js'
import {pals} from './companion.js'
const modes=['وصّلها','حروف مبعثرة','برج القواعد']
const tips=['اختار كلمة وبعدين معناها','رتّب الحروف عشان تكوّن الكلمة','كمّل الجملة واطلع دور']
const guides=[0,4,2]
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const face=i=>i<4?'<img class="buddy buddy-'+i+'" src="/people/'+['guide','focus','mark','sound'][i]+'.svg" alt="'+['عبد الله','عبد الله','عامر','أحمد'][i]+'">':'<img alt="" src="'+window.AMERGO_ASSETS[i===4?'gogo':'amero']+'">'
export function challenge(value){
 const m=/^([1-9])-([1-6])-([0-2])-([0-9]{1,9})$/.exec(value||'')
 return m&&m.slice(1).map(Number)
}
export function cards(g,u,mode,seed){
 const bank=practiceBank(g,1,u,mode===2?'grammar':'words').filter(q=>q.type==='choice'&&q.level===0&&(mode===2||/^[a-z]+(?: [a-z]+)*$/i.test(q.word)))
 const picked=[]
 for(const q of shuffled(bank,seed)){
  if(!picked.some(p=>p.word===q.word||mode===0&&p.answer===q.answer))picked.push(q)
  if(picked.length===4)break
 }
 return picked
}
export function arcade(grade,unit,prefs={},shared=null){
 const dlg=document.createElement('section')
 dlg.className='arcade';dlg.dir='rtl';dlg.setAttribute('aria-label','ألعاب أميرجو')
 dlg.style.setProperty('--friends','url('+sprites+')')
 document.body.append(dlg)
 let mode,seed,deck,order,selected=[],done=[],miss=0,index=0,note='',locked=false,timer,muted=prefs.coachVoice===false
 if(shared)[grade,unit,mode,seed]=shared
 if(!Number.isInteger(unit)||unit<1||unit>6)unit=1
 function close(){clearTimeout(timer);stopSystemVoice();dlg.remove();if(shared)location.replace(location.pathname)}
 dlg.onclose=close
 function voice(i,event){
  if(!muted||event==='intro')playSystemVoice(castLine(i,event),'ar',{volume:prefs.voiceVolume??.85,pal:i})
 }
 function frame(body){
  dlg.innerHTML='<div class="arc-head"><button data-act="back">'+(mode==null?'إغلاق':'رجوع')+'</button><strong>ألعاب أميرجو</strong><button data-act="mute">'+(muted?'شغّل الصوت':'اكتم الصوت')+'</button></div>'+body
 }
 function lobby(){
  mode=null;stopSystemVoice()
  frame('<h2>هنلعب إيه؟</h2><label>'+esc(GRADES[grade-1])+' · الترم الأول <select aria-label="الوحدة">'+Array.from({length:6},(_,i)=>'<option '+(i+1===unit?'selected':'')+' value="'+(i+1)+'">الوحدة '+(i+1)+'</option>').join('')+'</select></label>'+
  modes.map((m,i)=>'<button class="game-tile tile-'+i+'" data-act="play" data-n="'+i+'">'+face(guides[i])+'<span><b>'+m+'</b><small>'+tips[i]+'</small></span>‹</button>').join('')+
  '<h3>اسمع صوت كل صاحب</h3><div class="arc-cast">'+pals.map((name,i)=>'<button data-act="hear" data-n="'+i+'">'+face(i)+name+'</button>').join('')+'</div>')
  dlg.querySelector('select').onchange=e=>unit=Number(e.target.value)
  dlg.scrollTop=0
 }
 function begin(m,s){
  stopSystemVoice();mode=m;seed=s;deck=cards(grade,unit,m,s)
  order=shuffled(deck.map((_,i)=>i),seed+65)
  done=[];selected=[];miss=index=0;note='';locked=false
  draw();dlg.scrollTop=0;if(!shared)voice(guides[mode],'start')
 }
 const button=(a,n,t,cls='',off=false)=>'<button dir="auto" data-act="'+a+'" data-n="'+n+'" class="'+cls+'" '+(off?'disabled':'')+'>'+esc(t)+'</button>'
 function draw(){
  const i=guides[mode],q=deck[index],finished=index===deck.length
  let body=''
  if(finished)body='<h2>وصلت للقمة!</h2><p>أتقنت '+index+' من '+deck.length+' · محاولات إضافية '+miss+'</p>'+button('play',mode,'جولة جديدة','arc-next')
  else if(mode===0)body='<div class="pairs">'+deck.map((x,j)=>button('pair',j,x.word,selected[0]===j?'picked':'',done.includes(j))+button('pair',order[j]+10,deck[order[j]].answer,selected[0]===order[j]+10?'picked':'',done.includes(order[j]))).join('')+'</div>'
  else if(mode===1){
   const letters=shuffled([...q.word.replaceAll(' ','')],seed+index)
   const built=selected.map(k=>letters[k]).join('')
   body='<h2>'+esc(q.answer)+'</h2><div dir="ltr" class="arc-built">'+esc(built||'…')+'</div><div class="tiles" dir="ltr">'+letters.map((v,j)=>button('letter',j,v,'',selected.includes(j))).join('')+'</div>'+button('undo',0,'تراجع','',!selected.length)
  }else body='<h2 dir="ltr">'+esc(q.word)+'</h2><div class="tiles">'+shuffled(q.options,seed+index).map(v=>button('option',q.options.indexOf(v),v)).join('')+'</div>'
  frame('<div class="arc-guide '+(finished?'won':'')+'">'+face(i)+'<div><b>'+modes[mode]+' مع '+pals[i]+'</b><small>'+tips[mode]+'</small><progress value="'+index+'" max="'+deck.length+'"></progress></div></div><div class="arc-board">'+body+'</div><div role="status">'+esc(note)+'</div>'+button('share',0,'شارك التحدي','arc-share')+'<div class="share-result"></div>')
 }
 function check(ok){
  locked=true
  note=ok?'عاش!':'جرّب تاني'+(mode===2?' · '+deck[index].explanation:mode===1?' · '+deck[index].word:'')
  if(!ok)miss++
  if(prefs.sound!==false)effect(ok?'correct':'wrong')
  draw();dlg.querySelector('.arc-board').classList.add(ok?'hit':'oops')
  voice(guides[mode],ok?(index+1===deck.length?'done':'correct'):'wrong')
  timer=setTimeout(()=>{
   if(ok){if(mode===0)done.push(selected[0]%10);index++}
   selected=[];locked=false;note='';draw()
  },ok?720:1650)
 }
 dlg.onclick=async e=>{
  const b=e.target.closest('[data-act]');if(!b)return
  const a=b.dataset.act,n=Number(b.dataset.n)
  if(a==='back'){clearTimeout(timer);if(mode==null||shared)dlg.close();else lobby();return}
  if(a==='mute'){muted=!muted;if(muted)stopSystemVoice();b.textContent=muted?'شغّل الصوت':'اكتم الصوت';return}
  if(a==='share'){
   const url=location.origin+location.pathname+'?game='+[grade,unit,mode,seed].join('-')
   try{if(navigator.share)return await navigator.share({title:'أميرجو',text:'جرّب '+modes[mode]+' معايا!',url})
    await navigator.clipboard.writeText(url);b.textContent='اتنسخ الرابط ✓'
   }catch(err){if(err.name==='AbortError')return;const input=document.createElement('input');input.value=url;input.readOnly=true;dlg.querySelector('.share-result')?.replaceChildren(input);input.select()}
   return
  }
  if(locked)return
  if(a==='play')begin(n,Math.floor(Math.random()*1e9))
  if(a==='hear'){dlg.querySelector('.arc-cast .coach')?.classList.remove('coach');b.classList.add('coach');voice(n,'intro')}
  if(a==='pair'){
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
  if(a==='option')check(deck[index].options[n]===deck[index].answer)
 }
 if(shared)begin(mode,seed);else lobby()
 openPage(dlg,'arcade','ألعاب أميرجو')
}
