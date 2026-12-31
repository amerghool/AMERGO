import {unitCurriculum} from './curriculum-rules.js';

// Explicit, original question templates. Each rule is a coherent learning
// objective; its unit placement comes solely from the evidence registry.
// Each row is [sentence with blank, answer, distractor, distractor, optional cue].
const rules={
 'be':['Verb to be','نستخدم am مع I، وis مع he/she/it، وare مع you/we/they.',[
 ['I ___ at school.','am','is','are'],['She ___ my friend.','is','am','are'],['We ___ ready.','are','is','am'],['The bag ___ blue.','is','am','are'],['You ___ kind.','are','am','is'],['They ___ happy.','are','is','am']]],
 'present-affirm':['Present simple — affirmative','نستخدم المضارع البسيط للعادات والحقائق؛ يضاف s أو es للفعل مع he/she/it.',[
 ['Mariam ___ to school every day.','walks','walk','walking','walk'],['We ___ books every week.','read','reads','reading','read'],['My brother ___ TV after lunch.','watches','watch','watching','watch'],['They ___ football on Fridays.','play','plays','playing','play'],['He ___ his teeth every morning.','brushes','brush','brushing','brush'],['I ___ my room every day.','tidy','tidies','tidying','tidy']]],
 'present-full':['Present simple','نستخدم المضارع البسيط للعادات. نضيف s أو es مع المفرد؛ وبعد do/does وdo not/does not نستخدم أصل الفعل.',[
 ['Nour ___ her plants every morning.','waters','water','watering','water'],['My friends ___ the bus at seven.','take','takes','taking','take'],['___ your sister read every evening?','Does','Do','Is'],['___ you help at home?','Do','Does','Are'],['He does not ___ coffee.','drink','drinks','drinking','drink'],['I ___ not play tennis on Sundays.','do','does','am'],['The shop ___ at nine every day.','opens','open','opening','open'],['Does Ali ___ near here?','live','lives','living','live']]],
 'possessive':['Possessive adjectives','صفة الملكية تسبق الاسم، وتدل على صاحبه: my, your, his, her, its, our, their.',[
 ['I have a pencil. This is ___ pencil.','my','his','their'],['Mona has a bike. That is ___ bike.','her','his','our'],['Ali has a cat. It is ___ cat.','his','her','your'],['We have a classroom. This is ___ classroom.','our','their','my'],['The boys have bags. These are ___ bags.','their','our','her'],['You have a book. Is this ___ book?','your','my','his']]],
 'place':['Prepositions of place','in داخل، on على سطح، under أسفل، next to بجوار، between بين شيئين.',[
 ['The ball is ___ the box. (داخل)','in','on','under'],['The cup is ___ the table. (فوق سطح)','on','under','in'],['The dog is ___ the chair. (أسفل)','under','in','on'],['The school is ___ the library and the park. (بين)','between','under','in'],['The pen is ___ the book. (بجوار)','next to','under','in'],['The shoes are ___ the bed. (أسفل)','under','on','between']]],
 'past-regular':['Past simple — regular verbs','للحدث المنتهي في الماضي، نضيف ed أو d للأفعال المنتظمة، وقد تتغير y إلى i في بعض الأفعال.',[
 ['Yesterday, I ___ my room.','cleaned','clean','cleans','clean'],['We ___ a film last night.','watched','watch','watches','watch'],['She ___ her grandmother yesterday.','visited','visit','visits','visit'],['Dad ___ the door an hour ago.','opened','open','opens','open'],['They ___ in the park last Friday.','played','play','plays','play'],['I ___ my friend yesterday.','helped','help','helps','help']]],
 'past-irregular':['Past simple — irregular verbs','بعض الأفعال لها صورة ماضية مختلفة نحفظها، مثل go → went وeat → ate.',[
 ['Yesterday, I ___ to the library.','went','go','goes','go'],['We ___ lunch at noon yesterday.','ate','eat','eats','eat'],['He ___ a book last night.','read','reads','reading','read'],['She ___ a picture yesterday.','drew','draw','draws','draw'],['They ___ a bird this morning.','saw','see','sees','see'],['I ___ my keys yesterday.','found','find','finds','find']]],
 'past-full':['Past simple','للأحداث المنتهية نستخدم الماضي. وفي السؤال والنفي يأتي أصل الفعل بعد did أو did not.',[
 ['Last Monday, we ___ the museum.','visited','visit','visits','visit'],['Mazen ___ a sandwich yesterday.','ate','eat','eats','eat'],['Did you ___ the match yesterday?','watch','watched','watches','watch'],['I did not ___ my keys last night.','find','found','finds','find'],['___ they arrive on time yesterday?','Did','Do','Does'],['She ___ the letter last week.','wrote','write','writes','write'],['The children ___ at home yesterday.','were','was','are'],['I ___ at the library yesterday.','was','were','am']]],
 'continuous':['Present continuous','لما يحدث الآن نستخدم am/is/are + verb-ing. للنفي نضيف not، وللسؤال نقدّم am/is/are على الفاعل.',[
 ['Look! The cat ___ sleeping.','is','am','are'],['I ___ reading now.','am','is','are'],['Listen! They ___ singing.','are','am','is'],['She is ___ a picture now.','drawing','draw','draws','draw'],['We are ___ lunch now.','eating','eat','eats','eat'],['The boys are ___ in the garden now.','running','run','runs','run'],['___ you listening now?','Are','Is','Am'],['___ she cooking now?','Is','Are','Am'],['He is not ___ now.','sleeping','sleep','sleeps','sleep'],['We are not ___ outside now.','playing','play','plays','play']]],
 'countability':['Countable and uncountable nouns','الاسم المعدود يقبل العدد والجمع؛ غير المعدود مثل water وrice لا نضع قبله a/an أو عددًا مباشرة.',[
 ['I have two ___.','apples','apple','water'],['There is a lot of ___ in the glass.','water','waters','a water'],['One book, three ___.','books','book','rice'],['We bought a bag of ___.','rice','rices','a rice'],['There are five ___ on the plate.','eggs','egg','milk'],['Can I have a glass of ___?','milk','milks','a milk']]],
 'some-any':['Some and any','نستخدم some عادة في الإثبات وany عادة في النفي والأسئلة العادية.',[
 ['We have ___ apples. (جملة إثبات)','some','any','a'],['There is not ___ juice left.','any','some','an'],['Are there ___ chairs in the room?','any','a','an'],['I bought ___ bread. (جملة إثبات)','some','any','an'],['They do not have ___ pens.','any','some','a'],['There are ___ oranges. (جملة إثبات)','some','any','a']]],
 'time-prepositions':['Prepositions of time','at مع وقت الساعة، on مع الأيام والتواريخ، in مع الشهور والسنوات وأجزاء اليوم.',[
 ['Class begins ___ eight o’clock.','at','on','in'],['We have art ___ Tuesday.','on','at','in'],['My birthday is ___ May.','in','on','at'],['I read ___ the evening.','in','at','on'],['The trip is ___ 10 June.','on','at','in'],['We moved here ___ 2022.','in','on','at']]],
 'comparatives':['Comparative adjectives','للمقارنة بين شيئين: adjective-er + than أو more + صفة طويلة + than؛ good → better، bad → worse، little → less، much/many → more. ويمكن استخدام less + صفة طويلة للتعبير عن الأقل.',[
 ['A train is ___ than a bicycle.','faster','fast','more fast','fast'],['This bag is ___ than that one.','heavier','heavy','more heavy','heavy'],['The blue dress is ___ than the red one.','more expensive','expensiver','expensive','expensive'],['My new mark is ___ than my last mark.','better','good','gooder','good'],['This path is ___ than the old path.','shorter','short','more short','short'],['This chair is ___ than that one.','more comfortable','comfortabler','comfortable','comfortable'],['My score was ___ than last time. (bad)','worse','badder','bad','bad'],['We have ___ water than yesterday. (little)','less','littler','little','little'],['The small box is ___ expensive than the big box. (أقل تكلفة)','less','most','many']]],
 'can':['Can and can’t','can للقدرة، وcan’t لعدم القدرة. يأتي بعدهما أصل الفعل.',[
 ['A fish can ___ in water.','swim','swims','swimming','swim'],['A baby cannot ___ a car.','drive','drives','driving','drive'],['Can you ___ a bike?','ride','rides','riding','ride'],['Birds can ___ in the sky.','fly','flies','flying','fly'],['I can ___ my name.','write','writes','writing','write'],['She cannot ___ this heavy box alone.','lift','lifts','lifting','lift']]],
 'able-to':['Be able to','نعبر عن القدرة باستخدام am/is/are able to ثم أصل الفعل.',[
 ['I ___ able to ride a bike.','am','is','are'],['He ___ able to solve the puzzle.','is','am','are'],['They ___ able to help us.','are','is','am'],['She is able to ___ the song.','sing','sings','singing','sing'],['We are able to ___ the work.','finish','finishes','finishing','finish'],['My brother is able to ___ English.','speak','speaks','speaking','speak']]],
 'must':['Must and mustn’t','must للإلزام، وmustn’t للمنع. يأتي بعدهما أصل الفعل.',[
 ['It is forbidden: You ___ touch the wet paint.','mustn’t','must','are'],['It is a rule: You ___ wear your seat belt.','must','mustn’t','is'],['You must ___ your school ID.','bring','brings','bringing','bring'],['You must not ___ in the library.','shout','shouts','shouting','shout'],['The sign says no entry. We ___ enter.','mustn’t','must','are'],['Students must ___ the safety rules.','follow','follows','following','follow']]],
 'should':['Should and shouldn’t','should للنصيحة وshouldn’t للنصيحة بعدم فعل شيء؛ بعدهما أصل الفعل.',[
 ['You are tired. You should ___ a break.','take','takes','taking','take'],['You shouldn’t ___ too much noise.','make','makes','making','make'],['My advice: You ___ ask for help.','should','shouldn’t','are'],['My advice: You ___ ignore your toothache.','shouldn’t','should','is'],['We should ___ carefully.','listen','listens','listening','listen'],['He should not ___ his friends.','interrupt','interrupts','interrupting','interrupt']]],
 'frequency':['Adverbs of frequency','ظرف التكرار يأتي غالبًا قبل الفعل الرئيسي وبعد فعل be. always دائمًا، usually عادة، often غالبًا، sometimes أحيانًا، rarely نادرًا، never أبدًا.',[
 ['I ___ walk to school. (دائمًا)','always','never','sometimes'],['She ___ eats breakfast. (أبدًا لا)','never','always','usually'],['They ___ play chess. (أحيانًا)','sometimes','never','always'],['My brother is ___ late. (أبدًا لا)','never','sometimes','always'],['I ___ finish my work before dinner. (عادةً)','usually','never','always'],['She is ___ cheerful. (دائمًا)','always','never','sometimes'],['We ___ visit our aunt. (غالبًا)','often','never','rarely'],['He ___ eats sweets. (نادرًا)','rarely','always','usually']]],
 'conditional-1':['First conditional','في الشرط الأول: If + present simple، ثم will + أصل الفعل للتعبير عن نتيجة مستقبلية ممكنة.',[
 ['If it rains, we ___ stay inside.','will','are','did'],['If you ___ early, you will catch the bus.','leave','left','leaving','leave'],['If she practises, she will ___ better.','play','plays','playing','play'],['If the shop ___ open, I will buy milk.','is','was','were'],['If we finish now, we ___ have time for a game.','will','did','are'],['If he ___ enough money, he will buy a ticket.','has','had','having','have']]],
 'going-to':['Be going to','للتعبير عن خطة مستقبلية: am/is/are going to + أصل الفعل.',[
 ['I ___ going to visit my uncle tomorrow.','am','is','are'],['We ___ going to cook dinner tonight.','are','am','is'],['She is going to ___ a new bag.','buy','buys','buying','buy'],['Ali ___ going to join the club.','is','am','are'],['They are going to ___ the room.','paint','paints','painting','paint'],['Are you going to ___ your friend?','call','calls','calling','call']]],
 'perfect':['Present perfect','has/have + التصريف الثالث للتجربة أو الحدث المرتبط بالحاضر؛ النفي has not/have not.',[
 ['I have just ___ my homework.','finished','finish','finishing','finish'],['She ___ already packed her bag.','has','have','is'],['They have never ___ that film.','seen','saw','see','see'],['He has not ___ his lunch yet.','eaten','ate','eat','eat'],['___ you ever visited Aswan?','Have','Has','Are'],['We ___ lived here for ten years.','have','has','are']]],
 'perfect-passive':['Present perfect passive','has/have + been + التصريف الثالث عندما يكون المفعول هو محور الجملة.',[
 ['The windows have been ___ already.','cleaned','clean','cleaning','clean'],['The report has ___ completed.','been','be','being'],['The missing keys ___ been found.','have','has','are'],['The bridge has been ___ recently.','repaired','repair','repairing','repair'],['The invitations have been ___ to everyone.','sent','send','sending','send'],['The problem ___ been solved.','has','have','is']]],
 'since-for':['Since and for','since مع نقطة بداية، وfor مع مدة زمنية.',[
 ['I have studied French ___ two years.','for','since','at'],['He has lived here ___ 2021.','since','for','at'],['We have known them ___ a long time.','for','since','on'],['She has worked here ___ July.','since','for','on'],['I have waited ___ ten minutes.','for','since','at'],['They have been friends ___ childhood.','since','for','at']]],
 'conditional-3':['Third conditional','نتخيل ماضيًا لم يحدث: If + had + التصريف الثالث، ثم would have + التصريف الثالث.',[
 ['If I had heard the alarm, I would have ___ earlier.','woken','woke','wake','wake'],['If she ___ studied, she would have passed.','had','has','have'],['If they had booked ahead, they ___ have found seats.','would','will','are'],['If he had ___ the map, he would not have got lost.','read','reads','reading','read'],['We would have ___ the train if we had left earlier.','caught','catch','catching','catch'],['If it had rained, we would ___ stayed indoors.','have','has','had']]],
 'future-passive':['Future passive','للمبني للمجهول في المستقبل: will be + التصريف الثالث.',[
 ['The new library will be ___ next year.','opened','open','opening','open'],['The results will ___ announced tomorrow.','be','been','being'],['The chairs will be ___ before the meeting.','arranged','arrange','arranging','arrange'],['The documents will be ___ next week.','sent','send','sending','send'],['The school hall will be ___ this summer.','painted','paint','painting','paint'],['The package ___ be delivered tomorrow.','will','is','has']]],
 'will':['Will + base verb','بعد will نستخدم أصل الفعل للتعبير عن المستقبل.',[
 ['I will ___ you later.','call','calls','called','call'],['They will ___ the project tomorrow.','start','starts','started','start'],['We will ___ a new plan next week.','make','makes','made','make'],['She will ___ the results soon.','check','checks','checked','check'],['He will ___ the door for you.','open','opens','opened','open'],['The team will ___ here at noon.','arrive','arrives','arrived','arrive']]],
 'contrast':['Although and but','although تقدم فكرة تخالف المتوقع؛ but تربط فكرتين متعارضتين.',[
 ['___ it was raining, we enjoyed the picnic.','Although','Because','So'],['The game was difficult, ___ we finished it.','but','because','so'],['___ she was nervous, she gave a great talk.','Although','Because','So'],['He is young, ___ he is very responsible.','but','because','so'],['___ the room was small, it felt comfortable.','Although','Because','So'],['I tried hard, ___ I did not win.','but','because','so']]],
 'imperative':['Imperatives','الأمر يبدأ بأصل الفعل؛ النهي يبدأ بـ Do not أو Don’t + أصل الفعل.',[
 ['___ the instructions carefully.','Read','Reads','Reading','read'],['Do not ___ the wires.','touch','touches','touching','touch'],['___ quiet during the test.','Be','Is','Are'],['___ your ideas on paper.','Write','Writes','Writing','write'],['Do not ___ your notes.','forget','forgets','forgetting','forget'],['___ the button to start.','Press','Presses','Pressing','press']]],
 'sequence':['Sequence words','First للبداية، Next للخطوة التالية، Finally للخطوة الأخيرة.',[
 ['___, wash your hands. (الخطوة الأولى)','First','Finally','Next'],['___, add the flour. (الخطوة التالية)','Next','First','Finally'],['___, serve the meal. (الخطوة الأخيرة)','Finally','First','Next'],['___, choose a topic. (البداية)','First','Next','Finally'],['___, collect your materials. (الخطوة التالية)','Next','Finally','First'],['___, present your finished project. (النهاية)','Finally','First','Next']]],
 'reported':['Reported speech','بعد فعل القول في الماضي، غالبًا نرجع الزمن خطوة، ونغير مؤشرات الزمن حسب السياق؛ said that وtold + شخص.',[
 ['“I am ready.” Lina said that she ___ ready.','was','are','were'],['“I will call.” He said that he ___ call.','would','will','had'],['“I can swim.” She said that she ___ swim.','could','can','has'],['He ___ me that he was tired.','told','said','says'],['“I am working.” He said that he ___ working.','was','is','were'],['“I will come tomorrow.” She said she would come the ___ day.','following','yesterday','last']]]
};
export function ruleInformation(id){
 const r=rules[id];
 return r?{id,title:r[0],explanation:r[1],example:r[2][0][0].replace('___',r[2][0][1])}:null;
}
export function unitGrammar(grade,term,unit){
 const curriculum=unitCurriculum(grade,term,unit);
 return (curriculum?.ruleIds||[]).map(id=>ruleInformation(id));
}
export function generatedGrammar(grade,unit,term=1){
 const curriculum=unitCurriculum(grade,term,unit);
 if(!curriculum||!curriculum.ruleIds.length)return [];
 // Always three choices; we never convert semantic-choice questions
 // into uncued open blanks with multiple acceptable answers.
 return curriculum.ruleIds.flatMap(ruleId=>{
  const [title,explanation,rows]=rules[ruleId];
  return rows.map(([word,answer,wrong1,wrong2,cue],i)=>({
   id:`moasser-v1-g${grade}-t${term}-u${unit}-${ruleId}-${i+1}`,
   grade,term,unit,track:'grammar',ruleId,source:curriculum.source,
   scope:'unit',teacherApproved:false,
   level:0,type:'choice',prompt:'اختر الإجابة الصحيحة',word:word.replace(/’/g,"'"),
   answer:answer.replace(/’/g,"'"),options:[answer,wrong1,wrong2].map(s=>s.replace(/’/g,"'")),
   cue:cue||null,explanation:word.replace('___',answer)+' · '+explanation,audio:null,ruleTitle:title
  }));
 });
}
export function grammarBankCounts(){
 let total=0;for(let grade=1;grade<=9;grade++)for(let unit=1;unit<=6;unit++)total+=generatedGrammar(grade,unit).length;
 return {generatedGrammar:total};
}
