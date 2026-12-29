import {scopeBank} from './practice.js'
import {GRADES,shuffled} from './engine.js'
import {openChess} from './chess-room.js'
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(a,t)=>'<button type="button" class="secondary" data-action="'+a+'">'+t+'</button>'
const enter=(a,t)=>'<form data-form="'+a+'"><input name="code" aria-required="true" aria-label="رمز الربط" dir="ltr" placeholder="الصق الكود هنا" maxlength="36"><button class="primary">'+t+'</button></form>'
const share=k=>'<input readonly dir="ltr" aria-label="الكود" value="'+esc(k)+'">'+btn('copy','انسخ الكود')
const bank=g=>scopeBank(+g,1,0)
const course=new Map()
function indexFor(grade){
 if(!course.has(grade))course.set(grade,new Map(bank(grade).map(q=>[q.id,q])))
 return course.get(grade)
}
export function recommend(attempts,grade){
 const latest=new Map(),topics=new Map()
 for(const x of attempts)if(!latest.has(x.id)||x.at>=latest.get(x.id).at)latest.set(x.id,x)
 for(const x of latest.values()){
  const q=indexFor(grade).get(x.id)
  if(!q||!['words','verbs','grammar'].includes(q.track)||!q.unit)continue
  const k=q.unit+'-'+q.track
  const t=topics.get(k)||{track:q.track,unit:q.unit,wrong:0,count:0}
  t.count++;if(!x.ok)t.wrong++
  topics.set(k,t)
 }
 return [...topics.values()].filter(t=>t.wrong).sort((a,b)=>b.wrong-a.wrong||b.wrong/b.count-a.wrong/a.count)[0]
}
function report(attempts=[],grade,teacher=false){
 const a=(attempts||[]).filter(x=>x.at>Date.now()-604800000),wrong=new Map()
 for(const x of a)if(!x.ok)wrong.set(x.id,(wrong.get(x.id)||0)+1)
 const items=indexFor(grade),focus=teacher&&recommend(a,grade)
 const label=focus&&({words:'الكلمات',verbs:'الأفعال',grammar:'القواعد'})[focus.track]
 const tip=focus?'<div class="prescribe"><b>الوحدة '+focus.unit+' · '+label+'</b><p>آخر إجابة غير صحيحة في '+focus.wrong+' من '+focus.count+' أسئلة مختلفة.</p><button class="secondary" data-prescribe="'+focus.track+'" data-unit="'+focus.unit+'">جهّز واجب للفصل</button></div>':''
 return '<p>آخر 7 أيام · '+a.length+' محاولة · '+a.filter(x=>x.ok).length+' صحيحة</p><p>'+[...wrong].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,n])=>esc(items.get(k)?.word||'تدريب')+' × '+n).join(' · ')+'</p>'+tip
}
export function community(el,route,rpc,profile,run){
 let timer,match,locks=false,deck=[],tasks=[],seq=0
 const alive=()=>el.isConnected
 function html(t){if(alive())el.innerHTML=t+'<p role="status"></p>'}
 function note(msg){const status=el.querySelector('[role=status]');if(status)status.textContent=msg}
 function admin(d){
 html('<h2>الفصول والواجبات</h2><p>طلبات الذكاء التعليمية اليوم · '+Number(d.usage)+'</p>'+btn('print','طباعة التقرير أو حفظ PDF')+'<form data-form="create"><input name="title" placeholder="اسم الفصل" required maxlength="60"><select name="grade">'+GRADES.map((g,i)=>'<option value="'+(i+1)+'">'+g+'</option>').join('')+'</select><button class="primary">إنشاء فصل</button></form>'+d.clubs.map(c=>'<section class="panel"><h3>'+esc(c.title)+' · '+GRADES[c.grade-1]+'</h3>'+share(c.code)+'<form data-form="assign"><input type="hidden" name="code" value="'+esc(c.code)+'"><input name="title" placeholder="عنوان الواجب" maxlength="70" required><select name="unit">'+Array.from({length:6},(_,i)=>'<option value="'+(i+1)+'">الوحدة '+(i+1)+'</option>').join('')+'</select><select name="track"><option value="all">الوحدة كاملة</option><option value="words">كلمات</option><option value="verbs">أفعال</option><option value="grammar">قواعد</option></select><input name="question" placeholder="سؤال إضافي اختياري" maxlength="200"><input name="answer" placeholder="إجابته بالإنجليزية" maxlength="90"><button class="primary">نشر الواجب</button></form><p>'+c.tasks.map(t=>esc(t.title)).join(' · ')+'</p><b>طلاب الفصل · '+c.members.length+'</b>'+report(c.members.flatMap(m=>m.attempts||[]),c.grade)+c.members.map(m=>'<details><summary>طالب '+esc(m.tag)+'</summary>'+report(m.attempts,c.grade,true)+'</details>').join('')+'</section>').join(''))
 }
 function arena(d){
 html('<h2>مواجهة مباشرة</h2><p>شارك الرمز مع لاعب واحد من الصف نفسه. الغرفة متاحة لمدة ساعة.</p>'+'<div class="pair">'+btn('duel','تحدّي 6 أسئلة')+btn('chess','شطرنج مباشر')+'</div>'+enter('enter','انضم إلى الغرفة')+'<h3>دوري الصف الأسبوعي</h3><p>من الإثنين بتوقيت القاهرة · للمشتركين في الترتيب</p>'+(d.length?'<ol class="league-table">'+d.map((x,i)=>'<li><b>'+(i+1)+'</b><span>'+esc(x.alias)+'</span><strong dir="ltr">'+Number(x.points)+' XP</strong></li>').join('')+'</ol>':'<p>لا توجد نقاط هذا الأسبوع. فعّل الترتيب وابدأ التدريب.</p>')+btn('rank','إعدادات الترتيب'))
 }
 function duel(d){
  if(!alive())return
  clearTimeout(timer)
  const changed=JSON.stringify(match)!==JSON.stringify(d)
  match=d
  if(!d.ready){
   if(changed)html('<h2>في انتظار زميلك</h2><p>شارك الرمز مع زميل من الصف نفسه. تبدأ الجولة عند انضمامه.</p>'+share(d.code)+btn('league','رجوع'))
  }else if(d.kind==='chess'){
   html('<h2>شطرنج مباشر</h2>'+btn('resume','افتح الرقعة')+btn('league','رجوع'))
   openChess({state:d,rpc});return
  }else{
   const step=d.white?d.a:d.b,other=d.white?d.b:d.a
   if(!deck.length)deck=bank(d.grade)
   const q=deck.find(x=>x.id===d.qs[step])
   const header='<div class="race"><label>تقدّمك <progress max="'+d.qs.length+'" value="'+step+'"></progress></label><label>منافسك <progress max="'+d.qs.length+'" value="'+other+'"></progress></label></div><h2>أنت '+(d.white?d.sa:d.sb)+' · منافسك '+(d.white?d.sb:d.sa)+'</h2><small>لعبت '+step+' من '+d.qs.length+' · منافسك '+other+'</small>'
   if(step===d.qs.length&&other===step){html(header+'<h3>'+(d.sa===d.sb?'تعادل!':(d.sa>d.sb)===d.white?'فزت بالتحدّي!':'انتهت الجولة')+'</h3>'+btn('league','رجوع'));return}
   if(changed&&el.dataset.step!==String(step)){
    el.dataset.step=String(step)
    html('<div data-score>'+header+'</div>'+(q?'<h3>'+esc(q.prompt)+'</h3><p dir="auto">'+esc(q.word)+'</p>'+(q.options?shuffled(q.options,step+700).map(v=>'<button class="secondary" data-answer-duel="'+esc(v)+'">'+esc(v)+'</button>').join(''):'<form data-form="answer"><input required name="answer" autocomplete="off"><button class="primary">تأكيد</button></form>'):'<p>في انتظار انتهاء الجولة…</p>')+btn('league','رجوع'))
   }else if(el.querySelector('[data-score]'))el.querySelector('[data-score]').innerHTML=header
  }
  timer=setTimeout(()=>{if(alive()&&match)load('poll',{code:match.code})},2500)
 }
 async function load(cmd,p={}){
  const id=++seq
  clearTimeout(timer)
  try{
   const d=await rpc(cmd,p)
   if(!alive()||id!==seq)return
   if(['manage','assign','create'].includes(cmd))admin(d)
   else if(cmd==='league'){match=null;deck=[];delete el.dataset.step;arena(d)}
   else if(['enter','new','poll','move'].includes(cmd))duel(d)
   else if(['club','join','leave'].includes(cmd)){
    tasks=d.tasks||[]
    html((d.title&&d.title!=='فصلي'?'<h2>'+esc(d.title)+'</h2>':'')+(d.tag?'<p>رقمك عند المعلم · '+esc(d.tag)+'</p><p>واجبات الترم الأول</p>'+tasks.map((t,i)=>btn('task'+i,esc(t.title)+' · الوحدة '+t.unit)).join('')+btn('leave','مغادرة الفصل'):'<p>عند الانضمام يستطيع المعلم الاطلاع على محاولاتك التعليمية برقم مستعار.</p>'+enter('join','انضم برمز الفصل')))
   }else if(cmd==='invite')html('<h2>كود خاص بولي أمرك فقط</h2><p>يُستخدم مرة واحدة خلال 10 دقائق. ما تشاركوش مع أي شخص تاني.</p>'+share(d.invite)+btn('unlink','إلغاء الكود'))
   else html('<h2>متابعة ولي الأمر</h2><p>ربط الحساب يسمح لولي الأمر بقراءة نقاطك ومحاولاتك.</p>'+(d.linked?btn('unlink','إلغاء الربط'):btn('invite','إنشاء كود لولي أمري'))+'<h3>لولي الأمر</h3>'+enter('accept','ربط حساب ابني')+d.reports.map((r,i)=>'<h3>تقرير '+(i+1)+' · '+esc(GRADES[+r.grade-1])+' · '+Number(r.xp||0)+' XP</h3>'+report(r.attempts,r.grade)).join('')+btn('print','طباعة التقرير أو حفظ PDF'))
  }catch{if(id===seq){note('تعذّر تنفيذ الطلب. راجع الاتصال والكود والصف الدراسي.');if(match&&cmd==='poll')timer=setTimeout(()=>{if(alive())load('poll',{code:match.code})},6500)}}
 }
 async function answer(v){if(locks)return;locks=true;await load('move',{code:match.code,step:match.white?match.a:match.b,answer:v});locks=false}
 el.onsubmit=e=>{
  e.preventDefault()
  const f=e.target,p=Object.fromEntries(new FormData(f))
  if('code' in p){p.code=p.code.trim();if(!p.code){note('أدخل الرمز أولًا.');f.elements.code.focus();return}}
  if(f.dataset.form==='assign'&&!!p.question.trim()!==!!p.answer.trim())return note('أضف السؤال والإجابة مع بعض.')
  if(f.dataset.form==='answer')return answer(p.answer)
  load(f.dataset.form,p)
 }
 el.onclick=async e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.dataset.prescribe){
   const f=b.closest('section').querySelector('[data-form=assign]')
   if([...f.querySelectorAll('input:not([type=hidden])')].some(n=>n.value.trim()))return note('راجع مسودة الواجب الحالية أو امسحها الأول.')
   f.elements.unit.value=b.dataset.unit;f.elements.track.value=b.dataset.prescribe
   f.elements.title.value='مراجعة '+f.elements.track.selectedOptions[0].textContent+' · الوحدة '+b.dataset.unit
   f.elements.title.focus();f.scrollIntoView({block:'center'});return
  }
  if(b.dataset.answerDuel!==undefined)return answer(b.dataset.answerDuel)
  const a=b.dataset.action;if(!a)return
  if(a==='copy'){const field=b.previousElementSibling;field.select();try{await navigator.clipboard.writeText(field.value);b.textContent='تم النسخ'}catch{note('حدّد الكود وانسخه')}return}
  if(a==='print')return window.print()
  if(a==='rank')return run('rank')
  if(a.startsWith('task'))return run(tasks[+a.slice(4)])
  if(a==='resume')return openChess({state:match,rpc})
  if(a==='chess'||a==='duel'){b.disabled=true;await load('new',{kind:a==='chess'?'chess':'quiz'});b.disabled=false;return}
  if(['leave','unlink'].includes(a)&&!confirm('تأكيد إلغاء الربط؟'))return
  load(a)
 }
 html('<p>جارٍ التحميل…</p>')
 load(route==='arena'?'league':route)
}
