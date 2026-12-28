import {phrases} from './server/phrases.js'
export function playParts(player,body,onError){
 const queue=[body.audio,...(body.continuation||[])]
 const words=queue.length>1?phrases(body.text||''):[body.text||'']
 const done=player.onended
 function next(){
  player.spokenPart=words.shift()||''
  player.src='data:'+(body.mime==='audio/mpeg'?'audio/mpeg':'audio/wav')+';base64,'+queue.shift()
  return player.play()
 }
 player.onended=()=>queue.length?next().catch(onError):done?.call(player)
 return next()
}

export async function retryAudio(body,token,grade,pal,signal){
 if(!body.retry||body.audio)return
 const auth=await token()
 if(!auth)throw Error('سجّل الدخول تاني')
 const response=await fetch('/api/study-chat',{method:'POST',signal,
  headers:{Authorization:'Bearer '+auth,'Content-Type':'application/json'},
  body:JSON.stringify({consent:true,grade,pal,readAloud:pal==null,retry:body.retry,reply:body.text,messages:[{role:'user',content:'Replay'}]})})
 const d=await response.json()
 if(!response.ok||!d.audio||d.text!==body.text)throw Error(d.error||'الصوت مش متاح دلوقتي')
 Object.assign(body,d)
}
