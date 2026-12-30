import {openPage} from './pages.js'
import {strategy} from './chess-ai.js'
import {castLine} from './cast.js'
import {playSystemVoice,stopSystemVoice} from './system-voice.js'
import {Chess} from 'chess.js'
const types={k:'ملك',q:'وزير',r:'رخ',n:'حصان',b:'فيل',p:'بيدق'}
const values={p:100,n:320,b:330,r:500,q:900,k:0}
const shapes={
 p:'M16 35Q21 29 21 22A7 7 0 1 1 27 22Q27 29 32 35Z',
 r:'M13 35L16 18H11V7H17V12H21V7H27V12H31V7H37V18H32L35 35ZM16 18H32',
 b:'M14 35Q22 27 15 23Q9 16 24 5Q39 16 33 23Q26 27 34 35ZM18 27H30M30 11L23 19',
 n:'M12 35Q13 28 24 21L22 18L12 24L7 20L13 12L19 10L18 5L26 9Q38 12 36 35ZM17 15H19',
 q:'M14 35L7 12L17 21L24 6L31 21L41 12L34 35ZM14 30H34',
 k:'M14 35L11 23Q6 10 21 16L19 10L24 4L29 10L27 16Q42 10 37 23L34 35ZM15 29H33M24 16V28'
}
function icon({type,color}){
 return '<svg aria-hidden="true" viewBox="0 0 48 48" fill="'+(color==='w'?'#fffdfa':'#0f1015')+'" stroke="'+(color==='w'?'#0f1015':'#05060a')+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.1"><path d="'+shapes[type]+'"/><path d="M13 35H35L39 42H9Z"/><path stroke="'+(color==='w'?'#8b9384':'#a5ae9e')+'" d="M16 38H32"/></svg>'
}
export function chooseMove(game){
 let best=-Infinity,choice
 for(const m of game.moves({verbose:true})){
  let score=(values[m.captured]||0)+(m.promotion?values[m.promotion]-100:0)+Math.random()*16
  if('cdef'.includes(m.to[0])&&'3456'.includes(m.to[1]))score+=12
  if(m.san.includes('#'))return m
  if(m.san.includes('+'))score+=22
  game.move(m)
  if(game.isAttacked(m.to,'w'))score-=values[m.promotion||m.piece]*.8
  game.undo()
  if(score>best){best=score;choice=m}
 }
 return choice
}
export function openChess(online,prefs={}){
 let level='medium',worker,comment='إنت بالأبيض، ورّيني أول نقلة!',run=0
 function cancel(){run++;clearTimeout(timer);worker?.terminate();worker=null}
 function think(){
  const id=++run
  const finish=m=>{
   if(id!==run||!dialog.open||!thinking())return
   cancel();move(m)
  }
  timer=setTimeout(()=>{
   const fallback=()=>finish(level==='easy'?strategy(game,'easy'):chooseMove(game))
   try{
    worker=new Worker('/chess-worker.bundle.js')
    worker.onmessage=e=>finish(e.data)
    worker.onerror=fallback
    worker.postMessage({fen:game.fen(),level})
    timer=setTimeout(fallback,3500)
   }catch{fallback()}
  },470)
 }

 const dialog=document.createElement('section')
 dialog.dir='rtl';dialog.className='chess-room';dialog.setAttribute('aria-label','استراحة شطرنج')
 document.body.append(dialog)
 const game=new Chess()
 let cpu=!online,selected=null,targets=[],pending=null,timer=null,flip=!!online&&!online.state.white,waiting=false
 const other=()=>online&&((game.turn()==='w')!==online.state.white)
 async function sync(m){
  if(waiting||!dialog.open)return
  waiting=true;clearTimeout(timer)
  const step=game.history().length
  try{
   const d=await online.rpc(m?'move':'poll',{code:online.state.code,step,move:m?m.from+m.to+(m.promotion||''):undefined})
   if(!dialog.open)return
   for(const u of d.moves.slice(step)){
    game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});clear()
   }
   if(d.moves.length!==step||m)draw()
  }catch{dialog.querySelector('p').textContent='تعذّرت المزامنة. راجع الاتصال أو ابدأ غرفة جديدة.'}
  finally{waiting=false;if(dialog.open&&!game.isGameOver()&&other())timer=setTimeout(()=>sync(),2200)}
 }
 const thinking=()=>cpu&&game.turn()==='b'&&!game.isGameOver()
 function draw(){
  const last=game.history({verbose:true}).at(-1)
  const side=game.turn()==='w'?'الأبيض':'الأسود'
  const status=game.isCheckmate()?'كش مات! فاز '+(game.turn()==='w'?'الأسود':'الأبيض'):game.isDraw()?'تعادل':pending?'اختار ترقية البيدق':thinking()?'أميرجو بيفكّر…':'دور '+side+(game.inCheck()?' · كش!':'')
  let board=''
  for(let j=0;j<64;j++){
   const i=flip?63-j:j,x=i%8,y=Math.floor(i/8),s='abcdefgh'[x]+(8-y),p=game.get(s)
   const mark=targets.some(m=>m.to===s)
   board+='<button data-square="'+s+'" aria-label="'+s+(p?' '+types[p.type]+(p.color==='w'?' أبيض':' أسود'):'')+'" class="'+[(x+y)%2?'sea':'ice',s===selected?'picked':'',mark?'target':'',last&&[last.from,last.to].includes(s)?'recent':'',p?.type==='k'&&p.color===game.turn()&&game.inCheck()?'danger':''].join(' ')+'">'+(p?icon(p):'')+(j%8===0?'<small>'+(8-y)+'</small>':'')+(j>=56?'<i>'+s[0]+'</i>':'')+'</button>'
  }
  dialog.innerHTML='<header><b>استراحة شطرنج</b><button data-c="close" aria-label="إغلاق">×</button></header><div class="ch-tools"><button data-c="cpu" aria-pressed="'+cpu+'">الكمبيوتر</button><button data-c="local" aria-pressed="'+!cpu+'">لاعبان</button></div><p role="status">'+status+'</p><div class="ch-grid" dir="ltr">'+board+'</div><div class="ch-tools">'+(pending?['q','r','b','n'].map(t=>'<button data-promote="'+t+'">'+types[t]+'</button>').join('')+'<button data-c="cancel">إلغاء</button>':'<button data-c="undo" '+(!last?'disabled':'')+'>تراجع</button><button data-c="flip">اقلب الرقعة</button><button data-c="restart">جولة جديدة</button>')+'</div>'
  if(cpu){
   dialog.querySelector('p').insertAdjacentHTML('beforebegin','<div class="rival '+(thinking()?'ponder':'')+'"><img src="'+window.AMERGO_ASSETS.amero+'" alt="عامر"><b>'+comment+'</b></div><div class="ch-tools levels">'+['easy','medium','hard'].map((k,i)=>'<button data-level="'+k+'" aria-pressed="'+(level===k)+'">'+['سهل','متوسط','صعب'][i]+'</button>').join('')+'</div>')
  }
  if(online){
   dialog.querySelectorAll('[data-c=cpu],[data-c=local],[data-c=undo],[data-c=restart]').forEach(b=>b.remove())
   if(!game.isGameOver())dialog.querySelector('p').textContent=(other()?'في انتظار المنافس':'دورك')+' · '+status
  }
 }
 function clear(){pending=selected=null;targets=[]}
 function move(m){
  if(online){clear();sync(m);return}
  const played=game.move(m);clear()
  const human=played.color==='w'
  if(cpu){
   comment=game.isCheckmate()?(human?'كش مات! علّمني الحركة دي بقى!':'الجولة دي ليا، نعيدها؟'):game.isDraw()?'تعادل! ولا واحد فينا سهل.':game.inCheck()?(human?'يا ساتر، ملكي في خطر!':'كش! هتحمي ملكك إزاي؟'):played.captured?(human?'خدت مني '+types[played.captured]+'! طب استنى…':'شوفت النقلة دي جاية؟'):human?'هممم… أنت ناوي على إيه؟':['دورك يا بطل!','بص على الرقعة كلها…','إيه خطتك دلوقتي؟'][Math.floor(Math.random()*3)]
  }
  draw()
  if(cpu&&prefs.coachVoice!==false&&human&&(game.inCheck()||played.captured))playSystemVoice(castLine(5,game.isCheckmate()?'done':'correct'),'ar',{pal:5,volume:prefs.voiceVolume??.85})
  if(thinking())think()
 }
 dialog.onclose=()=>{cancel();if(cpu)stopSystemVoice();dialog.remove()}
 dialog.onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  const {c,square,promote}=b.dataset
  if(b.dataset.level){level=b.dataset.level;cancel();draw();if(thinking())think();return}
  if(c==='close')return dialog.close()
  if(c==='flip'){flip=!flip;return draw()}
  if(c==='undo'){
   cancel();comment='خد وقتك، جرّب خطة تانية.';clear();game.undo();if(cpu&&game.turn()==='b')game.undo();return draw()
  }
  if(c==='local'||c==='cpu'||c==='restart'){
   if(c!=='restart'&&cpu===(c==='cpu'))return
   if(game.history().length&&!game.isGameOver()&&!confirm('تبدأ جولة جديدة وتنهي الجولة الحالية؟'))return
   cancel();comment='مستعد؟ إنت بالأبيض!';if(c!=='restart')cpu=c==='cpu'
   game.reset();clear();flip=false;return draw()
  }
  if(c==='cancel'){clear();return draw()}
  if(pending&&promote)return move({...pending,promotion:promote})
  if(!square||waiting||other()||thinking()||pending||game.isGameOver())return
  const hit=targets.find(m=>m.to===square)
  if(hit?.promotion){pending={from:selected,to:square};return draw()}
  if(hit)return move(hit)
  selected=game.get(square)?.color===game.turn()&&square!==selected?square:null
  targets=selected?game.moves({square:selected,verbose:true}):[]
  draw()
 }
 if(online)for(const u of online.state.moves)game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})
 draw();openPage(dialog,'chess','الشطرنج');if(other())sync()
}
