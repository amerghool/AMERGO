import {voiceCheck} from './voice-check.js'
import {openPage} from './pages.js'
export function practise(word){
 const Rec=window.SpeechRecognition||window.webkitSpeechRecognition
 const d=document.createElement('section')
 d.className='whisper';d.dir='rtl'
 d.innerHTML='<button class="exit" aria-label="إغلاق">×</button><h2 dir="ltr"></h2><p>النطق التجريبي يقارن الكلمة بما سمعه المتصفح. ده مش تقييم دقيق لمخارج الحروف. ممكن المتصفح يرسل الصوت لخدمة التعرّف.</p><button class="primary">أوافق وأبدأ</button><p role="status"></p>'
 d.querySelector('h2').textContent=word
 let rec,timer
 document.body.append(d);openPage(d,'pronunciation','تدريب النطق')
 const status=d.querySelector('[role=status]'),btn=d.querySelector('.primary')
 d.querySelector('.exit').onclick=()=>d.close()
 const cleanup=voiceCheck(d)
 d.onclose=()=>{cleanup();clearTimeout(timer);rec?.abort();d.remove()}
 if(!Rec){btn.hidden=true;status.textContent='المتصفح ده ما بيدعمش التعرّف على الكلام.';return}
 btn.onclick=()=>{
  rec=new Rec();rec.lang='en-GB';rec.maxAlternatives=3
  btn.disabled=true;status.textContent='سامعك…'
  timer=setTimeout(()=>rec.abort(),10000)
  rec.onresult=e=>{
   const words=Array.from(e.results[0],r=>r.transcript.trim().toLowerCase().replace(/[.!?]+$/,''))
   status.textContent=words.includes(word.toLowerCase())?'سمعت الكلمة صح!':'سمعت «'+words[0]+'». اسمع التسجيل وجرّب تاني.'
  }
  rec.onerror=()=>status.textContent='راجع إذن الميكروفون وجرّب تاني.'
  rec.onend=()=>{clearTimeout(timer);btn.disabled=false;btn.textContent='جرّب تاني'}
  try{rec.start()}catch{rec.onerror();rec.onend()}
 }
}
