// Local jaw displacement, sampled from the original artwork only.
const positions=[[.5,.41,0,.06,.028],[.5,.575,0,.06,.028],[.49,.67,0,.12,.045],[.5,.575,0,.06,.028],[.5,.43,0,.06,.028],[.49,.67,0,.12,.045]]
let current
export function stopMotion(){current?.();current=null}
export function power(samples,rate){
 const step=Math.round(rate/40),out=[]
 for(let i=0;i<samples.length;i+=step){
  let e=0
  for(let j=i;j<Math.min(samples.length,i+step);j++)e+=samples[j]*samples[j]
  out.push(Math.min(1,Math.max(0,(Math.sqrt(e/step)-.006)*8)))
 }
 return out
}

// Approximate articulation from transcript, gated by the actual recording.
// Allocate letters only across audible frames so pauses do not consume text.
export function shapes(samples,rate,text=''){
 const envelope=power(samples,rate)
 // Align speech runs to words only when the recorded gaps match the transcript.
 const words=text.trim().split(/\s+/)
 if(words.length>1&&words.length<=60){
  const runs=[]
  for(let i=0;i<envelope.length;i++){
   if(envelope[i]<.035)continue
   const prev=runs.at(-1)
   if(!prev||i-prev.end>=5)runs.push({start:i,end:i+1})
   else prev.end=i+1
  }
  if(runs.length===words.length){
   const frames=envelope.map(()=>[1,0,'rest']),step=Math.round(rate/40)
   runs.forEach(({start,end},i)=>{
    const segment=shapes(samples.subarray(start*step,end*step),rate,words[i])
    segment.forEach((frame,j)=>{frames[start+j]=frame})
   })
   return frames
  }
 }
 const symbols=(text.toLowerCase().match(/th|sh|ee|oo|[a-zء-ي]/gu)||[]).flatMap(x=>{
  if(/^[بمbmp]$/.test(x))return ['seal']
  if(/^[فfv]$/.test(x))return ['lip']
  if(['ث','ذ','ظ','th'].includes(x))return ['tip']
  if(['و','o','oo','u'].includes(x))return ['round','round']
  if(['ي','e','ee','i'].includes(x))return ['wide','wide']
  if(/[اأآعa]/.test(x))return ['open','open']
  return ['talk']
 })
 let total=0,at=0
 const weights=envelope.map(e=>e<.035?0:Math.sqrt(e))
 for(const w of weights)total+=w
 return weights.map((w,i)=>{
  if(!w)return [1,0,'rest']
  const shape=symbols[Math.floor((at+w/2)/total*symbols.length)]||'talk';at+=w
  const [gap,width]={seal:[0,0],lip:[.21,.13],tip:[.44,.08],wide:[.52,.68],round:[.83,-.72],open:[1,.1],talk:[.71,.05]}[shape]
  return [1-1.45*gap*Math.min(1,Math.sqrt(envelope[i])*1.35),width,shape]
 })
}
const maps=new Map()
// Shoulder pivot, distal joint and influence radius in normalized sprite coordinates.
const joints=[[.65,.63,.78,.55,.075],[.65,.63,.78,.55,.075],[.32,.63,.215,.55,.085],[.69,.70,.79,.65,.080],[.69,.70,.79,.65,.080],[.32,.63,.215,.55,.085]]
function gesture(id){
 const key='arm'+id
 if(maps.has(key))return maps.get(key)
 const [ax,ay,bx,by,r]=joints[id],dx=bx-ax,dy=by-ay
 const canvas=document.createElement('canvas');canvas.width=canvas.height=160
 const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(160,160)
 for(let j=0;j<160;j++)for(let i=0;i<160;i++){
  const x=i/160-ax,y=j/160-ay,t=Math.max(0,Math.min(1,(x*dx+y*dy)/(dx*dx+dy*dy)))
  const dist=Math.hypot(x-t*dx,y-t*dy)/r
  const w=Math.exp(-Math.pow(dist*.85,4))*Math.min(1,t*1.8)*510
  pixels.data.set([128-y*w,128+x*w,128,255],4*(j*160+i))
 }
 ctx.putImageData(pixels,0,0);const url=canvas.toDataURL();maps.set(key,url);return url
}
function jaw(id){
 const [cx,cy,angle,rx,ry]=positions[id]
 function field(vertical){
  const key=id+':'+vertical
  if(maps.has(key))return maps.get(key)
  const c=document.createElement('canvas');c.width=c.height=160
  const ctx=c.getContext('2d'),map=ctx.createImageData(160,160)
  for(let y=0;y<160;y++)for(let x=0;x<160;x++){
   const dx=x/160-cx,dy=y/160-cy-angle*dx
   const mask=Math.exp(-((dx/rx)**4)-((dy/ry)**4))
   // Compress from within the muzzle. Clamp sampling before the nose or chin.
   const edge=dy<0?ry*.68:ry*1.24
   const envelope=Math.exp(-((dx/rx)**4))*Math.max(0,1-Math.abs(dy)/edge)
   const shift=vertical?Math.round(115*envelope*Math.tanh(dy/.01)*(dy<0?.61:1)):Math.round(85*mask*Math.tanh(dx/.036))
   map.data.set([128+(vertical?0:shift),128+(vertical?shift:0),128,255],4*(y*160+x))
  }
  ctx.putImageData(map,0,0)
  const url=c.toDataURL();maps.set(key,url);return url
 }
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('width','0');svg.setAttribute('height','0');svg.style.position='absolute'
 svg.innerHTML='<defs><filter id="speech-jaw" color-interpolation-filters="sRGB" primitiveUnits="objectBoundingBox"><feImage width="1" height="1" x="0" y="0" result="v" href="'+field(true)+'"/><feDisplacementMap in="SourceGraphic" in2="v" xChannelSelector="R" yChannelSelector="G" scale="0" result="jaw"/><feImage width="1" height="1" x="0" y="0" result="h" href="'+field(false)+'"/><feDisplacementMap in="jaw" in2="h" xChannelSelector="R" yChannelSelector="G" scale="0" result="face"/><feImage width="1" height="1" x="0" y="0" result="arm" href="'+gesture(id)+'"/><feDisplacementMap in="face" in2="arm" xChannelSelector="R" yChannelSelector="G" scale="0"/></filter></defs>'
 document.body.append(svg)
 return svg
}
export function motion(source,selector='.coach',text=''){
 if(typeof requestAnimationFrame!=='function'||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('reduce'))return
 stopMotion()
 let vector,node,filter,v,h,arm,raf,frames=source.frames,level=0,width=0,done=false,oldFilter
 const release=()=>{if(node){if(vector)node.src=vector;node.style.filter=oldFilter;node.classList.remove('articulating');delete node.dataset.mouth}filter?.remove()}
 const clean=()=>{if(done)return;done=true;cancelAnimationFrame(raf);release();if(current===clean)current=null}
 current=clean
 for(const e of ['ended','error','pause'])source.addEventListener?.(e,clean,{once:true})
 const local=source.src?.startsWith(location.origin+'/cast/')||source.src?.startsWith(location.origin+'/listening/')||source.src?.startsWith(location.origin+'/tales/')
 if((local||source.src?.startsWith('data:audio/')||source.src?.startsWith('blob:'))&&window.OfflineAudioContext){
  const decoder=new OfflineAudioContext(1,1,22050)
  const data=source.src.startsWith('data:')?Promise.resolve(Uint8Array.from(atob(source.src.split(',')[1]),c=>c.charCodeAt(0)).buffer):fetch(source.src,{cache:'force-cache'}).then(r=>r.arrayBuffer())
  data.then(buf=>decoder.decodeAudioData(buf)).then(b=>{if(!done)frames=shapes(b.getChannelData(0),b.sampleRate,text)}).catch(()=>{})
 }
 function tick(){
  if(done||source.ended||source.paused)return clean()
  const next=document.querySelector(selector)?.querySelector('.buddy,img')
  if(next&&node!==next){
   release();node=next;oldFilter=node.style.filter
   const id=Number(node.className.match(/buddy-(\d)/)?.[1]??(node.src?.includes('/jump.')?4:node.src?.includes('/guide.')?0:node.src?.includes('/sound.')?3:5))
   vector=node.src?.match(/\/people\/(guide|focus|sound|jump|mark)\.svg$/)?node.src:null
   if(vector)node.style.filter="none";else{
   filter=jaw(id);[v,h,arm]=filter.querySelectorAll('feDisplacementMap')
   node.style.filter='url(#speech-jaw)'}
   node.classList.add('articulating')
  }
  if(node){
   const [a,b,shape]=frames?.[Math.floor(source.currentTime*40)]||(frames?[1,0,'rest']:[.35+.62*Math.cos(source.currentTime*29),.25*Math.sin(source.currentTime*18),'talk'])
   if(vector){
    const pose=frames?shape:(a<0?'open':a>.65?'seal':'talk')
    if(node.dataset.mouth!==pose){
     node.dataset.mouth=pose
     node.src=pose==='rest'?vector:vector+'#'+pose
    }
   }else{
   if(node.dataset.mouth!==shape)node.dataset.mouth=shape
   level+=(a-level)*.58;width+=(b-width)*.48
   arm.setAttribute('scale',(.094*Math.sin(source.currentTime*7.8)*(.55+.45*Math.cos(source.currentTime*3.2))).toFixed(4))
   v.setAttribute('scale',((level<0?.069:.133)*level).toFixed(4));h.setAttribute('scale',(-.074*width).toFixed(4))
   }
  }
  raf=requestAnimationFrame(tick)
 }
 raf=requestAnimationFrame(tick)
}
