import {studyChatMarkup,mountStudyChat} from './study-chat-ui.js';
import {playSystemVoice,stopSystemVoice,voiceLabel} from './system-voice.js';
import {dialogues,replyTo,guidedOptions,dialoguesFor} from './conversation.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let active=null;
export function closeTutor(){if(active){stopSystemVoice()}if(active){active.closeStudy?.();active.closed=true;active.controller.abort();active.discard=true;clearTimeout(active.timer);if(active.rec?.state==='recording')active.rec.stop();active.stream?.getTracks().forEach(t=>t.stop());if(active.audio){active.audio.pause();URL.revokeObjectURL(active.audio.src)}active=null}}
export function tutorMarkup(grade=1){return `<div class="screen amero-screen">
<section class="panel ai-panel amero-shell">
  <header class="ai-head"><img src="${esc(window.AMERGO_ASSETS?.amero||'')}" alt="أميرو"><div><h1>أميرو معاك!</h1><span class="ai-status" data-ai-status>جارٍ التحقق من الاتصال…</span></div></header>
  <nav class="amero-tabs" data-tutor-tabs aria-label="نوع المحادثة"><button type="button" data-tutor-view="study" aria-pressed="true">💬 اسأل أميرو</button><button type="button" data-tutor-view="guided" aria-pressed="false">تدريب المحادثة</button><button type="button" data-tutor-view="free" hidden aria-pressed="false">اختبار صوتي للبالغين</button></nav><div data-tutor-study>${studyChatMarkup()}</div>
  <section class="guided-tutor" data-tutor-guided hidden>
    <h2>${grade>=7?'English Conversation Lab':'نتكلم إنجليزي؟'}</h2><p class="muted small">${grade>=7?'تدرّب على المواقف اليومية والتعبير عن رأيك في محادثات مناسبة للإعدادي.':'اختار موضوع وابدأ المحادثة مع أميرو.'}</p>
    <div class="conversation-topics amero-topics">${dialoguesFor(grade).map(d=>`<button type="button" class="secondary" data-conversation="${esc(d.id)}" aria-pressed="false">${esc(d.title)}</button>`).join('')}</div>
    <div class="guided-dialogue" data-guided-dialogue><div class="ai-bubble assistant en">Hello! How are you?</div></div>
    <div data-guided-feedback aria-live="polite"></div>
    <p class="small muted amero-privacy">يُرسَل اختيار التدريب فقط إلى AI، وليس نصك الشخصي.</p>
  </section>
  <section class="adult-tutor" data-tutor-free hidden><h2>محادثة AI حرة · تجربة للبالغين</h2><div class="note">رسالتك أو صوتك عند الإرسال يُعالج عبر Groq؛ لا تشارك اسمًا أو معلومات شخصية.</div><label class="ai-consent"><input type="checkbox" data-ai-consent> أنا بالغ وأوافق على معالجة الرسالة أو الصوت عبر Groq.</label><div class="ai-messages" data-ai-messages aria-live="polite"><div class="ai-bubble assistant">أهلًا! اختار كلمة أو قاعدة حابب تتدرب عليها. Let's learn English!</div></div><div class="ai-chips"><button type="button" class="secondary" data-ai-prompt="Explain the present simple with an example.">اشرح قاعدة</button><button type="button" class="secondary" data-ai-prompt="Let us practice a short English conversation.">محادثة قصيرة</button><button type="button" class="secondary" data-ai-prompt="Teach me three useful English words and quiz me.">كلمات جديدة</button></div><form data-ai-form class="ai-input"><textarea data-ai-input maxlength="800" rows="2" placeholder="اكتب سؤالك أو جملة بالإنجليزية…" aria-label="رسالتك لأميرو"></textarea><div class="ai-controls"><button type="button" class="secondary" data-ai-record disabled>🎙️ تكلّم</button><button type="submit" class="primary" data-ai-send disabled>إرسال</button></div></form><div data-ai-error class="muted" role="status"></div><div class="ai-voice"><button type="button" class="secondary" data-ai-speak="en" disabled>🔊 اسمع الرد</button><button type="button" class="secondary" data-ai-speak="ar" disabled>🔊 عربي (سعودي)</button><button type="button" class="plain" data-ai-clear>مسح المحادثة</button></div></section>
</section></div>`}
export function mountTutor(root,grade){
 closeTutor();const panel=root.querySelector('.ai-panel');if(!panel)return;
 const topics=dialoguesFor(grade);let dialogue=topics[0],guidedSequence=0;
 const guided=panel.querySelector('[data-guided-dialogue]'),feedback=panel.querySelector('[data-guided-feedback]');
 function showDialogue(d){guidedSequence++;stopSystemVoice();dialogue=d;panel.querySelectorAll('[data-conversation]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.conversation===d.id)));guided.innerHTML='<div class="ai-bubble assistant en">'+esc(d.question)+'</div><button type="button" class="plain" data-guided-listen>🔊 اسمع السؤال</button><p class="small muted">'+esc(d.hint)+'</p><div class="conversation-topics">'+d.options.map(x=>'<button type="button" class="secondary en" data-guided-answer="'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div><form data-guided-form class="ai-input"><input dir="ltr" maxlength="100" autocomplete="off" aria-label="ردك بالإنجليزية" placeholder="Type your answer…"><button class="primary" type="submit">إرسال</button></form>';feedback.textContent=''}
 async function guidedSpeak(t){const kind=await playSystemVoice(t,'en',{grade,token:window.AMERGO_CLOUD?.getToken});if(panel.isConnected&&active&&!active.closed&&kind==='unavailable')feedback.append(' · الصوت غير متاح الآن')}
 async function answer(t){
 const result=replyTo(dialogue.id,t),seq=++guidedSequence,topic=dialogue.id;
 stopSystemVoice();feedback.className=result.ok?'feedback good':'feedback bad';
 const renderReply=(text)=>{feedback.replaceChildren();const bubble=document.createElement('div');bubble.className='ai-bubble user en';bubble.textContent=String(t).slice(0,100);feedback.append(bubble);const reply=document.createElement('div');reply.className='ai-bubble assistant';reply.textContent=text;feedback.append(reply);if(result.ok){const b=document.createElement('button');b.className='plain';b.type='button';b.textContent='🔊 اسمع الرد';b.addEventListener('click',()=>guidedSpeak(text));feedback.append(b);const next=document.createElement('button');next.className='secondary';next.type='button';next.textContent='المحادثة التالية ←';next.addEventListener('click',()=>showDialogue(topics[(topics.indexOf(dialogue)+1)%topics.length]));feedback.append(next)}};
 renderReply(result.text);if(!result.ok)return;
 const norm=x=>String(x).toLowerCase().trim().replace(/[.!?]+$/,'').replace(/\s+/g,' ');
 const option=dialogue.options.findIndex(x=>norm(x)===norm(t));let text=result.text;
 const pending=document.createElement('span');pending.className='small muted';pending.textContent=' · جاري تخصيص الرد…';feedback.append(pending);
 try{const token=await window.AMERGO_CLOUD?.getToken?.();if(token){const r=await fetch('/api/guided',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({topic,option,grade}),signal:AbortSignal.timeout(6500)});if(r.ok){const d=await r.json();if(guidedOptions(topic,option)?.includes(d.text))text=d.text}}}catch{}
 if(seq!==guidedSequence||!panel.isConnected)return;renderReply(text);guidedSpeak(text);
 }
 panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.conversation)showDialogue(dialogues.find(x=>x.id===b.dataset.conversation));if(b.dataset.guidedAnswer)answer(b.dataset.guidedAnswer);if(b.hasAttribute('data-guided-listen'))guidedSpeak(dialogue.question)});
 guided.addEventListener('submit',e=>{if(!e.target.hasAttribute('data-guided-form'))return;e.preventDefault();answer(e.target.querySelector('input').value)});
 showDialogue(dialogue);
 const c={closed:false,controller:new AbortController(),history:[],consent:false,enabled:false,voice:false,busy:false};active=c;
 const $=s=>panel.querySelector(s),all=s=>[...panel.querySelectorAll(s)];
 const tabs=$('[data-tutor-tabs]'),free=$('[data-tutor-free]'),guidedView=$('[data-tutor-guided]'),studyView=$('[data-tutor-study]');c.closeStudy=mountStudyChat(panel,grade,window.AMERGO_CLOUD?.getToken);
 all('[data-tutor-view]').forEach(b=>b.addEventListener('click',()=>{if(c.recording||c.busy)return;guidedSequence++;stopSystemVoice();if(c.audio){c.audio.pause();URL.revokeObjectURL(c.audio.src);c.audio=null}const isFree=b.dataset.tutorView==='free'&&c.enabled;free.hidden=!isFree;guidedView.hidden=b.dataset.tutorView!=='guided';studyView.hidden=b.dataset.tutorView!=='study';all('[data-tutor-view]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));}));
 const msg=$('[data-ai-messages]'),input=$('[data-ai-input]'),error=$('[data-ai-error]'),status=$('[data-ai-status]');
 const update=()=>{const allowed=c.enabled&&c.consent&&!c.busy&&!c.recording; $('[data-ai-send]').disabled=!allowed; $('[data-ai-record]').disabled=!(allowed&&c.voice&&window.MediaRecorder&&navigator.mediaDevices?.getUserMedia);all('[data-ai-prompt]').forEach(b=>b.disabled=!allowed);all('[data-ai-speak]').forEach(b=>b.disabled=!(allowed&&c.voice&&c.history.at(-1)?.role==='assistant'));if(c.recording){$('[data-ai-record]').disabled=false;$('[data-ai-record]').textContent='⏹ إيقاف التسجيل'}else $('[data-ai-record]').textContent='🎙️ تكلّم'};
 const showError=t=>{if(!c.closed)error.textContent=t};
 const add=(role,text)=>{const el=document.createElement('div');el.className='ai-bubble '+role;el.textContent=text;msg.append(el);msg.scrollTop=msg.scrollHeight};
 async function req(body,asAudio=false){const token=await window.AMERGO_CLOUD?.getToken?.();if(!token)throw Error('سجل الدخول أولًا.');const r=await fetch('/api/tutor',{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify({...body,adultTest:true}):undefined,signal:AbortSignal.any?AbortSignal.any([c.controller.signal,AbortSignal.timeout(20000)]):c.controller.signal});if(!r.ok){const d=await r.json().catch(()=>({}));throw Error(d.error||'تعذر الاتصال.')}return asAudio?r.blob():r.json()}
 async function send(text){text=String(text).trim();if(!text||text.length>800||!c.enabled||!c.consent||c.busy||c.recording)return;c.busy=true;showError('أميرو بيفكّر…');update();input.value='';const history=[...c.history,{role:'user',content:text}].slice(-8);add('user',text);
  try{const d=await req({action:'chat',grade,messages:history.map(m=>({...m,content:m.content.slice(0,800)}))});if(c.closed)return;c.history=[...history,{role:'assistant',content:d.text}].slice(-8);add('assistant',d.text);showError('')}catch(e){if(!c.closed){if(msg.lastElementChild?.classList.contains('user'))msg.lastElementChild.remove();input.value=text;showError(e.message+' · جرّب إرسال الرسالة مرة أخرى.')}}finally{c.busy=false;if(!c.closed)update()}
 }
 $('[data-ai-consent]').addEventListener('change',e=>{c.consent=e.target.checked;update();if(!c.consent&&c.recording){c.discard=true;c.rec.stop()}});
 $('[data-ai-form]').addEventListener('submit',e=>{e.preventDefault();send(input.value)});
 all('[data-ai-prompt]').forEach(b=>b.addEventListener('click',()=>send(b.dataset.aiPrompt)));
 $('[data-ai-clear]').addEventListener('click',()=>{if(c.busy||c.recording)return;c.history=[];msg.replaceChildren();add('assistant',"أهلًا! نبدأ من جديد؟");showError('');if(c.audio){c.audio.pause();URL.revokeObjectURL(c.audio.src);c.audio=null}update()});
 $('[data-ai-record]').addEventListener('click',async()=>{
  if(c.recording){c.rec.stop();return}if(!c.consent||!c.voice||c.busy)return;
  try{
   c.busy=true;update();c.stream=await navigator.mediaDevices.getUserMedia({audio:true});if(c.closed||!c.consent){c.stream.getTracks().forEach(t=>t.stop());return}
   const chunks=[];const options=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(x=>MediaRecorder.isTypeSupported(x));c.rec=new MediaRecorder(c.stream,options?{mimeType:options}:undefined);c.discard=false;c.recording=true;c.busy=false;
   c.rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   c.rec.onstop=async()=>{clearTimeout(c.timer);c.stream?.getTracks().forEach(t=>t.stop());c.recording=false;if(c.closed||c.discard||!c.consent){c.busy=false;if(!c.closed)update();return}c.busy=true;update();showError('جارٍ تحويل الصوت إلى كتابة…');
    try{const blob=new Blob(chunks,{type:c.rec.mimeType});if(blob.size>1048576)throw Error('التسجيل كبير؛ حاول بجملة أقصر.');const bytes=new Uint8Array(await blob.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));const d=await req({action:'transcribe',mime:blob.type,audio:btoa(binary)});if(c.closed)return;input.value=d.text.slice(0,800);showError('راجع النص المكتوب واضغط إرسال.')}catch(e){showError(e.message)}finally{c.busy=false;if(!c.closed)update()}
   };
   c.rec.start();c.timer=setTimeout(()=>{if(c.rec?.state==='recording')c.rec.stop()},12000);showError('التسجيل شغّال (12 ثانية كحد أقصى).');update();
  }catch{c.stream?.getTracks().forEach(t=>t.stop());c.busy=false;c.recording=false;showError('تعذر تشغيل الميكروفون. راجع إذن المتصفح.');update()}
 });
 all('[data-ai-speak]').forEach(b=>b.addEventListener('click',async()=>{if(c.busy||!c.consent||!c.voice||c.history.at(-1)?.role!=='assistant')return;c.busy=true;update();showError('جارٍ تجهيز الصوت…');try{const blob=await req({action:'speech',language:b.dataset.aiSpeak,text:c.history.at(-1).content.slice(0,200)},true);if(c.closed)return;if(c.audio){c.audio.pause();URL.revokeObjectURL(c.audio.src)}c.audio=new Audio(URL.createObjectURL(blob));await c.audio.play();showError('')}catch(e){showError(e.message)}finally{c.busy=false;if(!c.closed)update()}}));
 update();req().then(d=>{if(c.closed)return;c.enabled=d.enabled;c.voice=d.voice;$('[data-tutor-view=free]').hidden=!d.enabled;status.textContent='أميرو جاهز · المحادثة التعليمية';update()}).catch(e=>{if(!c.closed){free.hidden=true;$('[data-tutor-view=free]').hidden=true;status.textContent='المحادثة التعليمية والتدريب الموجّه';showError('المحادثة الحرة متاحة لحسابات الاختبار المصرّح لها فقط.')}});
}
