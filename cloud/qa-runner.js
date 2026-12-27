const $=s=>document.querySelector(s),out=$('#result'),container=$('#frames');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const sizes=[[320,568],[360,640],[375,667],[390,844],[414,896],[768,1024],[1024,768],[1366,900]];
const screens=['home','maze','units','learning','lesson','feedback','dictionary','review','progress','tutor','guided','profile','rank','edit','onboard'];
let busy=false;
async function create(width,height,grade,onboard=false){
 container.replaceChildren();const f=document.createElement('iframe');f.width=width;f.height=height;f.dataset.query='grade='+grade+(onboard?'&onboard':'');
 f.srcdoc='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><link rel="stylesheet" href="/styles.css"></head><body><div id="cloud-status" role="status"><span>تم حفظ تقدمك</span></div><div id="app"></div><div id="toast" role="status"></div><script type="module" src="/qa-fixture.js"><\/script></body></html>';
 container.append(f);for(let i=0;i<100&&!f.contentWindow.qaReady;i++)await wait(30);
 if(!f.contentWindow.qaReady)throw Error('Fixture did not load');
 await f.contentDocument.fonts.ready;return f;
}
const click=(f,sel)=>{const e=[...f.contentDocument.querySelectorAll(sel)].find(e=>e.getClientRects().length&&!e.disabled);if(!e)throw Error('Missing '+sel);e.click()};
async function route(f,screen){
 if(screen==='home'||screen==='onboard')return;
 if(screen==='maze')click(f,'.treasure');else if(['learning','lesson','feedback'].includes(screen)){click(f,'[data-learn="words"]');if(screen!=='learning')click(f,'[data-start="words"]');if(screen==='feedback'){click(f,'[data-answer]');click(f,'#check');}}
 else if(screen==='dictionary'){click(f,'[data-dictionary=""]');click(f,'[data-dict-word]');}
 else if(screen==='rank'){click(f,'[data-rank="open"]');await wait(20);}
 else{click(f,'[data-nav="'+(screen==='guided'?'tutor':screen==='edit'?'profile':screen)+'"]');if(screen==='guided')click(f,'[data-tutor-view=guided]');if(screen==='edit')click(f,'[data-nav=edit]');}
 await wait(18);
}
function audit(f,screen,grade){
 const d=f.contentDocument,w=d.documentElement.clientWidth,sw=d.documentElement.scrollWidth,win=f.contentWindow;
 const vis=e=>e.getClientRects().length&&win.getComputedStyle(e).visibility==='visible';
 const bad=[],short=[],over=[];
 for(const e of d.querySelectorAll('button:not(:disabled),input:not([type=checkbox]),select,textarea,summary,.panel,.track,.journey-node,.study-message,.lesson-actions,.mobile-nav,.brand,.go-hero-copy,.learn-card,.dictionary-dialog')){
  if(!vis(e))continue;const b=e.getBoundingClientRect();if(!b.width||!b.height)continue;
  const label=(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,45);
  if(b.left< -1||b.right>win.innerWidth+1)bad.push({label,cls:e.className,rect:[Math.round(b.left),Math.round(b.right)]});
  if(e.matches('button,summary')&&(b.height<36||b.width<32))short.push({label,w:Math.round(b.width),h:Math.round(b.height)});
  if(e.scrollWidth>e.clientWidth+3&&e.matches('button,.panel,.track,.journey-node,.learn-card,.go-hero-copy,.study-message'))over.push({label,cls:e.className,scroll:e.scrollWidth,client:e.clientWidth});
 }
 return {width:Number(f.width),contentWidth:w,height:f.height,grade,screen,scroll:sw,bad:bad.slice(0,6),over:over.slice(0,6),short:short.slice(0,6)};
}
async function run(){
 if(busy)return;busy=true;let results=[],failures=[];
 try{
 for(const [w,h] of sizes)for(const grade of [1,5,9]){
  const f=await create(w,h,grade);
  for(const screen of screens.filter(x=>x!=='onboard')){
   try{if(screen!=='home'){try{click(f,'[data-nav="home"]')}catch{}if(f.contentDocument.querySelector('.dictionary-dialog[open]')){click(f,'[data-dict-close]');await wait(30);}}await route(f,screen);results.push(audit(f,screen,grade))}
   catch(e){failures.push({w,grade,screen,error:e.message});break}
  }
  const onboard=await create(w,h,grade,true);results.push(audit(onboard,'onboard',grade));
  const bad=results.filter(r=>r.scroll>r.contentWidth+3||r.bad.length||r.over.length);
  out.textContent=JSON.stringify({state:'running',tested:results.length,issueCount:bad.length,failures},null,1);
 }
 const bad=results.filter(r=>r.scroll>r.contentWidth+3||r.bad.length||r.over.length);
 const small=results.filter(r=>r.short.length).map(r=>({width:r.width,grade:r.grade,screen:r.screen,short:r.short}));
 out.textContent=JSON.stringify({state:'complete',tested:results.length,issues:bad.slice(0,4),failures,smallTargets:small.filter(r=>r.width<=414).slice(0,3)},null,1);
 }catch(e){out.textContent='QA error '+e.message;}finally{busy=false}
}
$('#run').onclick=run;$('#reload').onclick=async()=>{if(busy)return;let width=Number($('#width').value),height=sizes.find(x=>x[0]===width)?.[1]||640,grade=Number($('#grade').value),screen=$('#screen').value;const f=await create(width,height,grade,screen==='onboard');await route(f,screen);out.textContent=JSON.stringify(audit(f,screen,grade),null,2)};

run();
