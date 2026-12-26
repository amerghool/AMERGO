// Original supplementary drills, not copied Ministry exercises.
// Each row: vocabulary, verbs, and three context-based grammar questions.
const row=(words,verbs,grammar)=>({
 words:words.split('|').map(x=>x.split('~')),
 verbs:verbs.split('|').map(x=>x.split('~')),
 grammar:grammar.map(([word,answer,...wrong])=>[word,answer,[answer,...wrong],'الإجابة المناسبة: '+answer])
});
export const extraPacks=[
 // Grade 1
 [
 row('red~أحمر|circle~دائرة|green~أخضر','draw~يرسم|color~يلوّن|count~يعدّ',[['It ___ red.','is','am','are'],['This is ___ circle.','a','an','two'],['Two ___.','circles','circle','red']]),
 row('mother~أم|father~أب|sister~أخت','love~يحب|hug~يعانق|help~يساعد',[['This is ___ mother.','my','I','me'],['I ___ my family.','love','loves','loving'],['He ___ my brother.','is','am','are']]),
 row('eye~عين|ear~أذن|hand~يد','see~يرى|hear~يسمع|touch~يلمس',[['I see with my ___.','eyes','ears','hands'],['I ___ two hands.','have','has','am'],['I hear with my ___.','ears','eyes','feet']]),
 row('cow~بقرة|duck~بطة|goat~ماعز','feed~يطعم|run~يجري|swim~يسبح',[['A duck can ___.','swim','swims','swimming'],['I see ___ cow.','a','an','two'],['Two ___.','goats','goat','a goat']]),
 row('cat~قطة|bird~طائر|rabbit~أرنب','jump~يقفز|fly~يطير|eat~يأكل',[['A bird can ___.','fly','flies','flying'],['It ___ a rabbit.','is','am','are'],['I ___ a cat.','see','sees','seeing']])
 ],
 // Grade 2
 [
 row('square~مربع|yellow~أصفر|triangle~مثلث','count~يعدّ|draw~يرسم|choose~يختار',[['How many ___?','pencils','pencil','a pencil'],['This is ___ yellow square.','a','an','two'],['What ___ is this?','color','many','are']]),
 row('book~كتاب|classroom~فصل دراسي|board~سبورة','read~يقرأ|write~يكتب|raise~يرفع',[['___ your hand, please.','Raise','Raises','Raising'],['I ___ a book.','read','reads','reading'],['Please ___ the board.','clean','cleans','cleaning']]),
 row('grandmother~جدة|brother~أخ|sister~أخت','help~يساعد|visit~يزور|play~يلعب',[['This is ___ sister.','my','I','me'],['___ is this? — My father.','Who','Where','How many'],['This is ___ brother, Ali. (possessive of you)','your','you','I']]),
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
 row('medal~ميدالية|competition~مسابقة|closet~خزانة','apologize~يعتذر|announce~يعلن|notice~يلاحظ',[['A story’s main person is its ___.','character','setting','title'],['The place and time form the ___.','setting','character','dialogue'],['To show the last event, use ___.','finally','first','before everything']])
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
