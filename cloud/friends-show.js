import './assets.js'
import sprites from './friends.js'
import {brand} from './brand.js'
import {castLine,castURL} from './cast.js'
import {motion,stopMotion} from './lips.js'
const $=s=>document.getElementById(s)
const names=['فِنّو','موج','برق','طيّار','جوجو','أميرو']
const roles=['صاحب الكلمات','بطل الأفعال','خبير القواعد','رفيق الاستماع','ملك التحديات','دليل المغامرة']
const colors=['#ffead8','#d4f8fc','#ebe5ff','#fff2c2','#eae1ff','#deecff']
const face=i=>i<4?'<span class="buddy buddy-'+i+'"></span>':'<img alt="'+names[i]+'" src="'+window.AMERGO_ASSETS[i===4?'gogo':'amero']+'">'
document.documentElement.style.setProperty('--sheet','url("'+sprites+'")')
$('logo').innerHTML=brand()
$('crew').innerHTML=names.map((n,i)=>'<button data-id="'+i+'">'+face(i)+n+'</button>').join('')
let audio,selected=5
function stop(){
 stopMotion()
 if(audio){audio.onplaying=audio.onended=audio.onerror=null;audio.pause();audio=null}
 $('stage').classList.remove('speaking');$('play').textContent='اسمع صوتي'
}
function show(i,play){
 stop();selected=i
 $('stage').style.backgroundColor=colors[i]
 $('stage').dataset.id=i
 $('portrait').innerHTML=face(i)
 $('name').textContent=names[i];$('role').textContent=roles[i]
 const line=castLine(i,'intro')
 $('line').textContent=line
 for(const b of $('crew').children)b.setAttribute('aria-pressed',String(+b.dataset.id===i))
 if(!play)return
 const a=audio=new Audio(castURL(line))
 $('play').textContent='إيقاف الصوت'
 a.onplaying=()=>{if(audio===a){$('stage').classList.add('speaking');motion(a,'#portrait',line)}}
 a.onended=()=>{if(audio===a){stop();$('play').textContent='اسمعني تاني'}}
 a.onerror=()=>{if(audio===a){stop();$('play').textContent='تعذّر التشغيل · جرّب تاني'}}
 a.play().catch(()=>a.onerror?.())
}
$('play').onclick=()=>audio?stop():show(selected,true)
$('crew').onclick=e=>{const b=e.target.closest('button');if(b)show(+b.dataset.id,true)}
window.addEventListener('pagehide',stop)
show(5,false)
