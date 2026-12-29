import {voiceProfile} from './voice-profile.js'
export function azureReady(env){
 return !!env.AZURE_SPEECH_KEY && /^[a-z][a-z0-9]{1,39}$/.test(env.AZURE_SPEECH_REGION||'')
}
export async function azureVoice(text,language,env,fetcher,pal=null){
 if(!azureReady(env)||env.AMERGO_ENABLE_VOICE!=='true')return null
 const voice=language==='ar'?'ar-EG-ShakirNeural':'en-GB-RyanNeural'
 const {rate,azurePitch}=voiceProfile(pal)
 const clean=text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 try{
  const r=await fetcher('https://'+env.AZURE_SPEECH_REGION+'.tts.speech.microsoft.com/cognitiveservices/v1',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(3900),
   headers:{'Ocp-Apim-Subscription-Key':env.AZURE_SPEECH_KEY,'Content-Type':'application/ssml+xml','X-Microsoft-OutputFormat':'audio-24khz-48kbitrate-mono-mp3','User-Agent':'AmergoSpeech'},
   body:'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="'+voice.slice(0,5)+'"><voice name="'+voice+'"><prosody rate="'+rate+'" pitch="'+azurePitch+'">'+clean+'</prosody></voice></speak>'
  })
  if(!r.ok||!r.headers.get('content-type')?.includes('audio/'))return null
  const bytes=Buffer.from(await r.arrayBuffer())
  if(bytes.length<128||bytes.length>3000000||!(bytes.toString('ascii',0,3)==='ID3'||(bytes[0]===255&&(bytes[1]&224)===224)))return null
  return {voice,bytes}
 }catch{return null}
}
