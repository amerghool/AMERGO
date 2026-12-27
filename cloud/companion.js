import {playParts} from './play-parts.js'
import {motion,stopMotion} from './lips.js';
import {capture} from './capture.js'
export const pals=['فِنّو','موج','برق','طيّار','جوجو','أميرو']
export function companion(i,face,grade,cloud,q,volume){
 const dialog=document.createElement('dialog')
 dialog.className='whisper'
 dialog.dir='rtl'
 dialog.innerHTML='<button class="exit" aria-label="إغلاق">×</button><div class="speaker">'+face+'</div><div class="bars" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></div><strong>'+('أميرو'+(i===5?'':' بصوت '+pals[i]))+(q?' · تلميح':' · محادثة مباشرة')+'</strong><p role="status">اختار لغة الكلام وابدأ. بعد كل رد هسمعك تاني. الجلسة بتنتهي بعد ١٠ ثواني سكوت.</p><select aria-label="لغة السؤال"><option value="ar-EG">عربي</option><option value="en-US">English</option></select><button class="primary">ابدأ الكلام</button><button class="plain" hidden data-replay>اسمع الرد تاني</button><form><input maxlength="240" required placeholder="أو اكتب سؤالك"><button class="secondary">اسأل</button></form><small>بالضغط على ابدأ، بتوافق على معالجة الصوت عبر Groq أو خدمة المتصفح، ونطق الرد عبر Microsoft وإرسال السؤال للمساعد. ما تقولش بيانات شخصية.</small>'
 document.body.append(dialog);dialog.showModal()
 const status=dialog.querySelector('p'),btn=dialog.querySelector('.primary'),form=dialog.querySelector('form'),abort=new AbortController()
 let rec,timer,utter,player,pending,live=false,history=[]
 function stop(){stopMotion();dialog.classList.remove("hearing");clearTimeout(pending);pending=null;player?.pause();player=null;dialog.classList.remove("talking");clearTimeout(timer);const r=rec;rec=null;r?.abort();btn.textContent='ابدأ الكلام'}
 dialog.querySelector('.exit').onclick=()=>dialog.close()
 dialog.onclose=()=>{live=false;disconnect();stop();abort.abort();if(utter)window.speechSynthesis?.cancel();dialog.remove()}
 async function ask(text){
  if(!text.trim()||btn.disabled)return;stop();if(utter){utter.onend=utter.onerror=null;window.speechSynthesis?.cancel();dialog.classList.remove("talking")}
  const hints=['اقرأ المطلوب وحدد نوع الكلمة قبل ما تختار.', 'دوّر على كلمة بتحدد الزمن، وبعدين راجع الفاعل.', 'حدّد مين اللي بيعمل الفعل. مفرد ولا جمع؟','اسمع مرة للفكرة ومرة للتفاصيل، وبعدها جرّب تاني.', 'استبعد الاختيارات اللي مش ماشية مع معنى الجملة.']
  if(q?.type==='typing'&&q.track==='words'&&q.answer.length>2)hints[0]='الكلمة فيها '+q.answer.length+' حروف. افتكر صوت أول حرف.'
  btn.disabled=true;status.textContent='بفكّر معاك…'
  let line=hints[i]||hints[0],offline=false,clip,issue=''
  try{
   const token=await cloud.getToken()
   if(!token)throw Error("سجّل الدخول عشان تكلمني")
   const turn={role:"user",content:JSON.stringify({question:text.slice(0,240),exercise:q?.word,skill:q?.track})};const res=await fetch('/api/study-chat',{method:'POST',signal:typeof AbortSignal.any==="function"?AbortSignal.any([abort.signal,AbortSignal.timeout(34000)]):abort.signal,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({grade,pal:i,consent:true,hint:!!q,messages:[...history.slice(-4),turn]})})
   const d=await res.json();if(!res.ok||!d.text)throw Error(d.error||"تعذّر الرد دلوقتي")
   line=d.text
   if(q&&[q.answer,...(q.options||[])].some(a=>a&&new RegExp('(^|[^a-zء-ي])'+String(a).toLowerCase().replace(/[^a-zء-ي0-9 ]/g,'.')+'($|[^a-zء-ي])').test(line.toLowerCase())))line=hints[i]
   if(d.audio&&line===d.text)clip=d;history.push(turn,{role:"assistant",content:line})
   }catch(e){offline=true;issue=e.message?.match(/[ء-ي]/)?e.message:'تعذّر الاتصال بالمساعد'
   if(!q)line='جرّب تسألني تاني بعد شوية.'
  }
  if(!dialog.open)return
  btn.disabled=false;if(live)btn.textContent='إنهاء الصوت';status.textContent=(offline?issue+' · ':'')+line
  const replay=dialog.querySelector('[data-replay]')
  replay.hidden=!clip
  replay.onclick=async()=>{
   live=false;disconnect();stop();window.speechSynthesis?.cancel()
   const audio=player=new Audio();audio.volume=volume
   try{await playParts(audio,clip,()=>{if(player===audio){dialog.classList.remove('talking');status.textContent=line+' · اضغط لإعادة الصوت'}});if(player===audio)motion(audio,'.speaker')}catch{status.textContent=line+' · اتأكد من إعدادات الصوت'}
  }
  if(clip&&typeof Audio==='function'){
   const audio=player=new Audio();audio.volume=volume
   audio.onended=()=>{if(player!==audio)return;dialog.classList.remove('talking');player=null;if(live&&dialog.open)listen()}
   try{await playParts(audio,clip,()=>{if(player===audio){dialog.classList.remove('talking');status.textContent=line+' · اضغط لإعادة الصوت'}});if(player===audio){motion(audio,'.speaker');dialog.classList.add('talking')};return}catch{if(player!==audio)return;player=null}
  }
  const synth=window.speechSynthesis;if(!synth){status.textContent+=' · الرد الصوتي غير مدعوم';if(live)listen();return}
  synth.cancel();utter=new SpeechSynthesisUtterance(line);utter.lang=/[ء-ي]/.test(line)?'ar-EG':'en-US'
  const voices=synth.getVoices().filter(v=>v.lang.startsWith(utter.lang.slice(0,2)))
  if(voices.length)utter.voice=voices[i%voices.length]
  utter.pitch=[1.2,.92,.8,1.32,1,1.07][i];utter.rate=[1,.93,.89,1.05,.97,1][i];utter.volume=volume
  utter.onstart=()=>{motion(utter,'.speaker');dialog.classList.add('talking')}
  const speaking=utter;utter.onend=utter.onerror=()=>{if(speaking!==utter)return;dialog.classList.remove('talking');if(live&&dialog.open)listen()}
  synth.speak(utter)
 }
 form.onsubmit=e=>{e.preventDefault();disconnect();live=false;ask(form.querySelector('input').value)}
 btn.onclick=()=>{clearTimeout(timer);if(live){live=false;disconnect();stop();window.speechSynthesis?.cancel();return}live=true;listen()}
 let stream,ctx,release,turnNo=0,browserFailed=false,serverFailed=false
 function disconnect(){
  turnNo++;release?.();release=null;stream?.getTracks().forEach(t=>t.stop());stream=null;ctx?.close();ctx=null
 }
 async function record(){
  const seq=++turnNo
  try{
   ctx??=new (window.AudioContext||window.webkitAudioContext)()
   await ctx.resume()
   if(!stream){
    const incoming=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})
    if(seq!==turnNo||!live||!dialog.open){incoming.getTracks().forEach(t=>t.stop());return}
    stream=incoming
   }
   if(seq!==turnNo||!live)return
   stream.getTracks().forEach(t=>t.enabled=true)
   dialog.classList.add('hearing');btn.textContent='إيقاف'
   if(!history.length&&!status.textContent?.includes(' · '))status.textContent='سامعك…'
   release=await capture(stream,ctx,{
    silence:()=>dialog.close(),failed:()=>{disconnect();live=false;stop();status.textContent='التسجيل توقف. جرّب تاني.'},
    send:async blob=>{
     if(!live||!dialog.open||turnNo!==seq)return
     stream.getTracks().forEach(t=>t.enabled=false)
     dialog.classList.remove('hearing');status.textContent='بسمع سؤالك…'
     try{
      if(!blob.size||blob.size>1048576)throw Error('جرّب جملة أقصر.')
      const auth=await cloud.getToken()
      const res=await fetch('/api/study-chat',{method:'POST',headers:{Authorization:'Bearer '+auth,'Content-Type':blob.type,'X-Language':dialog.querySelector('select').value.slice(0,2)},body:blob,signal:abort.signal})
      const d=await res.json()
      if(!res.ok||!d.text){serverFailed=true;throw Error(d.error||'الصوت مش واضح.')}
      if(seq===turnNo&&dialog.open&&live)ask(d.text)
     }catch(e){if(seq===turnNo){disconnect();live=false;stop();status.textContent=e.message||'اكتب سؤالك مؤقتًا.'}}
    }
   })
  }catch{if(seq===turnNo){disconnect();browserListen()}}
 }
 function listen(){
  if(!browserFailed&&(window.SpeechRecognition||window.webkitSpeechRecognition))browserListen()
  else if(!serverFailed&&window.MediaRecorder&&navigator.mediaDevices?.getUserMedia&&cloud)record()
  else browserListen()
 }
 function browserListen(){
  const R=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!R){live=false;status.textContent='المتصفح مش بيدعم الميكروفون هنا. اكتب سؤالك.';return}
  window.speechSynthesis?.cancel()
  const r=rec=new R();r.lang=dialog.querySelector('select').value;r.interimResults=true;r.continuous=true
  const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>{stop();dialog.close()},10000)}
  r.onstart=()=>{if(rec===r){reset();btn.textContent='إيقاف';dialog.classList.add('hearing');if(!history.length&&!status.textContent?.includes(' · '))status.textContent='سامعك…'}}
  r.onresult=e=>{if(rec!==r)return;reset();const part=e.results[e.resultIndex];status.textContent=part[0].transcript;clearTimeout(pending);if(part.isFinal)ask(part[0].transcript);else pending=setTimeout(()=>{if(live&&dialog.open)ask(part[0].transcript)},1100)}
  r.onerror=e=>{if(e.error==='no-speech')return;if(rec===r&&!serverFailed&&['network','language-not-supported','service-not-allowed'].includes(e.error)&&window.MediaRecorder&&navigator.mediaDevices?.getUserMedia&&cloud){browserFailed=true;stop();record();return}if(rec===r){live=false;stop();status.textContent='اتأكد من إذن الميكروفون أو اكتب سؤالك.'}}
  r.onend=()=>{if(rec===r){dialog.classList.remove("hearing");rec=null;btn.textContent='إعادة الاستماع';if(!pending)live=false}}
  try{r.start()}catch{live=false;stop();status.textContent='اكتب سؤالك أو حاول تشغيل الميكروفون تاني.'}
 }
}

