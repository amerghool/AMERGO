// Additional original vocabulary and exercises, written for AMERGO and
// aligned with El-Moasser (المعاصر) topics, vocabulary level, and question
// style for Egyptian primary and preparatory English. Nothing here is
// copied from El-Moasser books; every word list, example, and exercise is
// independently authored supplementary practice in the same unit themes.
//
// Term format: en=Arabic meaning=example sentence, joined by |
// A leading > marks a verb (same convention as lexicon.js).
const rows = [
  // Grade 1 — school, colors/shapes, family, body, farm, animals
  [
    "ruler=مسطرة=This is my ruler.|crayon=قلم تلوين=I have a red crayon.|desk=مكتب=My book is on the desk.|window=نافذة=Open the window, please.|door=باب=Close the door.|glue=صمغ=I use glue for my picture.|>count=يعدّ=Count the pencils.|>colour=يلوّن=Colour the star yellow.|>point=يشير=Point to the teacher.",
    "pink=وردي=The flower is pink.|brown=بني=The dog is brown.|grey=رمادي=I see a grey cat.|heart=قلب=Draw a heart.|diamond=معيّن=The diamond is blue.|oval=بيضاوي=An oval looks like an egg.|>draw=يرسم=Draw a circle.|>match=يطابق=Match the colours.|>choose=يختار=Choose a shape.",
    "sister=أخت=My sister is kind.|baby=رضيع=The baby is small.|grandma=جدة=I love my grandma.|grandpa=جد=Grandpa reads a story.|cousin=ابن العم أو الخال=My cousin plays with me.|family=عائلة=My family is happy.|>hug=يحضن=Hug your mother.|>help=يساعد=I help my father.|>smile=يبتسم=Smile, please.",
    "eye=عين=I see with my eyes.|ear=أذن=I hear with my ears.|hand=يد=Wash your hands.|nose=أنف=Touch your nose.|mouth=فم=Open your mouth.|foot=قدم=My foot is small.|>see=يرى=I can see a bird.|>hear=يسمع=I can hear music.|>touch=يلمس=Touch your head.",
    "cow=بقرة=The cow gives milk.|duck=بطة=The duck can swim.|goat=ماعز=The goat eats grass.|egg=بيضة=The hen lays an egg.|milk=لبن=I drink milk.|grass=عشب=The grass is green.|>feed=يطعم=Feed the chickens.|>grow=ينمو=Plants grow in the sun.|>drink=يشرب=Drink some water.",
    "cat=قطة=The cat is white.|bird=طائر=The bird can fly.|rabbit=أرنب=The rabbit jumps.|lion=أسد=The lion is big.|fish=سمكة=The fish swims.|monkey=قرد=The monkey climbs.|>jump=يقفز=Jump like a rabbit.|>fly=يطير=Birds fly high.|>swim=يسبح=Frogs can swim.",
  ],
  // Grade 2 — getting started, numbers, classroom, daily life, home, rooms
  [
    "morning=صباح=Good morning, teacher.|friend=صديق=Ali is my friend.|name=اسم=My name is Sara.|school=مدرسة=I go to school.|class=فصل=Our class is big.|bag=حقيبة=My bag is blue.|>say=يقول=Say hello.|>ask=يسأل=Ask your teacher.|>answer=يجيب=Answer the question.",
    "eleven=أحد عشر=I have eleven crayons.|twelve=اثنا عشر=Twelve birds are here.|twenty=عشرون=Count to twenty.|shape=شكل=What shape is this?|colour=لون=My favourite colour is green.|number=رقم=Write the number five.|>count=يعدّ=Count the stars.|>sort=يفرز=Sort the shapes.|>write=يكتب=Write your name.",
    "board=سبورة=Look at the board.|paper=ورقة=Take a paper.|song=أغنية=Sing a song.|story=قصة=Read a story.|game=لعبة=Play a game.|picture=صورة=Draw a picture.|>sing=يغني=We sing together.|>read=يقرأ=Read the words.|>listen=يستمع=Listen to your teacher.",
    "breakfast=فطور=I eat breakfast at seven.|lunch=غداء=Lunch is at school.|dinner=عشاء=We eat dinner together.|teeth=أسنان=Brush your teeth.|bed=سرير=Go to bed early.|homework=واجب منزلي=Do your homework.|>wake up=يستيقظ=I wake up early.|>brush=يفرّش=Brush your hair.|>play=يلعب=I play with my friends.",
    "house=منزل=Our house is small.|garden=حديقة=Flowers grow in the garden.|kitchen=مطبخ=Mum cooks in the kitchen.|bathroom=حمام=Wash in the bathroom.|bedroom=غرفة نوم=My bedroom is tidy.|living room=غرفة معيشة=We sit in the living room.|>cook=يطبخ=Dad cooks rice.|>clean=ينظّف=Clean your room.|>sleep=ينام=I sleep at nine.",
    "table=طاولة=The cup is on the table.|chair=كرسي=Sit on the chair.|lamp=مصباح=Turn on the lamp.|sofa=أريكة=The sofa is soft.|clock=ساعة حائط=The clock is round.|mirror=مرآة=Look in the mirror.|>sit=يجلس=Sit down, please.|>stand=يقف=Stand up, please.|>open=يفتح=Open your book.",
  ],
  // Grade 3 — learning together, family, adventures, stories, teamwork, dreams
  [
    "team=فريق=Our team works together.|idea=فكرة=I have a good idea.|project=مشروع=We make a class project.|question=سؤال=Ask a question.|answer=إجابة=Your answer is right.|partner=شريك=Work with a partner.|>share=يشارك=Share your pencils.|>discuss=يناقش=Discuss the story.|>present=يقدّم=Present your project.",
    "parents=الوالدان=My parents help me.|aunt=عمة أو خالة=My aunt visits us.|uncle=عم أو خال=My uncle is funny.|brother=أخ=My brother is older.|sister=أخت=My sister reads well.|home=منزل=Home is where family is.|>visit=يزور=We visit Grandma.|>care=يعتني=Care for your family.|>thank=يشكر=Thank your parents.",
    "adventure=مغامرة=This is a great adventure.|map=خريطة=Follow the map.|treasure=كنز=Find the treasure.|forest=غابة=Animals live in the forest.|river=نهر=The river is long.|mountain=جبل=Climb the mountain.|>explore=يستكشف=Explore the island.|>travel=يسافر=We travel by bus.|>discover=يكتشف=Discover a new place.",
    "character=شخصية القصة=The main character is brave.|beginning=بداية=Read the beginning.|ending=نهاية=I like the ending.|problem=مشكلة=The hero has a problem.|solution=حل=Find a solution.|title=عنوان=Write the title.|>tell=يروي=Tell a story.|>imagine=يتخيّل=Imagine a dragon.|>describe=يصف=Describe the hero.",
    "together=معًا=We learn together.|helpful=متعاون=Be helpful in class.|kind=طيّب=She is kind to everyone.|group=مجموعة=Work in a group.|job=مهمة=Everyone has a job.|result=نتيجة=The result is great.|>cooperate=يتعاون=Cooperate with your team.|>support=يدعم=Support your friends.|>finish=ينهي=Finish the task.",
    "dream=حلم=My dream is big.|future=مستقبل=Think about the future.|doctor=طبيب=I want to be a doctor.|teacher=معلّم=A teacher helps students.|artist=فنان=The artist paints well.|goal=هدف=Set a goal.|>hope=يأمل=I hope to succeed.|>practise=يتدرب=Practise every day.|>believe=يؤمن=Believe in yourself.",
  ],
  // Grade 4 — senses, community, animals, Egypt, work, kindness/story
  [
    "sense=حاسة=We have five senses.|sight=البصر=Sight helps us read.|sound=صوت=I hear a loud sound.|smell=رائحة=The smell of bread is nice.|taste=طعم=The taste is sweet.|touch=اللمس=Touch can feel soft or hard.|>notice=يلاحظ=Notice the colours.|>listen=يستمع=Listen carefully.|>feel=يشعر=I feel the warm sun.",
    "neighbour=جار=Our neighbour is friendly.|street=شارع=Cross the street carefully.|market=سوق=We buy fruit at the market.|library=مكتبة=Borrow books from the library.|hospital=مستشفى=The hospital helps sick people.|park=حديقة عامة=Children play in the park.|>help=يساعد=Help your neighbours.|>visit=يزور=Visit the library.|>keep=يحافظ على=Keep the park clean.",
    "elephant=فيل=An elephant is huge.|giraffe=زرافة=A giraffe has a long neck.|penguin=بطريق=Penguins cannot fly.|desert=صحراء=Camels live in the desert.|ocean=محيط=Whales swim in the ocean.|wild=بري=Wild animals need space.|>protect=يحمي=Protect wild animals.|>hunt=يصطاد=Lions hunt at night.|>hide=يختبئ=The rabbit hides in grass.",
    "homeland=وطن=Egypt is my homeland.|pyramid=هرم=The pyramid is very old.|Nile=نهر النيل=The Nile gives us water.|flag=علم=Our flag has three colours.|history=تاريخ=We learn about history.|museum=متحف=The museum has old statues.|>visit=يزور=Visit the museum.|>respect=يحترم=Respect your homeland.|>remember=يتذكر=Remember our heroes.",
    "farmer=مزارع=The farmer grows wheat.|baker=خبّاز=The baker makes bread.|driver=سائق=The driver stops the bus.|nurse=ممرضة=The nurse helps patients.|builder=بنّاء=The builder builds houses.|job=وظيفة=Every job is important.|>work=يعمل=People work every day.|>make=يصنع=Make something useful.|>serve=يخدم=Serve your community.",
    "dress=فستان=She wears a blue dress.|kind=طيّب=Kind words make people happy.|poor=فقير=We should help poor people.|share=مشاركة=Sharing is caring.|friendship=صداقة=Friendship needs honesty.|brave=شجاع=The girl is brave.|>share=يشارك=Share your toys.|>give=يعطي=Give a gift to your friend.|>understand=يفهم=Understand how others feel.",
  ],
  // Grade 5 — food/nature/culture, healthy body, nature changes, community, resources, earth
  [
    "culture=ثقافة=Food is part of culture.|recipe=وصفة=Follow the recipe.|fruit=فاكهة=Eat fruit every day.|vegetable=خضار=Vegetables keep us strong.|market=سوق=Buy fresh vegetables.|meal=وجبة=A healthy meal has colours.|>cook=يطبخ=Cook with your family.|>taste=يتذوق=Taste the soup.|>choose=يختار=Choose healthy food.",
    "healthy=صحي=Exercise keeps you healthy.|exercise=تمرين رياضي=Do exercise every morning.|muscle=عضلة=Muscles grow with exercise.|bone=عظمة=Bones need calcium.|sleep=نوم=Sleep helps your body grow.|water=ماء=Drink enough water.|>run=يجري=Run in the park.|>stretch=يتمدد=Stretch before sport.|>rest=يرتاح=Rest after exercise.",
    "storm=عاصفة=A storm brings strong wind.|flood=فيضان=A flood covers the streets.|drought=جفاف=Drought means little rain.|season=فصل=Spring is my favourite season.|weather=طقس=Check the weather today.|climate=مناخ=The climate is getting hotter.|>change=يتغير=Weather can change quickly.|>prepare=يستعد=Prepare for the storm.|>plant=يزرع=Plant trees to help nature.",
    "volunteer=متطوع=A volunteer helps for free.|clean-up=حملة تنظيف=Join the clean-up day.|elderly=كبار السن=Respect elderly people.|centre=مركز=The youth centre is busy.|project=مشروع=Our project helps the street.|team=فريق=Work as a team.|>volunteer=يتطوع=Volunteer at school.|>organise=ينظّم=Organise a clean-up.|>support=يدعم=Support your community.",
    "resource=مورد=Water is a precious resource.|energy=طاقة=Save energy at home.|recycle=إعادة تدوير=Recycle paper and plastic.|waste=نفايات=Reduce waste every day.|solar=شمسي=Solar energy comes from the sun.|reuse=إعادة استخدام=Reuse your bottle.|>save=يوفّر=Save water and energy.|>recycle=يعيد التدوير=Recycle old newspapers.|>reduce=يقلّل=Reduce plastic bags.",
    "earth=الأرض=Earth is our home.|soil=تربة=Plants need good soil.|seed=بذرة=Plant a seed.|root=جذر=Roots drink water.|leaf=ورقة=Leaves make food for the tree.|forest=غابة=Forests clean the air.|>grow=ينمو=Trees grow slowly.|>protect=يحمي=Protect the earth.|>listen=يستمع=Listen to nature.",
  ],
  // Grade 6 — places in Egypt, nature, builders, resources, made in Egypt, water
  [
    "temple=معبد=The temple is thousands of years old.|oasis=واحة=An oasis has water in the desert.|coast=ساحل=Alexandria is on the coast.|valley=وادٍ=The valley is green.|ancient=قديم=Ancient Egyptians built pyramids.|tourist=سائح=Tourists visit Luxor.|>explore=يستكشف=Explore amazing places.|>guide=يرشد=A guide explains history.|>admire=يعجب بـ=Admire the old buildings.",
    "habitat=موطن طبيعي=A habitat is where animals live.|species=نوع=Many species live in Egypt.|reserve=محمية=Nature reserves protect animals.|pollution=تلوث=Pollution harms rivers.|wildlife=حياة برية=Protect wildlife.|ecosystem=نظام بيئي=Every ecosystem is connected.|>protect=يحمي=Protect natural habitats.|>observe=يراقب=Observe birds quietly.|>preserve=يحافظ على=Preserve our nature.",
    "builder=بنّاء=Builders work in teams.|engineer=مهندس=An engineer designs bridges.|bridge=جسر=The bridge crosses the Nile.|factory=مصنع=The factory makes clothes.|worker=عامل=Workers build our cities.|plan=خطة=Make a clear plan.|>design=يصمّم=Design a safe bridge.|>build=يبني=Build with care.|>repair=يصلح=Repair the road.",
    "resource=مورد=Natural resources are limited.|mine=منجم=Gold comes from a mine.|oil=نفط=Oil is used for energy.|gas=غاز طبيعي=Gas heats our homes.|metal=معدن=Iron is a strong metal.|careful=حذر=Be careful with resources.|>use=يستخدم=Use resources wisely.|>save=يوفّر=Save energy daily.|>share=يشارك=Share resources fairly.",
    "product=منتج=This product is made in Egypt.|cotton=قطن=Egyptian cotton is famous.|craft=حرفة يدوية=Handicrafts show our culture.|quality=جودة=Good quality matters.|export=تصدير=We export oranges.|local=محلي=Buy local products.|>make=يصنع=Make products with pride.|>sell=يبيع=Sell Egyptian goods.|>support=يدعم=Support local makers.",
    "drop=قطرة=Every drop of water counts.|tap=صنبور=Turn off the tap.|leak=تسرّب=Fix the leak quickly.|river=نهر=Keep the river clean.|rain=مطر=Rain fills the land.|save=توفير=Saving water saves life.|>save=يوفّر=Save water every day.|>fix=يصلح=Fix leaking taps.|>collect=يجمع=Collect rainwater.",
  ],
  // Grade 7 — digital life, learning, role models, choices, dreams, global citizens
  [
    "device=جهاز=A tablet is a useful device.|password=كلمة مرور=Keep your password secret.|online=عبر الإنترنت=Be polite online.|message=رسالة=Send a kind message.|screen=شاشة=Rest your eyes from the screen.|internet=الإنترنت=The internet helps us learn.|>download=ينزّل=Download the lesson.|>search=يبحث=Search for reliable information.|>connect=يتصل=Connect with your class.",
    "skill=مهارة=Reading is an important skill.|habit=عادة=Good habits help learning.|mistake=خطأ=Learn from every mistake.|practice=تدريب=Practice makes progress.|memory=ذاكرة=Review to help your memory.|focus=تركيز=Focus on one task.|>review=يراجع=Review your notes.|>improve=يحسّن=Improve step by step.|>concentrate=يركّز=Concentrate in class.",
    "hero=بطل=A hero helps others.|leader=قائد=A good leader listens.|example=قدوة=Be a good example.|courage=شجاعة=Courage means trying again.|success=نجاح=Success needs hard work.|admire=إعجاب=I admire honest people.|>admire=يعجب بـ=Admire role models.|>follow=يتبع=Follow good examples.|>achieve=يحقق=Achieve your goals.",
    "choice=اختيار=Make a smart choice.|decision=قرار=Think before a decision.|result=نتيجة=Every choice has a result.|advice=نصيحة=Ask for advice.|problem=مشكلة=Solve the problem calmly.|safe=آمن=Stay safe online.|>decide=يقرر=Decide carefully.|>compare=يقارن=Compare the options.|>avoid=يتجنب=Avoid danger.",
    "dream=حلم=Follow your dream.|career=مهنة مستقبلية=Choose a career you love.|engineer=مهندس=An engineer solves problems.|scientist=عالِم=A scientist asks questions.|future=مستقبل=Plan for the future.|goal=هدف=Set a clear goal.|>plan=يخطط=Plan your future.|>study=يدرس=Study hard for your dream.|>prepare=يستعد=Prepare for tomorrow.",
    "citizen=مواطن=A good citizen helps society.|world=عالم=We share one world.|culture=ثقافة=Respect other cultures.|peace=سلام=Peace begins with kindness.|environment=بيئة=Protect the environment.|global=عالمي=Climate is a global problem.|>respect=يحترم=Respect different cultures.|>cooperate=يتعاون=Cooperate across borders.|>protect=يحمي=Protect our planet.",
  ],
  // Grade 8 — Gen Alpha, digital footprint, challenges, art, world, innovators
  [
    "generation=جيل=Our generation loves technology.|creative=مبدع=Creative students make videos.|digital=رقمي=Digital tools help us create.|content=محتوى=Share useful content.|audience=جمهور=Know your audience.|trend=اتجاه رائج=Not every trend is good.|>create=ينشئ=Create something new.|>share=يشارك=Share responsibly.|>communicate=يتواصل=Communicate clearly online.",
    "footprint=بصمة رقمية=Your digital footprint stays online.|privacy=خصوصية=Protect your privacy.|profile=حساب شخصي=Check your profile settings.|post=منشور=Think before you post.|comment=تعليق=Write kind comments.|stranger=غريب=Do not talk to strangers online.|>protect=يحمي=Protect your account.|>check=يتحقق=Check your settings.|>delete=يحذف=Delete unsafe posts.",
    "challenge=تحدٍ=Every challenge teaches us.|courage=شجاعة=Face challenges with courage.|solution=حل=Look for a solution.|patience=صبر=Patience helps us succeed.|effort=مجهود=Effort brings results.|support=دعم=Ask for support.|>overcome=يتغلب على=Overcome your fears.|>continue=يواصل=Continue trying.|>succeed=ينجح=You can succeed.",
    "art=فن=Art expresses feelings.|artist=فنان=The artist uses bright colours.|painting=لوحة=This painting tells a story.|music=موسيقى=Music can calm us.|theatre=مسرح=We watched a play at the theatre.|design=تصميم=Good design is simple.|>paint=يرسم بالألوان=Paint your ideas.|>express=يعبّر=Express yourself through art.|>perform=يؤدي=Perform on stage.",
    "journey=رحلة=A journey teaches us a lot.|capital=عاصمة=Cairo is the capital of Egypt.|landmark=معلم مشهور=The pyramids are a landmark.|culture=ثقافة=Every country has its culture.|tradition=تقليد=Traditions connect families.|adventure=مغامرة=Travel is an adventure.|>travel=يسافر=Travel to learn.|>explore=يستكشف=Explore new places.|>discover=يكتشف=Discover different cultures.",
    "inventor=مخترع=An inventor solves problems.|idea=فكرة=Great ideas start small.|machine=آلة=This machine saves time.|experiment=تجربة=Do the experiment carefully.|teamwork=عمل جماعي=Teamwork makes inventions better.|future=مستقبل=Innovators shape the future.|>invent=يخترع=Invent a useful tool.|>test=يختبر=Test your idea.|>improve=يحسّن=Improve your design.",
  ],
  // Grade 9 — identity, communication, AI, screen time, design thinking, stories
  [
    "identity=هوية=Your identity makes you special.|personality=شخصية=A kind personality attracts friends.|background=خلفية=Our background shapes us.|value=قيمة=Honesty is an important value.|confident=واثق=Be confident when you speak.|proud=فخور=I am proud of my country.|>describe=يصف=Describe yourself honestly.|>respect=يحترم=Respect different identities.|>express=يعبّر=Express your ideas clearly.",
    "communication=تواصل=Good communication builds trust.|listener=مستمع=Be a good listener.|message=رسالة=Make your message clear.|feeling=شعور=Talk about your feelings.|friendship=صداقة=Friendship needs respect.|misunderstanding=سوء فهم=Avoid misunderstanding by listening.|>listen=يستمع=Listen before you reply.|>clarify=يوضّح=Clarify what you mean.|>apologise=يعتذر=Apologise when you are wrong.",
    "intelligence=ذكاء=Artificial intelligence learns from data.|machine=آلة=A machine can recognise faces.|data=بيانات=Data helps computers learn.|robot=روبوت=A robot can help in hospitals.|smart=ذكي=Smart tools save time.|future=مستقبل=AI will change the future.|>analyse=يحلّل=Analyse the data.|>predict=يتنبأ=Computers predict patterns.|>generate=يولّد=AI can generate pictures.",
    "screen time=وقت الشاشة=Too much screen time hurts eyes.|habit=عادة=Build healthy habits.|balance=توازن=Balance study and rest.|health=صحة=Health is more important than games.|focus=تركيز=Phones can break your focus.|break=استراحة=Take a break every hour.|>reduce=يقلّل=Reduce screen time.|>disconnect=يفصل الاتصال=Disconnect before sleep.|>schedule=يجدول=Schedule your day.",
    "problem=مشكلة=Design starts with a problem.|solution=حل=Test every solution.|design=تصميم=Good design helps people.|prototype=نموذج أولي=Build a simple prototype.|feedback=ملاحظات=Feedback improves design.|user=مستخدم=Think about the user.|>identify=يحدّد=Identify the real problem.|>evaluate=يقيّم=Evaluate your prototype.|>collaborate=يتعاون=Collaborate with your team.",
    "story=قصة=A good story has a message.|character=شخصية=The main character changes.|conflict=صراع=Conflict makes stories exciting.|moral=عبرة=Every story has a moral.|imagination=خيال=Imagination creates worlds.|ending=نهاية=A surprising ending is fun.|>retell=يعيد رواية=Retell the story in your words.|>interpret=يفسّر=Interpret the moral.|>create=ينشئ=Create your own story.",
  ],
];

// Extra grammar/context exercises in El-Moasser question style:
// choose the correct answer to complete the sentence, with a short
// Arabic explanation shown after answering. All sentences are original.
const grammarRows = [
  // Grade 1
  [
    [["This ___ my book.", "is", ["am", "are"], "مع this نستخدم is."], ["I ___ a student.", "am", ["is", "are"], "مع I نستخدم am."]],
    [["The circle ___ red.", "is", ["am", "are"], "المفرد يأخذ is."], ["Two ___ are blue.", "squares", ["square", "a square"], "بعد two نستخدم الجمع squares."]],
    [["This is ___ mother.", "my", ["I", "me"], "قبل الاسم نستخدم my بمعنى خاصتي."], ["He ___ my brother.", "is", ["am", "are"], "مع he نستخدم is."]],
    [["I see with my ___.", "eyes", ["ears", "hands"], "نرى بالعينين eyes."], ["She ___ two hands.", "has", ["have", "am"], "مع she نستخدم has."]],
    [["A duck can ___.", "swim", ["swims", "swimming"], "بعد can يأتي الفعل بدون إضافات."], ["The cows ___ grass.", "eat", ["eats", "eating"], "الجمع cows يأخذ eat."]],
    [["It ___ a rabbit.", "is", ["am", "are"], "مع it نستخدم is."], ["Birds can ___.", "fly", ["flies", "flying"], "بعد can يأتي الفعل الأساسي."]],
  ],
  // Grade 2
  [
    [["Good morning, ___ teacher.", "Miss", ["Mr Ali is", "I am"], "نحيي المعلمة بـ Miss قبل الاسم."], ["My name ___ Omar.", "is", ["am", "are"], "مع my name نستخدم is."]],
    [["How many ___?", "pencils", ["pencil", "a pencil"], "بعد how many نستخدم الجمع."], ["This is ___ orange.", "an", ["a", "two"], "قبل صوت متحرك نستخدم an."]],
    [["Please ___ up.", "stand", ["stands", "standing"], "الأمر يبدأ بالفعل الأساسي."], ["We ___ a song.", "sing", ["sings", "singing"], "مع we نستخدم الفعل الأساسي."]],
    [["I get up ___ seven.", "at", ["in", "on"], "مع الساعة نستخدم at."], ["She ___ breakfast at home.", "eats", ["eat", "eating"], "مع she نضيف s للفعل."]],
    [["The cat is ___ the garden.", "in", ["at", "on"], "داخل الحديقة نقول in."], ["Mum ___ in the kitchen.", "cooks", ["cook", "cooking"], "مع mum المفرد نضيف s."]],
    [["The lamp is ___ the table.", "on", ["in", "under the"], "فوق الطاولة نقول on."], ["There ___ two chairs.", "are", ["is", "am"], "مع الجمع نستخدم there are."]],
  ],
  // Grade 3
  [
    [["We work ___ in a team.", "together", ["alone together", "yesterday"], "together تعني معًا."], ["She ___ her ideas with us.", "shares", ["share", "sharing"], "مع she نضيف s."]],
    [["My aunt is my mother's ___.", "sister", ["brother", "father"], "العمة أو الخالة هي أخت الأم أو الأب."], ["They ___ Grandma every Friday.", "visit", ["visits", "visiting"], "مع they الفعل الأساسي."]],
    [["We travelled ___ bus.", "by", ["with a", "in a"], "وسيلة المواصلات مع by."], ["The treasure was ___ the tree.", "under", ["between two", "next"], "تحت الشجرة under."]],
    [["The hero ___ the problem.", "solved", ["solve", "solves"], "الماضي من solve هو solved."], ["Yesterday we ___ a story.", "read", ["reads", "reading"], "read في الماضي تنطق red وتكتب read."]],
    [["Everyone ___ a job in the group.", "has", ["have", "are"], "everyone مفرد ويأخذ has."], ["Be kind ___ your friends.", "to", ["with to", "for to"], "kind to تعني طيّب مع."]],
    [["I want to ___ a doctor.", "be", ["am", "is"], "بعد want to يأتي الفعل الأساسي be."], ["She dreams ___ the future.", "about", ["of to", "with"], "dream about تعني يحلم بـ."]],
  ],
  // Grade 4
  [
    [["We smell with our ___.", "noses", ["eyes", "ears"], "نشم بالأنف."], ["The bread smells ___.", "nice", ["nicely smell", "nicer than"], "بعد smells نستخدم صفة."]],
    [["Cross the street ___ carefully.", "very", ["much", "many"], "very قبل الظرف carefully."], ["Our neighbours ___ friendly.", "are", ["is", "am"], "الجمع يأخذ are."]],
    [["Elephants are ___ than lions.", "bigger", ["big", "biggest"], "المقارنة بين اثنين bigger than."], ["Penguins ___ fly.", "cannot", ["can to", "cans"], "cannot تعني لا يستطيع."]],
    [["The Nile is the ___ river in Egypt.", "longest", ["longer", "long"], "الأطول على الإطلاق longest."], ["Tourists ___ the pyramids every year.", "visit", ["visits", "visiting"], "الجمع tourists يأخذ visit."]],
    [["A baker ___ bread.", "makes", ["make", "making"], "المفرد يضيف s."], ["Nurses help ___ people.", "sick", ["sickly", "sickness"], "sick people تعني المرضى."]],
    [["Kind words ___ people happy.", "make", ["makes", "making"], "الجمع words يأخذ make."], ["She shared her dress ___ her friend.", "with", ["to with", "by"], "share with تعني يشارك مع."]],
  ],
  // Grade 5
  [
    [["Eating vegetables ___ you strong.", "makes", ["make", "making"], "الفاعل eating مفرد ويأخذ makes."], ["We should ___ healthy food.", "choose", ["chooses", "choosing"], "بعد should الفعل الأساسي."]],
    [["You ___ drink enough water.", "should", ["shoulds", "should to"], "should للنصيحة ويليها فعل أساسي."], ["He exercises ___ morning.", "every", ["all mornings", "each mornings"], "every morning تعني كل صباح."]],
    [["If it rains, we ___ at home.", "will stay", ["stay yesterday", "stays"], "الشرط الأول: will + فعل."], ["The storm was ___ than yesterday.", "stronger", ["strong", "strongest"], "المقارنة stronger than."]],
    [["Volunteers ___ the park last week.", "cleaned", ["clean", "cleans"], "last week تدل على الماضي."], ["We must help ___ people.", "elderly", ["elder", "elders"], "elderly people تعني كبار السن."]],
    [["We ___ recycle plastic bottles.", "should", ["should to", "shoulds"], "should + فعل أساسي."], ["Solar energy comes ___ the sun.", "from", ["of from", "by from"], "comes from تعني يأتي من."]],
    [["Trees ___ the air clean.", "keep", ["keeps", "keeping"], "الجمع trees يأخذ keep."], ["If we plant seeds, they ___ grow.", "will", ["would yesterday", "grows"], "الشرط الأول will."]],
  ],
  // Grade 6
  [
    [["Luxor is famous ___ its temples.", "for", ["of for", "with for"], "famous for تعني مشهور بـ."], ["The temple was built ___ ancient Egyptians.", "by", ["with by", "from by"], "المبني للمجهول: built by."]],
    [["We must protect animals ___ danger.", "from", ["of from", "by from"], "protect from تعني يحمي من."], ["Pollution ___ rivers dirty.", "makes", ["make", "making"], "pollution مفرد ويأخذ makes."]],
    [["The bridge ___ over the Nile.", "goes", ["go", "going"], "المفرد bridge يضيف s."], ["Engineers ___ safe bridges.", "design", ["designs", "designing"], "الجمع engineers يأخذ design."]],
    [["Resources are limited, ___ we must save them.", "so", ["because so", "but so"], "so تعني لذلك."], ["Oil ___ for energy.", "is used", ["uses", "using"], "المبني للمجهول is used."]],
    [["This cotton is made ___ Egypt.", "in", ["at in", "on in"], "made in Egypt تعني صُنع في مصر."], ["Egyptian products are ___ good quality.", "of", ["with of", "by of"], "of good quality تعني ذو جودة عالية."]],
    [["Turn ___ the tap to save water.", "off", ["of", "away off"], "turn off تعني يغلق."], ["Every drop ___ important.", "is", ["are", "am"], "every drop مفرد ويأخذ is."]],
  ],
  // Grade 7
  [
    [["You ___ share your password.", "must not", ["must not to", "musts not"], "must not للمنع ويليها فعل أساسي."], ["She checks her email every ___.", "morning", ["mornings", "morningly"], "every morning."]],
    [["If you review daily, you ___ remember better.", "will", ["would yesterday", "remembers"], "الشرط الأول will."], ["Learning from mistakes helps us ___.", "improve", ["improves", "improving"], "help + مفعول + فعل أساسي."]],
    [["He is known ___ his courage.", "for", ["of for", "with for"], "known for تعني معروف بـ."], ["Role models ___ us to work hard.", "inspire", ["inspires", "inspiring"], "الجمع role models يأخذ inspire."]],
    [["Think carefully ___ you decide.", "before", ["before to", "ago"], "before تعني قبل أن."], ["You should ask ___ advice.", "for", ["of for", "to for"], "ask for advice يطلب نصيحة."]],
    [["She wants to become ___ engineer.", "an", ["a", "the an"], "قبل صوت متحرك an."], ["By 2030, he ___ his dream job.", "will have", ["has yesterday", "have"], "المستقبل will have."]],
    [["We must respect ___ cultures.", "other", ["others culture", "another cultures"], "other + جمع."], ["Climate change affects ___ country.", "every", ["all country", "each countries"], "every + مفرد."]],
  ],
  // Grade 8
  [
    [["Our generation ___ technology every day.", "uses", ["use", "using"], "generation مفرد ويضيف s."], ["Creative students enjoy ___ videos.", "making", ["make", "makes"], "بعد enjoy نستخدم -ing."]],
    [["Think before you ___ online.", "post", ["posts", "posting"], "before you + فعل أساسي في النصيحة."], ["Your privacy ___ be protected.", "must", ["must to", "musts"], "must + فعل أساسي."]],
    [["She faced the challenge ___ courage.", "with", ["by with", "of with"], "with courage بشجاعة."], ["If we keep trying, we ___ succeed.", "will", ["would yesterday", "succeeds"], "الشرط الأول will."]],
    [["Art helps us ___ our feelings.", "express", ["expresses", "expressing"], "help + فعل أساسي."], ["The painting was painted ___ a young artist.", "by", ["with by", "from by"], "المبني للمجهول painted by."]],
    [["Cairo is ___ than Alexandria.", "bigger", ["big", "biggest"], "المقارنة bigger than."], ["Travelling ___ us about cultures.", "teaches", ["teach", "teaching"], "travelling فاعل مفرد."]],
    [["Inventors ___ problems with new ideas.", "solve", ["solves", "solving"], "الجمع inventors يأخذ solve."], ["The machine was tested ___ engineers.", "by", ["with by", "of by"], "المبني للمجهول tested by."]],
  ],
  // Grade 9
  [
    [["Our values ___ our decisions.", "guide", ["guides", "guiding"], "الجمع values يأخذ guide."], ["She has become ___ confident this year.", "more", ["most confident than", "confidenter"], "more confident أكثر ثقة."]],
    [["Listen carefully ___ you reply.", "before", ["before to", "ago"], "before تعني قبل أن."], ["Good communication ___ trust.", "builds", ["build", "building"], "communication مفرد."]],
    [["AI can ___ pictures from words.", "generate", ["generates", "generating"], "بعد can الفعل الأساسي."], ["Data ___ computers learn.", "helps", ["help", "helping"], "data هنا فاعل مفرد في هذا السياق المدرسي."]],
    [["Too much screen time ___ your eyes.", "hurts", ["hurt", "hurting"], "screen time مفرد."], ["You should take a break ___ hour.", "every", ["all hour", "each hours"], "every hour كل ساعة."]],
    [["Design thinking starts ___ a problem.", "with", ["by with", "of with"], "starts with يبدأ بـ."], ["Feedback helps us ___ the design.", "improve", ["improves", "improving"], "help + فعل أساسي."]],
    [["The story's moral ___ us to be kind.", "teaches", ["teach", "teaching"], "moral مفرد."], ["She retold the story in ___ own words.", "her", ["she", "hers"], "قبل الاسم her."]],
  ],
];

export function moreTerms(grade, unit, track) {
  const row = rows[grade - 1]?.[unit - 1] || "";
  return row
    .split("|")
    .filter((x) => x && x.startsWith(">") === (track === "verbs"))
    .map((x) => x.replace(/^>/, "").split("="));
}

export function moreGrammar(grade, unit) {
  return (grammarRows[grade - 1]?.[unit - 1] || []).map(([word, answer, wrong, explanation], i) => ({
    id: `g${grade}-t1-u${unit}-grammar-more-${i}`,
    track: "grammar",
    type: "choice",
    prompt: "أكمل الجملة الصحيحة",
    word,
    answer,
    options: [answer, ...wrong],
    explanation,
  }));
}

export const moreContentCounts = {
  terms: rows.flat().reduce((n, row) => n + row.split("|").filter(Boolean).length, 0),
  grammar: grammarRows.flat().reduce((n, row) => n + row.length, 0),
};
