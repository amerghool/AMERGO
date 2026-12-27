export function playParts(player,body,onError){
 const queue=[body.audio,...(body.continuation||[])]
 const done=player.onended
 function next(){
  player.src='data:'+(body.mime==='audio/mpeg'?'audio/mpeg':'audio/wav')+';base64,'+queue.shift()
  return player.play()
 }
 player.onended=()=>queue.length?next().catch(onError):done?.call(player)
 return next()
}
