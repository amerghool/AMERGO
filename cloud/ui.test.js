import test from 'node:test';import assert from 'node:assert/strict';import {pilotQuestions as questions} from './units.js';
import {practiceBank,scopeBank,round} from './practice.js';
test('onboarding, practice, saved XP and age/term switching',async()=>{
 const events={}, storage=new Map(),app={innerHTML:'',addEventListener:(t,f)=>events[t]=f};
 const toast={classList:{add(){},remove(){}}};
 globalThis.document={querySelector:s=>s==='#app'?app:toast,body:{className:''}};
 globalThis.window={scrollTo(){},AMERGO_ASSETS:{}};
 globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 globalThis.FormData=class{constructor(el){this.el=el}get(k){return this.el.values[k]}};
 globalThis.confirm=()=>true;
 await import('./app.js');
 assert.match(app.innerHTML,/profile-form/);assert.doesNotMatch(app.innerHTML,/name="goal"|هدفك اليومي/);
 const submit=(grade,term)=>events.submit({target:{id:'profile-form',values:{name:'عبد الله',grade:String(grade),term:String(term)}},preventDefault(){}});
 const click=(dataset={},id='')=>events.click({target:{closest:()=>({dataset,id,disabled:false})}});
 submit(7,1);assert.match(document.body.className,/advanced/);assert.match(app.innerHTML,/عبد الله/);assert.match(app.innerHTML,/خريطة التعلّم/);assert.match(app.innerHTML,/data-chapter="1-0"/);assert.match(app.innerHTML,/How We Use Technology/);assert.doesNotMatch(app.innerHTML,/الدروس التالية/);assert.equal((app.innerHTML.match(/class="waypoint[^"]*" data-chapter=/g)||[]).length,6);assert.match(app.innerHTML,/A Day in My Digital Life/);assert.doesNotMatch(app.innerHTML,/اكتشف مهاراتك|مسار الإتقان/);assert.doesNotMatch(app.innerHTML,/هدف اليوم/);
 click({nav:'units'});assert.match(app.innerHTML,/A Day in My Digital Life/);click({trainUnit:'6'});assert.match(app.innerHTML,/Being a Global Citizen/);click({trainUnit:'1'});click({start:'words'});let q=questions(7,'words')[0];click({answer:q.answer});click({},'check');
 assert.match(app.innerHTML,/إجابة صحيحة/);assert.match(app.innerHTML,/10 XP/);
 const saved=()=>JSON.parse(storage.get('amergo-preview-v1'));
 assert.equal(saved().profiles['7-1'].xp,10);
 click({nav:'edit'});submit(1,2);assert.match(document.body.className,/little/);assert.match(app.innerHTML,/0 XP/);assert.match(app.innerHTML,/ليست المنهج الرسمي/);assert.doesNotMatch(app.innerHTML,/data-chapter=/);
 click({nav:'edit'});submit(7,1);assert.match(app.innerHTML,/10 XP/);
 click({nav:'progress'});assert.match(app.innerHTML,/رحلة إتقانك/);assert.match(app.innerHTML,/إتقان المهارات/);
 click({nav:'units'});click({learn:'verbs',unit:'1'});assert.match(app.innerHTML,/تعلّم الأفعال/);assert.match(app.innerHTML,/بطاقات التعلّم/);
 click({start:'verbs',unit:'1'});const qs=practiceBank(7,1,1,'verbs').filter(q=>q.level===0).slice(0,12);
 for(let i=0;i<qs.length;i++){const q=qs[i];click({answer:i===0?q.options.find(x=>x!==q.answer):q.answer});click({},'check');click({},'check')}
 assert.match(app.innerHTML,/إعادة الخطأ/);assert.ok(app.innerHTML.includes(qs[0].word));click({answer:qs[0].answer});click({},'check');click({},'check');assert.match(app.innerHTML,/أتقنت الجولة/);
 click({nav:'home'});click({maze:'1',unit:'1'});
 const path=[20],visited=new Set(path)
 click({answer:'invalid'});click({},'check');assert.match(app.innerHTML,/جرّب تاني/);click({},'check')
 for(let i=0;i<55&&path.at(-1)!==4;i++){
  if(app.innerHTML.includes('id="check"')){
   const q=round(saved().profiles['7-1'],scopeBank(7,1,1)).qs[0]
   click({answer:q.answer});click({},'check')
   assert.match(app.innerHTML,/اختار السهم البرتقالي/)
  }
  const options=[...app.innerHTML.matchAll(/data-move="(\d+)" +aria-label/g)].map(m=>Number(m[1]))
  let target=options.find(x=>!visited.has(x))
  if(target===undefined){path.pop();target=path.at(-1)}else{path.push(target);visited.add(target)}
  assert.ok(options.includes(target));click({move:String(target)})
 }
 assert.match(app.innerHTML,/وصلت للكنز/);click({},'continue-practice');assert.match(app.innerHTML,/تحدي المتاهة/)
 click({nav:'home'});click({chapter:'1-0'});assert.match(app.innerHTML,/A Day in My Digital Life/)
 assert.doesNotMatch(app.innerHTML,/data-section="grammar"/);assert.match(app.innerHTML,/data-learn="grammar"/);
 for(const section of ['words','verbs','listen','all']){
 click({section});assert.doesNotMatch(app.innerHTML,/data-live=/)
 if(section==='listen')assert.match(app.innerHTML,/اسمع النص/)
 click({},'exit');assert.match(app.innerHTML,/الاستماع/)
 }
 click({learn:'grammar',unit:'1'});assert.match(app.innerHTML,/شرح القواعد/);assert.match(app.innerHTML,/Adverbs of frequency/);assert.doesNotMatch(app.innerHTML,/First conditional/);click({start:'grammar',unit:'1'});assert.match(app.innerHTML,/اختر الإجابة الصحيحة/);click({},'exit');
 click({nav:'review'});assert.doesNotMatch(app.innerHTML,/data-nav="tutor"|data-live=|أميرجو AI|data-study-chat/);assert.match(app.innerHTML,/data-teach/);
});
