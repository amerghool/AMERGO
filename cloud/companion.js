export const pals=['عبد الله','عبد الله','عامر','أحمد','أحمد']
export function companion(i,face,grade,cloud,q,volume){
 const dialog=document.createElement('dialog')
 dialog.className='whisper'
 dialog.dir='rtl'
 dialog.innerHTML='<button class="exit" aria-label="إغلاق">×</button><div class="speaker">'+face+'<i></i></div><strong>'+pals[i]+(q?' · تلميح':' · محادثة مباشرة')+'</strong><p role="status">اسألني عن طريقة الحل. الميكروفون بيقفل بعد ١٠ ثواني سكوت.</p><select aria-label="لغة السؤال"><option value="ar-EG">عربي</option><option value="en-US">English</option></select><button class="primary">ابدأ الكلام</button><form><input maxlength="240" required placeholder="أو اكتب سؤالك"><button class="secondary">اسأل</button></form><small>التعرّف على الصوت من المتصفح. نص السؤال بيتبعت للمساعد. ما تقولش بيانات شخصية.</small>'
 document.body.append(dialog);dialog.showModal()
 const status=dialog.querySelector('p'),btn=dialog.querySelector('.primary'),form=dialog.querySelector('form'),abort=new AbortController()
 let rec,timer,utter,live=false,history=[]
 function stop(){clearTimeout(timer);const r=rec;rec=null;r?.abort();btn.textContent='ابدأ الكلام'}
 dialog.querySelector('.exit').onclick=()=>dialog.close()
 dialog.onclose=()=>{live=false;stop();abort.abort();if(utter)window.speechSynthesis?.cancel();dialog.remove()}
 async function ask(text){
  if(!text.trim()||btn.disabled)return;stop();if(utter){utter.onend=utter.onerror=null;window.speechSynthesis?.cancel();dialog.classList.remove("talking")}
  const hints=['اقرأ المطلوب وحدد نوع الكلمة قبل ما تختار.', 'دوّر على كلمة بتحدد الزمن، وبعدين راجع الفاعل.', 'حدّد مين اللي بيعمل الفعل. مفرد ولا جمع؟','اسمع مرة للفكرة ومرة للتفاصيل، وبعدها جرّب تاني.', 'استبعد الاختيارات اللي مش ماشية مع معنى الجملة.']
  if(q?.type==='typing'&&q.track==='words'&&q.answer.length>2)hints[0]='الكلمة فيها '+q.answer.length+' حروف. افتكر صوت أول حرف.'
  btn.disabled=true;status.textContent='بفكّر معاك…'
  let line=hints[i],offline=false
  try{
   const token=await cloud.getToken()
   const turn={role:"user",content:JSON.stringify({question:text.slice(0,240),exercise:q?.word,skill:q?.track})};const res=await fetch('/api/study-chat',{method:'POST',signal:abort.signal,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({grade,consent:true,hint:!!q,messages:[...history.slice(-4),turn]})})
   const d=await res.json();if(!res.ok||!d.text)throw Error()
   line=d.text
   if(q&&[q.answer,...(q.options||[])].some(a=>a&&new RegExp('(^|[^a-zء-ي])'+String(a).toLowerCase().replace(/[^a-zء-ي0-9 ]/g,'.')+'($|[^a-zء-ي])').test(line.toLowerCase())))line=hints[i]
   history.push(turn,{role:"assistant",content:line})
  }catch{offline=true}
  if(!dialog.open)return
  btn.disabled=false;if(live)btn.textContent='إنهاء الصوت';status.textContent=(offline?'تلميح محفوظ · ':'')+line
  const synth=window.speechSynthesis;if(!synth){status.textContent+=' · الرد الصوتي غير مدعوم';if(live)listen();return}
  synth.cancel();utter=new SpeechSynthesisUtterance(line);utter.lang=/[ء-ي]/.test(line)?'ar-EG':'en-US'
  const voices=synth.getVoices().filter(v=>v.lang.startsWith(utter.lang.slice(0,2)))
  if(voices.length)utter.voice=voices[i%voices.length]
  utter.pitch=[1.2,.92,.8,1.32,1][i];utter.rate=[1,.93,.89,1.05,.97][i];utter.volume=volume
  utter.onstart=()=>dialog.classList.add('talking')
  const speaking=utter;utter.onend=utter.onerror=()=>{if(speaking!==utter)return;dialog.classList.remove('talking');if(live&&dialog.open)listen()}
  synth.speak(utter)
 }
 form.onsubmit=e=>{e.preventDefault();ask(form.querySelector('input').value)}
 btn.onclick=()=>{clearTimeout(timer);if(live){live=false;stop();window.speechSynthesis?.cancel();return}live=true;listen()}
 function listen(){
  const R=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!R){live=false;status.textContent='المتصفح مش بيدعم الميكروفون هنا. اكتب سؤالك.';return}
  window.speechSynthesis?.cancel()
  const r=rec=new R();r.lang=dialog.querySelector('select').value;r.interimResults=true;r.continuous=true
  const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>{stop();dialog.close()},10000)}
  r.onstart=()=>{if(rec===r){reset();btn.textContent='إيقاف';status.textContent='سامعك…'}}
  r.onresult=e=>{if(rec!==r)return;reset();const part=e.results[e.resultIndex];status.textContent=part[0].transcript;if(part.isFinal)ask(part[0].transcript)}
  r.onerror=e=>{if(e.error==='no-speech')return;if(rec===r){live=false;stop();status.textContent='اتأكد من إذن الميكروفون أو اكتب سؤالك.'}}
  r.onend=()=>{if(rec===r){rec=null;btn.textContent='إعادة الاستماع';live=false}}
  try{r.start()}catch{live=false;stop();status.textContent='اكتب سؤالك أو حاول تشغيل الميكروفون تاني.'}
 }
}
