import {shuffled} from './engine.js'
import {cards} from './arcade.js'
import {effect} from './sfx.js'
import {castLine} from './cast.js'
import {playSystemVoice,stopSystemVoice} from './system-voice.js'
const games=['سباق البوابات','دافع عن القلعة','سهم الكلمات','ابحث عن الكلمة','بطاقات الذاكرة']
const guides=[0,2,4,1,3]
export function playground(node,grade,prefs,faces){
 let unit=1,g=0,deck,index,picked,solved,steps,busy,grid,errors
 const button=(a,n,t)=>'<button data-fun="'+a+'" data-n="'+n+'">'+t+'</button>'
 const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;')
 const title=()=>'<header>'+button('menu',0,'رجوع')+'<b>'+games[g]+'</b><span>'+index+' / '+deck.length+'</span></header>'
 function menu(){
  stopSystemVoice();busy=false;node.dataset.game='menu'
  node.innerHTML='<div class="game-launches"><button class="game-launch chess-launch" data-chess="yes"><span aria-hidden="true">♞</span><b>شطرنج أميرجو</b></button><button class="game-launch" data-nav="arena"><b>العب مع صاحبك</b><small>مواجهة مباشرة</small></button><button class="game-launch" data-games="1"><b>ألعاب أميرجو</b><small>وصّلها، الحروف، القواعد</small></button><button class="game-launch" data-maze="1" data-unit="'+unit+'"><b>تحدي المتاهة</b><small>حلّ وتحرّك</small></button></div><label class="game-unit">الترم الأول · <select>'+[1,2,3,4,5,6].map(i=>'<option value="'+i+'" '+(unit===i?'selected':'')+'>الوحدة '+i+'</option>').join('')+'</select></label>'+games.map((t,i)=>button('game',i,'<span class="game-art game-art-'+i+'">'+faces(guides[i])+'</span><span class="game-name">'+t+'</span>')).join('')
  node.querySelector('select').onchange=e=>{unit=+e.target.value;node.querySelector('[data-maze]').dataset.unit=String(unit)}
 }
 function begin(){
  deck=cards(grade,unit,g===1?2:0,Math.floor(Math.random()*100000));index=errors=0;picked=[];solved=[];busy=false
  steps=shuffled(deck.flatMap((q,i)=>[{t:q.word,i},{t:q.answer,i}]),Date.now())
  makeGrid();draw()
 }
 function makeGrid(){
  if(g!==3||!deck[index])return
  const word=deck[index].word.replaceAll(' ','').toUpperCase(),w=Math.max(6,Math.ceil(Math.sqrt(word.length*2)))
  const letters=Array.from({length:w*w},()=>String.fromCharCode(65+Math.floor(26*Math.random())))
  const start=Math.floor(Math.random()*(letters.length-word.length+1))
  Array.from(word).forEach((c,i)=>{const p=start+i,r=Math.floor(p/w);letters[r*w+(r%2?w-1-p%w:p%w)]=c})
  grid={letters,w,word}
 }
 function draw(){
  const q=deck[index]
  node.dataset.game=String(g)
  if(!q){node.innerHTML=title()+'<h2>كسبت الجولة!</h2><p>محاولات إضافية · '+errors+'</p>'+button('game',g,'جولة جديدة');return}
  let html=title()+(g>=3?'<div class="game-host">'+faces(guides[g])+'</div>':'')+(g===1?'<p>دروع القلعة '+Math.max(0,3-errors)+'</p>':'')
  if(g===4)html+='<p>افتح كارتين ووصل الكلمة بمعناها</p><div class="memory">'+steps.map((s,i)=>button('flip',i,solved.includes(s.i)?'✓':picked.includes(i)?esc(s.t):'؟')).join('')+'</div>'
  else if(g===3)html+='<h3>'+esc(q.answer)+'</h3><p>اضغط على الحروف المتجاورة بالترتيب</p><b dir="ltr">'+picked.map(n=>grid.letters[n]).join('')+'</b><div class="hunt" dir="ltr" style="grid-template-columns:repeat('+grid.w+',1fr)">'+grid.letters.map((v,i)=>button('letter',i,picked.includes(i)?'·':v)).join('')+'</div>'+button('clear',0,'امسح')
  else{
   const options=shuffled(q.options,unit+index*182)
   html+='<div class="scene scene'+g+'"><span class="actor">'+faces(guides[g])+'</span><strong dir="auto">'+esc(q.word)+'</strong><div class="props">'+['<svg width="90" height="54" viewBox="0 0 90 54" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4"><path d="M8 49V15h20v34M35 49V5h20v44M62 49V15h20v34"/></svg>','<svg width="72" height="60" viewBox="0 0 72 60" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4"><path d="M6 52V12h10v10h10V12h20v10h10V12h10v40H6ZM29 52V36h14v16"/></svg>','<svg width="72" height="60" viewBox="0 0 72 60" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4"><circle cx="36" cy="30" r="24"/><circle cx="36" cy="30" r="13"/><circle cx="36" cy="30" r="3"/></svg>'][g]+'</div></div><p>'+['عدّي من بوابة المعنى الصح','اختار الإجابة عشان تحمي القلعة','صوّب على المعنى الصح'][g]+'</p><div class="targets t'+g+'">'+options.map(v=>button('hit',q.options.indexOf(v),esc(v))).join('')+'</div>'
  }
  node.innerHTML=html+'<p role="status"></p>'
 }
 function result(ok,source){
  busy=true
  if(!ok)errors++
  source.classList.add(ok?'hit':'oops')
  node.querySelector('[role=status]').textContent=ok?'عاش!':'جرّب تاني'
  if(prefs.sound)effect(ok?'correct':'wrong')
  if(prefs.coachVoice!==false)playSystemVoice(castLine(guides[g],ok?(index+1===deck.length?'done':'correct'):'wrong'),'ar',{pal:guides[g],volume:prefs.voiceVolume??.85})
  setTimeout(()=>{
   if(!node.isConnected||!source.isConnected)return
   if(ok){if(g===4)solved.push(steps[picked[0]].i);index++;makeGrid()}
   if(g===1&&errors>=3){busy=false;node.innerHTML=title()+'<h2>نفدت الدروع</h2>'+button('game',1,'جرّب تاني');return}
   picked=[];busy=false;draw()
  },850)
 }
 node.onclick=e=>{
  const b=e.target.closest('[data-fun]');if(!b)return
  const a=b.dataset.fun,n=+b.dataset.n
  if(a==='menu'){menu();return}
  if(busy)return
  if(a==='game'){g=n;begin();return}
  if(a==='hit')result(deck[index].options[n]===deck[index].answer,b)
  if(a==='clear'){picked=[];draw()}
  if(a==='letter'&&!picked.includes(n)){
   const last=picked.at(-1),w=grid.w
   if(last!==undefined&&Math.abs(Math.floor(last/w)-Math.floor(n/w))+Math.abs(last%w-n%w)!==1)return
   picked.push(n);draw()
   const part=picked.map(i=>grid.letters[i]).join('')
   if(!grid.word.startsWith(part)||part===grid.word)result(part===grid.word,node.querySelector('.hunt'))
  }
  if(a==='flip'&&!picked.includes(n)&&!solved.includes(steps[n].i)){
   picked.push(n);draw()
   if(picked.length===2)result(steps[picked[0]].i===steps[n].i,node.querySelector('.memory'))
  }
 }
 menu()
}
