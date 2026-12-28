import {AudioModel} from './audio-model.js'
const model=new AudioModel()
const base='https://huggingface.co/LiquidAI/LFM2.5-Audio-1.5B-ONNX/resolve/main'
self.onmessage=async({data})=>{
 try{
  if(data.load){
   await model.load(base,{device:'webgpu',quantization:{decoder:'q4',audioEncoder:'q4',audioEmbedding:'q4',audioDetokenizer:'q4',vocoder:'q4'},
    progressCallback:p=>{if(Number.isFinite(p.progress))postMessage({progress:Math.round(p.progress)})}})
   postMessage({ready:true})
   return
  }
  const persona=['Abdullah, a friendly teen vocabulary guide','Abdullah, a friendly teen verb coach','Amer, an adult grammar teacher','Ahmed, a young cheerful listening guide','Ahmed, an energetic quiz host','Amer, a kind adult English teacher'][data.id]||'Amer'
  const style=data.primary?' Use very short sentences and basic words.':' Use natural everyday English.'
  const support=data.needsPractice?' Encourage another attempt with a small clue.':' Ask one guiding question.'
  const result=await model.generateInterleaved(data.samples,data.rate,'',{
   maxNewTokens:220,systemPrompt:'Respond with interleaved text and audio. You are a friendly English tutor for school children. Speak one short sentence in simple English. Give hints only. Never request personal details or reveal answers. Stay on learning English. Your identity is '+persona+'.'+style+support+' Current activity: '+String(data.topic).slice(0,160)
  })
  if(!result.audioCodes?.length)throw Error()
  const audio=await model.decodeAudioCodes(result.audioCodes)
  if(!audio.length)throw Error()
  postMessage({audio,text:result.text||''})
 }catch{postMessage({failed:true})}
}
