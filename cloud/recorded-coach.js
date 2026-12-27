import duo from './coach-audio/duo.json' with {type:'json'};
export const duoLines=Object.keys(duo);
import cheers from './coach-audio/friends.json' with {type:'json'};
export const cheersList=[...Object.keys(cheers),duoLines[1]];
import maze from './coach-audio/maze.json' with {type:'json'};
// Licensed character speech generated once in ElevenLabs; bundled clips, no runtime provider calls.
import start1 from './coach-audio/start-1.json' with {type:'json'};
import start2 from './coach-audio/start-2.json' with {type:'json'};
import correct1 from './coach-audio/correct-1.json' with {type:'json'};
import correct2 from './coach-audio/correct-2.json' with {type:'json'};
import wrong1 from './coach-audio/wrong-1.json' with {type:'json'};
import wrong2 from './coach-audio/wrong-2.json' with {type:'json'};
import done1 from './coach-audio/done-1.json' with {type:'json'};
import done2 from './coach-audio/done-2.json' with {type:'json'};
const take1={...start1,...correct1,...wrong1,...done1};
const take2={...start2,...correct2,...wrong2,...done2};
const lastTake=new Map();
export const recordedTexts=Object.keys(take1);
export function recordedClip(text,pal=null){
 if(Object.hasOwn(duo,text))return 'data:audio/mpeg;base64,'+duo[text];
 if(Object.hasOwn(cheers,text))return "data:audio/mpeg;base64,"+cheers[text];
 const path=text==="برافو! اختار طريقك.";if(!path&&!Object.hasOwn(take1,text))return null;
 const n=Number.isInteger(pal)?pal%2:lastTake.has(text)?1-lastTake.get(text):Math.random()<.5?0:1;
 lastTake.set(text,n);
 return 'data:audio/mpeg;base64,'+(path?maze[n]:n===0?take1[text]:take2[text]||take1[text]);
}
