export const dialogues=[
 {id:'hello',title:'التعارف',question:'Hello! How are you?',hint:'اختار أو اكتب ردًا مناسبًا بالإنجليزية.',options:['I am fine.','I am great.','I am tired.'],reply:'Nice to meet you!'},
 {id:'school',title:'في المدرسة',question:'What is your favourite subject?',hint:'اختر مادة دراسية.',options:['English.','Maths.','Science.'],reply:'Great choice! Keep learning.'},
 {id:'food',title:'في المطعم',question:'What would you like to eat?',hint:'اطلب طعامًا بأدب.',options:['I would like an apple.','I would like some rice.','I would like a sandwich.'],reply:'Of course. Enjoy your meal!'},
 {id:'grammar',title:'نتكلم صح',question:'What did you do yesterday?',hint:'اختار أو اكتب جملة بالماضي البسيط.',options:['I played football.','I read a book.','I visited my friend.'],reply:'Well done! You used the past simple.'}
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
export function guidedOptions(id,option){const d=dialogues.find(x=>x.id===id);return d&&Number.isInteger(option)&&option>=0&&option<d.options.length?guidedReplies[id]:null}
