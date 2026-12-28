import {localAnswer} from './local-help.js'
import {motion} from './lips.js'
import {chatSession} from './amergo-session.js'
import {playParts,retryAudio} from './play-parts.js'
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function studyChatMarkup(){return `<section class="study-chat" data-study-chat>
 <div class="ai-modes" role="group" aria-label="طريقة التعلّم">
 <button data-mode="explain" aria-pressed="true">اشرح لي</button><button data-mode="correct" aria-pressed="false">صحّح لي</button><button data-mode="quiz" aria-pressed="false">اختبرني</button><button data-mode="conversation" aria-pressed="false">نتكلّم</button></div>
 <div class="study-messages" data-study-messages aria-live="polite"><div class="study-message assistant">أهلًا بيك! تحب نشتغل على إيه؟</div></div>
 <div class="study-suggestions"><button class="secondary" type="button" data-study-prompt="اشرح الفرق بين in و on">اشرح الفرق بين in و on</button></div>
 <select hidden data-scene aria-label="تدريب مواقف"><option value="">مواقف للمحادثة</option><option value="airport">في المطار</option><option value="restaurant">في المطعم</option><option value="school">في المدرسة</option></select>
 <div data-study-status class="small muted" role="status"></div> <label class="study-consent"><input type="checkbox" data-study-consent> أوافق على إرسال رسائلي والمهارة إلى Groq دون بيانات شخصية، بإذن ولي الأمر أو إشراف المعلم للصغار.</label>
 <form data-study-form class="study-composer"><textarea data-study-input dir="auto" rows="2" maxlength="600" placeholder="اكتب سؤالك هنا…" aria-label="رسالة إلى أميرجو AI"></textarea><button type="submit" class="primary" data-study-send>إرسال</button></form>
 <label class="study-consent"><input type="checkbox" data-say> اسمع الرد بصوت أميرجو AI عبر Microsoft أو Groq</label>
<button type="button" class="plain" data-study-new>محادثة جديدة</button>
 </section>`}
export function mountStudyChat(panel,grade,token){
 const root=panel.querySelector('[data-study-chat]');if(!root)return ()=>{};
 const $=s=>root.querySelector(s),messages=$('[data-study-messages]'),input=$('[data-study-input]'),status=$('[data-study-status]'),consent=$('[data-study-consent]'),sendButton=$('[data-study-send]');
 let player,closed=false,controller=null
 const session=root.session=chatSession()
 session.focus=root.dataset.focus
 session.pause=()=>{player?.pause();session.paused=true}
 session.spoken=(turns,answer)=>{session.save(turns,answer);add('user',turns.at(-1).content);add('assistant',answer)}
 const examples={explain:'اشرح الفرق بين in و on',correct:'She go to school every day.',quiz:'اختبرني في المضارع البسيط',conversation:"Let's talk about hobbies."}
 for(const b of root.querySelectorAll('[data-mode]'))b.onclick=()=>{
  if(session.busy)return
  session.mode=b.dataset.mode
  $('[data-scene]').hidden=session.mode!=='conversation'
  for(const el of root.querySelectorAll('[data-mode]'))el.setAttribute('aria-pressed',String(el===b))
  const example=$('[data-study-prompt]')
  example.dataset.studyPrompt=example.textContent=examples[session.mode]
  input.placeholder={explain:'اكتب سؤالك…',correct:'اكتب جملتك بالإنجليزي…',quiz:'اكتب موضوع أو إجابتك…',conversation:'Start a conversation…'}[session.mode]
 }
 $('[data-scene]').onchange=e=>{
  if(!e.target.value||session.busy)return
  $('[data-mode=conversation]').click()
  input.value='Let’s role-play a conversation at the '+e.target.value+'. Ask me one question at a time.'
  input.focus()
 }
 const add=(role,text)=>{const x=document.createElement('div');x.className='study-message '+role;x.dir='auto';x.textContent=text;messages.append(x);messages.scrollTop=messages.scrollHeight;if(role==='assistant')messages.scrollIntoView?.({block:'nearest'});return x};
 const show=t=>{if(!closed)status.textContent=t};
 async function send(value,keep=false){
  const text=String(value).trim();if(!text||session.busy||closed)return;
  if(!consent.checked){
   const local=localAnswer(text)
   if(local){add('user',text);add('assistant',local);if(!keep)input.value='';show('رد محلي · فعّل الموافقة لو عايز تسأل أميرجو AI.');return}
   consent.closest('label')?.classList.add('needs-consent');consent.focus();show('فعّل الموافقة على المحادثة التعليمية أولًا.');return}
  if(text.length>600)return;consent.closest('label')?.classList.remove('needs-consent');
  panel.classList.add('ponder');session.busy=true;session.paused=false;player?.pause();sendButton.disabled=true;if(!keep)input.value='';const item=add('user',text);show('أميرجو AI بيفكر…');controller=new AbortController();
  try{
   const auth=await token?.();if(!auth)throw Error('سجل الدخول أولًا.');
   const next=session.next(text);
   const r=await fetch('/api/study-chat',{method:'POST',headers:{Authorization:'Bearer '+auth,'Content-Type':'application/json'},body:JSON.stringify({grade,mode:session.mode,focus:session.focus,consent:true,readAloud:!!$('[data-say]')?.checked,messages:next}),signal:typeof AbortSignal.any==='function'?AbortSignal.any([controller.signal,AbortSignal.timeout(34000)]):controller.signal});
   const body=await r.json().catch(()=>({}));if(!r.ok||!body.text)throw Error(body.error||'تعذر الاتصال الآن.');
   if(closed)return;if(!body.discard)session.save(next,body.text);const message=add('assistant',body.text);show('');
   if(body.audio||body.retry){
    const b=document.createElement('button');b.type='button';b.className='plain';b.textContent='اسمع الرد'
    if(!body.audio)b.textContent='إعادة محاولة الصوت'
    b.onclick=async()=>{
     b.disabled=true
     try{
      if(!body.audio)await retryAudio(body,token,grade,null,controller.signal)
      if(closed||!b.isConnected)return
      b.textContent='اسمع الرد';show('')
      player?.pause();player=new Audio();player.onplaying=()=>motion(player,'.ai-head',player.spokenPart||body.text)
      await playParts(player,body,()=>show('اضغط اسمع الرد لتشغيل الصوت'))
     }catch{show('تعذّر تشغيل الصوت. جرّب تاني.')}finally{b.disabled=false}
    }
    message.append(b);if(body.audio&&$('[data-say]').checked)b.click()
   }else if($('[data-say]')?.checked)show('الصوت المصري غير متاح الآن. الرد مكتوب فوق.')
 
  }catch(e){if(!closed){
   const backup=localAnswer(text)
   if(backup){add('assistant',backup);show('رد محلي · تعذّر الاتصال بأميرجو AI.');return}
   item.remove();if(!input.value)input.value=text;else{const retry=document.createElement('button');retry.className='plain';retry.textContent='إعادة إرسال · '+text.slice(0,32);retry.onclick=()=>{if(!session.busy&&consent.checked){retry.remove();send(text,true)}};messages.append(retry)}show(/[ء-ي]/.test(e.message)?e.message:'تعذّر الاتصال. جرّب مرة تانية أو اختار مواقف تفاعلية.')}}finally{panel.classList.remove('ponder');session.busy=false;if(!closed)sendButton.disabled=false}
 }
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.studyPrompt){input.value=b.dataset.studyPrompt;input.focus()}if(b.hasAttribute('data-study-new')&&!session.busy){player?.pause();session.reset();messages.replaceChildren();add('assistant','نبدأ من جديد؟ اسألني عن الإنجليزي!');show('');input.value=''}});
 $('[data-study-form]').addEventListener('submit',e=>{e.preventDefault();send(input.value)});input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(input.value)}});
 const close=()=>{closed=true;player?.pause();controller?.abort();session.reset()};close.pause=session.pause;return close
}
