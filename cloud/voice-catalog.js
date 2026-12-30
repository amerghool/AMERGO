import {TEXTS} from './reading-content.js';
import {phrases} from './server/phrases.js';
import {passage} from './passages.js'
import {castURL} from './cast.js'
import {prompts} from './coach.js';
import {dialogues,guidedReplies} from './conversation.js';
import {scopeBank} from './practice.js';
const arabic=new Set([...Object.values(prompts).flatMap(x=>Object.values(x).flat()),'أهلًا يا بطل، يلا نتعلم سوا','جرّب واحد من الردود المقترحة، وبعدها اسمع النطق.']);
const en=new Set([...dialogues.flatMap(x=>[x.question,x.reply,...x.options]),...Object.values(guidedReplies).flat()]);
const words=new Map();
export function approvedSpeech(input){
 if(!input||typeof input.text!=='string'||input.text.length>200)return null;
 const {text,language,grade,term}=input;
 if(language==='ar'&&(arabic.has(text)||castURL(text)))return {text,language};
 if(language!=='en')return null;
 if(en.has(text))return {text,language};
 if(!Number.isInteger(grade)||grade<1||grade>9||![1,2].includes(term))return null;
 if(term===1&&(TEXTS[grade]||[]).some(row=>phrases(row[2]).includes(text)))return {text,language};
 if(term===1&&text.length>50){
  for(let unit=1;unit<=6;unit++)for(let n=1;n<=6;n++){
   if(passage(grade,{unit,n})[0].script===text)return {text,language}
  }
 }
 const key=grade+'-'+term;if(!words.has(key))words.set(key,new Set(scopeBank(grade,term,0).flatMap(q=>[q.audio,q.word,q.answer]).filter(x=>typeof x==='string'&&/^[A-Za-z][A-Za-z '.?!,-]{0,199}$/.test(x))));
 return words.get(key).has(text)?{text,language}:null;
}
