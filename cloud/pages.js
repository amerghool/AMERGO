import {stopListening} from './listening.js'
import {pageBar} from './frame.js'
// Keep the originating exercise mounted so its input and audio controls survive back navigation.
let active=null
export function openPage(node,slug,title){
 node.open=true
 if(!window.history?.pushState||!document.getElementById)return
 const app=document.getElementById('app'),previous=document.activeElement,scroll=window.scrollY,oldTitle=document.title
 const shell=document.createElement('main')
 shell.className='feature-page'
 shell.dataset.feature=slug
 shell.innerHTML=pageBar(slug)
 shell.querySelector('h1').textContent=title
 stopListening()
 shell.append(node)
 document.body.append(shell)
 if(app)app.hidden=true
 document.title=title+' · amergo'
 node.setAttribute('open','')
 const state={...window.history.state,feature:slug}
 try{window.history.pushState(state,'','#/'+slug)}catch{}
 let exit=null
 function finish(){
  if(!node.open)return
  node.open=false;active=null
  window.removeEventListener('popstate',finish)
  window.removeEventListener('pagehide',finish)
  document.removeEventListener('keydown',keys)
  node.removeAttribute('open')
  node.onclose?.()
  shell.remove()
  if(app)app.hidden=false
  document.title=oldTitle
  previous?.focus?.({preventScroll:true})
  window.scrollTo({top:scroll,behavior:'instant'})
  exit?.()
 }
 const keys=e=>{if(e.key==='Escape')node.close()}
 node.close=after=>{
  if(!node.open)return
  if(typeof after==='function')exit=after
  try{if(window.history.state?.feature===slug){window.history.back();return}}catch{}
  finish()
 }
 active=node
 shell.querySelector('button').onclick=()=>node.close()
 window.addEventListener('popstate',finish)
 window.addEventListener('pagehide',finish)
 document.addEventListener('keydown',keys)
 window.scrollTo({top:0,behavior:'instant'})
 shell.querySelector('button').focus({preventScroll:true})
}
export function pageActive(){return !!active}
