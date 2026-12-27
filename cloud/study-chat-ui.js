import {playParts,retryAudio} from './play-parts.js'
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function studyChatMarkup(){return `<section class="study-chat" data-study-chat>
 <div class="chat-welcome"><h2>اسأل أميرو</h2><p class="muted">اكتب بالعربي أو الإنجليزي، وأميرو يشرح لك ويتمرن معاك.</p></div>
 <div class="study-messages" data-study-messages aria-live="polite"><div class="study-message assistant">أهلًا! أنا أميرو. اسألني عن أي كلمة أو قاعدة إنجليزية، أو ابدأ محادثة بالإنجليزي. 😊</div></div>
 <div class="study-suggestions"><button class="secondary" type="button" data-study-prompt="اشرحلي الفرق بين present simple وpresent continuous">اشرح قاعدة</button><button class="secondary" type="button" data-study-prompt="Let's practise an English conversation about school.">ابدأ محادثة</button><button class="secondary" type="button" data-study-prompt="علمني خمس كلمات إنجليزية جديدة مع أمثلة">كلمات جديدة</button></div>
 <label class="study-consent"><input type="checkbox" data-study-consent> أوافق على إرسال الرسائل التعليمية إلى Groq. لن أشارك معلومات شخصية. للطلاب الصغار بموافقة ولي الأمر أو إشراف المعلم.</label>
 <label class="study-consent"><input type="checkbox" data-say> اسمع الرد بصوت أميرو عبر Microsoft أو Groq</label>
 <form data-study-form class="study-composer"><textarea data-study-input dir="auto" rows="2" maxlength="600" placeholder="اكتب سؤالك هنا…" aria-label="رسالة إلى أميرو"></textarea><button type="submit" class="primary" data-study-send>إرسال ↑</button></form>
 <div data-study-status class="small muted" role="status"></div><button type="button" class="plain" data-study-new>محادثة جديدة</button>
 </section>`}
export function mountStudyChat(panel,grade,token){
 const root=panel.querySelector('[data-study-chat]');if(!root)return ()=>{};
 const $=s=>root.querySelector(s),messages=$('[data-study-messages]'),input=$('[data-study-input]'),status=$('[data-study-status]'),consent=$('[data-study-consent]'),sendButton=$('[data-study-send]');
 let player;let history=[],busy=false,closed=false,controller=null;
 const add=(role,text)=>{const x=document.createElement('div');x.className='study-message '+role;x.dir='auto';x.textContent=text;messages.append(x);messages.scrollTop=messages.scrollHeight;return x};
 const show=t=>{if(!closed)status.textContent=t};
 async function send(value){
  const text=String(value).trim();if(!text||busy||closed)return;
  if(!consent.checked){show('فعّل الموافقة على المحادثة التعليمية أولًا.');return}
  if(text.length>600)return;
  busy=true;sendButton.disabled=true;input.value='';const item=add('user',text);show('أميرو بيفكر…');controller=new AbortController();
  try{
   const auth=await token?.();if(!auth)throw Error('سجل الدخول أولًا.');
   const next=[...history,{role:'user',content:text}].slice(-7);
   const r=await fetch('/api/study-chat',{method:'POST',headers:{Authorization:'Bearer '+auth,'Content-Type':'application/json'},body:JSON.stringify({grade,consent:true,readAloud:!!$('[data-say]')?.checked,messages:next}),signal:controller.signal});
   const body=await r.json().catch(()=>({}));if(!r.ok||!body.text)throw Error(body.error||'تعذر الاتصال الآن.');
   if(closed)return;history=[...next,{role:'assistant',content:body.text}].slice(-8);const message=add('assistant',body.text);show('');
   if(body.audio||body.retry){
    const b=document.createElement('button');b.type='button';b.className='plain';b.textContent='اسمع الرد'
    if(!body.audio)b.textContent='إعادة محاولة الصوت'
    b.onclick=async()=>{
     b.disabled=true
     try{
      if(!body.audio)await retryAudio(body,token,grade,null,controller.signal)
      if(closed||!b.isConnected)return
      b.textContent='اسمع الرد';show('')
      player?.pause();player=new Audio()
      await playParts(player,body,()=>show('اضغط اسمع الرد لتشغيل الصوت'))
     }catch{show('تعذّر تشغيل الصوت. جرّب تاني.')}finally{b.disabled=false}
    }
    message.append(b);if(body.audio&&$('[data-say]').checked)b.click()
   }else if($('[data-say]')?.checked)show('الصوت المصري غير متاح الآن. الرد مكتوب فوق.')
 
  }catch(e){if(!closed){item.remove();input.value=text;show(e.message||'حاول مرة تانية.')}}finally{busy=false;if(!closed)sendButton.disabled=false}
 }
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.studyPrompt){input.value=b.dataset.studyPrompt;input.focus()}if(b.hasAttribute('data-study-new')&&!busy){player?.pause();history=[];messages.replaceChildren();add('assistant','نبدأ من جديد؟ اسألني عن الإنجليزي!');show('');input.value=''}});
 $('[data-study-form]').addEventListener('submit',e=>{e.preventDefault();send(input.value)});input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(input.value)}});
 return ()=>{closed=true;player?.pause();controller?.abort();history=[]};
}
