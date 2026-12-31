
import {storybook,stopStory} from './storybook.js'

import {listenMarkup,listen,syncListening,stopListening} from './listening.js'
import {pageBar} from './frame.js'
import {quip,toneFor} from './banter.js'
import {studyChatMarkup,mountStudyChat} from './study-chat-ui.js'
import {openPage,pageActive} from './pages.js'
import {hint,recall,explainInline} from './inline-coach.js'
import {practise} from './speak-practice.js'
import {playground} from './playground.js'
import {community} from './community.js'
import {personal,buddy,room} from './journey.js'
import {openChess} from './chess-room.js'
import {arcade} from './arcade.js'
import {castLine} from './cast.js'
import {motion,stopMotion} from './lips.js';
import {passage} from './passages.js'
import {brand} from './brand.js';
import {openDictionary} from './dictionary-ui.js';
import {openReading} from './reading.js';
import {lessonContent,lessonHasGrammar} from './lesson-content.js';
import {unitCurriculum} from './curriculum-rules.js';
import {unitGrammar} from './grammar-bank.js';
import {openTests} from './tests.js';
import {retryAudio} from './play-parts.js';
import {playSystemVoice,playGeneratedVoice,stopSystemVoice,voiceLabel,systemVoicePlaying} from './system-voice.js';
import {effect as sound,setSoundPreference} from './sfx.js';
import {GRADES,tier,questions as demoQuestions,tracks,correct,fresh,applyAttempt,shuffled} from './engine.js';
import {unitsFor} from './units.js';
import {scopeBank,practiceBank,round,levels,todayKey} from './practice.js';
import {learningPlan,duel} from './mentor-memory.js'
import {mentors} from './mentor.js'
import {lookupPronunciation,preloadPronunciations,recordingPlayer} from './pronunciation.js';
import {encouragement} from './coach.js';
import {createMastery,recordMastery,nextMastery} from './mastery.js';
const key='amergo-preview-v1',app=document.querySelector('#app');const $=s=>document.querySelector(s);let data;
const cloud=window.AMERGO_CLOUD;
if(cloud)data=cloud.initial;else try{data=JSON.parse(localStorage.getItem(key)||'null')}catch{}
if(!data||!data.profiles)data={profile:null,profiles:{},prefs:{sound:true,reduce:false}};
setSoundPreference(()=>data.prefs.sound,()=>data.prefs.sfxVolume??.75);
const save=()=>{if(cloud){cloud.save(data);return}try{localStorage.setItem(key,JSON.stringify(data))}catch{toast('التخزين المحلي غير متاح')}};
let route=data.profile?'home':'onboard',lesson=null,toastTimer,rankData=null,rankLoading=false,learnScope=null,pronAudio=null,pronSeq=0;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stateKey=()=>data.profile.grade+'-'+data.profile.term;
const questions=(grade,track,unit=1)=>practiceBank(grade,data.profile.term,unit,track);
const allQuestions=(grade)=>scopeBank(grade,data.profile.term,0);
const dueQuestions=(state,grade,now=Date.now())=>allQuestions(grade).filter(q=>state.cards[q.id]?.due<=now);
const mastery=(s,track,unit=1)=>{const qs=questions(data.profile.grade,track,unit);return qs.length?Math.round(100*qs.filter(q=>s.cards[q.id]?.wins>0).length/qs.length):0};
const activeUnit=s=>data.profile.term===1?(unitsFor(data.profile.grade,1).find(u=>lessons(data.profile.grade,u.number).some(x=>lessonSkills(u.number,x.n).some(k=>!s.completed?.[u.number+'-'+x.n+'-'+k])))?.number||6):0;
const store=()=>data.profiles[stateKey()]??(data.profiles[stateKey()]=fresh());
const icon=(n,s=24)=>dockIcon(n,s,n==='chev'?'chev':'')

const img=(n,cls='')=>'<img class="character-image '+cls+'" src="'+(window.AMERGO_ASSETS?.[n]||n+'.png')+'" alt="'+(n==='amero'?'عامر':'أحمد')+'">';
import {makeMaze,move,mazeView} from './adventure.js';
const friend=i=>'<img alt="'+mentors[i][0]+'" class="buddy buddy-'+i+'" src="'+(window.AMERGO_ASSETS?.[['guide','focus','mark','sound'][i]]||'/people/'+['guide','focus','mark','sound'][i]+'.svg')+'">';
import {dockIcon} from './nav-art.js'
const navs=[['home','home','الرئيسية'],['units','map','المنهج'],['review','repeat','المراجعة'],['stories','units','القصص'],['progress','star','تقدّمي'],['arena','arena','المنافسات'],['play','play','الألعاب'],['profile','user','حسابي']];
const navigation=(m=false)=>{
 const mobileOrder=['home','units','review','play','profile'],items=mobileOrder.map(id=>navs.find(n=>n[0]===id));
 const current=({stories:'home',arena:'profile',progress:'profile',rank:'profile'}[route])||({learn:'units',lesson:'units',chapter:'home',settings:'profile',edit:'profile',rank:'progress',family:'profile',club:'profile',den:'profile'}[route]||route);
 return '<nav class="'+(m?'mobile-nav':'nav')+'" aria-label="التنقل">'+items.map(([r,i,l])=>'<a href="#/'+r+'" class="'+(current===r?'active ':'')+'" data-nav="'+r+'" '+(current===r?'aria-current="'+(route===r?'page':'location')+'"':'')+'>'+dockIcon(r)+'<span>'+(r==='home'?'التعلّم':r==='units'?'التدريب':l)+'</span></a>').join('')+'</nav>';
};
const bar=p=>'<span class="progress" role="progressbar" aria-valuenow="'+p+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+p+'%"></i></span>';
function toast(t){let el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2500)}
let localUtterance=null;
function stopLocalWord(){if(localUtterance){localUtterance=null;window.speechSynthesis?.cancel()}}
function stopWord(){stopLocalWord();pronSeq++;pronAudio?.pause();pronAudio=null}
const sections=['settings','stories','home','units','review','progress','profile','arena','play','den','club','family','chapter','learn','edit','rank']
function rememberPage(next){
 if(!window.history?.pushState||!data.profile)return
 const state={screen:next,withinApp:true}
 if(next==='chapter')state.chapter=[selected.unit,selected.n-1]
 if(next==='learn')state.scope=learnScope
 try{
  if(window.history.state?.screen!==next)window.history.pushState(state,'','#/'+next)
  else window.history.replaceState(state,'','#/'+next)
 }catch{}
}
function go(r,record=true){coachRequest?.abort();if(route==='home')mapScroll=app.querySelector?.('.map-frame')?.scrollTop||0;stopListening();clearTip();if(record)rememberPage(r);clearTimeout(coachTimer);stopSystemVoice();stopWord();route=r;lesson=null;render();window.scrollTo(0,0)}
async function speak(t,trigger){
 if(!t)return;stopLocalWord();clearTimeout(coachTimer);stopSystemVoice();const seq=++pronSeq;pronAudio?.pause();const source=document.querySelector('#pron-source');
 if(source)source.textContent='جارٍ البحث عن تسجيل قاموسي…';
 const slow=trigger?.hasAttribute?.('data-slow');const synth=window.speechSynthesis;
 if(synth && typeof SpeechSynthesisUtterance==='function'){
  const voices=synth.getVoices().filter(v=>v.localService && /^en(?:-|_)/i.test(v.lang));
  const voice=voices.find(v=>v.lang==='en-GB') || voices[0];
  if(voice){
   const phrase=new SpeechSynthesisUtterance(t);
   phrase.voice=voice;phrase.lang=voice.lang;phrase.rate=slow?.72:.96;phrase.volume=data.prefs.voiceVolume??.85;
   localUtterance=phrase;
   phrase.onend=()=>{if(localUtterance===phrase)localUtterance=null};
   phrase.onerror=()=>{if(seq===pronSeq&&localUtterance===phrase){localUtterance=null;playRecordedWord(t,trigger,seq,source,slow)}};
   try{synth.speak(phrase);if(source)source.textContent=slow?'نطق بطيء · '+voice.lang:'نطق طبيعي · '+voice.lang;return}catch{localUtterance=null}
  }
 }
 return playRecordedWord(t,trigger,seq,source,slow)
}
async function playRecordedWord(t,trigger,seq,source,slow){
 const record=await lookupPronunciation(t);if(seq!==pronSeq||!['lesson','learn'].includes(route))return;
 if(record){
  try{pronAudio=recordingPlayer(record,data.prefs.voiceVolume??.85,slow);await pronAudio.play();if(seq!==pronSeq)return;motion(pronAudio,'.coach',t);
   if(source){source.replaceChildren();const a=document.createElement('a');a.href=record.source;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Wikimedia Commons';const lic=document.createElement('a');lic.href=record.license;lic.target='_blank';lic.rel='noopener noreferrer';lic.textContent=record.licenseName;source.append('تسجيل قاموسي '+({uk:'بريطاني',us:'أمريكي',au:'أسترالي'}[record.accent]||'إنجليزي')+' '+record.ipa+' · ',a,' · ',lic,record.author?' · '+record.author:'')}return;
  }catch{}
 }
 if(seq!==pronSeq)return;const kind=await playSystemVoice(t,'en',{slow,grade:data.profile.grade,term:data.profile.term,token:cloud?.getToken,volume:data.prefs.voiceVolume??.85});if(seq!==pronSeq)return
 if(source)source.textContent=voiceLabel(kind)
 if(kind==='unavailable'&&trigger){trigger.title='إعادة محاولة النطق';toast('تعذّر النطق. اضغط على الكلمة لإعادة المحاولة')}

}
const lessonPal=l=>l.mentor??(l.maze?5:l.review||l.track==='all'?4:Math.max(0,skills.indexOf(l.track)))
let coachTimer,coachRequest;
async function speakLessonCoach(l,force=false){
 if(!l||data.prefs.coachVoice===false||pageActive())return;
 clearTimeout(coachTimer);
 if(!force&&systemVoicePlaying())return;
 stopWord();
 const synth=window.speechSynthesis;
 if(synth&&typeof SpeechSynthesisUtterance==='function'){
  const phrase=new SpeechSynthesisUtterance(l.coach);
  const voices=synth.getVoices().filter(v=>/^ar(?:-|$)/i.test(v.lang));
  phrase.voice=voices.find(v=>v.lang==='ar-EG')||voices[0]||null;
  phrase.lang=phrase.voice?.lang||'ar-EG';phrase.volume=data.prefs.voiceVolume??.85;
  localUtterance=phrase;
  phrase.onend=()=>{if(localUtterance===phrase)localUtterance=null};
  phrase.onerror=()=>{if(localUtterance===phrase){localUtterance=null;l.voiceAvailable='unavailable';const node=document.querySelector('.coach-voice-state');if(node)node.textContent=voiceLabel('unavailable')}};
  try{synth.speak(phrase);return}catch{localUtterance=null}
 }
 if(!l.generated)await playSystemVoice(l.coach,'ar',{pal:lessonPal(l),volume:data.prefs.voiceVolume??.85});
}
async function personalizeCoach(l,event,spoken){
 coachRequest?.abort();
 const request=new AbortController();coachRequest=request;
 const current=()=>!request.signal.aborted&&lesson===l&&l.coachEvent===event&&!pageActive();
 const timer=setTimeout(()=>request.abort(),8000);
 try{
  const token=await cloud?.getToken?.();
  if(current()&&token){
   const response=await fetch('/api/coach',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({grade:data.profile.grade,event,streak:Math.min(100,l.streak||0)}),signal:request.signal});
   if(response.ok){
    const {text}=await response.json();
    if(current()&&typeof text==='string'&&text.trim()){
     l.coach=text;l.generated=true;
     const node=document.querySelector('.coach-text, .finish-phrase, .maze-feedback-text');if(node)node.textContent=text;
    }
   }
  }
 }catch{}finally{clearTimeout(timer)}
 if(coachRequest===request&&lesson===l&&l.coachEvent===event&&spoken)speakLessonCoach(l,true);
}
function setCoach(l,event,spoken=true){
 stopWord();stopSystemVoice();l.coachEvent=event
 l.coach=castLine(lessonPal(l),event)
 clearTimeout(coachTimer);l.voiceAvailable=null;l.generated=false;
 personalizeCoach(l,event,spoken);

}
function onboard(edit=false){let p=data.profile||{name:'',grade:3,term:1};return '<div class="onboard"><div class="onboard-visual">'+img('amero')+'<h1>كل يوم اكتشاف جديد</h1></div><div class="onboard-form">'+(edit?'':brand()+pageBar('onboard',false))+'<form id="profile-form" class="form"><label>اسم العرض <input name="name" maxlength="24" placeholder="مثال: عبد الله" value="'+esc(p.name)+'" required autocomplete="off"></label><div class="fields"><label>الصف الدراسي<select name="grade">'+GRADES.map((g,i)=>'<option value="'+(i+1)+'" '+(p.grade===i+1?'selected':'')+'>'+g+'</option>').join('')+'</select></label><label>الفصل الدراسي<select name="term"><option value="1" '+(Number(p.term)===1?'selected':'')+'>الترم الأول</option><option value="2" '+(p.term===2?'selected':'')+'>الترم الثاني</option></select></label></div><button class="primary" type="submit">'+(edit?'حفظ المسار':'ابدأ رحلة التعلم')+' '+icon('chev')+'</button></form></div></div>'}
function home(){return units()}
import {lessons} from './lessons.js'
import {quickTip,requestTip} from './hint-now.js'
const pals=mentors.map(m=>m[0])
let selected=null
const skills=['words','verbs','grammar','listen','all']
const faces=i=>i===5?img('amero'):i===4?img('gogo'):friend(i)
function lessonSkills(u,n){
 return lessonHasGrammar(data.profile.grade,u,n)?skills:skills.filter(k=>k!=='grammar')
}
function stageCount(u,n){
 return lessonSkills(u,n).filter(k=>store().completed?.[u+'-'+n+'-'+k]).length
}
const completedBadge='<span class="stage-complete">✓ مكتملة</span>'
function chapters(u){
 const list=lessons(data.profile.grade,u.number),saved=store().lastStop
 const pending=x=>stageCount(u.number,x.n)<lessonSkills(u.number,x.n).length
 const current=list.findIndex((x,i)=>saved===u.number+'-'+i&&pending(x))
 const next=current>=0?current:list.findIndex(pending)
 return '<div class="lesson-trail">'+list.map((x,i)=>{
  const id=u.number+'-'+i,passed=stageCount(u.number,x.n),total=lessonSkills(u.number,x.n).length,hot=i===next,done=passed===total
  return '<button class="waypoint'+(hot?' highlight':'')+(done?' is-done':'')+'" data-chapter="'+id+'" '+(hot?'aria-current="step"':'')+'><span class="way-face">'+dockIcon(done?'check':hot?'flag':'lesson')+'</span><span class="way-label"><small>'+(list.length===1?'القصة':'الدرس '+x.n)+' · <bdi dir="ltr">p. '+x.page+'</bdi></small><strong dir="ltr">'+esc(x.title)+'</strong><small class="way-state">'+(done?'مكتمل':hot?(passed?'تابع الدرس':'ابدأ الدرس'):passed+' / '+total+' مراحل')+'</small></span>'+dockIcon('chev',20,'way-arrow')+'</button>'
 }).join('')+'</div>'
}
function sectionBank(track){
 const {unit,n}=selected,p=data.profile
 const content=lessonContent(p.grade,unit,n)
 const meaning=k=>content.exercises.filter(q=>q.track===k&&q.id.endsWith('-meaning'))
 const vocab=meaning('words').slice(0,10),verbs=meaning('verbs').slice(0,8)
 const grammar=content.hasGrammar?content.grammarActivity:[]
 const listen=passage(p.grade,selected)
 return {words:vocab,verbs,grammar,listen,all:[...vocab.slice(0,6),...verbs.slice(0,4),...grammar.slice(0,6),...listen.slice(0,4)]}[track]
}
function unitGrammarPanel(unit){
 const p=data.profile,c=unitCurriculum(p.grade,p.term,unit),rules=unitGrammar(p.grade,p.term,unit);
 if(!rules.length)return '<section class="unit-sheet grammar-sheet"><h3>قواعد الوحدة</h3><p class="muted">قواعد هذه الوحدة قيد التحقق من نسخة الكتاب. لن نعرض قواعد غير موثقة.</p></section>';
 return '<section class="unit-sheet grammar-sheet"><h3>قواعد الوحدة</h3><p class="muted small">تدريبات أصلية مبنية على موضوعات مرجع المعاصر للوحدة؛ توزيعها على الدروس واعتماد المعلم قيد المراجعة.</p>'+rules.map(r=>'<div class="pair"><strong dir="ltr">'+esc(r.title)+'</strong></div>').join('')+'<a class="plain" target="_blank" rel="noopener noreferrer" href="'+esc(c.source.url)+'">مرجع المعاصر · '+esc(c.source.section)+(c.source.printedPage?' · ص '+c.source.printedPage:'')+'</a><button class="secondary" data-learn="grammar" data-unit="'+unit+'">'+dockIcon('grammar',20)+' تعلّم وتدرّب على قواعد الوحدة</button></section>';
}
function chapterPage(){
 const x=selected,p=data.profile
 const content=lessonContent(p.grade,x.unit,x.n)
 const list=lessonSkills(x.unit,x.n);
 const labels={words:'الكلمات',verbs:'الأفعال',listen:'الاستماع',all:'تدريب الدرس',grammar:'القواعد'};
 const wordRows=content.words.map(w=>'<div class="pair"><span dir="ltr"><strong>'+esc(w.en)+'</strong> <small class="muted">'+esc(w.pos||'')+'</small></span><span>'+esc(w.ar)+'</span></div>').join('')
 const verbRows=content.verbs.map(v=>'<div class="pair"><span dir="ltr"><strong>'+esc(v.forms.present)+'</strong></span><span>'+esc(v.ar)+'</span></div>').join('')
 return '<section class="stack go-world"><div class="island"><header><small>UNIT '+x.unit+' · '+(lessons(p.grade,x.unit).length===1?'Story':'Lesson '+x.n)+'</small><h2 dir="ltr">'+esc(x.title)+'</h2><p class="small muted">تدريبات مساندة، محتوى الدرس قيد المطابقة مع الكتاب.</p></header><div class="chapter-count" dir="rtl"><bdi dir="ltr">'+stageCount(x.unit,x.n)+' / '+list.length+'</bdi> مراحل تدريب'+bar(Math.round(100*stageCount(x.unit,x.n)/Math.max(1,list.length)))+'</div><div class="chapters">'+list.map(k=>'<button '+(store().completed?.[x.unit+'-'+x.n+'-'+k]?'disabled title="خلصت هذا النشاط؛ التدريب عليه في قسم التدريب"':'data-section="'+k+'"')+'><span><strong>'+labels[k]+'</strong><small>'+sectionBank(k).length+' تدريبًا</small>'+(store().completed?.[x.unit+'-'+x.n+'-'+k]?completedBadge:'')+'</span>'+dockIcon(k==='all'?'arena':k)+'</button>').join('')+'</div></div>'+unitGrammarPanel(x.unit)+'<details class="unit-sheet"><summary><span>كلمات مساندة للدرس</span><small>'+content.words.length+'</small></summary>'+wordRows+'</details><details class="unit-sheet"><summary><span>أفعال مساندة للدرس</span><small>'+content.verbs.length+'</small></summary>'+verbRows+'</details></section>'
}
function trackStatus(qs,state){
 const done=q=>state.cards[q.id]?.wins>0
 if(qs.length&&qs.every(done))return completedBadge
 const completed=levels.filter((_,i)=>{
  const set=qs.filter(q=>q.level===i)
  return set.length&&set.every(done)
 })
 return completed.length?'<small class="finished-level">'+completed.join('، ')+' · مكتمل</small>':''
}
function training(list,s){
 if(data.profile.term!==1||!list.length)return '<div class="training-list"><section class="panel"><h2>دروس الكتاب</h2><p class="muted">اختر الترم الأول من الإعدادات.</p></section></div>'
 if(!trainingUnit)trainingUnit=activeUnit(s)
 const rows=list.map(u=>lessons(data.profile.grade,u.number).map(x=>{
   const pool=lessonContent(data.profile.grade,u.number,x.n).exercises
   const done=pool.filter(q=>s.cards[q.id]?.wins>0).length
   const search=(x.title+' درس '+x.n+' وحدة '+u.number).toLowerCase()
   return '<div class="pair training-row" data-unit="'+u.number+'" data-search="'+esc(search)+'" style="align-items:center;'+(u.number===trainingUnit?'':'display:none')+'"><div class="training-copy"><small>الوحدة '+u.number+' · الدرس '+x.n+'</small><strong dir="ltr">'+esc(x.title)+'</strong><small class="muted">'+done+' من '+pool.length+' سؤالًا متقنًا</small>'+bar(Math.round(done/Math.max(1,pool.length)*100))+'</div><button class="primary" data-lesson-exercises="'+u.number+'-'+x.n+'">ابدأ</button></div>'
  }).join('')).join('')
 return '<div class="training-list"><p class="small muted">تدريبات مساندة حسب عناوين الدروس؛ المطابقة التفصيلية مع المعاصر قيد المراجعة.</p>'+unitSwitcher(list,trainingUnit,'train')+'<label class="training-search">ابحث عن درس<input id="training-search" type="search" placeholder="اسم الدرس أو رقمه" autocomplete="off"></label><section class="panel">'+rows+'<p class="muted" id="training-empty" hidden>لا توجد دروس مطابقة.</p></section></div>'
}
let trainTab=0
let mapUnit=0,trainingUnit=0,mapScroll=0
function unitSwitcher(list,active,mode){
 return '<nav class="unit-pills" aria-label="الوحدات">'+list.map(u=>'<button data-'+mode+'-unit="'+u.number+'" aria-pressed="'+(u.number===active)+'" aria-label="الوحدة '+u.number+'">'+u.number+'</button>').join('')+'</nav>'
}
function studyActions(){
 return '<nav class="study-actions" aria-label="أدوات التعلّم"><button class="secondary" data-nav="review">'+dockIcon('review')+' مراجعة الأخطاء</button><button class="secondary" data-live-chat>'+dockIcon('tutor')+' اسأل أميرجو AI</button></nav>'
}
function newMap(list,s){
 const u=list.find(x=>x.number===mapUnit)||list.find(x=>x.number===activeUnit(s))||list[0]
 const all=lessons(data.profile.grade,u.number)
 const mastered=all.filter(x=>stageCount(u.number,x.n)===lessonSkills(u.number,x.n).length).length
 const upcoming=all.findIndex(x=>stageCount(u.number,x.n)<lessonSkills(u.number,x.n).length)
 const resume=upcoming<0?'':'<button class="map-resume" data-chapter="'+u.number+'-'+upcoming+'">'+(mastered?'تابع من الدرس ':'ابدأ الدرس ')+all[upcoming].n+' ←</button>'
 const shortcut='<details class="shortcuts"><summary>المزيد '+dockIcon('down',16)+'</summary><div class="action-dock"><button aria-label="الألعاب" data-nav="play">'+dockIcon('play')+'الألعاب</button><button aria-label="مراجعة" data-nav="review">'+dockIcon('review')+'مراجعة</button><button aria-label="قاموس أميرجو" data-dictionary="">'+dockIcon('words')+'القاموس</button><button aria-label="قصص" data-nav="stories">'+dockIcon('tutor')+'قصص</button><button aria-label="نصوص قراءة" data-reading>'+dockIcon('lesson')+'قراءة وفهم</button><button aria-label="اختبارات" data-tests>'+dockIcon('grammar')+'اختبارات</button><button aria-label="الدوري" data-nav="arena">'+dockIcon('arena')+'الدوري</button><button aria-label="الترتيب" data-rank="open">'+dockIcon('progress')+'الترتيب</button></div></details>'
 return '<section class="learn-map" aria-label="خريطة التعلّم"><div class="map-heading"><div><small>'+GRADES[data.profile.grade-1]+' · الترم الأول</small><h1>خريطة التعلّم</h1></div>'+shortcut+'</div>'+unitSwitcher(list,u.number,'map')+'<header class="unit-blue"><div><small>الوحدة '+u.number+' · <bdi dir="ltr">'+mastered+' / '+all.length+'</bdi> دروس تدريب مكتملة</small><h2 dir="ltr">'+esc(u.title)+'</h2>'+bar(Math.round(100*mastered/Math.max(1,all.length)))+'</div>'+(data.profile.grade<=3?'<span class="unit-mascot" aria-hidden="true">'+faces(5)+'</span>':'')+resume+'</header>'+studyActions()+'<div class="map-rail">'+chapters(u)+'</div><div class="unit-finish"><button class="secondary" data-start="all" data-unit="'+u.number+'">'+dockIcon('review',20)+' مراجعة الوحدة</button><small>تدريبات أصلية مساندة؛ لم تُطابق جميع تفاصيل الكتاب بعد.</small></div>'+unitGrammarPanel(u.number)+'</section>'

}
function units(){
 const p=data.profile,s=store(),list=unitsFor(p.grade,p.term);
 if(!list.length)return '<div class="stack go-world"><div class="map-heading"><div><small>'+GRADES[p.grade-1]+' · الترم الثاني</small><h1>التدريب العام</h1></div></div><section class="term-notice">'+dockIcon('info')+'<p>محتوى كتاب الترم الثاني غير متحقق منه. التدريبات التالية للتأسيس فقط وليست المنهج الرسمي. قواعد الترم الثاني قيد التحقق.</p></section>'+studyActions()+'<div class="training-list practice-picks">'+tracks.filter(t=>t.id!=='grammar').map(t=>'<button class="game-option" data-start="'+t.id+'" data-unit="0"><span class="game-symbol">'+dockIcon(t.id)+'</span><span><b>'+esc(t.name)+'</b><small>'+esc(t.desc)+'</small></span>'+dockIcon('chev',20)+'</button>').join('')+'</div></div>';
 if(route==='units')return training(list,s)
 return newMap(list,s)
}
function review(){let s=store(),due=dueQuestions(s,data.profile.grade),weak=allQuestions(data.profile.grade).filter(q=>s.cards[q.id]?.wins===0);return '<div class="stack">'+suggestion()+'<div class="tile-grid"><div class="panel"><h3>حان موعدها</h3><div class="word">'+due.length+'</div></div><div class="panel"><h3>تحتاج تدريبًا</h3><div class="word">'+weak.length+'</div>'+(weak.length?'<button class="plain" data-misses>راجع أخطاءك ←</button>':'')+'</div></div><section class="panel empty"><h2>'+(due.length?'هل أنت مستعد للمراجعة؟':'لا توجد مراجعات مستحقة الآن')+'</h2><p>'+(due.length?'راجع التدريبات المستحقة اليوم.':'أكمل بعض التدريبات لإنشاء جدول مراجعتك تلقائيًا.')+'</p><button class="primary" '+(due.length?'data-review="due"':'data-nav="home"')+'>'+(due.length?'ابدأ المراجعة':'ابدأ التدريب')+'</button></section></div>'}
let learnPage=0
function learningPage(){
 const p=data.profile,s=store(),{track,unit}=learnScope,bank=scopeBank(p.grade,p.term,unit,track),cards=bank.filter(q=>q.level===0),title=tracks.find(t=>t.id===track)?.name||'التعلّم';
 if(!cards.length)return '<div class="stack">'+(track==='grammar'?unitGrammarPanel(unit):'<p>لا توجد تدريبات متاحة.</p>')+'<button class="secondary" data-nav="home">العودة للخريطة</button></div>';
 const rules=track==='grammar'?unitGrammar(p.grade,p.term,unit):[];
 const overview=rules.length?'<section class="panel"><h2>شرح القواعد</h2>'+rules.map(r=>'<article class="learn-card"><div><strong dir="ltr">'+esc(r.title)+'</strong><p>'+esc(r.explanation)+'</p><p dir="ltr" class="muted">'+esc(r.example)+'</p></div></article>').join('')+'</section>':'';

 return '<div class="stack"><section class="panel learn-hero"><div class="section-head"><div><h2>تعلّم '+title+'</h2><p class="muted">'+esc(unitsFor(p.grade,p.term)[unit-1]?.title||'تدريب عام')+'</p></div>'+img('amero','mascot')+'</div><button class="primary" data-start="'+track+'" data-unit="'+unit+'">ابدأ رحلة الإتقان</button><button class="plain" data-nav="units">العودة للوحدات</button><div id="pron-source" class="small muted" role="status"></div></section>'+overview+'<section class="panel"><h2>'+ (track==='grammar'?'أمثلة القواعد':'بطاقات التعلّم')+'</h2><div class="learn-grid">'+cards.slice(learnPage*4,learnPage*4+4).map(q=>'<article class="learn-card"><div><strong dir="ltr">'+esc(q.word)+'</strong><p>'+esc(q.answer)+'</p>'+(track==='grammar'?'<p class="muted small">'+esc(q.explanation)+'</p>':q.example?'<p class="muted small" dir="ltr">'+esc(q.example)+'</p>':'')+'</div>'+(q.audio?'<button class="secondary" data-speak="'+esc(q.audio)+'" aria-label="استمع إلى '+esc(q.audio)+'">'+icon('volume')+'</button>':'') +(q.example&&q.audio?'<button class="plain" data-speak="'+esc(q.example)+'">استمع للجملة</button>':'')+(track!=='grammar'?'<button class="plain dict-card-button" data-dictionary="'+esc(q.word)+'">معنى وتفاصيل</button>':'')+'</article>').join('')+'</div><div class="map-pages"><button data-learn-page="'+(learnPage-1)+'" '+(learnPage===0?'disabled':'')+'>‹</button><span>بطاقات '+(learnPage*4+1)+'–'+Math.min(cards.length,(learnPage+1)*4)+' من '+cards.length+'</span><button data-learn-page="'+(learnPage+1)+'" '+((learnPage+1)*4>=cards.length?'disabled':'')+'>›</button></div></section>'+challengeButton(track,unit,s)+'</div>'
}
let progressTab=0
function progressPage(){
 const s=store(),p=data.profile,all=allQuestions(p.grade),passed=all.filter(q=>s.cards[q.id]?.wins>0).length,percent=Math.round(passed/Math.max(1,all.length)*100);
 const stats=tracks.map(t=>{const qs=all.filter(q=>q.track===t.id),done=qs.filter(q=>s.cards[q.id]?.wins>0).length;return '<div class="progress-skill"><span class="track-icon '+t.color+'">'+icon(t.icon)+'</span><div><h3>'+t.name+'</h3><p class="muted small">'+done+' من '+qs.length+' تدريبًا</p>'+bar(Math.round(done/Math.max(1,qs.length)*100))+'</div></div>'}).join('');
 const units=unitsFor(p.grade,p.term).map(u=>{const bank=scopeBank(p.grade,p.term,u.number),done=bank.filter(q=>s.cards[q.id]?.wins>0).length;return '<div class="progress-unit"><span dir="ltr">'+esc(u.title)+'</span><span>'+Math.round(100*done/Math.max(1,bank.length))+'%</span>'+bar(Math.round(100*done/Math.max(1,bank.length)))+'</div>'}).join('');
 return '<div class="stack growth"><nav class="view-tabs"><button data-progress-tab="0" aria-pressed="'+(progressTab===0)+'">إتقان المهارات</button><button data-progress-tab="1" aria-pressed="'+(progressTab===1)+'">الوحدات</button></nav><div class="progress-banner"><div><h2>رحلة إتقانك</h2><strong class="big-progress">'+percent+'%</strong><p>'+passed+' من '+all.length+' تدريبًا</p></div>'+img('gogo','mascot')+'</div><div class="tile-grid"><section class="panel">'+dockIcon('progress')+'<h3>نقاط الخبرة</h3><div class="word">'+s.xp+'</div></section><section class="panel">'+dockIcon('units')+'<h3>أيام التعلم</h3><div class="word">'+s.days.length+'</div></section><section class="panel">'+dockIcon('review')+'<h3>مراجعة مستحقة</h3><div class="word">'+dueQuestions(s,p.grade).length+'</div></section></div>'+(progressTab===0?'<section class="panel skill-report"><h2>إتقان المهارات</h2>'+stats+'</section>':'<section class="panel unit-report"><h2>التقدم في الوحدات</h2>'+(units||'<p>التدريب العام للترم الثاني.</p>')+'</section>')+'<div class="pair"><button class="primary" data-nav="units">أكمل رحلتك</button><button class="secondary" data-rank="open">لوحة المتصدرين</button></div></div>'
}
function challengeButton(track,unit,s){
 const bank=scopeBank(data.profile.grade,data.profile.term,unit,track),ready=bank.length&&bank.every(q=>s.cards[q.id]?.wins>0);
 return '<button class="secondary challenge" data-challenge="'+track+'" data-unit="'+unit+'" '+(ready?'':'disabled')+'>'+icon(ready?'star':'puzzle')+' '+(ready?'تحدي شامل بعد الإتقان':'التحدي الشامل · أتقن التدريبات أولًا')+'</button>'
}
function rankMarkup(){
 let rows=rankData?.leaders||[];return '<div class="stack"><section class="panel"><p class="page-note">نقاط تدريب هذا الأسبوع</p>'+(rankLoading?'<p>جارٍ التحميل…</p>':!rankData?'<p>تعذر تحميل اللوحة أو أنها غير متاحة.</p>':'<p>'+ (rankData.enabled?'اسمك المستعار: '+esc(rankData.alias):'أنت غير مشترك في المنافسة')+'</p><button class="secondary" data-rank="'+(rankData.enabled?'off':'on')+'">'+(rankData.enabled?'الانسحاب وإخفاء ترتيبي':'الاشتراك باسم مستعار')+'</button>')+'<button aria-label="الترتيب" class="plain" data-rank="open">تحديث الترتيب</button></section><section class="panel"><h2>المتصدرون</h2>'+(rows.length?rows.map((r,i)=>'<div class="rank-row"><b>'+ (i+1)+'</b><span>'+esc(r.alias)+'</span><strong>'+Number(r.points)+' XP</strong></div>').join(''):'<p class="muted">لا توجد نتائج معروضة الآن.</p>')+'</section></div>'
}
async function rankAction(action,navigate=true){
 if(navigate)go('rank');rankLoading=true;render();
 try{if(!cloud?.rank)throw Error('no cloud');if(action==='on'&&!confirm('الاشتراك اختياري. لو كنت قاصرًا، اطلب إذن ولي أمرك أولًا. سيظهر اسم مستعار عشوائي ونقاط تدريب فقط.'))return;if(action==='on'||action==='off')await cloud.setRank(action==='on');rankData=await cloud.rank()}catch{rankData=null}finally{rankLoading=false;if(route==='rank')render()}
}
function myPlan(unit=0){
 return learningPlan(store(),scopeBank(data.profile.grade,data.profile.term,unit))
}
function fight(unit){
 const questions=duel(myPlan(unit))
 if(!questions.length){toast('مفيش أسئلة متاحة للوحدة دي');return}
 start('all',false,unit,null,false,null,false,questions,false,4,'boss')
}
function teach(i){
 const plan=myPlan()
 if(i===4){fight(activeUnit(store()));return}
 const items=plan.summaries[i].items.slice(0,6)
 if(!items.length){toast('مفيش تدريب متاح للمهارة دي');return}
 start(i<3?skills[i]:'all',false,0,null,false,null,false,items,false,i,'personal')
}
function suggestion(id){
 const plan=myPlan(),i=id??plan.guide,focus=plan.summaries[i]
 const last=focus.items.find(q=>store().cards[q.id]?.wins===0&&q.track==='words'&&/^[a-z ]{2,26}$/i.test(q.word))
 const memory=last?'فاكر كلمة <bdi>'+esc(last.word)+'</bdi>؟ نجرّبها تاني.':focus.note
 return '<article class="mentor-plan">'+faces(i)+'<div><b>اقتراح '+pals[i]+' · '+mentors[i][2]+'</b><p>'+memory+'</p><button class="primary" data-teach="'+i+'">'+(i===4?'تحدّي الزعيم':'ابدأ تدريبك الشخصي')+'</button></div></article>'
}
function volumeControl(id,value){
 const n=Math.round(value*100)
 return '<div class="volume-step"><button aria-label="خفض الصوت" data-volume="'+id+'" data-delta="-5">−</button><output id="'+id+'" aria-live="polite">'+n+'%</output><button aria-label="رفع الصوت" data-volume="'+id+'" data-delta="5">+</button></div>'
}
function certificate(p,n){
 const page=document.createElement('section')
 page.className='award'
 page.innerHTML='<b>amergo</b><h1>شهادة إنجاز في اللغة الإنجليزية</h1><h2>'+esc(p.name)+'</h2><p>'+GRADES[p.grade-1]+' · الترم '+(Number(p.term)===1?'الأول':'الثاني')+'</p><p>أجاب عن '+n+' سؤالًا مختلفًا إجابة صحيحة.</p><p>'+new Date().toLocaleDateString('ar-EG')+'</p><small>تقرير تدريب شخصي من أميرجو</small><button class="primary">طباعة أو حفظ PDF</button>'
 page.querySelector('button').onclick=()=>window.print()
 openPage(page,'certificate','شهادة الإنجاز')
}
function profile(){let p=data.profile;if(route==='profile')return '<section class="profile-overview"><div class="portrait-card">'+faces(5)+'<h2>'+esc(p.name)+'</h2><p>'+GRADES[p.grade-1]+' · الترم '+(Number(p.term)===1?'الأول':'الثاني')+'</p><button class="secondary" data-nav="edit">تغيير الصف</button></div><div class="profile-links">'+[['den','bag','إنجازاتي'],['play','play','الألعاب'],['progress','progress','تقدّمي'],['club','units','فصلي وواجباتي'],['family','family','ولي الأمر'],['settings','settings','الإعدادات'],['arena','arena','الدوري']].map(([r,k,t])=>'<button data-nav="'+r+'">'+dockIcon(k)+'<b>'+t+'</b><span>‹</span></button>').join('')+'</div><button class="plain" id="logout">تسجيل الخروج</button></section>';return '<section class="panel profile-panel settings-view"><div class="profile-summary"><span class="avatar">'+esc(p.name.slice(0,1))+'</span><strong>'+esc(p.name)+'</strong><small>'+GRADES[p.grade-1]+'</small></div><div class="settings-list"><h2 class="settings-heading">المسار الدراسي</h2><div class="setting"><span>الصف والفصل الدراسي</span><button class="secondary" data-nav="edit">تعديل</button></div><h2 class="settings-heading">الصوت</h2><div class="setting"><label for="sound">مؤثرات صوتية</label><input id="sound" type="checkbox" '+(data.prefs.sound?'checked':'')+'></div><div class="setting"><label for="coachVoice">صوت التشجيع</label><input id="coachVoice" type="checkbox" '+(data.prefs.coachVoice!==false?'checked':'')+'></div><div class="setting"><label for="sfxVolume">مستوى المؤثرات</label>'+volumeControl('sfxVolume',data.prefs.sfxVolume??.75)+'</div><div class="setting"><label for="voiceVolume">مستوى صوت الرفاق</label>'+volumeControl('voiceVolume',data.prefs.voiceVolume??.85)+'</div><h2 class="settings-heading">التطبيق والمظهر</h2><div class="setting"><button class="secondary" id="install-app">تثبيت التطبيق</button></div><div class="setting"><span>المظهر</span><button class="secondary" data-night>'+(data.prefs.night?'وضع النهار':'وضع الليل')+'</button></div><div class="setting"><label for="reduce">تقليل الحركة</label><input id="reduce" type="checkbox" '+(data.prefs.reduce?'checked':'')+'></div><h2 class="settings-heading">الحساب والخصوصية</h2><a class="privacy-link" href="/privacy.html" target="_blank" rel="noopener">الخصوصية والشروط وطلب الحذف</a><button class="secondary" id="reset">إعادة ضبط تقدم التدريب</button><button class="secondary" id="logout">تسجيل الخروج</button></div></section>'}
function start(track,review=false,unit=activeUnit(store()),generated=null,challenge=false,mapLesson=null,maze=false,custom=null,guided=false,mentor=null,kind=''){
 let bank=mapLesson?sectionBank(track):scopeBank(data.profile.grade,data.profile.term,unit,track);let r=review?{qs:dueQuestions(store(),data.profile.grade).slice(0,12),level:0,exhausted:false}:round(store(),bank);
 if(challenge&&!bank.every(q=>store().cards[q.id]?.wins>0))return;let qs=custom||(mapLesson?bank:generated||(challenge?shuffled(bank,Date.now()>>>0).slice(0,20):r.qs));if(!qs.length)return;const master=createMastery(maze?qs.slice(0,1):qs);lesson={kind,mentor,guided,track,unit,review,challenge,mapLesson,maze:maze?makeMaze():null,level:generated||challenge?2:r.level,exhausted:r.exhausted,generated:!!generated,qs:master.queue,master,index:0,correct:0,streak:0,xp:0,selected:'',built:[],checked:false,ok:false,seed:Date.now()>>>0};setCoach(lesson,'start');rememberPage('lesson');route='lesson';render();window.scrollTo(0,0)
}
let advanceTimer
function advance(l){
 const next=nextStudyStage(l)
 if(!next)return
 clearTimeout(advanceTimer);stopSystemVoice();stopWord()
 if(next.review)start("all",true,0)
 else if(next.chapter!==undefined){
  selected=lessons(data.profile.grade,next.unit)[next.chapter]
  mapUnit=next.unit;mapScroll=0;store().lastStop=next.unit+'-'+next.chapter
  rememberPage('chapter')
  const section=skills.find(k=>sectionBank(k).length)
  if(section)start(section,false,next.unit,null,false,selected.n)
  else go('chapter')
 }else if(next.section)start(next.section,false,selected.unit,null,false,selected.n)
 else{
  start(next.track,false,next.unit)
  if(lesson!==l&&next.unitReview)lesson.unitReview=true
 }
}
function scheduleAdvance(l){
 if(!l||l.master.missed.size||l.master.passed.size!==l.master.initial||!nextStudyStage(l))return
 const end=l.index>=l.qs.length
 if(!end&&(!l.checked||!l.ok||l.index!==l.qs.length-1))return
 advanceTimer=setTimeout(()=>{
  if(lesson!==l||route!=='lesson'||document.hidden||pageActive())return
  if(end)advance(l)
  else document.getElementById('check')?.click()
 },end?3500:1750)
}
function nextStudyStage(l){if(l.kind)return null;
 if(l.guided)return {track:'verbs',unit:l.unit,label:'التالي · الأفعال'}
 if(l.mapLesson){
  const section=skills.slice(skills.indexOf(l.track)+1).find(k=>sectionBank(k).length)
  if(section)return {section,label:'التالي · '+['الكلمات','الأفعال','القواعد','الاستماع','تدريب الدرس'][skills.indexOf(section)]}
  const list=lessons(data.profile.grade,l.unit),index=list.findIndex(x=>x.n===l.mapLesson)
  if(index>=0&&list[index+1])return {chapter:index+1,unit:l.unit,label:'الدرس التالي'}
  return {track:'all',unit:l.unit,unitReview:true,label:'مراجعة الوحدة'}
 }
 if(l.review)return dueQuestions(store(),data.profile.grade).length?{review:true,label:'جولة المراجعة التالية'}:null
 if(l.maze||l.generated||l.challenge)return null
 if(l.unitReview){
  const unit=l.unit+1
  return lessons(data.profile.grade,unit).length&&unitsFor(data.profile.grade,data.profile.term).some(u=>u.number===unit)?{chapter:0,unit,label:'الوحدة التالية'}:null
 }
 const batch=round(store(),scopeBank(data.profile.grade,data.profile.term,l.unit,l.track))
 if(!batch.exhausted&&batch.qs.length)return {track:l.track,unit:l.unit,label:batch.level>l.level?'المستوى التالي':'الجولة التالية'}
 if(!l.unit)return null
 const order=['words','verbs','grammar'];
 const i=order.indexOf(l.track);
 if(i>=0&&i<2)return {track:order[i+1],unit:l.unit,label:i===0?'انتقل إلى الأفعال':'انتقل إلى القواعد'};
 if(i===2)return {track:'all',unit:l.unit,label:'اختبار شامل على الوحدة'};
 if(l.track==='all'&&unitsFor(data.profile.grade,data.profile.term).some(u=>u.number===l.unit+1))return {track:'words',unit:l.unit+1,label:'ابدأ الوحدة التالية'};
 if(l.track==='all')return {track:'all',unit:0,label:'تدريب الترم بالكامل'};
 return null;
}
async function continuePractice(){
 const l=lesson;if(!l||l.index<l.qs.length)return;
 if(l.kind==='lesson-training'){go('units');return}if(l.kind==='boss'){fight(l.unit);return}if(l.kind==='personal'){go('review');return}
 if(l.guided){const batch=recall(scopeBank(data.profile.grade,data.profile.term,l.unit,'words'),store().cards);start('words',false,l.unit,null,false,null,false,batch,true);return}
 if(l.mapLesson){go('chapter');return}if(l.maze){start(l.track,false,l.unit,null,false,null,true);return;}if(l.challenge){start(l.track,false,l.unit,null,true);return;}
 if(l.review&&!dueQuestions(store(),data.profile.grade).length){go('review');return;}
 let bank=scopeBank(data.profile.grade,data.profile.term,l.unit,l.track),r=round(store(),bank);
 if(!l.review&&r.exhausted&&data.profile.term===1&&cloud){
  const b=document.querySelector('#continue-practice');if(b){b.disabled=true;b.textContent='بنجهّز أسئلة جديدة…'}
  try{const token=await cloud.getToken();const resp=await fetch('/api/generate-practice',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({grade:data.profile.grade,unit:l.unit,track:l.track})});const result=await resp.json();if(lesson!==l)return;if(resp.ok&&Array.isArray(result.questions)&&result.questions.length){start(l.track,false,l.unit,result.questions);return}}catch{}
  if(lesson!==l)return;toast('استمر بالتدريب المحلي؛ تعذّر توليد أسئلة جديدة.')
 }
 start(l.track,l.review,l.unit)
}
function stepMaze(l,to){
 const m=l.maze,previous=m.steps
 if(!move(m,to,l.checked&&l.ok))return
 if(previous!==m.steps){
  if(to===4){store().completed={...store().completed,['maze-'+l.unit]:true};save();l.index=l.qs.length;setCoach(l,'done');sound('complete')}
  else {
   const r=round(store(),scopeBank(data.profile.grade,data.profile.term,l.unit,'all'))
   const next=r.qs.find(q=>q.id!==l.qs[l.index].id)||r.qs[0]
   l.master=createMastery([next]);l.qs=l.master.queue;l.index=0;l.level=r.level
   l.nudged=false;l.checked=false;l.selected='';l.built=[];l.coachEvent='next';l.coach=castLine(lessonPal(l),'next');l.voiceAvailable=null;sound('next')
  }
 }
 render();window.scrollTo(0,0)
}
let helpTimer
function practiceHelp(l,q){
 if(!l.checked)return l.guided?'<div class="word-help" id="word-help" aria-live="polite">اكتب الكلمة، وهساعدك لو اتلخبطت.</div>':''
 if(l.ok)return ''
 const tip=q.type==='typing'&&q.track==='words'?hint(l.selected,q.answer):''
 const ai=l.explainer||''
 return '<aside class="inline-help">'+(tip?'<strong>'+esc(tip)+'</strong>':'')+'<details '+(l.autoHelp?'open':'')+'><summary>شرح أميرجو للخطأ</summary><div id="inline-explain" aria-live="polite">'+esc(ai)+'</div><button type="button" data-inline-help class="plain">'+(l.autoHelp?'إيقاف الشرح التلقائي':'شغّل شرح أميرجو للأخطاء في الجولة دي')+'</button>'+(!l.autoHelp?'<small>هنحاول نعرض مثال على جهازك للكلمات والأفعال. لو مش متاح، بالضغط توافق على إرسال التمرين ونوع الخطأ إلى Groq بدون نص إجابتك المكتوبة. للصغار بإذن ولي الأمر. <a class="privacy-link" href="/privacy.html" target="_blank" rel="noopener">الخصوصية</a></small>':'')+'</details></aside>'
}
function askInline(l,q){
 if(l.explainer||l.pending)return
 const context=l.index+'-'+l.master.attempts
 const cache=l.helpCache??=new Map()
 const key=q.id+'|'+l.selected
 if(cache.has(key)){l.explainer=cache.get(key);const box=$('#inline-explain');if(box)box.textContent=l.explainer;return}
 l.pending=context
 const output=document.querySelector('#inline-explain')
 if(output)output.textContent='أميرجو بيراجع السبب…'
 explainInline(q,l.selected,data.profile.grade,cloud?.getToken).then(t=>{cache.set(key,t);return t}).catch(()=>'الشرح الإضافي مش متاح دلوقتي. تقدر تكمّل التدريب.').then(text=>{
  if(lesson!==l||!l.checked||!l.autoHelp||l.pending!==context)return
  l.pending=null;l.explainer=text
  const node=document.querySelector('#inline-explain')
  if(node)node.textContent=text
 })
}
function guideHint(l,i){
 const t=l.tip
 return '<div class="instant-tip" aria-live="polite">'+(t?'<b>'+pals[i]+' · '+(t.busy?'بفكّر معاك…':t.local?'تلميح سريع':'تلميح')+'</b> <span dir="auto">'+esc(t.text)+'</span>'+(!t.busy&&t.clip&&data.prefs.coachVoice!==false?'<button class="plain partner-hint" data-replay-tip="1" aria-label="'+(t.clip.audio?'اسمع التلميح':'إعادة محاولة صوت التلميح')+'">'+icon('volume',16)+'</button>':''):'<button class="plain partner-hint" data-ask-guide="'+i+'">تلميح من '+pals[i]+'</button><small>طلب التلميح يرسل نص التمرين إلى Groq بإذن ولي الأمر. <a class="privacy-link" href="/privacy.html" target="_blank" rel="noopener">الخصوصية</a></small>')+'</div>'
}
let answerMic=null
document.addEventListener?.('visibilitychange',()=>{if(document.hidden){stopStory();stopListening();stopAnswer();pauseBuddy()}else if(route==='lesson')watchBuddy()})
function stopAnswer(){
 const r=answerMic;answerMic=null
 if(!r)return
 clearTimeout(r.timer);r.abort()
 const b=app.querySelector('[data-say-answer]')
 if(b){b.textContent='جاوب بصوتك';b.setAttribute('aria-pressed','false')}
}
function sayAnswer(b){pauseBuddy();
 if(answerMic){stopAnswer();return}
 const Rec=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Rec||!lesson||lesson.checked)return
 clearTimeout(coachTimer);stopSystemVoice();stopWord()
 const l=lesson,q=l.qs[l.index],r=answerMic=new Rec()
 r.lang='en-GB'
 b.textContent='سامعك… إيقاف';b.setAttribute('aria-pressed','true')
 r.timer=setTimeout(stopAnswer,10000)
 r.onresult=e=>{
  if(answerMic!==r||lesson!==l||l.checked||l.qs[l.index]!==q)return
  const field=app.querySelector('#typed')
  if(field){field.value=e.results[0][0].transcript.trim().replace(/[.!?]+$/,'');field.dispatchEvent(new Event('input',{bubbles:true}))}
  stopAnswer()
 }
 r.onerror=()=>{if(answerMic===r){stopAnswer();toast('اتأكد من إذن الميكروفون أو اكتب الإجابة')}}
 r.onend=()=>{if(answerMic===r)stopAnswer()}
 try{r.start()}catch{r.onerror()}
}
let idleTimer,hideTimer,idleCall,idleSpeaking=false,quipIndex=0
function pauseBuddy(){
 clearTimeout(idleTimer);clearTimeout(hideTimer);idleCall?.abort();idleCall=null
 if(idleSpeaking){stopSystemVoice();idleSpeaking=false}
 const caption=app.querySelector?.('.pal-line')
 if(caption){caption.hidden=true;caption.textContent=''}
}
function watchBuddy(){
 pauseBuddy()
 const l=lesson
 if(!l||l.checked||l.tip||l.maze||l.challenge||l.kind==='boss'||l.nudged||l.index>=l.qs.length||document.hidden||pageActive()||answerMic)return
 const q=l.qs[l.index]
 if(!q||q.script||q.id.endsWith('-listen'))return
 idleTimer=setTimeout(async()=>{
  if(l!==lesson||l.checked||l.tip||answerMic||document.hidden||pageActive()||systemVoicePlaying()||(pronAudio&&!pronAudio.paused))return
  const controller=idleCall=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),4200)
  const tone=l.tone??await toneFor(l,data.profile.grade,cloud?.getToken,controller.signal)
  clearTimeout(timeout)
  if(idleCall!==controller||l!==lesson||l.checked||l.tip||l.qs[l.index]!==q||document.hidden||answerMic||pageActive()||systemVoicePlaying())return
  l.tone=tone;l.nudged=true
  const i=lessonPal(l),caption=app.querySelector('.pal-line')
  if(!caption)return
  caption.textContent=quip(i,l.master.retry?'calm':tone,quipIndex++)
  caption.hidden=false
  hideTimer=setTimeout(()=>{caption.hidden=true;idleSpeaking=false},4800)
  if(data.prefs.coachVoice!==false){
   idleSpeaking=true
   playSystemVoice(castLine(i,'next'),'ar',{pal:i,volume:data.prefs.voiceVolume??.85}).catch(()=>{})
  }
 },14500)
}
function clearTip(){
 pauseBuddy()
 stopAnswer()
 lesson?.tip?.controller?.abort()
 if(lesson)lesson.tip=null
}
async function showTip(l){stopListening();pauseBuddy();
 stopAnswer()
 if(l.tip||l.checked||l.challenge||l.kind==='boss'||l.maze)return
 const q=l.qs[l.index],i=lessonPal(l),controller=new AbortController()
 const tip=l.tip={controller,busy:true,text:quickTip(q)}
 function paint(){
  if(lesson!==l||l.checked||l.tip!==tip||l.qs[l.index]!==q)return
  const node=app.querySelector('.instant-tip')
  if(node)node.outerHTML=guideHint(l,i)
 }
 stopSystemVoice();stopWord();clearTimeout(coachTimer);paint()
 if(data.prefs.coachVoice!==false){
  const cue=castLine(i,'next')
  playSystemVoice(cue,'ar',{pal:i,volume:data.prefs.voiceVolume??.85}).catch(()=>{})
 }
 const timer=setTimeout(()=>controller.abort(),26000)
 try{
  const answer=await requestTip(q,i,data.profile.grade,cloud?.getToken,controller.signal,data.prefs.coachVoice!==false)
  if(answer){
   tip.text=answer.text; if(answer.audio||answer.retry)tip.clip=answer
   if(answer.audio&&!controller.signal.aborted&&lesson===l&&!l.checked&&l.tip===tip&&l.qs[l.index]===q&&data.prefs.coachVoice!==false){
    tip.busy=false;paint()
    playGeneratedVoice(answer,{volume:data.prefs.voiceVolume??.85}).catch(()=>{})
   }
  }
  tip.local=!answer
 }catch{tip.local=true}
 finally{clearTimeout(timer);tip.busy=false;paint()}
}
function lessonScreen(){let l=lesson;if(l.index>=l.qs.length){const next=nextStudyStage(l);return '<div class="screen"><section class="panel result go-result"><div class="go-confetti" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div><img src="'+'/icons/icon-192.png'+'" class="award-mark" alt="amergo">' +completedBadge+'<h1>'+(l.kind==='boss'?'غلبت أحمد!':l.maze?'وصلت للكنز!':'أتقنت الجولة!')+'</h1><p class="muted">أحسنت يا '+esc(data.profile.name)+'! </p><p class="finish-phrase">'+esc(l.coach)+'</p><div class="row"><span class="stat">'+icon('check')+' '+(l.maze?l.maze.steps+' خطوات':l.master.passed.size+'/'+l.master.initial)+'</span><span class="stat">'+icon('bolt')+' +'+l.xp+' XP</span></div>'+(next?'<button class="primary" id="next-study-stage">'+next.label+' '+icon('chev',18)+'</button><button class="plain" id="pause-next">إيقاف الانتقال التلقائي</button>':'')+'<button class="'+(next?'secondary':'primary')+'" id="continue-practice">'+(l.kind==='boss'?'تحدّي جديد':l.kind==='personal'?'شوف اقتراح رفيقك':l.mapLesson?'خريطة الدرس':l.maze?'متاهة جديدة':'كمّل التدريب')+' '+icon('chev',18)+'</button>'+''+'<button class="secondary" data-nav="home">العودة للرئيسية</button></section></div>'}
if(l.maze&&l.checked&&l.ok)return '<div class="screen"><button class="exit" id="exit" aria-label="الخروج">'+dockIcon('close',22)+'</button><div class="feedback good" role="status"><span class="maze-feedback-text">'+esc(l.coach)+'</span> · '+l.xp+' XP</div>'+mazeView(l)+'</div>'
const guide=lessonPal(l)
const motto=['اربط الكلمة بصورة','دوّر على الزمن','مين الفاعل؟','اسمع الفكرة الأول','استبعد وبعدين اختار','خطوة كمان في المتاهة'][guide]
const badge='<span class="guide-name guide-'+guide+'">'+pals[guide]+' · '+motto+'</span>'
let q=l.qs[l.index],audioWord=q.script?null:(q.audio===q.answer&&!l.checked&&!q.id.endsWith('-spell')?null:q.audio)||(l.checked&&q.track!=='grammar'&&/^[a-zA-Z][a-zA-Z '-]{0,59}$/.test(q.answer)?q.answer:null),feedback=l.checked?'<div class="feedback '+(l.ok?'good victory':'bad retry-feedback')+'" role="status"><div class="guide-reaction"><b>'+pals[guide]+' · '+(l.ok?'برافو عليك!':motto)+'</b></div><strong>'+(l.ok?'ممتاز! إجابة صحيحة':'الإجابة الصحيحة <bdi dir="auto">'+esc(q.answer)+'</bdi>')+'</strong>'+(!l.ok?'<div>إجابتك <bdi dir="auto">'+esc(l.selected)+'</bdi></div>':'')+'<div dir="auto">'+esc(q.script?'':q.explanation||'')+'</div>'+(!l.ok?'<div class="retry-note">'+(l.maze?'جرّب تاني عشان تتحرك.':'هنرجع للسؤال ده في آخر الجولة.')+'</div>':'')+'</div>':'';
let activity=q.type==='choice'?'<div class="choices">'+shuffled(q.options,l.seed+l.index).map((v,i)=>'<button class="choice '+(l.checked?(v===q.answer?'correct':v===l.selected?'wrong':''):(v===l.selected?'sel':''))+'" dir="auto" aria-pressed="'+(v===l.selected)+'" data-letter-id="'+String.fromCharCode(65+i)+'" data-answer="'+esc(v)+'" '+(l.checked?'disabled':'')+'>'+esc(v)+'</button>').join('')+'</div>':q.type==='letters'?'<div class="letter-built">'+(l.built.length?l.built.map((i,j)=>'<button data-undobuilt="'+j+'" '+(l.checked?'disabled':'')+'>'+esc(q.letters[i])+'</button>').join(''):'<span class="muted small">اضغط على الحروف بالترتيب</span>')+'</div><div class="letter-bank">'+[...q.letters].map((ch,i)=>'<button data-letter="'+i+'" '+(l.checked||l.built.includes(i)?'disabled':'')+'>'+esc(ch)+'</button>').join('')+'</div>':'<input class="answerbox" id="typed" dir="ltr" aria-label="اكتب الإجابة الإنجليزية" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Type here…" value="'+esc(l.selected)+'" '+(l.checked?'disabled':'')+'>';
return '<div class="screen"><div class="lesson-top" dir="ltr"><button class="exit" id="exit" aria-label="الخروج">'+dockIcon('close',22)+'</button>'+'<button class="secondary voice-toggle" id="toggle-coach" aria-label="'+(data.prefs.coachVoice===false?'تشغيل صوت عامر':'كتم صوت عامر')+'">'+(data.prefs.coachVoice===false?dockIcon('mute',18):icon('volume',18))+'</button>'+(l.maze?'':l.kind==='boss'?'<div class="boss-meter" aria-label="طاقة أحمد المتبقية">'+Array.from({length:l.master.initial},(_,n)=>'<i class="'+(n<l.master.initial-l.master.passed.size?'lit':'')+'"></i>').join('')+'</div>':bar(Math.round(l.master.passed.size/l.master.initial*100)))+'<span class="difficulty level-'+l.level+'">'+(l.master.retry?'إعادة الخطأ':l.kind==='boss'?'الزعيم':l.kind==='personal'?'تدريبك':l.guided?'تسميع ذكي':l.challenge?'تحدي شامل':levels[l.level])+(l.generated?' · AI':'')+'</span><span class="en small">+'+l.xp+' XP</span></div>'+(l.maze?mazeView(l):'')+'<section class="panel lesson"><div class="exercise-body"><div class="lesson-lead"><div class="coach '+(l.checked?(l.ok?'coach-win':'coach-retry'):'')+'">'+faces(guide)+'<span class="actor-name">'+pals[guide]+'</span><span class="pal-line" role="status" hidden></span><div class="bubble">'+badge+'<span class="coach-text">'+esc(l.coach||encouragement(data.profile.grade,'start',l.index))+'</span><small class="coach-voice-state">'+(data.prefs.coachVoice===false?'الصوت مكتوم':voiceLabel(l.voiceAvailable)||'التشجيع الصوتي مفعّل')+'</small>'+(data.prefs.coachVoice===false?'':'<button type="button" class="plain replay-coach" id="replay-coach" title="اضغط على الشخصية لإعادة الصوت" aria-label="أعد سماع رفيقك">'+icon('volume',16)+' اسمع تاني</button>')+'</div></div><div class="question-card"><h1 dir="auto">'+esc(q.prompt)+'</h1>'+(q.script?listenMarkup(q,'',esc):'<div class="word" dir="auto">'+esc(q.word)+'</div>')+(audioWord?'<div class="word-voice" data-retry="'+(l.master.retry||(l.checked&&!l.ok))+'"><button class="secondary" data-speak="'+esc(audioWord)+'">'+icon('volume')+' استمع</button><button class="secondary" data-slow data-speak="'+esc(audioWord)+'">ببطء</button></div>'+(l.checked&&q.track!=='grammar'?'<button class="plain" data-dictionary="'+esc(audioWord)+'">المعنى</button>':'')+'<div id="pron-source" class="small muted" role="status"></div>':'')+'</div></div>'+(l.checked?'':activity)+(!l.checked&&!l.challenge&&l.kind!=='boss'&&!l.maze?guideHint(l,guide):'')+feedback+(q.script?'':practiceHelp(l,q))+'</div><div class="lesson-actions"><span class="small muted">'+(l.checked?'تم تصحيح إجابتك':l.guided?'تدريب بمساعدة عبد الله':'حاول بدون مساعدة')+'</span><button class="primary" id="check" '+(!l.checked&&!l.selected?'disabled':'')+'>'+(l.checked?l.maze?'حاول تاني':(l.index+1<l.qs.length?'السؤال التالي':l.master.missed.size?'راجع أخطاءك':'اعرض النتيجة'):'تحقق من الإجابة')+'</button></div></section></div>'}
function shell(body){let s=store();return '<div class="shell"><aside class="sidebar">'+brand()+navigation()+'<div class="profile-side"><div class="avatar">'+esc(data.profile.name.slice(0,1))+'</div><div><strong>'+esc(data.profile.name)+'</strong><p class="small muted">'+GRADES[data.profile.grade-1]+'</p></div></div><div class="footer" dir="ltr">amergo · Learn. Play. Grow.<br><a class="privacy-link" href="/privacy.html" target="_blank" rel="noopener">الخصوصية والشروط وطلب الحذف</a></div></aside><main class="main"><header class="top">'+brand()+'<div class="crumb">'+GRADES[data.profile.grade-1]+' / الترم '+(data.profile.term===1?'الأول':'الثاني')+'</div><div class="stats"><span class="stat" title="أيام التدريب">'+icon('flame')+' '+s.days.length+'</span><span class="stat" title="نقاط الخبرة">'+icon('bolt')+' '+s.xp+' XP</span></div></header>'+body+'</main>'+navigation(true)+'</div>'}
let guideObserver, previousQuestion, renderedRoute
function guideScroll(){syncListening();
 if(app.querySelector)watchBuddy()
 guideObserver?.disconnect()
 const panel=app.querySelector?.('.lesson')
 if(!panel || !window.IntersectionObserver)return
 const key=lesson.qs[lesson.index]
 if(previousQuestion!==key){
   panel.classList.add('new-turn')
   previousQuestion=key
 }
 const coach=panel.querySelector('.coach')
 if(!coach)return
 guideObserver=new IntersectionObserver(([entry])=>{
   coach.classList.toggle('guide-away',entry.intersectionRatio<.3 && entry.boundingClientRect.top<0)
 },{threshold:[0,.3,.65,1]})
 guideObserver.observe(coach)
}
function render(){clearTimeout(advanceTimer);if(route==='lesson'&&typeof document.getElementById==='function')scheduleAdvance(lesson);stopStory();document.documentElement?.classList?.toggle("night",!!data.prefs.night);guideObserver?.disconnect();if(route!=='lesson')previousQuestion=null;document.body.className=(data.profile?tier(data.profile.grade):'')+(data.prefs.reduce?' reduce':'')+' page-'+route;if(route==='onboard'||route==='edit'){app.innerHTML=route==='edit'?shell('<div class="inside">'+pageBar('edit')+onboard(true)+'</div>'):onboard(false)}else{let body=route==='stories'?'<section class="storybook"></section>':route==='play'?'<section class="panel playfield"></section>':['club','family','arena'].includes(route)?'<section class="panel community" id="community"></section>':route==='den'?room(store(),faces,pals,personal(store(),allQuestions(data.profile.grade)).learned):route==='chapter'?chapterPage():route==='home'?home():route==='units'?units():route==='review'?review():route==='profile'||route==='settings'?profile():route==='rank'?rankMarkup():route==='progress'?progressPage():route==='learn'?learningPage():lessonScreen(); app.innerHTML=shell(route==='lesson'?body:'<div class="inside '+(route==='home'?'map-frame':'')+'">'+(route==='home'?'':pageBar(route,true))+body+(['family','club'].includes(route)?'<a class="privacy-link community-privacy" href="/privacy.html" target="_blank" rel="noopener">الخصوصية والشروط وطلب الحذف</a>':'')+'</div>');
 if(renderedRoute!==route){renderedRoute=route;if(!data.prefs.reduce&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)app.querySelector?.('.inside')?.animate?.([{opacity:.65,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:160,easing:'ease-out'})}
 if(window.dispatchEvent){
  window.dispatchEvent(new Event('journey-view'))
 }
 if(route==='stories')storybook(app.querySelector('.storybook'),store(),save,faces,data.profile.grade)
 if(route==='home'){const frame=app.querySelector?.('.map-frame');if(frame)frame.scrollTop=mapScroll}
 if(route==='play')playground(app.querySelector('.playfield'),data.profile.grade,data.profile.term,activeUnit(store()));
 if(['club','family','arena'].includes(route))community(app.querySelector('#community'),route,cloud?.rpc,data.profile,t=>{
  if(t==='rank'){document.querySelector('[data-nav="home"]')?.click();app.querySelector('[data-rank]')?.click();return}
  if(data.profile.term!==1){toast('اختار الترم الأول عشان تفتح الواجب');return}
  const u=+t.unit,items=scopeBank(data.profile.grade,1,u,t.track).filter(q=>q.level===0)
  if(t.question&&t.answer)items.unshift({id:'extra-'+t.id,word:t.question,answer:t.answer,level:0,type:'typing',track:'grammar',prompt:'سؤال المدرّس',explanation:t.answer})
  start(t.track,false,u,null,false,null,false,items)
 })
 if(route==='lesson'&&lesson){
  guideScroll()








 }
 if(route==='learn'&&cloud&&learnScope?.track!=='grammar')preloadPronunciations(scopeBank(data.profile.grade,data.profile.term,learnScope.unit,learnScope.track).filter(q=>q.level===0).map(q=>q.audio));if(route==='lesson'&&cloud&&lesson)preloadPronunciations(lesson.qs.slice(lesson.index,lesson.index+3).map(q=>q.audio))}}
function submitProfile(form){mapUnit=0;trainingUnit=0;mapScroll=0;let f=new FormData(form);let name=String(f.get('name')||'').trim(),grade=Number(f.get('grade')),term=Number(f.get('term'));if(!name){toast('اكتب اسم العرض أولًا');return}if(name.length>24||!Number.isInteger(grade)||grade<1||grade>9||![1,2].includes(term)){toast('راجع الاسم والصف والترم');return}data.profile={name,grade,term};save();go('home')}
app.addEventListener('submit',e=>{if(e.target.id!=='profile-form')return;e.preventDefault();submitProfile(e.target)});
app.addEventListener('click',e=>{let b=e.target.closest('button,a[data-nav]');if(b?.tagName==='A'){if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault()}if(!b||b.disabled)return;if(b.hasAttribute?.('data-page-back')){if(window.history?.state?.withinApp)window.history.back();else go('home');return}if(route==='lesson')pauseBuddy();if(b.hasAttribute?.('data-night')){data.prefs.night=!data.prefs.night;save();render();return}
if(b.dataset.spell){
 const unit=Number(b.dataset.spell),items=recall(scopeBank(data.profile.grade,data.profile.term,unit,'words'),store().cards)
 if(!items.length){toast('التسميع مش متاح للوحدة دي');return}
 start('words',false,unit,null,false,null,false,items,true);return
}
if(b.hasAttribute?.('data-inline-help')&&lesson?.checked){
 const l=lesson;l.autoHelp=!l.autoHelp;l.pending=null;l.explainer='';render()
 if(l.autoHelp)askInline(l,l.qs[l.index])
 return
}
if(b.hasAttribute?.('data-misses')){start('all',true,0,null,false,null,false,allQuestions(data.profile.grade).filter(q=>store().cards[q.id]?.wins===0).slice(0,12));return}
if(b.hasAttribute?.('data-personal')){start('all',false,0,null,false,null,false,personal(store(),allQuestions(data.profile.grade)).picks);return}
if(b.dataset.teach!==undefined){teach(+b.dataset.teach);return}
if(b.dataset.boss){fight(+b.dataset.boss);return}
if(b.hasAttribute?.('data-certificate')){const n=personal(store(),allQuestions(data.profile.grade)).learned;if(n>=10)certificate(data.profile,n);return}
if(b.dataset.chess){stopWord();stopSystemVoice();openChess(null,data.prefs);return}
if(b.dataset.volume){
 const key=b.dataset.volume,el=document.getElementById(key)
 const n=Math.min(100,Math.max(0,parseInt(el.textContent)+Number(b.dataset.delta)))
 data.prefs[key]=n/100;el.textContent=n+'%';save();if(key==='sfxVolume')sound('correct');return
}
if(b.hasAttribute?.('data-say-answer')){sayAnswer(b);return}
if(b.dataset.askGuide!==undefined&&lesson&&!lesson.checked){showTip(lesson);return}
if(b.dataset.replayTip&&lesson?.tip?.clip&&!lesson.checked&&data.prefs.coachVoice!==false){
 const l=lesson,t=l.tip
 b.disabled=true
 ;(async()=>{try{if(!t.clip.audio)await retryAudio(t.clip,cloud?.getToken,data.profile.grade,lessonPal(l),t.controller.signal);if(lesson===l&&l.tip===t&&!l.checked&&data.prefs.coachVoice!==false){if(!await playGeneratedVoice(t.clip,{volume:data.prefs.voiceVolume??.85}))toast('الصوت غير متاح الآن')}}catch{if(lesson===l&&l.tip===t)toast('الصوت غير متاح الآن')}finally{b.disabled=false}})()
 return
}
if(b.dataset.gameMode!==undefined||b.dataset.games){stopWord();stopSystemVoice();arcade(data.profile.grade,b.dataset.unit===undefined?activeUnit(store()):Number(b.dataset.unit),data.prefs,null,data.profile.term,b.dataset.gameMode===undefined?null:Number(b.dataset.gameMode));return}
if(b.dataset.progressTab!==undefined){progressTab=+b.dataset.progressTab;render();return}
if(b.dataset.trainTab!==undefined){trainTab=+b.dataset.trainTab;render();return}
if(b.dataset.mapUnit){mapUnit=+b.dataset.mapUnit;mapScroll=0;render();return}
if(b.dataset.trainUnit){trainingUnit=+b.dataset.trainUnit;render();return}
if(b.dataset.chapter){const [u,j]=b.dataset.chapter.split('-').map(Number);selected=lessons(data.profile.grade,u)[j];mapUnit=u;store().lastStop=b.dataset.chapter;go('chapter');return}
if(b.dataset.section){start(b.dataset.section,false,selected.unit,null,false,selected.n);return}
if(b.dataset.listen||b.dataset.tempo){clearTimeout(coachTimer);stopSystemVoice();stopWord();listen(lesson.qs[lesson.index],b.dataset.tempo,data.prefs.voiceVolume??.85);return}
if(b.type==='submit'&&b.closest?.('#profile-form')){e.preventDefault();submitProfile(b.closest('#profile-form'));return}if(b.dataset.lessonExercises){const [u,n]=b.dataset.lessonExercises.split('-').map(Number);const content=lessonContent(data.profile.grade,u,n);const pool=content.exercises;const offset=(store().daily?.count||0)%Math.max(1,pool.length);const hard=pool.filter(q=>q.level>=3);const ordered=[...hard,...pool.filter(q=>q.level<3)];const rotated=[...ordered.slice(offset%Math.max(1,hard.length||1)),...ordered.slice(0,offset%Math.max(1,hard.length||1))];start('all',false,u,null,false,null,false,rotated.slice(0,Math.min(20,pool.length)),false,null,'lesson-training');return}if(b.dataset.liveChat!==undefined){
 const panel=document.createElement('section');panel.className='panel live-study';panel.innerHTML=studyChatMarkup();
 openPage(panel,'study','اسأل أميرجو AI');panel.onclose=mountStudyChat(panel,data.profile.grade,cloud?.getToken);return
}if(b.dataset.tests!==undefined){openTests({grade:data.profile.grade,term:data.profile.term,token:cloud?.getToken});return}if(b.dataset.reading!==undefined){openReading({grade:data.profile.grade,term:data.profile.term,scores:store().readingScores??(store().readingScores={}),save});return}if(b.dataset.dictionary!==undefined){const menu=b.closest?.('details.shortcuts');if(menu)menu.open=false;clearTimeout(coachTimer);stopSystemVoice();stopWord();openDictionary({word:b.dataset.dictionary,grade:data.profile.grade,term:data.profile.term,token:cloud?.getToken,volume:data.prefs.voiceVolume??.85});return}if(b.dataset.learnPage!==undefined){learnPage=+b.dataset.learnPage;render();return}if(b.dataset.learn){learnPage=0;learnScope={track:b.dataset.learn,unit:Number(b.dataset.unit)||activeUnit(store())};go('learn');return}if(b.dataset.maze){start('all',false,Number(b.dataset.unit),null,false,null,true);return}if(b.dataset.move!==undefined&&lesson?.maze){stepMaze(lesson,Number(b.dataset.move));return}if(b.dataset.challenge){start(b.dataset.challenge,false,Number(b.dataset.unit),null,true);return}if(b.dataset.nav){go(b.dataset.nav);return}if(b.id==='replay-coach'){if(lesson&&data.prefs.coachVoice!==false)speakLessonCoach(lesson,true);return}if(b.id==='toggle-coach'){data.prefs.coachVoice=data.prefs.coachVoice===false;if(data.prefs.coachVoice){speakLessonCoach(lesson,true)}else{clearTimeout(coachTimer);stopWord();stopSystemVoice()};save();render();return}if(b.id==='pause-next'){clearTimeout(advanceTimer);b.remove();return}
if(b.id==='next-study-stage'){advance(lesson);return}if(b.id==='continue-practice'){continuePractice();return}if(b.dataset.rank){rankAction(b.dataset.rank);return}if(b.dataset.start){start(b.dataset.start,false,b.dataset.unit===undefined?activeUnit(store()):Number(b.dataset.unit));return}if(b.dataset.review){start('review',true);return}if(b.dataset.practise){stopSystemVoice();stopWord();clearTimeout(coachTimer);practise(b.dataset.practise);return}if(b.dataset.speak){speak(b.dataset.speak,b);return}if(b.id==='logout'){if(cloud?.logout){cloud.logout()}else{go('edit')}return}if(b.id==='reset'){if(b.dataset.armed){data={profile:null,profiles:{},prefs:{sound:true,reduce:false}};save();go('onboard')}else{b.dataset.armed='1';b.textContent='اضغط مرة أخرى لتأكيد حذف تقدم التدريب'}return}if(b.id==='exit'){stopListening();if(window.history?.state?.screen==='lesson')window.history.back();else go(lesson?.mapLesson?'chapter':'home');return}if(!lesson||route!=='lesson')return;
let l=lesson,q=l.qs[l.index];if(b.dataset.answer!==undefined&&!l.checked){l.selected=b.dataset.answer;render()}else if(b.dataset.letter!==undefined&&!l.checked){l.built.push(Number(b.dataset.letter));l.selected=l.built.map(i=>q.letters[i]).join('');render()}else if(b.dataset.undobuilt!==undefined&&!l.checked){l.built.splice(Number(b.dataset.undobuilt),1);l.selected=l.built.map(i=>q.letters[i]).join('');render()}else if(b.id==='check'){stopListening();clearTimeout(helpTimer);l.explainer='';l.pending=null;if(l.checked){if(l.maze){l.selected='';l.built=[];l.checked=false;render();return}const transition=nextMastery(l.master,l.index);l.index=transition.index;l.qs=transition.queue;l.nudged=false;l.selected='';l.built=[];l.checked=false;pronSeq++;pronAudio?.pause();if(transition.done){sound('complete');setCoach(l,'done')}else{sound(transition.retry?'retry':'next');l.coachEvent='next';l.coach=castLine(lessonPal(l),'next');l.voiceAvailable=null}render();window.scrollTo(0,0);return}if(!l.selected.trim())return;clearTip();l.ok=correct(q,l.selected);l.checked=true;recordMastery(l.master,q,l.ok);if(l.ok){l.correct++;l.streak++}else l.streak=0;setCoach(l,l.ok?'correct':'wrong');let before=store();let next=applyAttempt(before,q,l.ok);
 if(l.kind==='boss'&&l.ok&&l.master.passed.size===l.master.initial&&!l.master.missed.size)next.completed={...before.completed,['boss-'+l.unit]:true}
 if(l.mapLesson&&l.ok&&l.master.passed.size===l.master.initial&&!l.master.missed.size){
  next.completed={...before.completed,[l.unit+'-'+l.mapLesson+'-'+l.track]:true}
 }
 if(!data.prefs.reduce&&typeof navigator!=='undefined')navigator.vibrate?.(l.ok?22:[20,50,20]);const day=todayKey();const ids=new Set(before.daily?.day===day?before.daily.ids:[]);if(!l.generated){if(l.ok)ids.add(q.id);else ids.delete(q.id)}next.daily={day,ids:[...ids],count:(before.daily?.day===day?before.daily.count||0:0)+1};if(l.generated)delete next.cards[q.id];if(l.ok&&!l.guided&&q.track!=='listen'&&cloud?.submitRank&&!l.generated)cloud.submitRank(q.id,l.selected).catch(()=>{});l.xp+=next.xp-before.xp;data.profiles[stateKey()]=next;save();sound(l.ok?'correct':'wrong');render();if(!l.ok&&l.autoHelp)askInline(l,q);if(l.maze&&l.ok)window.scrollTo(0,0);else document.querySelector(l.ok?'.feedback':'.inline-help')?.scrollIntoView?.({block:'nearest',inline:'nearest'})}});
app.addEventListener('input',e=>{if(e.target.id==='training-search'){const term=e.target.value.trim().toLowerCase();let visible=0;app.querySelectorAll('.training-row').forEach(row=>{const show=term?row.dataset.search.includes(term):Number(row.dataset.unit)===trainingUnit;row.style.display=show?'':'none';if(show)visible++});const empty=app.querySelector('#training-empty');if(empty)empty.hidden=visible>0;return}if(e.target.id==='typed'&&lesson){lesson.selected=e.target.value;watchBuddy();$('#check').disabled=!lesson.selected.trim()
 clearTimeout(helpTimer)
 const l=lesson,box=$('#word-help')
 if(l.guided&&box&&!l.checked){
  box.textContent='';box.removeAttribute('data-state')
  if(!e.isComposing)helpTimer=setTimeout(()=>{
   if(l!==lesson||l.checked||!box.isConnected)return
   const q=l.qs[l.index]
   box.textContent=hint(l.selected,q.answer,true)
   if(box.textContent)box.dataset.state=correct(q,l.selected)?'ok':'notice'
  },450)
 }}});
app.addEventListener('keydown',e=>{if(!e.isComposing&&e.key==='Enter'&&e.target.id==='typed'){e.preventDefault();$('#check')?.click()}});
app.addEventListener('change',e=>{if(e.target.id==='sound'){data.prefs.sound=e.target.checked;save()}if(e.target.id==='coachVoice'){data.prefs.coachVoice=e.target.checked;save();if(e.target.checked)playSystemVoice(castLine(5,'intro'),'ar',{token:cloud?.getToken,volume:data.prefs.voiceVolume??.85}).then(k=>toast(voiceLabel(k)));else stopSystemVoice()}if(['sfxVolume','voiceVolume'].includes(e.target.id)){data.prefs[e.target.id]=Number(e.target.value)/100;save();if(e.target.id==='sfxVolume')sound('correct')}if(e.target.id==='reduce'){data.prefs.reduce=e.target.checked;save();render()}});
let entry=''
if(window.history?.pushState){
 const initial=location.hash.slice(2)
 if(data.profile&&/^(tutor|coach\/[0-5])$/.test(initial)){route='review';window.history.replaceState({screen:route},'','#/review')}
 if(data.profile&&/^(dictionary|chess|arcade)$/.test(initial)){
  entry=initial
  route='home'
 }
 if(data.profile&&sections.includes(initial)&&!['chapter','learn'].includes(initial))route=initial
 window.history.replaceState({screen:route},'',entry?'#/'+route:location.href)
 window.history.scrollRestoration='manual'
 window.addEventListener('popstate',e=>{
  if(pageActive()||!data.profile)return
  const x=e.state||{}
  if(x.feature){window.history.replaceState({screen:route},'','#/'+route);return}
  if(location.hash==='#/dictionary'){window.history.replaceState({screen:route},'','#/'+route);openDictionary({grade:data.profile.grade,term:data.profile.term,token:cloud?.getToken,volume:data.prefs.voiceVolume??.85});return}
  if(location.hash.startsWith('#unit-'))return
  const requested=location.hash.slice(2)
  let next=sections.includes(requested)?requested:sections.includes(x.screen)?x.screen:'home'
  if(next==='chapter'){
   const [u,k]=x.chapter||[]
   selected=lessons(data.profile.grade,u)[k]
   if(!selected)next='home'
  }
  if(next==='learn'&&x.scope)learnScope=x.scope
  if(next!==route)go(next,false)
 })
}

render(); 
if(route==='rank')rankAction('open',false)
if(entry){
 if(entry==='dictionary')openDictionary({grade:data.profile.grade,term:data.profile.term,token:cloud?.getToken,volume:data.prefs.voiceVolume??.85})
 else if(entry==='arcade')arcade(data.profile.grade,activeUnit(store()),data.prefs,null,data.profile.term)
 else if(entry==='chess')openChess(null,data.prefs)
}