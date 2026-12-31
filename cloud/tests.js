import {openPage} from './pages.js';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const GRADES=['الأول الابتدائي','الثاني الابتدائي','الثالث الابتدائي','الرابع الابتدائي','الخامس الابتدائي','السادس الابتدائي','الأول الإعدادي','الثاني الإعدادي','الثالث الإعدادي'];
const titleMarkup=title=>{const parts=/^(اختبار الوحدة \d+):\s*(.+)$/.exec(title);return parts?'<small class="exam-unit">'+esc(parts[1])+'</small><h3 dir="auto">'+esc(parts[2])+'</h3>':'<h3 dir="auto">'+esc(title)+'</h3>'};
const button=(label,attr,style='primary')=>'<button type="button" class="'+style+'" '+attr+'>'+label+'</button>';
export async function examRequest(token,p){
 const auth=await token?.();if(!auth)throw Error('سجل الدخول أولًا.');
 let r;
 try{r=await fetch('/api/exams',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+auth},body:JSON.stringify(p),signal:AbortSignal.timeout(45000)})}catch{throw Error('تعذر الاتصال بخدمة الاختبارات. حاول مرة أخرى.')}
 let b;try{b=await r.json()}catch{throw Error('خدمة الاختبارات غير متاحة مؤقتًا. حاول مرة أخرى.')}
 if(!r.ok)throw Error(typeof b?.error==='string'?b.error:'تعذر الاتصال.');return b;
}
export function openTests({grade=9,term=1,token}={}){
 if(document.querySelector('.tests-dialog'))return;
 const d=document.createElement('section');d.className='tests-dialog dictionary-dialog exam-page';document.body.append(d);d.onclose=()=>d.remove();
 let active=true,attempt=null,answers=[],i=0;
 const request=p=>examRequest(token,p);
 const status=msg=>{const el=d.querySelector('[role=status]');if(el)el.textContent=msg};
 const render=html=>{if(active)d.innerHTML=html};
 const bind=(selector,fn)=>d.querySelector(selector)?.addEventListener('click',fn);
 const close=d.onclose;d.onclose=()=>{active=false;close()};
 async function list(){
  d.dataset.view='list';
  render('<section class="panel"><p role="status">جارٍ تحميل الاختبارات…</p></section>');
  try{
   const data=await request({action:'list',grade,term});if(!active)return;
   const tests=data.definitions,done=new Map(data.attempts.map(a=>[a.id,a]));
   render('<p class="muted">اختبارات تدريبية أصلية · '+esc(GRADES[grade-1])+' · الترم '+(term===1?'الأول':'الثاني')+'</p><p role="status"></p>'+(!tests.length?'<section class="panel">لم يُعتمد محتوى اختبارات هذا الترم بعد.</section>':tests.map(t=>{const a=done.get(t.id);return '<section class="panel exam-row"><div>'+titleMarkup(t.title)+'<p class="muted">'+t.count+' سؤالًا'+(a?.pending?' · تصحيح مؤجل':'')+'</p></div>'+button(a?.submitted?'عرض النتيجة':a?'استكمال الاختبار':'ابدأ الاختبار','data-exam="'+esc(t.id)+'"')+'</section>'}).join('')));
   d.querySelectorAll('[data-exam]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{const r=await request({action:'start',id:b.dataset.exam,grade,term});if(!active)return;attempt=r.attempt;answers=attempt.answers||loadDraft(attempt.id,attempt.questions.length);i=0;attempt.answers?result():question()}catch(e){status(e.message);b.disabled=false}});
  }catch(e){if(active){status(e.message);d.insertAdjacentHTML('beforeend',button('إعادة المحاولة','data-reload'));bind('[data-reload]',list)}}
 }
 const draftKey=id=>'amergo.exam.draft.'+(globalThis.window?.AMERGO_CLOUD?.userId||'guest')+'.'+id;
 // The account-scoped session key is provided by account.js; never store answers in shared persistent storage.
 function loadDraft(id,n){try{const x=JSON.parse(sessionStorage.getItem(draftKey(id))||'null');if(Array.isArray(x)&&x.length===n)return x}catch{}return Array(n).fill('')}
 function keep(){try{sessionStorage.setItem(draftKey(attempt.id),JSON.stringify(answers))}catch{}}
 function question(){
  d.dataset.view='question';
  const q=attempt.questions[i];
  render('<section class="panel"><p class="muted">سؤال '+(i+1)+' من '+attempt.questions.length+' · '+q.marks+' درجة</p><progress max="'+attempt.questions.length+'" value="'+(i+1)+'"></progress><h3>'+esc(q.prompt)+'</h3><p class="word" dir="auto">'+esc(q.word)+'</p>'+
   (q.type==='choice'?'<div class="choices">'+(q.options||[]).map(o=>button(esc(o),'data-option="'+esc(o)+'" aria-pressed="'+(answers[i]===o)+'"','choice'+(answers[i]===o?' selected':''))).join('')+'</div>':'<label>إجابتك '+(q.type==='free'?'<textarea dir="auto" maxlength="800" rows="4" data-input>'+esc(answers[i])+'</textarea>':'<input dir="auto" maxlength="800" autocomplete="off" data-input value="'+esc(answers[i])+'">')+'</label>')+
   '<p role="status"></p><div class="pair">'+(i>0?button('السابق','data-prev','secondary'):'')+button(i===attempt.questions.length-1?'مراجعة وتسليم':'التالي','data-next')+'</div></section>');
  d.querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>{answers[i]=b.dataset.option;keep();d.querySelectorAll('[data-option]').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b))})});
  d.querySelector('[data-input]')?.addEventListener('input',e=>{answers[i]=e.target.value;keep()});
  bind('[data-prev]',()=>{i--;question()});bind('[data-next]',()=>{if(i+1<attempt.questions.length){i++;question()}else confirmSubmit()});
 }
 function confirmSubmit(){
  d.dataset.view='confirm';
  const blank=answers.filter(x=>!x.trim()).length;
  render('<section class="panel"><h3>تسليم الاختبار</h3><p>'+(blank?'باقي '+blank+' سؤال بدون إجابة.':'أجبت عن كل الأسئلة.')+' بعد التسليم لا يمكن تغيير الإجابات.</p><p class="muted">لا تكتب بيانات شخصية. قد يراجع Groq الإجابات المقالية بعد موافقتك.</p><label class="consent"><input type="checkbox" data-consent> أوافق على التصحيح الذكي للإجابات المقالية بإذن ولي الأمر.</label><p role="status"></p><div class="pair">'+button('العودة للأسئلة','data-review','secondary')+button('سلّم','data-submit')+'</div></section>');
  bind('[data-review]',()=>{i=0;question()});
  bind('[data-submit]',async e=>{
   if(attempt.questions.some((q,k)=>q.type==='free'&&answers[k].trim())&&!d.querySelector('[data-consent]').checked){status('وافق على التصحيح الذكي أولًا أو اترك الإجابات المقالية فارغة.');return}
   e.target.disabled=true;status('جارٍ حفظ الإجابات…');
   try{const r=await request({action:'submit',id:attempt.id,answers,consent:d.querySelector('[data-consent]').checked});if(!active)return;attempt=r.attempt;try{sessionStorage.removeItem(draftKey(attempt.id))}catch{}result()}catch(err){status(err.message);e.target.disabled=false}
  });
 }
 function result(){
  d.dataset.view='result';
  const total=attempt.questions.reduce((n,q)=>n+q.marks,0);
  const score=attempt.results.reduce((n,r)=>n+(r?.score||0),0);
  const pending=attempt.results.reduce((n,r,k)=>n+(r===null?attempt.questions[k].marks:0),0);
  render('<section class="panel exam-score">'+titleMarkup(attempt.title)+'<p class="word">'+(total>pending?score+' / '+(total-pending):'بانتظار التصحيح')+'</p><p>'+(pending?'درجة جزئية؛ '+pending+' درجة بانتظار التصحيح.':'تم التصحيح.')+'</p><p role="status"></p>'+(pending?button('استكمل التصحيح الذكي','data-grade'):'')+button('كل الاختبارات','data-list','secondary')+'</section>'+attempt.questions.map((q,k)=>'<section class="panel"><h3>'+esc(q.prompt)+'</h3><p dir="auto">'+esc(q.word)+'</p><p>إجابتك: <bdi>'+esc(attempt.answers[k])+'</bdi></p><p>'+esc(attempt.results[k]?.feedback||'بانتظار التصحيح')+'</p>'+(attempt.results[k]?.corrected?'<p dir="auto">'+esc(attempt.results[k].corrected)+'</p>':'')+'</section>').join(''));
  bind('[data-list]',list);
  bind('[data-grade]',async e=>{
   e.target.disabled=true;d.querySelector('[data-list]').disabled=true;
   for(let k=0;k<attempt.questions.length&&active;k++){
    if(attempt.results[k]!==null)continue;
    status('جارٍ تصحيح السؤال '+(k+1)+'…');
    try{const r=await request({action:'grade',id:attempt.id,index:k});if(!active)return;attempt=r.attempt}catch(err){status(err.message+' الإجابات محفوظة، ويمكن استكمال التصحيح لاحقًا.');e.target.disabled=false;d.querySelector('[data-list]').disabled=false;return}
   }
   if(active)result();
  });
 }
 openPage(d,'tests','الاختبارات');list();
}
export function adminExamForm(mount,token){
 mount.innerHTML='<h3>إنشاء اختبار تدريبي</h3><form class="form" data-exam-form><label>العنوان<input name="title" required maxlength="80"></label><label>الصف<select name="grade">'+GRADES.map((g,i)=>'<option value="'+(i+1)+'">'+g+'</option>').join('')+'</select></label><label>النطاق<select name="kind"><option value="full">الترم الأول بالكامل</option><option value="unit">وحدة</option><option value="lesson">درس</option><option value="range">مجموعة دروس</option></select></label><div class="pair"><label>الوحدة<input name="unit" type="number" min="1" max="6" value="1"></label><label>من درس<input name="from" type="number" min="1" max="9" value="1"></label><label>إلى درس<input name="to" type="number" min="1" max="9" value="1"></label></div><div class="pair"><label>عدد الأسئلة<input name="count" type="number" min="1" max="60" value="15" required></label><label>درجة السؤال<input name="marks" type="number" min="1" max="10" value="1" required></label></div><label><input name="types" type="checkbox" value="choice" checked> اختيار من متعدد</label><label><input name="types" type="checkbox" value="completion" checked> إكمال</label><label><input name="types" type="checkbox" value="free" checked> مقالي</label><button class="primary" type="submit">نشر الاختبار</button><p role="status"></p></form>';
 mount.querySelector('form').onsubmit=async e=>{
  e.preventDefault();const f=new FormData(e.target),b=e.target.querySelector('button'),s=e.target.querySelector('[role=status]');b.disabled=true;s.textContent='جارٍ النشر…';
  try{await examRequest(token,{action:'publish',definition:{title:f.get('title').trim(),grade:+f.get('grade'),term:1,scope:{kind:f.get('kind'),unit:+f.get('unit'),from:+f.get('from'),to:+f.get('to')},count:+f.get('count'),marksEach:+f.get('marks'),types:f.getAll('types')}});s.textContent='تم نشر الاختبار للصف المحدد.';e.target.reset()}catch(err){s.textContent=err.message}finally{b.disabled=false}
 };
}
