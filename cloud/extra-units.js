// Original supplementary drills, not copied Ministry exercises.
// Each row: vocabulary, verbs, and three context-based grammar questions.
// Correction explanation: name the rule behind the answer, then show
// the completed sentence. Never just repeat the answer.
function explain(word,answer){
 const done=word.replace('___',answer);
 const w=word.toLowerCase(),a=String(answer).toLowerCase();
 let rule='';
 if(/\bdoes not\b/.test(a))rule='مع he/she/it في النفي نستخدم does not وبعدها الفعل الأساسي.';
 else if(/\bdid not\b/.test(a))rule='نفي الماضي: did not وبعدها الفعل الأساسي.';
 else if(/\bmust not\b/.test(a))rule='must not للمنع ويليها الفعل الأساسي.';
 else if(/\bshould not\b/.test(a))rule='should not للنصيحة بعدم الفعل ويليها الفعل الأساسي.';
 else if(/\bwill\b/.test(a))rule='will + فعل أساسي للمستقبل.';
 else if(/\bwould\b/.test(a))rule='في الشرط الثاني أو الكلام المنقول نستخدم would + فعل أساسي.';
 else if(/\b(am|is|are) \w+ing\b/.test(a))rule='المضارع المستمر: am/is/are + فعل + ing لحدث يحدث الآن.';
 else if(/\b(was|were) \w+ing\b/.test(a))rule='الماضي المستمر: was/were + فعل + ing.';
 else if(/\b(is|are|was|were) \w+(ed|en)\b/.test(a))rule='المبني للمجهول: verb to be + التصريف الثالث.';
 else if(a==='am')rule='مع I نستخدم am.';
 else if(a==='is')rule='مع المفرد نستخدم is.';
 else if(a==='are')rule='مع الجمع أو you نستخدم are.';
 else if(['my','your','his','her','our','their','its'].includes(a))rule='قبل الاسم نستخدم صفة الملكية '+answer+'.';
 else if(a==='a')rule='قبل صوت ساكن نستخدم a.';
 else if(a==='an')rule='قبل صوت متحرك نستخدم an.';
 else if(/than/.test(w))rule='المقارنة بين اثنين: صفة + er + than.';
 else if(/\bthe ___/.test(w)&&/(est|most)/.test(a))rule='المقارنة مع الكل: the + صفة + est.';
 else if(/yesterday|last |ago/.test(w))rule='كلمة تدل على الماضي، فنستخدم التصريف الثاني للفعل.';
 else if(/___/.test(word)&&word.trim().startsWith('___')&&/^[A-Z]/.test(answer)&&!['This','That','Who','What','How','First','Next','Although','Identify','Raise','Do'].includes(answer))rule='الأمر يبدأ بالفعل الأساسي.';
 else if(/\b(can|could|should|must|will) ___/.test(w))rule='بعد can/should/must/will يأتي الفعل الأساسي بدون إضافات.';
 else if(/\bto ___/.test(w))rule='بعد to يأتي الفعل الأساسي.';
 else if(/(every day|every morning|every week|on fridays|usually)/.test(w))rule='عادة متكررة بالمضارع البسيط، ونضيف s مع المفرد.';
 else if(/\bthere ___/.test(w))rule='there is للمفرد وthere are للجمع.';
 return (rule?rule+' ':'')+'الجملة الصحيحة: '+done;
}
const row=(words,verbs,grammar)=>({
 words:words.split('|').map(x=>x.split('~')),
 verbs:verbs.split('|').map(x=>x.split('~')),
 grammar:grammar.map(([word,answer,...wrong])=>[word,answer,[answer,...wrong],explain(word,answer)])
});
export const extraPacks=[
 // Grade 1
 [
 row('red~أحمر|circle~دائرة|green~أخضر','draw~يرسم|color~يلوّن|count~يعدّ',[['It ___ red.','is','am','are'],['This is ___ circle.','a','an','two'],['Two ___.','circles','circle','red']]),
 row('mother~أم|father~أب|sister~أخت','love~يحب|hug~يعانق|help~يساعد',[['This is ___ mother.','my','I','me'],['I ___ my family.','love','loves','loving'],['He ___ my brother.','is','am','are']]),
 row('eye~عين|ear~أذن|hand~يد','see~يرى|hear~يسمع|touch~يلمس',[['I can ___ with my eyes.','see','sees','seeing'],['I ___ two hands.','have','has','am'],['She ___ two hands.','has','have','am']]),
 row('cow~بقرة|duck~بطة|goat~ماعز','feed~يطعم|run~يجري|swim~يسبح',[['The duck ___ in the pond.','swims','swim','swimming'],['Cows ___ grass.','eat','eats','eating'],['The goat ___ grass every day.','eats','eat','eating']]),
 row('cat~قطة|bird~طائر|rabbit~أرنب','jump~يقفز|fly~يطير|eat~يأكل',[['A bird can ___.','fly','flies','flying'],['A fish cannot ___.','fly','flies','flying'],['A cat can ___.','jump','jumps','jumping']])
 ],
 // Grade 2
 [
 row('square~مربع|yellow~أصفر|triangle~مثلث','count~يعدّ|draw~يرسم|choose~يختار',[['How many ___?','pencils','pencil','a pencil'],['This is ___ yellow square.','a','an','two'],['There are two ___.','pencils','pencil','a pencil']]),
 row('book~كتاب|classroom~فصل دراسي|board~سبورة','read~يقرأ|write~يكتب|raise~يرفع',[['___ your hand, please.','Raise','Raises','Raising'],['I ___ a book.','read','reads','reading'],['Please ___ the board.','clean','cleans','cleaning']]),
 row('grandmother~جدة|brother~أخ|sister~أخت','help~يساعد|visit~يزور|play~يلعب',[['I get up ___ seven every day.','at','in','on'],['She ___ breakfast at home.','eats','eat','eating'],['We ___ to school in the morning.','go','goes','going']]),
 row('lamp~مصباح|plate~طبق|table~طاولة','cook~يطهو|clean~ينظف|brush~يفرش',[['The cup is ___ the table.','on','at','to'],['I ___ my mother.','help','helps','helping'],['The lamp ___ on the desk.','is','are','am']]),
 row('kitchen~مطبخ|bedroom~غرفة نوم|balcony~شرفة','sleep~ينام|wash~يغسل|eat~يأكل',[['There ___ a bed in my room.','is','are','am'],['There ___ two rooms.','are','is','am'],['There is ___ kitchen.','a','an','two']])
 ],
 // Grade 3
 [
 row('cousin~ابن أو ابنة العم أو الخال|pilot~طيار|farmer~مزارع','teach~يدرّس|bake~يخبز|work~يعمل',[['This is ___ uncle. (I)','my','I','me'],['Ali is with ___ father.','his','her','he'],['Mona helps ___ mother.','her','his','she']]),
 row('museum~متحف|library~مكتبة|station~محطة','walk~يمشي|visit~يزور|clap~يصفق',[['The book is ___ the table. (above and touching)','on','under','between'],['Yesterday we ___ the museum.','visited','visit','visits'],['The ball is ___ the two chairs.','between','on','in']]),
 row('happy~سعيد|scared~خائف|bored~يشعر بالملل','see~يرى|go~يذهب|tell~يحكي',[['Yesterday I ___ a bird.','saw','see','sees'],['They ___ to the park last week.','went','go','goes'],['She ___ a story yesterday.','told','tell','tells']]),
 row('chores~أعمال منزلية|team~فريق|cooperation~تعاون','share~يشارك|fix~يصلح|donate~يتبرع',[['Let’s ___ our toys.','share','shares','sharing'],['We ___ our classroom together.','tidy','tidies','tidying'],['Can you ___ me?','help','helps','helping']]),
 row('goal~هدف|step~خطوة|plan~خطة','practice~يتدرب|achieve~يحقق|try~يحاول',[['I ___ English now.','am practicing','practice','practiced'],['She ___ a picture at the moment.','is drawing','draw','draws'],['They ___ for the race now.','are training','train','trained']])
 ],
 // Grade 4
 [
 row('neighborhood~حي سكني|festival~مهرجان|solution~حل','volunteer~يتطوع|collect~يجمع|feed~يطعم',[['He ___ collect litter on Fridays.','does not','do not','is not'],['___ you help your neighbors?','Do','Does','Are'],['Mona ___ waste water.','does not','do not','are not']]),
 row('forest~غابة|leopard~نمر|endangered~مهدد بالانقراض','hunt~يصطاد|protect~يحمي|pretend~يتظاهر',[['A giraffe is ___ than a goat.','taller','tall','tallest'],['A cheetah is ___ than a turtle.','faster','fast','fastest'],['This elephant is ___ than that zebra.','heavier','heavy','heaviest']]),
 row('pyramid~هرم|oasis~واحة|tourist~سائح','explore~يستكشف|borrow~يستعير|visit~يزور',[['The museum is ___ the bank and the park.','between','on','under'],['The map is ___ my bag.','in','at','to'],['The poster is ___ the wall.','on','in','between']]),
 row('firefighter~رجل إطفاء|engineer~مهندس|carpenter~نجار','repair~يصلح|design~يصمم|rescue~ينقذ',[['This is the ___ building in town.','tallest','taller','tall'],['Of all the tools, this is the ___.','heaviest','heavier','heavy'],['She is the ___ runner in the team.','fastest','faster','fast']]),
 row('medal~ميدالية|competition~مسابقة|closet~خزانة','apologize~يعتذر|announce~يعلن|notice~يلاحظ',[['Share your toys ___ your friend.','with','to with','by'],['Be kind ___ everyone.','to','with to','for to'],['Kind words ___ people happy.','make','makes','making']])
 ],
 // Grade 5
 [
 row('lungs~رئتان|blood~دم|oxygen~أكسجين','breathe~يتنفس|exercise~يمارس الرياضة|rest~يستريح',[['I ate ___ apple.','an','a','some'],['There is ___ water in the bottle.','some','a','an'],['Do you have ___ healthy snacks?','any','an','a']]),
 row('drought~جفاف|flood~فيضان|wildfire~حريق غابات','escape~يهرب|leap~يقفز|rescue~ينقذ',[['The storm ___ last night.','started','starts','starting'],['They ___ see the flood yesterday.','did not','do not','does not'],['When ___ the rain stop?','did','does','do']]),
 row('bakery~مخبز|community center~مركز مجتمعي|cottage~كوخ','meet~يقابل|shop~يتسوق|visit~يزور',[['The bakery opens ___ seven.','at','on','in'],['We meet ___ Monday.','on','at','in'],['They play football ___ the afternoon.','in','on','at']]),
 row('soil~تربة|electricity~كهرباء|minerals~معادن','conserve~يرشّد|produce~ينتج|reuse~يعيد استخدام',[['Wind energy is ___ than coal for local air quality.','cleaner','clean','cleanest'],['This route is ___ than the other one.','shorter','short','shortest'],['This bag is ___ than mine.','heavier','heavy','heaviest']]),
 row('canoe~زورق|swamp~مستنقع|owl~بومة','splash~يرش الماء|reflect~يتأمل|discover~يكتشف',[['Yesterday I ___ an owl.','saw','see','sees'],['Today I ___ nature every morning.','observe','observed','observes'],['Last year we ___ a park.','visited','visit','visits']])
 ],
 // Grade 6
 [
 row('habitat~موطن طبيعي|basil~ريحان|weeds~أعشاب ضارة','water~يسقي|grow~ينمو|survive~يبقى على قيد الحياة',[['Look! The gardener ___ the plants.','is watering','waters','water'],['We ___ flowers at the moment.','are planting','plant','planted'],['I ___ the weeds now.','am removing','remove','removed']]),
 row('paramedic~مسعف|architect~مهندس معماري|vehicle~مركبة','design~يصمم|deliver~يوصل|control~يتحكم',[['A paramedic can ___ people.','help','helps','helping'],['She is able ___ a house.','to design','design','designing'],['A baby cannot ___ a car.','drive','drives','driving']]),
 row('papyrus~بردي|solar panels~ألواح شمسية|granite~جرانيت','protect~يحمي|pollute~يلوث|decorate~يزين',[['We ___ waste water.','must not','must to','musts'],['You should ___ natural resources.','protect','protects','protecting'],['We ___ throw litter into rivers.','should not','should to','shoulds']]),
 row('passport~جواز سفر|luggage~أمتعة|exhibition~معرض','pack~يحزم|board~يصعد إلى وسيلة نقل|unite~يتحد',[['We ___ our bags yesterday.','packed','pack','packs'],['She ___ a souvenir last week.','bought','buy','buys'],['Did they ___ the museum?','visit','visited','visits']]),
 row('puddle~بركة ماء صغيرة|hose~خرطوم|tap~صنبور','leak~يسرّب|drip~يقطر|overflow~يفيض',[['Turn ___ the tap after washing.','off','over','under'],['We can ___ water by fixing leaks.','save','saves','saving'],['Please ___ the leaking pipe.','fix','fixes','fixing']])
 ],
 // Grade 7
 [
 row('auditory~سمعي|visual~بصري|experiment~تجربة','communicate~يتواصل|benefit~يستفيد|practice~يتدرب',[['I ___ a mind map right now.','am drawing','draw','drew'],['She can ___ new methods.','try','tries','trying'],['They ___ notes at the moment.','are taking','take','took']]),
 row('achievement~إنجاز|award~جائزة|role model~قدوة','inspire~يلهم|achieve~يحقق|lead~يقود',[['She ___ a prize last year.','won','wins','win'],['He ___ his town in 2020.','helped','helps','help'],['Did they ___ the competition?','enter','entered','enters']]),
 row('decision~قرار|risk~مخاطرة|honesty~أمانة','improve~يحسن|promise~يعد|solve~يحل',[['If you study, you ___ better.','will do','did','doing'],['You should ___ before deciding.','think','thinks','thinking'],['If we hurry, we ___ the bus.','will catch','caught','catching']]),
 row('ambition~طموح|career~مسار مهني|opportunity~فرصة','plan~يخطط|prepare~يستعد|succeed~ينجح',[['She ___ become a doctor; that is her plan.','is going to','went to','going'],['We ___ visit the careers fair tomorrow.','are going to','went to','going'],['Look at his plan. He ___ start next week.','is going to','started','starts yesterday']]),
 row('citizen~مواطن|culture~ثقافة|community~مجتمع','cooperate~يتعاون|respect~يحترم|support~يدعم',[['We must ___ other cultures.','respect','respects','respecting'],['We must not ___ litter in public places.','drop','drops','dropping'],['We must ___ our planet.','protect','protects','protecting']])
 ],
 // Grade 8
 [
 row('privacy~خصوصية|footprint~بصمة|data~بيانات','update~يحدّث|secure~يؤمّن|trace~يتتبع',[['Personal data ___ protected by strong passwords.','is','are','be'],['Passwords should be ___ private.','kept','keep','keeping'],['Photos ___ shared with permission.','are','is','be']]),
 row('obstacle~عائق|courage~شجاعة|determination~إصرار','overcome~يتغلب على|face~يواجه|encourage~يشجع',[['I ___ home when the traffic stopped.','was going','go','am going'],['She ___ the challenge yesterday.','overcame','overcomes','overcoming'],['While they ___, the phone rang.','were studying','study','studied']]),
 row('sculpture~منحوتة|gallery~معرض فني|imagination~خيال','promote~يروّج|express~يعبر عن|sculpt~ينحت',[['She painted ___ she loves art.','because','although','however'],['It was late, ___ we went home.','so','because','although'],['___ it was difficult, he finished the sculpture.','Although','Because of','So']]),
 row('tradition~تقليد|heritage~تراث|destination~وجهة','discover~يكتشف|travel~يسافر|celebrate~يحتفل',[['This city is ___ than my town.','larger','large','largest'],['That is the ___ landmark in the city.','most famous','more famous','famous'],['The glacier is ___ than the beach.','colder','cold','coldest']]),
 row('innovation~ابتكار|prototype~نموذج أولي|invention~اختراع','invent~يخترع|test~يختبر|develop~يطور',[['If we test the device, we ___ problems.','will find','found','finding'],['If I had more time, I ___ a robot.','would build','will build','built'],['If she practices, she ___ her design.','will improve','would improved','improved']])
 ],
 // Grade 9
 [
 row('siblings~إخوة وأخوات|bond~رابطة|gesture~إيماءة','resolve~يحل|misunderstand~يسيء الفهم|communicate~يتواصل',[['If I had listened, I ___ understood.','would have','will have','would'],['If she ___ earlier, we would have talked.','had called','calls','called'],['They would have agreed if we ___ clearly.','had explained','explain','explained']]),
 row('feedback~تغذية راجعة|robot~روبوت|innovation~ابتكار','customize~يخصص|track~يتتبع|automate~يؤتمت',[['The robot ___ tested tomorrow.','will be','was','is being yesterday'],['New tools will be ___ next year.','developed','develop','developing'],['The program ___ the results tomorrow.','will analyze','analyzed','analyzing']]),
 row('balance~توازن|distraction~مشتت|entertainment~ترفيه','focus~يركز|limit~يحد من|manage~يدير',[['You should ___ regular breaks.','take','takes','taking'],['We must ___ our sleep.','protect','protects','protecting'],['The phone was off, ___ I could focus.','so','because','although']]),
 row('prototype~نموذج أولي|solution~حل|empathy~تعاطف','brainstorm~يعصف ذهنيا|test~يختبر|improve~يحسن',[['___ the problem first.','Identify','Identifies','Identifying'],['First, brainstorm. ___, test the prototype.','Next','Yesterday','Never'],['___ forget to collect feedback.','Do not','Does not','Not to']]),
 row('plot~حبكة|character~شخصية|narrator~راوٍ','narrate~يروي|describe~يصف|imagine~يتخيل',[['“I am tired,” she said. She said she ___ tired.','was','is tomorrow','were'],['“I will read it,” he said. He said he ___ read it.','would','will yesterday','did'],['“I like the ending,” he said. He said that he ___ the ending.','liked','like','liking']])
 ]
];
