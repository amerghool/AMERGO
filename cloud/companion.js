import {castLine,castURL} from './cast.js'
import {localAnswer} from './local-help.js'
import {mentors} from './mentor.js'
import {openPage} from './pages.js'
import {context} from './amergo-session.js'
import {playParts,retryAudio} from './play-parts.js'
import {motion,stopMotion} from './lips.js';
import {capture} from './capture.js'
export const pals=['فِنّو','موج','برق','طيّار','جوجو','أميرو']
export function companion(i,face,grade,cloud,q,volume,session,launch){
 const dialog=document.createElement('section')
 dialog.className='whisper'
 dialog.dir='rtl'
 dialog.innerHTML='<button class="exit" aria-label="إغلاق">×</button><div class="speaker">'+face+'</div><div class="bars" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></div><strong>'+('أميرجو AI · '+pals[i])+(q?' · تلميح':' · '+mentors[i][2]+'')+'</strong><p role="status">'+(q?'قولّي إيه اللي محيّرك، وهديك تلميح من غير الحل.':'أنا '+pals[i]+'، رفيقك في '+mentors[i][2]+'. تحب نبدأ بإيه؟')+'</p><select aria-label="لغة السؤال"><option value="ar-EG">عربي</option><option value="en-US">English</option></select><button class="primary">ابدأ الكلام</button><button class="plain" hidden data-replay>اسمع الرد تاني</button><form><input maxlength="240" required placeholder="أو اكتب سؤالك"><button class="secondary">اسأل</button></form><small>بالإرسال بتوافق على معالجة السؤال وسياق التدريب عبر Groq. الصوت عبر Microsoft أو Groq أو خدمة التعرّف بالمتصفح. بإذن ولي الأمر للصغار. المحادثة الصوتية بتتقفل بعد ١٠ ثواني سكوت.</small>'
 document.body.append(dialog);openPage(dialog,'coach/'+i,'أميرجو AI · '+pals[i])
 const status=dialog.querySelector('p'),btn=dialog.querySelector('.primary'),form=dialog.querySelector('form'),abort=new AbortController()
 if(dialog.insertAdjacentHTML){
  dialog.insertAdjacentHTML('beforeend','<div class="mentor-tools"><button class="secondary" data-suggest></button>'+(launch?'<button class="secondary" data-session-task>'+mentors[i][6]+' ←</button>':'')+'</div>')
  const sample=dialog.querySelector('[data-suggest]')
  sample.textContent=q?'لمّح لي من غير الحل':mentors[i][5]
  sample.onclick=()=>{const field=form.querySelector('input');field.value=sample.textContent;field.focus()}
  if(launch)dialog.querySelector('[data-session-task]').onclick=()=>dialog.close(launch)
 }
 let rec,timer,player,pending,live=false,history=[],turn=0,request
 function endCall(){
  turn++;request?.abort();live=false;disconnect();stop();btn.disabled=false
  dialog.classList.remove('in-call')
 }
 function pauseWhenHidden(){if(document.hidden&&live){endCall();status.textContent='المكالمة وقفت لما خرجت من الصفحة.'}}
 document.addEventListener?.('visibilitychange',pauseWhenHidden)
 if(dialog.insertAdjacentHTML){
  dialog.insertAdjacentHTML('beforeend','<button class="secondary hangup">إنهاء المكالمة</button>')
  dialog.querySelector('.hangup').onclick=()=>{endCall();status.textContent='انتهت المكالمة. تقدر تبدأ من جديد.'}
 }
 function stop(){stopMotion();dialog.classList.remove("hearing");clearTimeout(pending);pending=null;player?.pause();player=null;dialog.classList.remove("talking");clearTimeout(timer);const r=rec;rec=null;r?.abort();btn.textContent='ابدأ الكلام'}
 dialog.querySelector('.exit').onclick=()=>dialog.close()
 dialog.onclose=()=>{document.removeEventListener?.('visibilitychange',pauseWhenHidden);endCall();abort.abort();dialog.remove()}
 async function ask(text){
  if(!text.trim()||btn.disabled)return;stop();const seq=++turn;request=new AbortController()
  if(!q&&/^(?:انت مين|إنت مين|أنت مين|مين انت|من أنت|من انت|ما اسمك|اسمك ايه|اسمك إيه)[؟?!.،]*$/.test(text.trim())&&typeof Audio==='function'){
   const intro=castLine(i,'intro'),audio=player=new Audio(castURL(intro))
   status.textContent=intro+' · تسجيل تعريفي من أميرجو AI'
   dialog.querySelector('[data-replay]').hidden=true
   audio.volume=volume
   audio.onplaying=()=>{if(player===audio){motion(audio,'.speaker',intro);dialog.classList.add('talking');btn.textContent='قاطع الرد واتكلم'}}
   audio.onended=()=>{if(player!==audio)return;player=null;dialog.classList.remove('talking');if(live&&dialog.open)listen();else btn.textContent='ابدأ الكلام'}
   audio.onerror=()=>{if(player===audio){endCall();status.textContent=intro+' · تعذّر تشغيل التسجيل'}}
   try{await audio.play();return}catch{if(player!==audio)return;player=null}
  }
  const hints=['اقرأ المطلوب وحدد نوع الكلمة قبل ما تختار.', 'دوّر على كلمة بتحدد الزمن، وبعدين راجع الفاعل.', 'حدّد مين اللي بيعمل الفعل. مفرد ولا جمع؟','اسمع مرة للفكرة ومرة للتفاصيل، وبعدها جرّب تاني.', 'استبعد الاختيارات اللي مش ماشية مع معنى الجملة.']
  if(q?.type==='typing'&&q.track==='words'&&q.answer.length>2)hints[0]='الكلمة فيها '+q.answer.length+' حروف. افتكر صوت أول حرف.'
  btn.disabled=true;if(live)btn.textContent='بفكّر…';status.textContent='بفكّر معاك…'
  let line=hints[i]||hints[0],offline=false,clip,issue=''
  try{
   const token=await cloud.getToken()
   if(!token)throw Error("سجّل الدخول عشان تكلمني")
   const message={role:"user",content:q?JSON.stringify({question:text.slice(0,240),exercise:q.word,task:q.prompt,skill:q.track}):text.slice(0,240)}
   const messages=session?session.next(message.content):context(history,message.content)
   if(seq!==turn)return
   const res=await fetch('/api/study-chat',{method:'POST',signal:typeof AbortSignal.any==="function"?AbortSignal.any([request.signal,AbortSignal.timeout(34000)]):request.signal,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({grade,pal:i,consent:true,hint:!!q,mode:session?.mode||'explain',focus:session?.focus,messages})})
   const d=await res.json();if(seq!==turn)return;if(!res.ok||!d.text)throw Error(d.error||"تعذّر الرد دلوقتي")
   line=d.text
   if(q&&[q.answer,...(q.options||[])].some(a=>a&&new RegExp('(^|[^a-zء-ي])'+String(a).toLowerCase().replace(/[^a-zء-ي0-9 ]/g,'.')+'($|[^a-zء-ي])').test(line.toLowerCase())))line=hints[i]||hints[0]
   if((d.audio||d.retry)&&line===d.text)clip=d;if(!d.discard){history=[...messages,{role:"assistant",content:line}];session?.spoken(messages,line)}
   }catch(e){offline=true;issue=e.message?.match(/[ء-ي]/)?e.message:'تعذّر الاتصال بالمساعد'
   if(!q){const backup=localAnswer(text);line=backup?'رد محلي · '+backup:'جرّب تسألني تاني بعد شوية.'}
  }
  if(!dialog.open||seq!==turn)return
  btn.disabled=false;if(live)btn.textContent='إنهاء الصوت';status.textContent=(offline?issue+' · ':'')+line
  const replay=dialog.querySelector('[data-replay]')
  replay.hidden=!clip;replay.textContent=clip?.audio?'اسمع الرد تاني':'إعادة محاولة الصوت'
  replay.onclick=async()=>{
   endCall();
   if(!clip.audio){
    replay.disabled=true;btn.disabled=true
    try{await retryAudio(clip,()=>cloud.getToken(),grade,i,abort.signal)}
    catch{status.textContent=line+' · تعذّر تحميل الصوت. جرّب تاني.';return}
    finally{replay.disabled=false;btn.disabled=false}
    if(!dialog.open)return
    replay.textContent='اسمع الرد تاني';status.textContent=line
   }
   const audio=player=new Audio();audio.volume=volume;audio.onerror=()=>{if(player===audio){endCall();status.textContent=line+' · جرّب إعادة الصوت'}};audio.onplaying=()=>{if(player===audio)motion(audio,'.speaker',audio.spokenPart||line)}
   try{await playParts(audio,clip,()=>{if(player===audio){endCall();status.textContent=line+' · اضغط لإعادة الصوت'}});}catch{status.textContent=line+' · اتأكد من إعدادات الصوت'}
  }
  if(clip?.audio&&typeof Audio==='function'){
   const audio=player=new Audio();audio.volume=volume;audio.onerror=()=>{if(player===audio){endCall();status.textContent=line+' · جرّب إعادة الصوت'}};audio.onplaying=()=>{if(player===audio)motion(audio,'.speaker',audio.spokenPart||line)}
   audio.onended=()=>{if(player!==audio)return;dialog.classList.remove('talking');player=null;if(live&&dialog.open)listen()}
   try{await playParts(audio,clip,()=>{if(player===audio){endCall();status.textContent=line+' · اضغط لإعادة الصوت'}});if(player===audio){dialog.classList.add('talking');btn.textContent='قاطع الرد واتكلم'};return}catch{if(player!==audio)return;player=null}
  }
  endCall()
  if(!offline)status.textContent+=' · الصوت غير متاح حاليًا.'

 }
 form.onsubmit=e=>{e.preventDefault();disconnect();live=false;ask(form.querySelector('input').value)}
 btn.onclick=()=>{clearTimeout(timer);if(player&&!player.paused){stop();live=true;listen();return}if(live){endCall();return}live=true;listen()}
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
    silence:()=>dialog.close(),failed:()=>{endCall();status.textContent='التسجيل توقف. جرّب تاني.'},
    send:async blob=>{
     if(!live||!dialog.open||turnNo!==seq)return
     stream.getTracks().forEach(t=>t.enabled=false)
     dialog.classList.remove('hearing');status.textContent='بسمع سؤالك…'
     try{
      if(!blob.size||blob.size>1048576)throw Error('جرّب جملة أقصر.')
      const auth=await cloud.getToken()
      if(seq!==turnNo||!live)return
      request=new AbortController()
      const res=await fetch('/api/study-chat',{method:'POST',headers:{Authorization:'Bearer '+auth,'Content-Type':blob.type,'X-Language':dialog.querySelector('select').value.slice(0,2)},body:blob,signal:typeof AbortSignal.any==='function'?AbortSignal.any([request.signal,AbortSignal.timeout(18000)]):request.signal})
      const d=await res.json()
      if(!res.ok||!d.text){serverFailed=true;throw Error(d.error||'الصوت مش واضح.')}
      if(seq===turnNo&&dialog.open&&live)ask(d.text)
     }catch(e){if(seq===turnNo){endCall();status.textContent=e.message||'اكتب سؤالك مؤقتًا.'}}
    }
   })
  }catch{if(seq===turnNo){disconnect();browserListen()}}
 }
 function listen(){
  if(!dialog.open||!live)return
  dialog.classList.add('in-call')
  btn.textContent='تجهيز الميكروفون…'

  if(!browserFailed&&(window.SpeechRecognition||window.webkitSpeechRecognition))browserListen()
  else if(!serverFailed&&window.MediaRecorder&&navigator.mediaDevices?.getUserMedia&&cloud)record()
  else browserListen()
 }
 function browserListen(){
  const R=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!R){endCall();status.textContent='المتصفح مش بيدعم الميكروفون هنا. اكتب سؤالك.';return}
  
  const r=rec=new R();r.lang=dialog.querySelector('select').value;r.interimResults=true;r.continuous=true
  const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>{stop();dialog.close()},10000)}
  r.onstart=()=>{if(rec===r){reset();btn.textContent='إيقاف';dialog.classList.add('hearing');if(!history.length&&!status.textContent?.includes(' · '))status.textContent='سامعك…'}}
  r.onresult=e=>{if(rec!==r)return;reset();const part=e.results[e.resultIndex];status.textContent=part[0].transcript;clearTimeout(pending);if(part.isFinal)ask(part[0].transcript);else pending=setTimeout(()=>{if(live&&dialog.open)ask(part[0].transcript)},1100)}
  r.onerror=e=>{if(e.error==='no-speech')return;if(rec===r&&!serverFailed&&['network','language-not-supported','service-not-allowed'].includes(e.error)&&window.MediaRecorder&&navigator.mediaDevices?.getUserMedia&&cloud){browserFailed=true;stop();record();return}if(rec===r){endCall();status.textContent='اتأكد من إذن الميكروفون أو اكتب سؤالك.'}}
  r.onend=()=>{if(rec===r){dialog.classList.remove("hearing");rec=null;btn.textContent='إعادة الاستماع';if(!pending)endCall()}}
  try{r.start()}catch{endCall();status.textContent='اكتب سؤالك أو حاول تشغيل الميكروفون تاني.'}
 }
}

