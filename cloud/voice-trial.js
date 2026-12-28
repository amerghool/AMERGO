import {openPage} from './pages.js'
import {mentors} from './mentor.js'
const scenes=[
 ['بطاقة الهوية','Ask me to guess the word identity from one clue.'],
 ['الماضي البسيط','Help me correct Yesterday I go to school.'],
 ['اختيار الزمن','Give a clue about the difference between I play and I am playing.'],
 ['فهم المسموع','Say a simple English sentence and ask me one question about it.'],
 ['تحدّي سريع','Ask a playful vocabulary riddle about a pencil.'],
 ['محادثة قصيرة','Role-play ordering a drink in English.']
]
export function sample(i){
 return 'This is a one-minute voice test with an adult teacher. You are '+mentors[i][0]+', an English practice partner. '+scenes[i][1]+' Use friendly Egyptian Arabic for hints, natural English for examples. Keep each turn under 12 words. Wait for my spoken answer. If interrupted, stop and listen. Never ask for personal details. Finish after three exchanges.'
}
export function trial(){
 const node=document.createElement('section')
 node.className='trial-panel'
 node.dir='rtl'
 node.innerHTML='<p class="trial-tag">للمدرّس البالغ فقط · تجربة خارجية</p><h2>جرّب صوت الرفيق في دقيقة</h2><p>اختار موقف، انسخ التعليمات، وافتح Gemini Live في Google AI Studio بحسابك. الصق التعليمات واختار صوتًا، وبعدها ابدأ الميكروفون هناك.</p><div class="trial-roles">'+mentors.map((m,i)=>'<button type="button" data-role="'+i+'"><b>'+m[0]+'</b><small>'+scenes[i][0]+'</small></button>').join('')+'</div><pre dir="auto" tabindex="0"></pre><button type="button" class="secondary" data-copy>انسخ التعليمات</button><a class="primary" href="https://aistudio.google.com/app/live#gemini-2.5-flash-native-audio-preview-12-2025" target="_blank" rel="noopener noreferrer">افتح تجربة Gemini Live ↗</a><p role="status"></p><small>استخدم الحصة المجانية فقط. لو طُلب تفعيل الفوترة، توقّف. استخدم أمثلة خيالية فقط، لأن Google قد تستخدم المدخلات لتحسين خدماتها. مفيش بيانات بتتنقل تلقائيًا من أميرجو. أنهي الجلسة بنفسك في التبويب الخارجي.</small><details><summary>تجربة تانية على جهازك بالإنجليزي</summary><p>نموذج LiquidAI بيشتغل على متصفح بيدعم WebGPU. اختار Load Model وبعدها Interleaved. التحميل كبير، استخدم واي فاي. المحادثة هنا بالدور ومفيش تحميل تلقائي.</p><a class="secondary" target="_blank" rel="noopener noreferrer" href="https://huggingface.co/spaces/LiquidAI/LFM2.5-Audio-1.5B-transformers-js">افتح LiquidAI ↗</a></details>'
 const buttons=node.querySelectorAll('[data-role]'),output=node.querySelector('pre'),status=node.querySelector('[role=status]')
 function select(i){buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));output.textContent=sample(i);status.textContent=''}
 buttons.forEach((b,i)=>b.onclick=()=>select(i))
 select(0)
 node.querySelector('[data-copy]').onclick=async()=>{
  try{await navigator.clipboard.writeText(output.textContent);status.textContent='اتنسخت التعليمات.'}
  catch{const range=document.createRange();range.selectNodeContents(output);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent='حدّدنا النص. اختار نسخ.'}
 }
 openPage(node,'trial','تجربة الصوت')
}
