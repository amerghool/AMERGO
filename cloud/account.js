
import {adminExamForm} from './tests.js';
import {pageBar} from './frame.js'
import {trial} from './voice-trial.js'
import {community} from './community.js'
import {arcade,challenge} from './arcade.js'
import {brand} from './brand.js';

import {bindSoundControls} from './sfx.js';
import {installApp} from './pwa.js';
import {createClient} from '@supabase/supabase-js';
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from './config.js';
import {emptyState,validState,makeSync} from './sync.js';
import './assets.js';
const mount=document.querySelector('#app'),status=document.querySelector('#cloud-status');
bindSoundControls(mount);
let client,student=null,recovery=false,starting=false,sync=null,adminStats=null;
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const logo=brand();
const redirect=()=>location.origin+location.pathname;
function show(mode='login',message=''){
 status.hidden=true;mount.innerHTML='<main class="account-layout"><section class="account-visual"><img src="'+window.AMERGO_ASSETS.amero+'" alt="عامر"><h2>كل درس خطوة للأمام</h2><p>اسمع، جرّب، وراجع مع رفاق أميرجو.</p></section><section class="panel account-card">'+logo+pageBar(mode,false)+'<p class="muted">'+(mode==='signup'?'استخدم بريد ولي الأمر بإذنه إذا كنت قاصرًا. لا تكتب اسمك الكامل.':mode==='unconfigured'?'لم يتم تعيين مشروع Supabase نشط بعد. لا توجد حسابات تجريبية وهمية.':'ادخل بحسابك. لو أنت مدير المنصة، هتفتح لوحة الإدارة تلقائيًا.')+'</p>'+((mode==='unconfigured'||mode==='error')?'':'<form id="account-form" class="form" data-mode="'+mode+'">'+(mode==='password'?'':'<label>البريد الإلكتروني<input type="email" name="email" required autocomplete="email" dir="ltr"></label>')+(mode==='reset'?'':'<label>كلمة المرور<input type="password" name="password" minlength="8" maxlength="128" required autocomplete="'+(mode==='login'?'current-password':'new-password')+'"></label>')+(mode==='signup'?'<label class="consent"><input type="checkbox" name="consent" required> أنا ولي الأمر أو لدي إذنه بإنشاء الحساب.</label>':'')+'<button class="primary" type="submit">'+({login:'دخول',signup:'إنشاء الحساب',reset:'إرسال رابط الاستعادة',password:'حفظ كلمة المرور'}[mode])+'</button></form>')+'<p id="auth-message" role="status" class="auth-message">'+escape(message)+'</p>'+(mode==='login'?'<button class="plain" data-auth="reset">نسيت كلمة المرور؟</button><button class="secondary" data-auth="signup">إنشاء حساب جديد</button><button class="plain" id="install-app">ثبّت amergo على جهازك</button>':mode==='error'?'<button class="secondary" id="reload">إعادة المحاولة</button><button class="plain" id="logout-error">تسجيل الخروج</button>':mode==='unconfigured'||mode==='password'?'':'<button class="plain" data-auth="login">العودة لتسجيل الدخول</button>')+'<a class="privacy-link" href="/privacy.html" target="_blank" rel="noopener">الخصوصية والشروط وطلب الحذف</a></section></main>';
}
function notify(t){const e=document.querySelector('#auth-message');if(e)e.textContent=t}
function syncStatus(s){status.hidden=false;status.dataset.state=s;status.querySelector('span').textContent=({saving:'جارٍ حفظ التقدم…',saved:'تم حفظ تقدمك',error:'تعذر الحفظ؛ حاول مجددًا',conflict:'تغير التقدم على جهاز آخر؛ أعد التحميل بعد مراجعة التغييرات'}[s]);status.querySelector('#sync-retry').hidden=s!=='error';status.querySelector('#sync-reload').hidden=s!=='conflict'}
async function rpc(cmd,p={}){
 const r=await client.rpc('amergo_community',{cmd,p})
 if(r.error)throw r.error
 return r.data
}
function adminView(stats){
 status.hidden=true;mount.innerHTML='<main class="admin-layout panel">'+logo+pageBar('admin',false)+'<p class="muted">أهلًا مستر عامر · نظرة عامة على المنصة</p><div class="tile-grid"><div class="panel"><h3>ملفات الطلاب</h3><div class="word">'+Number(stats.students)+'</div></div><div class="panel"><h3>مشتركو المنافسة</h3><div class="word">'+Number(stats.participants)+'</div></div><div class="panel"><h3>أسئلة الترتيب</h3><div class="word">'+Number(stats.questions)+'</div></div></div><p class="muted">54 وحدة للترم الأول · لا تُعرض أسماء أو عناوين بريد الطلاب. محتوى أصلي إضافي، وقيد المراجعة النهائية.</p> <div class="pair"><button class="secondary" id="voice-trial">جرّب صوت الرفاق</button><button class="secondary" id="admin-refresh">تحديث الإحصاءات</button><button class="secondary" id="logout-error">تسجيل الخروج</button></div><section class="panel" id="admin-exams"></section><section class="community" id="manage"></section></main>';
 adminExamForm(mount.querySelector('#admin-exams'),window.AMERGO_CLOUD.getToken);
 community(mount.querySelector('#manage'),'manage',rpc)
}
async function open(user){
 if(starting||student)return;starting=true;
 try{
  const key='amergo.tab.'+user.id
  let data,local
  try{local=JSON.parse(sessionStorage.getItem(key))}catch{}
  const remember=(state,revision,dirty)=>{try{sessionStorage.setItem(key,JSON.stringify({state,revision,dirty}))}catch{}}
  if(!navigator.onLine&&validState(local?.state))data=local
  else{
  const admin=await client.rpc('amergo_admin_summary');if(!admin.error&&admin.data){student=user.id;adminStats=admin.data;window.AMERGO_CLOUD={getToken:async()=>{const r=await client.auth.getSession();return r.data.session?.access_token??null}};adminView(admin.data);return}
  const result=await client.from('amergo_student_state').select('state,revision').eq('user_id',user.id).maybeSingle();
  if(result.error)throw result.error;data=result.data;
  if(!data){
   const r=await client.from('amergo_student_state').insert({user_id:user.id,state:emptyState()}).select('state,revision').single();
   if(r.error)throw r.error;data=r.data;
  }
  if(!validState(data.state))throw Error('invalid state');

   if(local?.dirty&&validState(local.state)&&local.revision===data.revision)data=local
   else if(local?.dirty&&local.revision!==data.revision&&JSON.stringify(local.state)!==JSON.stringify(data.state)){
    if(!confirm('فيه تقدّم على الجهاز ونسخة أحدث على السيرفر. تحميل النسخة الأحدث هيلغي التغييرات غير المرفوعة. تكمّل؟'))throw Error('conflict')
   }
  }
  remember(data.state,data.revision,!!data.dirty)
  let rev=data.revision,latest=data.state
  sync=makeSync({revision:data.revision,write:async(state,revision)=>{
   if(!validState(state))throw Error('invalid state');
   if(!navigator.onLine)throw Error('offline')
   const result=await client.from('amergo_student_state').update({state,revision:revision+1,updated_at:new Date().toISOString()}).eq('user_id',user.id).eq('revision',revision).select('revision').maybeSingle();
   if(result.error)throw result.error;if(result.data){rev=result.data.revision;remember(latest,rev,JSON.stringify(latest)!==JSON.stringify(state))}
   return result.data?.revision??null;
  },onStatus:syncStatus});
  student=user.id;
  window.AMERGO_CLOUD={userId:user.id,rpc,initial:data.state,save:s=>{latest=s;remember(s,rev,true);return sync.save(s)},rank:async()=>{const r=await client.rpc('amergo_rank_summary');if(r.error)throw r.error;return r.data},setRank:async(enabled)=>{const r=await client.rpc('amergo_rank_preference',{enabled});if(r.error)throw r.error;return r.data},submitRank:async(qid,answer)=>{const r=await client.rpc('amergo_rank_answer',{qid,answer});if(r.error)throw r.error;return r.data},getToken:async()=>{const r=await client.auth.getSession();return r.data.session?.access_token??null},logout:async()=>{
   if(!await sync.flush()){alert('لم يتم حفظ التغييرات. حاول المزامنة قبل الخروج.');return}
   const {error}=await client.auth.signOut();if(!error)location.reload();else alert('تعذر تسجيل الخروج.');
  }};
  await import('./app.js');syncStatus('saved');if(data.dirty)sync.save(data.state)
  window.addEventListener('online',()=>sync.flush());
 }catch{student=null;show('error','تعذر تحميل بيانات الطالب. لم يتم إنشاء تقدم محلي بديل.')}finally{starting=false}
}
mount.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='voice-trial'&&adminStats){trial();return}if(b.dataset.auth)show(b.dataset.auth);if(b.id==='reload'||b.id==='admin-refresh')location.reload();if(b.id==='install-app'){const msg=await installApp();let note=b.parentElement.querySelector('.install-note');if(!note){note=document.createElement('p');note.className='install-note';note.setAttribute('role','status');b.insertAdjacentElement('afterend',note)}note.textContent=msg}if(b.id==='logout-error'){await client.auth.signOut();location.reload()}});
mount.addEventListener('submit',async e=>{
 if(e.target.id!=='account-form')return;e.preventDefault();const f=e.target,d=new FormData(f),mode=f.dataset.mode,email=String(d.get('email')||'').trim(),password=String(d.get('password')||'');const btn=f.querySelector('button[type=submit]');btn.disabled=true;
 try{
  if(mode==='login'){const r=await client.auth.signInWithPassword({email,password});if(r.error)throw r.error;await open(r.data.user)}
  if(mode==='signup'){const r=await client.auth.signUp({email,password,options:{emailRedirectTo:redirect()}});if(r.error)throw r.error;if(r.data.session)await open(r.data.user);else show('login','راجع بريدك لتأكيد الحساب، ثم سجل الدخول.')}
  if(mode==='reset'){const r=await client.auth.resetPasswordForEmail(email,{redirectTo:redirect()});if(r.error)throw r.error;show('login','لو البريد مسجل، هيوصلك رابط استعادة كلمة المرور.')}
  if(mode==='password'){const r=await client.auth.updateUser({password});if(r.error)throw r.error;recovery=false;await client.auth.signOut();show('login','تم تحديث كلمة المرور. سجل الدخول من جديد.')}
 }catch{notify(mode==='login'?'راجع بيانات الدخول أو تأكيد البريد الإلكتروني.':'تعذر إكمال الطلب. راجع البيانات وحاول لاحقًا.')}finally{btn.disabled=false}
});
status.querySelector('#sync-retry').addEventListener('click',()=>sync?.flush());
status.querySelector('#sync-reload').addEventListener('click',()=>{if(confirm('إعادة التحميل ستتجاهل التغييرات غير المحفوظة على هذا الجهاز.'))location.reload()});
window.addEventListener('beforeunload',e=>{if(sync?.hasPending()){e.preventDefault();e.returnValue=''}});
const sharedGame=challenge(new URLSearchParams(location.search).get('game'))
if(sharedGame&&!location.hash&&!location.search.includes('code='))arcade(sharedGame[0],sharedGame[1],{},sharedGame)
else if(!SUPABASE_URL||!SUPABASE_PUBLISHABLE_KEY)show('unconfigured');
else{
 client=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 client.auth.onAuthStateChange((event,session)=>{
  if(event==='PASSWORD_RECOVERY'){recovery=true;show('password');return}
  if(event==='SIGNED_OUT'&&student){try{sessionStorage.removeItem('amergo.tab.'+student)}catch{}location.reload();return}
  if(event==='INITIAL_SESSION'){if(!recovery&&session?.user)setTimeout(()=>open(session.user),0);else if(!recovery)show('login')}
 });
}
