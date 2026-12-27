import './assets.js';
const p=new URLSearchParams(window.frameElement.dataset.query),grade=Number(p.get('grade')||9);
window.AMERGO_CLOUD={initial:{profile:p.has('onboard')?null:{name:'طالب الاختبار',grade,term:1},profiles:{},prefs:{sound:false,coachVoice:false,reduce:true}},save:()=>{},getToken:async()=>null,rank:async()=>({enabled:true,alias:'Explorer-123',leaders:[{alias:'Explorer-123',points:120}]}),setRank:async()=>({}),submitRank:async()=>{},logout:async()=>{}};
window.confirm=()=>true;
await import('./app.js');
window.qaReady=true;
