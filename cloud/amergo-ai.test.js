import test from 'node:test';
import assert from 'node:assert/strict';
import {handler as liveReply,liveReplyInput} from './api/live-reply.js';
import {handler as gradeAnswer,gradeInput} from './api/grade-answer.js';

const env={GROQ_API_KEY:'test-key',AMERGO_AI_ENABLED:'true'};
const clientFactory=()=>({
 auth:{getUser:async()=>({data:{user:{email_confirmed_at:'yes',is_anonymous:false}},error:null})},
 rpc:async()=>({data:true,error:null}),
});
const req=(body,auth=true)=>new Request('https://example.invalid/api/x',{method:'POST',
 headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer token'}:{})},
 body:JSON.stringify(body)});
const groq=(content)=>async()=>({ok:true,status:200,json:async()=>({choices:[{message:{content:JSON.stringify(content)}}]})});

test('live reply validates input, requires auth, and returns a responsive reply',async()=>{
 assert.equal(liveReplyInput({learnerText:'  '}),null);
 assert.equal(liveReplyInput({learnerText:'hi',history:[{role:'x',text:'hi'}]}),null);
 const denied=await liveReply(req({learnerText:'I like football.'},false),{env,clientFactory,fetcher:groq({})});
 assert.equal(denied.status,401);
 const ok=await liveReply(req({learnerText:'I like football.',history:[]}),
  {env,clientFactory,fetcher:groq({replyEn:'Football is fun! Who do you play with?',helperAr:'ابدأ بـ I play with…',correctionAr:''})});
 assert.equal(ok.status,200);
 const data=await ok.json();
 assert.equal(data.ok,true);
 assert.match(data.replyEn,/Football/);
});

test('free-answer grading validates input and clamps the score to max marks',async()=>{
 assert.equal(gradeInput({grade:10,questionAr:'ترجم',studentAnswer:'x',maxMarks:5}),null);
 assert.equal(gradeInput({grade:7,questionAr:'ترجم',studentAnswer:'',maxMarks:5}),null);
 const ok=await gradeAnswer(req({grade:7,questionAr:'ترجم الجملة',studentAnswer:'I go to school yesterday.',maxMarks:5}),
  {env,clientFactory,fetcher:groq({score:9,feedbackAr:'المحتوى واضح، لكن زمن الفعل يحتاج تصحيحًا.',correctedEn:'I went to school yesterday.'})});
 assert.equal(ok.status,200);
 const data=await ok.json();
 assert.equal(data.ok,true);
 assert.equal(data.score,5);
 assert.match(data.correctedEn,/went/);
});
