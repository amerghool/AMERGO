import {createHmac} from 'node:crypto'
import {voiceProfile} from './voice-profile.js'
export async function edgeReply(text,env,fetcher,pal=null){
 if(env.AMERGO_EDGE_TTS!=='true'||!env.GROQ_API_KEY||!env.VERCEL_PROJECT_PRODUCTION_URL||env.AMERGO_ENABLE_VOICE!=='true')return null
 const voice=/[ء-ي]/.test(text)?'ar-EG-ShakirNeural':'en-US-GuyNeural'
 const {rate,pitch}=voiceProfile(pal)
 const body=JSON.stringify({text,voice,rate,pitch}),stamp=String(Math.floor(Date.now()/1000))
 const signature=createHmac('sha256',env.GROQ_API_KEY).update('amergo-speech:'+stamp+':'+body).digest('hex')
 try{
 const r=await fetcher('https://'+env.VERCEL_PROJECT_PRODUCTION_URL+'/api/speak',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json','x-time':stamp,'x-signature':signature},body,signal:AbortSignal.timeout(6500)})
 if(!r.ok||!r.headers.get('content-type')?.startsWith('audio/mpeg'))return null
 const bytes=Buffer.from(await r.arrayBuffer())
 if(bytes.length<128||bytes.length>1500000)return null
 return {text,voice,audio:bytes.toString('base64'),mime:'audio/mpeg'}
 }catch{return null}
}
