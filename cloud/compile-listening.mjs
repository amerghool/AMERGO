// Original practice scripts. Generated using Piper en_US-ljspeech-medium (public-domain LJ Speech dataset).
// Model card: https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD
import {lessons} from './lessons.js'
import {passage} from './passages.js'
import {mkdir,readdir,readFile,writeFile} from 'node:fs/promises'
const audio={}
for(const f of await readdir('narration'))if(f.endsWith('.json'))Object.assign(audio,JSON.parse(await readFile('narration/'+f,'utf8')))
await mkdir('dist/listening',{recursive:true})
let count=0
for(let g=1;g<=9;g++)for(let u=1;u<=6;u++)for(const item of lessons(g,u)){
 const [q]=passage(g,item)
 const chunks=q.script.split(/(?<=\.) /).map(s=>{
  if(!audio[s])throw Error('Missing narration: '+s)
  const bytes=Buffer.from(audio[s],'base64')
  if(bytes.length<1000||bytes[0]!==255)throw Error('Invalid recording: '+s)
  return bytes
 })
 await writeFile('dist/listening/'+q.id.slice(0,-2)+'.mp3',Buffer.concat(chunks))
 count++
}
console.log('Listening tracks:',count)
