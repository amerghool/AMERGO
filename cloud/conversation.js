export const dialogues=[
 {id:'hello',title:'التعارف',question:'Hello! How are you?',hint:'اختار أو اكتب ردًا مناسبًا بالإنجليزية.',options:['I am fine.','I am great.','I am tired.'],reply:'Nice to meet you!'},
 {id:'school',title:'في المدرسة',question:'What is your favourite subject?',hint:'اختر مادة دراسية.',options:['English.','Maths.','Science.'],reply:'Great choice! Keep learning.'},
 {id:'food',title:'في المطعم',question:'What would you like to eat?',hint:'اطلب طعامًا بأدب.',options:['I would like an apple.','I would like some rice.','I would like a sandwich.'],reply:'Of course. Enjoy your meal!'},
 {id:'grammar',title:'نتكلم صح',question:'What did you do yesterday?',hint:'اختار أو اكتب جملة بالماضي البسيط.',options:['I played football.','I read a book.','I visited my friend.'],reply:'Well done! You used the past simple.'},
 {id:'future',minGrade:7,title:'خطط المستقبل',question:'What are you going to do next weekend?',hint:'استخدم going to للتعبير عن خطة.',options:['I am going to study English.','I am going to visit a museum.','I am going to play basketball.'],reply:'Excellent! That sounds like a good plan.'},
 {id:'technology',minGrade:7,title:'التكنولوجيا',question:'How do you use technology to learn?',hint:'تحدث عن طريقة استخدام التكنولوجيا.',options:['I watch educational videos.','I read online articles.','I practise English online.'],reply:'Great! Technology can help us learn.'},
 {id:'environment',minGrade:7,title:'البيئة',question:'What should we do to protect the environment?',hint:'استخدم should لتقديم نصيحة.',options:['We should recycle paper.','We should save water.','We should plant trees.'],reply:'Good advice! Small actions make a difference.'},
 {id:'opinion',minGrade:7,title:'عبّر عن رأيك',question:'Do you prefer reading or watching films?',hint:'عبّر عن رأيك واذكر السبب.',options:['I prefer reading because it is relaxing.','I prefer films because they are exciting.','I like both because I learn new things.'],reply:'Well explained! Giving a reason makes your answer stronger.'},
 {id:'directions',minGrade:7,title:'السؤال عن الاتجاهات',question:'Excuse me, how can I get to the library?',hint:'استخدم تعبيرات الاتجاهات.',options:['Go straight and turn left.','Turn right at the corner.','It is next to the school.'],reply:'Thank you! Those directions are clear.'}

];
const norm=s=>String(s).toLowerCase().trim().replace(/[.!?]+$/,'').replace(/\s+/g,' ');
export function replyTo(id,answer){
 const d=dialogues.find(x=>x.id===id);if(!d)return null;
 return d.options.some(x=>norm(x)===norm(answer))?{ok:true,text:d.reply}:{ok:false,text:'جرّب واحد من الردود المقترحة، وبعدها اسمع النطق.'};
}
export const guidedReplies={
 hello:['Nice to meet you!','That is a great way to answer in English.','Thanks for telling me. Have a lovely day!'],
 school:['Great choice! Keep learning.','Wonderful! Learning new things is fun.','That subject sounds interesting.'],
 food:['Of course. Enjoy your meal!','Certainly! That sounds delicious.','Here you are. Enjoy!'],
 grammar:['Well done! You used the past simple.','That is a good past simple sentence.','Excellent! You described yesterday.']
};
for(const d of dialogues)if(!guidedReplies[d.id])guidedReplies[d.id]=[d.reply,'Well done! Your English is clear.','Nice work! Keep practising.'];
export const dialoguesFor=grade=>dialogues.filter(d=>!d.minGrade||grade>=d.minGrade);
export function guidedOptions(id,option){const d=dialogues.find(x=>x.id===id);return d&&Number.isInteger(option)&&option>=0&&option<d.options.length?guidedReplies[id]:null}
