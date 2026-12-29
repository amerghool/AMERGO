import {motion} from './lips.js'
import {stopSystemVoice} from './system-voice.js'
let narrator
export function stopStory(){narrator?.pause();narrator=null}
// Each path has two choices and a comprehension gate before its ending.
export const books=[
 ['The tiny key','A little fox finds a key. Where should he look?',[
  ['In the garden','He sees a blue box under a tree.',[
   ['Open the box','There is a seed inside.','Plant it','Wear it','A sunflower grows taller than the fox!'],
   ['Call a friend','A bird lands on the box.','Fly away together','Ask the bird for help','The bird shows him a secret nest.']]],
  ['In the house','He finds a locked door.',[
   ['Use the key','A kitten is sleeping inside.','Shout loudly','Walk quietly','The kitten wakes up and follows him home.'],
   ['Knock first','Someone says, “Come in!”','Enter the room','Leave the house','His friends are waiting with a cake!']]]]],
 ['Midnight signal','An unusual signal reaches your space station. Choose a mission.',[
  ['Trace the signal','It comes from an abandoned satellite.',[
   ['Send a robot','The robot has almost no power left.','Charge its battery','Switch on every light','The robot recovers a lost star map.'],
   ['Study the message','The message repeats once every hour.','Look for a pattern','Delete the recording','You discover a hidden countdown to a meteor shower.']]],
  ['Contact the crew','The captain needs a plan before sunrise.',[
   ['Check the telescope','The lens is covered in dust.','Turn up the radio','Clean the lens','A brilliant comet appears in the sky.'],
   ['Inspect the antenna','A loose cable is blocking the signal.','Secure the cable','Paint the antenna','You hear a greeting from the first team on Mars.']]]]]
]
const clips=books.flatMap(([title,start,bs])=>[title,start,...bs.flatMap(([choice,text,paths])=>[choice,text,...paths.flat()])])
export function storybook(node,state,save,faces,grade){
 let book=grade>6?1:0,path=[],failed=false
 const button=(n,t)=>'<button class="secondary" dir="auto" data-path="'+n+'">'+t+'</button>'
 function show(){stopStory()
  const [title,start,branches]=books[book],branch=branches[path[0]],leaf=branch?.[2][path[1]]
  const end=path.length===3
  const text=end?leaf[4]:leaf?.[1]||branch?.[1]||start
  const choices=leaf?leaf.slice(2,4):(branch?.[2]||branches).map(x=>x[0])
  const count=(state.endings||[]).filter(k=>k.startsWith(book+'-')).length
  node.innerHTML='<div class="book-switch">'+books.map(([t],i)=>'<button aria-pressed="'+(book===i)+'" data-book="'+i+'">'+t+'</button>').join('')+'</div><article class="tale scene-'+book+'"><small class="story-count"><span dir="ltr">'+count+' / 4</span><span>نهايات اكتشفتها</span></small>'+faces(book?3:0)+'<h2 dir="ltr">'+title+'</h2><p dir="ltr">'+text+'</p><button data-read>▶ اسمع المشهد</button></article><div class="tale-choices">'+(end?button(9,'جرّب طريق تاني'):('<b>'+(leaf?'أنهي تصرّف أنسب؟':'اختار طريقك')+'</b>'+choices.map((v,i)=>button(i,v)).join('')))+'<span role="status">'+(failed?'اقرأ الجملة تاني وفكّر في المشكلة.':'')+'</span></div>'
 }
 node.onclick=async e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.hasAttribute('data-read')){
   if(narrator&&!narrator.paused){narrator.pause();b.textContent='▶ كمّل';return}
   stopSystemVoice()
   const text=node.querySelector('.tale p').textContent
   const a=narrator??=new Audio('/tales/'+String(clips.indexOf(text)).padStart(3,'0')+'.mp3')
   a.onended=()=>b.textContent='▶ اسمع تاني'
   try{await a.play();if(narrator===a){motion(a,'.tale',text);b.textContent='Ⅱ وقّف'}}catch{b.textContent='جرّب تاني';stopStory()}
   return
  }
  failed=false
  if(b.dataset.book!==undefined){book=+b.dataset.book;path=[]}
  else{
   const i=+b.dataset.path
   if(i===9)path=[]
   else if(path.length===2){
    const correct=[[0,1,1,0],[0,0,1,0]][book][2*path[0]+path[1]]
    if(i!==correct)failed=true
    else{
     const key=[book,...path].join('-')
     state.endings??=[]
     if(!state.endings.includes(key)){state.endings.push(key);save()}
     path.push(i)
    }
   }else path.push(i)
  }
  show()
 }
 show()
}
