import {systemVoicePlaying} from './system-voice.js';
let context;let enabled=()=>true;let level=()=>.75;
export function setSoundPreference(fn,volume=()=>.75){enabled=fn;level=volume}
export const cues={tap:[430],correct:[523,659,784,1047],wrong:[310,225,165],complete:[392,523,659,784,1047],next:[390,520],retry:[340,280],toggle:[620],submit:[440,560],record:[490,650]};
export function effect(event='tap'){
 if(!enabled())return false;
 try{const AudioContext=window.AudioContext||window.webkitAudioContext;if(!AudioContext)return false;
  const ctx=context??(context=new AudioContext());if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  const notes=cues[event]||cues.tap;const strength=({correct:.17,complete:.16,wrong:.09,tap:.027,toggle:.04,submit:.044}[event]||.045)*Math.min(1,Math.max(0,Number(level())||0))*(systemVoicePlaying()?.18:1);if(strength<=0)return false;notes.forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.075;o.type=event==='wrong'?'triangle':'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0011,strength),t+.009);g.gain.exponentialRampToValueAtTime(.001,t+.105);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.12)});return true;
 }catch{return false}
}
export function bindSoundControls(root){
 root.addEventListener('click',e=>{const b=e.target.closest?.('button,a,[role=button]');if(!b||b.disabled||b.id==='check'||b.matches?.('[data-speak],[data-guided-listen],[data-ai-speak]'))return;effect(b.matches?.('[data-ai-record]')?'record':b.type==='submit'?'submit':'tap')},true);
 root.addEventListener('change',e=>{if(e.target.matches?.('input[type=checkbox], select'))effect('toggle')},true);
}
