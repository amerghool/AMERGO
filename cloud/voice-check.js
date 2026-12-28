// Local comparison only. No network or storage.
export function voiceCheck(root){
 if(!window.MediaRecorder||!navigator.mediaDevices?.getUserMedia)return ()=>{}
 const button=document.createElement('button'),playback=document.createElement('audio')
 button.className='secondary'
 button.textContent='سجّل واسمع نفسك · على جهازك فقط'
 playback.controls=true;playback.hidden=true
 root.append(button,playback)
 let recorder,stream,url,timer,closed=false
 const release=()=>{clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop());stream=null}
 function reset(){
  playback.pause()
  if(url)URL.revokeObjectURL(url)
  url=null;playback.hidden=true;playback.removeAttribute('src')
 }
 function stop(){
  if(recorder?.state==='recording')recorder.stop()
  release()
 }
 function failure(){
  release();button.disabled=false;button.textContent='راجع إذن الميكروفون وجرّب تاني'
 }
 button.onclick=async()=>{
  if(recorder?.state==='recording'){stop();return}
  button.disabled=true;reset()
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true})
   if(closed){release();return}
   const chunks=[],r=recorder=new MediaRecorder(stream)
   r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   r.onerror=failure
   r.onstop=()=>{
    release()
    if(closed)return
    if(!chunks.length)return failure()
    url=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}))
    playback.src=url;playback.hidden=false
    button.textContent='سجّل مرة تانية'
   }
   r.start();button.disabled=false;button.textContent='إيقاف التسجيل · ٥ ثواني'
   timer=setTimeout(stop,5000)
  }catch{failure()}
 }
 return ()=>{closed=true;stop();reset()}
}
