export const emptyState=()=>({profile:null,profiles:{},prefs:{sound:true,reduce:false}});
export function validState(s){
 return !!s && typeof s==='object' && !Array.isArray(s) && s.profiles && typeof s.profiles==='object' && !Array.isArray(s.profiles) && s.prefs && typeof s.prefs.sound==='boolean' && typeof s.prefs.reduce==='boolean' && (s.profile===null || (typeof s.profile?.name==='string' && s.profile.name.length<=24 && Number.isInteger(s.profile.grade) && s.profile.grade>=1 && s.profile.grade<=9 && [1,2].includes(s.profile.term) && [5,10,15].includes(s.profile.goal)));
}
// Single queued writer. Every update has an expected revision; conflicts never overwrite remote data.
export function makeSync({revision,write,onStatus}){
 let pending=null,active=null,blocked=false;
 async function run(){
  while(pending&&!blocked){
   const current=pending;pending=null;onStatus('saving');
   try{
    const next=await write(current,revision);
    if(next===null){pending=pending??current;blocked=true;onStatus('conflict');return false}
    revision=next;
   }catch{pending=pending??current;onStatus('error');return false}
  }
  if(!blocked)onStatus('saved');return !blocked&&!pending;
 }
 function flush(){
  if(!active)active=run().finally(()=>{active=null});
  return active;
 }
 return {save(s){pending=JSON.parse(JSON.stringify(s));return flush()},flush,hasPending:()=>!!pending||!!active,blocked:()=>blocked};
}
