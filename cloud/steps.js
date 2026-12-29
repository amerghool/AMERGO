// Keep long text reachable with explicit next/back controls.
if(typeof MutationObserver!=='undefined'){
 let frame, active
 function measure(){
  const box=document.querySelector('main.feature-page')||document.querySelector('#app>.account-layout,#app>.admin-layout,#app>.onboard,#app .exercise-body,#app .screen:has(.go-result),#app .inside:not(:has(.learn-map))')
  if(active?.box!==box){active?.nav.remove();active=null}
  if(!box||!box.clientHeight)return
  const max=()=>Math.max(0,box.scrollHeight-box.clientHeight)
  if(active&&max()<=active.nav.offsetHeight+1){active.nav.remove();active=null}
  if(!active&&max()>1){
   const nav=document.createElement('nav')
   nav.className='step-controls'
   nav.setAttribute('aria-label','صفحات المحتوى')
   nav.innerHTML='<button type="button">السابق</button><span dir="ltr"></span><button type="button">التالي</button>'
   const [back,count,next]=nav.children
   const step=()=>Math.max(1,box.clientHeight-48)
   function update(){
    const pages=Math.ceil(max()/step())+1
    const n=box.scrollTop>=max()-1?pages:Math.round(box.scrollTop/step())+1
    const label=n+' / '+pages
    if(count.textContent!==label)count.textContent=label
    back.disabled=box.scrollTop<=1
    next.disabled=box.scrollTop>=max()-1
   }
   back.onclick=()=>{box.scrollTop=Math.max(0,(Math.ceil(box.scrollTop/step())-1)*step());update()}
   next.onclick=()=>{box.scrollTop+=step();update()}
   box.onscroll=update
   box.after(nav)
   active={box,nav,update}
  }
  active?.update()
 }
 function queue(){cancelAnimationFrame(frame);frame=requestAnimationFrame(measure)}
 new MutationObserver(queue).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden']})
 addEventListener('resize',queue)
 document.addEventListener('load',queue,true)
 document.fonts?.ready.then(queue)
 queue()
}
