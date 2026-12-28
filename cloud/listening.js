import {motion} from './lips.js'
let track,failed=false
export function listenMarkup(q,book,esc){
 return '<div data-player><div class="soundtrack" dir="ltr"><button data-listen="1" aria-label="اسمع النص">▶</button><div><b dir="rtl">تسجيل التدريب</b><progress max="1" value="0" aria-label="تقدم الاستماع"></progress></div><output>0:00</output><button data-tempo="1" aria-label="سرعة التسجيل">1×</button></div><small role="status"></small><details><summary>نص التسجيل'+(book?' ومرجع الكتاب':'')+'</summary><p dir="ltr">'+esc(q.script)+'</p>'+book+'</details></div>'
}
export function syncListening(){
 const box=document.querySelector('[data-player]')
 if(!box?.querySelector)return
 const playing=track&&!track.paused, t=Math.floor(track?.currentTime||0)
 const btn=box.querySelector('[data-listen]')
 btn.textContent=playing?'Ⅱ':'▶'
 btn.setAttribute('aria-label',playing?'إيقاف مؤقت':'اسمع النص')
 box.querySelector('progress').value=t/(track?.duration||1)
 box.querySelector('output').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
 box.querySelector('[data-tempo]').textContent=(track?.playbackRate||1)+'×'
 box.querySelector('small').textContent=failed?'تعذر تحميل التسجيل. راجع اتصالك واضغط تشغيل تاني.':''
}
export function stopListening(){
 const old=track
 track=null
 failed=false
 old?.pause()
 if(old)syncListening()
}
export async function listen(q,tempo,volume){
 const src='/listening/'+q.id.replace(/-\d+$/,'')+'.mp3'
 if(!track||track.getAttribute('src')!==src||failed){
  stopListening()
  track=new Audio(src)
  for(const event of ['playing','pause','timeupdate','ended'])track.addEventListener(event,syncListening)
 }
 const audio=track
 audio.volume=volume
 if(tempo)audio.playbackRate=audio.playbackRate===1?.8:1
 else if(!audio.paused)audio.pause()
 else try{await audio.play();if(track===audio)motion(audio,'.coach',q.script)}catch{if(track===audio)failed=true}
 syncListening()
}
