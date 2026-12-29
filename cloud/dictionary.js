import {scopeBank} from './practice.js';
const valid=/^[a-z][a-z '-]{0,49}$/i;
let inventory;
export function dictionaryCatalog(){
 if(inventory)return inventory;
 const words=new Map();
 for(let grade=1;grade<=9;grade++)for(const term of [1,2])for(const q of scopeBank(grade,term,0)){
  if(!/[ء-ي]/.test(q.answer)||q.level!==0||!['words','verbs'].includes(q.track)||!valid.test(q.word))continue;
  const word=q.word.toLowerCase().trim(),r=words.get(word)||{word,meanings:[],grades:[]};
  if(!r.meanings.includes(q.answer))r.meanings.push(q.answer);
  if(!r.grades.includes(grade))r.grades.push(grade);
  words.set(word,r);
 }
 for(const item of 'car=سيارة|train=قطار|plane=طائرة|bicycle=دراجة|bike=دراجة|taxi=سيارة أجرة|ship=سفينة|boat=قارب|truck=شاحنة|bus=حافلة|road=طريق|street=شارع|airport=مطار|ticket=تذكرة|map=خريطة|station=محطة|driver=سائق|wheel=عجلة|door=باب|window=نافذة|room=غرفة|floor=أرضية|roof=سقف|wall=حائط|bed=سرير|bathroom=حمام|kitchen=مطبخ|garden=حديقة|spoon=ملعقة|plate=طبق|cup=كوب|fork=شوكة|bottle=زجاجة|dress=فستان|shoes=حذاء|shirt=قميص|trousers=بنطلون|hat=قبعة|socks=جوارب|clock=ساعة حائط|phone=هاتف|screen=شاشة|keyboard=لوحة مفاتيح|mouse=فأر|uncle=عم أو خال|aunt=عمة أو خالة|cousin=ابن أو بنت العم أو العمة أو الخال أو الخالة|parents=الوالدان|child=طفل|children=أطفال|boy=ولد|girl=بنت|man=رجل|woman=امرأة|men=رجال|women=نساء|morning=صباح|evening=مساء|night=ليل|today=اليوم|tomorrow=غدا|yesterday=أمس|always=دائما|sometimes=أحيانا|never=أبدا|fast=سريع|slow=بطيء|small=صغير|big=كبير|went=ذهب|gone=ذهب|ate=أكل|wrote=كتب|saw=رأى|bought=اشترى|took=أخذ|gave=أعطى|slept=نام|ran=جرى|made=صنع|came=جاء|spoke=تحدث|said=قال|found=وجد|knew=عرف|broke=كسر|drank=شرب|drove=قاد|brought=أحضر|thought=فكّر|studied=درس|played=لعب'.split('|')){
  const [word,meaning]=item.split('=')
  if(!words.has(word))words.set(word,{word,meanings:[meaning],grades:[]})
 }
 return inventory=words;
}
const clip=(x,n=160)=>typeof x==='string'?x.trim().slice(0,n):'';
export function parseDictionary(raw,word){
 if(!raw||!Array.isArray(raw.entries))return null;
 const entries=raw.entries.filter(e=>e?.language?.code==='en');
 if(!entries.length)return null;
 const ipa=[...new Set(entries.flatMap(e=>(Array.isArray(e.pronunciations)?e.pronunciations:[]).filter(p=>p?.type==='ipa').sort((a,b)=>Number((b.tags||[]).some(t=>/UK|British/i.test(t)))-Number((a.tags||[]).some(t=>/UK|British/i.test(t)))).map(p=>clip(p.text,90))).filter(Boolean))].slice(0,3);
 const suitable=s=>!(s.tags||[]).some(t=>/vulgar|offensive|sexual|slur|derogatory|obscene/i.test(t))&&!/sexually|pornograph|genital|sexual intercourse|fuck/i.test(s.definition||'');
 const senses=entries.flatMap(e=>(Array.isArray(e.senses)?e.senses:[]).filter(s=>s&&suitable(s)).slice(0,30).map(s=>({pos:clip(e.partOfSpeech,35),definition:clip(s.definition,260),examples:(Array.isArray(s.examples)?s.examples:[]).filter(x=>typeof x==='string'&&!/sexual|fuck|pornograph/i.test(x)).slice(0,1).map(x=>clip(x,200)),translations:(Array.isArray(s.translations)?s.translations:[]).filter(t=>t?.language?.code==='ar').slice(0,3).map(t=>clip(t.word,70))}))).filter(x=>x.definition);
 const normalize=s=>s.replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').toLowerCase().trim();
 const local=(dictionaryCatalog().get(word)?.meanings||[]).map(normalize);
 const score=s=>Math.max(0,...s.translations.flatMap(t=>local.map(m=>{const a=normalize(t),hits=a.split(/\s+/).filter(w=>w.length>2&&m.split(/\s+/).includes(w)).length;return a===m?100:hits*10})))+(word==='tablet'&&/computer|electronic device|touchscreen/i.test(s.definition)?30:0);
 senses.sort((a,b)=>score(b)-score(a));
 const preferred=senses.slice(0,3);
 const forms=word==='go'?['goes','going','went','gone']:[...new Set(entries.flatMap(e=>(Array.isArray(e.forms)?e.forms:[]).filter(f=>!f?.tags?.some?.(t=>/archaic|obsolete|nonstandard|dialectal|rare|error/i.test(t))).map(f=>clip(f?.word,60))).filter(x=>valid.test(x)&&! /^(?:no-table-tags|glossary|table-tags|no-table|class|inflection-template)$/i.test(x)))].slice(0,8);
 let source='https://en.wiktionary.org/wiki/'+encodeURIComponent(word);
 try{const u=new URL(raw.source?.url);if(u.protocol==='https:'&&u.hostname==='en.wiktionary.org')source=u.href}catch{}
 return {word,ipa,senses:preferred,forms,source,license:'https://creativecommons.org/licenses/by-sa/4.0/'};
}
