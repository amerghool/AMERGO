// Optional on-device Prompt API. Never request a model download or send student data.
export async function localExample(q,model=globalThis.LanguageModel){
 if(!model?.availability||!['words','verbs'].includes(q.track)||!/^[a-zA-Z][a-zA-Z'-]{1,26}$/.test(q.answer))return ''
 const options={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]}
 let session
 const ctl=new AbortController()
 let timer
 const job=async()=>{
  if(await model.availability(options)!=='available'||ctl.signal.aborted)return ''
  session=await model.create({...options,signal:ctl.signal})
  if(ctl.signal.aborted){session.destroy();return ''}
  const sentence=(await session.prompt('Write one short, child-safe English school or family example sentence containing the exact word "'+q.answer+'". Use fewer than 12 words. Return only the sentence.',{signal:ctl.signal})).trim()
  if(!/^[A-Za-z ,'-]{5,100}[.?!]$/.test(sentence)||!sentence.toLowerCase().split(/[^a-z'-]+/).includes(q.answer.toLowerCase()))return ''
  return 'مثال على جهازك · '+sentence
 }
 try{return await Promise.race([job(),new Promise(resolve=>{timer=setTimeout(()=>resolve(''),3500)})])}
 catch{return ''}
 finally{clearTimeout(timer);ctl.abort();session?.destroy?.()}
}
