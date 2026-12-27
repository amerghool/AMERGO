// Keep the input stream local between turns. Send only a completed utterance.
export async function capture(stream,ctx,{silence,send,failed}){
 const source=ctx.createMediaStreamSource(stream),meter=ctx.createAnalyser()
 meter.fftSize=1024;source.connect(meter)
 const rec=new MediaRecorder(stream),chunks=[],samples=new Float32Array(meter.fftSize)
 let start=performance.now(),last=start,speech=0,closed=false,interval
 function stop(){
  if(closed)return
  closed=true;clearInterval(interval);source.disconnect();meter.disconnect()
  if(rec.state!=='inactive')rec.stop()
 }
 rec.ondataavailable=e=>chunks.push(e.data)
 rec.onerror=()=>{if(!closed){stop();failed()}}
 rec.onstop=()=>{if(!closed){stop();failed()}}
 rec.start()
 interval=setInterval(()=>{
  meter.getFloatTimeDomainData(samples)
  const now=performance.now(),rms=Math.sqrt(samples.reduce((s,x)=>s+x*x,0)/samples.length)
  if(rms>.022){last=now;speech++}
  if(now-start>=10000&&speech<4){stop();silence();return}
  if((speech>=4&&now-last>850)||now-start>16000){
   rec.onstop=()=>send(new Blob(chunks,{type:rec.mimeType}))
   stop()
  }
 },65)
 return stop
}
