let context;let enabled=()=>true;
export function setSoundPreference(fn){enabled=fn}
export const cues={tap:[430],correct:[523,659,784],wrong:[300,220],complete:[392,523,659,784],next:[390,520],retry:[340,280],toggle:[620],submit:[440,560],record:[490,650]};
export function effect(event='tap'){
 if(!enabled())return false;
 try{const AudioContext=window.AudioContext||window.webkitAudioContext;if(!AudioContext)return false;
  const ctx=context??(context=new AudioContext());if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  const notes=cues[event]||cues.tap;notes.forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.075;o.type=event==='wrong'?'triangle':'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.048,t+.009);g.gain.exponentialRampToValueAtTime(.001,t+.105);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.12)});return true;
 }catch{return false}
}
export function bindSoundControls(root){
 root.addEventListener('click',e=>{const b=e.target.closest?.('button,a,[role=button]');if(!b||b.disabled||b.id==='check'||b.matches?.('[data-speak],[data-guided-listen],[data-ai-speak]'))return;effect(b.matches?.('[data-ai-record]')?'record':b.type==='submit'?'submit':'tap')},true);
 root.addEventListener('change',e=>{if(e.target.matches?.('input[type=checkbox], select'))effect('toggle')},true);
}
