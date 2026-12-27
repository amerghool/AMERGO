// Local jaw displacement, sampled from the original artwork only.
const positions=[[.60,.51,-.21],[.72,.42,-.24],[.63,.44,-.17],[.49,.49,-.15],[.48,.70,.04]]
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
function jaw(id){
 const [cx,cy,angle]=positions[id],c=document.createElement('canvas')
 c.width=c.height=128
 const ctx=c.getContext('2d'),map=ctx.createImageData(128,128)
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const dx=x/128-cx,dy=y/128-cy-angle*dx
  const mask=Math.exp(-((dx/.093)**4)-((dy/.112)**2))
  const offset=4*(y*128+x)
  map.data.set([128,128+Math.round(115*mask*Math.tanh(dy/.035)),128,255],offset)
 }
 ctx.putImageData(map,0,0)
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('width','0');svg.setAttribute('height','0');svg.style.position='absolute'
 svg.innerHTML='<defs><filter id="speech-jaw" color-interpolation-filters="sRGB" primitiveUnits="objectBoundingBox"><feImage width="1" height="1" x="0" y="0" result="field" href="'+c.toDataURL()+'"/><feDisplacementMap in="SourceGraphic" in2="field" xChannelSelector="R" yChannelSelector="G" scale="0"/></filter></defs>'
 document.body.append(svg)
 return svg
}
export function motion(source,selector='.coach'){
 if(typeof requestAnimationFrame!=='function'||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('reduce'))return
 stopMotion()
 let node,filter,scale,raf,frames,level=0,done=false
 const start=performance.now()
 const clean=()=>{done=true;cancelAnimationFrame(raf);node?.style.removeProperty('filter');filter?.remove()}
 current=clean
 for(const e of ['ended','end','error','pause'])source.addEventListener?.(e,clean,{once:true})
 const local=source.src?.startsWith(location.origin+'/cast/')
 if((local||source.src?.startsWith('data:audio/'))&&window.OfflineAudioContext){
  const decoder=new OfflineAudioContext(1,1,22050)
  const data=local?fetch(source.src,{cache:'force-cache'}).then(r=>r.arrayBuffer()):Promise.resolve(Uint8Array.from(atob(source.src.split(',')[1]),c=>c.charCodeAt(0)).buffer)
  data.then(buf=>decoder.decodeAudioData(buf)).then(b=>frames=power(b.getChannelData(0),b.sampleRate)).catch(()=>{})
 }
 function tick(now){
  if(done||source.ended||source.paused||now-start>45000)return clean()
  const next=document.querySelector(selector)?.querySelector('.buddy,img')
  if(next&&node!==next){
   node?.style.removeProperty('filter');node=next;filter?.remove()
   filter=jaw(Number(node.className.match(/buddy-(\d)/)?.[1]??4))
   scale=filter.querySelector('feDisplacementMap');node.style.filter='url(#speech-jaw)'
  }
  const t=source.currentTime??(now-start)/1000
  const value=frames?(frames[Math.floor(t*40)]||0):.47+.26*Math.sin(t*29)+.17*Math.sin(t*47)
  level+=(value-level)*(value>level?.68:.4)
  scale?.setAttribute('scale',String(.087-.114*level))
  raf=requestAnimationFrame(tick)
 }
 raf=requestAnimationFrame(tick)
}
