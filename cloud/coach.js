export const prompts={
 little:{start:['يلا يا بطل! خطوة صغيرة تعمل فرق كبير.','أميرو معاك، ركّز وهتعملها!','جاهز للمغامرة؟'],correct:['يا سلام! نجمة في السما!','عاش يا بطل!','جامد! جوجو بيصفّق لك.'],wrong:['ولا يهمك، الغلط بيدرّب المخ!','هنرجع لها تاني، إنت تقدر.','بالراحة يا بطل، المحاولة الجاية أحلى.'],done:['برافو! إنت كسبت التحدي.','يا سلام على الإصرار!']},
 older:{start:['يلا ننجز، الإنجليزي مش بعبع!','واحدة واحدة... اللي يمشي يوصل.','خليك مركز، الحبة بتعمل قبة.'],correct:['الله ينور! كده الكلام.','عاش! أهو الإنجليزي طلع سهل.','تمام يا نجم، من جد وجد.'],wrong:['اللي يتعلم لازم يجرب. هنرجع لها في الآخر.','مش آخر الدنيا، نعيدها ونظبطها.','العجلة من الشيطان... خُد وقتك.'],done:['عاش! التعب جاب نتيجة.','من جد وجد، وإنت جدّيت!']}
};

export const recordedPhrases={"start":["يلا يا بطل، مغامرة جديدة!","ورّيني شطارتك!","جاهز؟ يلا نبدأ!","النهاردة هنكسر الدنيا!","واحدة واحدة، هنوصل!","أميرو معاك خطوة بخطوة."],"correct":["عاش يا نجم!","الله ينور عليك!","إيه الجمال ده!","أيوه كده، برافو!","يا سلام على الشطارة!","جامد! دي إجابة في الجون!"],"wrong":["ولا يهمك، جرّب تاني.","خُد نفسك، إنت قدّها.","الغلط بداية التعلّم.","مش مشكلة، هنظبطها سوا.","قربت أهو، ركّز بس.","كل محاولة بتقوّيك."],"done":["برافو! خلّصت التحدي!","يا سلام على الإنجاز!","شغل عالي يا نجم!","تعبك جاب نتيجة!","الله عليك، كمّل بنفس الروح!","كده إنت عديت المرحلة بجدارة!"]};
for(const band of Object.values(prompts))for(const [event,lines] of Object.entries(recordedPhrases))band[event].push(...lines.filter(x=>!band[event].includes(x)));
prompts.little.correct.push('نجمة جديدة في رصيدك!','يا سلام، جوجو فرحان بيك!','شاطر! دي خطوة جديدة!');
prompts.little.wrong.push('أميرو واثق فيك، جرّب تاني!','هنحل اللغز سوا!','مش لازم تكسب من أول مرة.');
prompts.older.correct.push('التركيز ده هو المطلوب!','مستواك بيطلع درجة درجة.','كده المعلومة ثبتت!','شغل محترم، كمّل!');
prompts.older.wrong.push('ارجع للقاعدة وراجعها بالراحة.','اللي يغلط ويتعلم هو اللي بيتقدم.','خلي المحاولة دي درس للمرة الجاية.');
const bags=new Map(),last=new Map();
export function encouragement(grade,event,index,suggested,recorded=false){
 const band=grade<=3?'little':'older',key=band+':'+event+(recorded?':recorded':''),list=recorded?(recordedPhrases[event]||recordedPhrases.start):(prompts[band][event]||prompts.older.start);
 if(Number.isInteger(index))return list[Math.abs(index)%list.length];
 let bag=bags.get(key);if(!bag?.length){bag=[...list];for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}if(bag.length>1&&bag[0]===last.get(key))[bag[0],bag[1]]=[bag[1],bag[0]];bags.set(key,bag)}
 const i=bag.indexOf(suggested),choice=bag.splice(i>=0&&suggested!==last.get(key)?i:0,1)[0];last.set(key,choice);return choice;
}
