import {motion,shapes} from './lips.js'
export const micButton='<button type="button" class="talk-trial" aria-label="تجربة المحادثة الإنجليزية" aria-expanded="false" data-trial><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3"/></svg></button>'
let current
export function closeTrial(){current?.()}
export function trial(button,topic,guide={id:5}){
 const open=button.getAttribute('aria-expanded')==='true'
 closeTrial()
 if(open)return
 button.setAttribute('aria-expanded','true')
 const box=document.createElement('section')
 box.className='voice-lab'
 box.innerHTML='<strong>محادثة إنجليزية تجريبية</strong><div role="status"></div><button type="button">تحميل بإذن ولي الأمر</button> <button type="button">إنهاء</button>'
 button.closest('.lesson-top,.top,.page-bar').after(box)
 const [action,exit]=box.querySelectorAll('button'),status=box.querySelector('div')
 if(guide.face){
  box.insertAdjacentHTML('afterbegin','<div class="live-pal">'+guide.face+'</div>')
  box.querySelector('strong').textContent='اتكلم مع '+guide.name+' بالإنجليزي · تجربة'
 }
 const say=text=>status.textContent=text
 let worker,stream,rec,ctx,timer,vad,auto,closed=false,ready=false
 const release=()=>{clearTimeout(timer);clearTimeout(auto);clearInterval(vad);stream?.getTracks().forEach(t=>t.stop())}
 const close=current=()=>{
  if(closed)return
  closed=true;release();worker?.terminate();ctx?.close();box.remove()
  button.setAttribute('aria-expanded','false');current=null
 }
 exit.onclick=e=>{e.stopPropagation();close()}
 function fail(){
  if(closed)return
  release();worker?.terminate();worker=null
  say(ready?'تعذر توليد الصوت. جرّب جلسة جديدة.':'تعذر تحميل النموذج. راجع الاتصال ومساحة الجهاز.')
  ready=false;action.disabled=false;action.textContent='إعادة التحميل'
 }
 function listenAgain(){
  action.disabled=false;action.textContent='ابدأ المحادثة'
 }
 say('LFM2.5 Audio • تحميل حوالي ١٫٦ جيجابايت من Hugging Face ومكتبات من jsDelivr. الصوت بيتعالج على جهازك. الرد ممكن يخطئ.')
 if(!navigator.gpu||!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
  action.hidden=true;say('التجربة محتاجة متصفح وجهاز بيدعموا WebGPU والتسجيل. تقدر تكمّل التدريب عادي.');return
 }
 action.onclick=async e=>{
  e.stopPropagation();clearTimeout(auto)
  if(rec?.state==='recording'){rec.stop();return}
  action.disabled=true
  try{
   if(!worker){
    if(!await navigator.gpu.requestAdapter()){say('الجهاز مش قادر يشغّل النموذج.');action.hidden=true;return}
    if(closed)return
    say('جاري تحميل النموذج…')
    worker=new Worker('/lfm/worker.js',{type:'module'})
    worker.onerror=fail
    worker.onmessage=({data})=>{
     if(closed)return
     if(data.failed)return fail()
     if(data.progress!=null)return say('تحميل مكوّنات الصوت… '+data.progress+'%')
     if(data.ready){ready=true;say('الميكروفون هيفتح بعد كل رد لحد ما تنهي المحادثة أو تسكت ١٠ ثواني. ما تقولش بيانات شخصية.');listenAgain();return}
     const buf=ctx.createBuffer(1,data.audio.length,24000)
     buf.copyToChannel(data.audio,0)
     const source=ctx.createBufferSource()
     source.buffer=buf;source.connect(ctx.destination)
     const speed=[1.05,.96,.92,1.08,1.02,1][guide.id]||1
     source.playbackRate.value=speed
     const origin=ctx.currentTime
     const clock={frames:shapes(data.audio,24000,data.text||''),get currentTime(){return (ctx.currentTime-origin)*speed},get ended(){return closed||this.currentTime>=buf.duration}}
     motion(clock,'.live-pal',data.text||'')
     say('اسمع الرد…')
     source.onended=()=>{if(!closed){say('دورك تاني');listenAgain();auto=setTimeout(()=>{if(!closed&&!document.hidden&&box.isConnected)action.click()},450)}}
     source.start()
    }
    worker.postMessage({load:true});return
   }
   ctx??=new AudioContext()
   await ctx.resume()
   if(closed)return
   stream=await navigator.mediaDevices.getUserMedia({audio:true})
   if(closed)return release()
   const chunks=[]
   rec=new MediaRecorder(stream)
   rec.ondataavailable=e=>chunks.push(e.data)
   rec.onstop=async()=>{
    release()
    if(closed)return
    action.disabled=true;say('بفكّر معاك…')
    try{
     const buf=await ctx.decodeAudioData(await new Blob(chunks).arrayBuffer())
     if(closed)return
     const samples=buf.getChannelData(0)
     if(!samples.some(v=>Math.abs(v)>.012)){say('ماسمعتش صوت واضح.');listenAgain();return}
     worker.postMessage({samples,rate:buf.sampleRate,topic,id:guide.id,primary:guide.primary,needsPractice:guide.needsPractice})
    }catch{if(!closed){say('جرّب التسجيل مرة تانية.');listenAgain()}}
   }
   const input=ctx.createMediaStreamSource(stream),meter=ctx.createAnalyser()
   input.connect(meter);meter.fftSize=1024
   const wave=new Float32Array(1024)
   let spoke=0
   rec.onerror=close;rec.start();say('اتكلم، وهرد لما تسكت…')
   vad=setInterval(()=>{
    meter.getFloatTimeDomainData(wave)
    if(wave.some(v=>Math.abs(v)>.045))spoke=performance.now()
    if(spoke&&performance.now()-spoke>1100&&rec.state==='recording')rec.stop()
   },100)
   action.textContent='خلصت كلامي';action.disabled=false
   timer=setTimeout(()=>{if(rec.state==='recording'){if(!spoke)close();else rec.stop()}},10000)
  }catch{if(!ready)return fail();release();say('راجع إذن الميكروفون.');listenAgain()}
 }
}
