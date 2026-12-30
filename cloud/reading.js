// Original English reading texts written for AMERGO, aligned with
// El-Moasser (المعاصر) unit topics, vocabulary, and question level for
// Egyptian primary and preparatory students. No text is copied from
// El-Moasser; every passage and question is independently authored.
// Each text has comprehension questions the learner solves in the trial
// with immediate correction, a simple explanation, and a clear score.
import { openPage } from './pages.js';
import { playSystemVoice, stopSystemVoice } from './system-voice.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// [title, units, text, vocab [[en, ar]...], questions [[q, options, answer, explanationAr]...]]
// A question with a single option is a typing question (answer = that option).
const TEXTS = {
  1: [
    ['My School Bag', '1–2', 'I am Omar. This is my school bag. My bag is blue. I have a book, a pencil, and a ruler. I have a red crayon too. I love my school.', [['bag', 'حقيبة'], ['ruler', 'مسطرة'], ['crayon', 'قلم تلوين']], [
      ['What colour is Omar\u2019s bag?', ['Blue', 'Red', 'Green'], 'Blue', 'النص يقول: My bag is blue.'],
      ['What does Omar have?', ['A book and a pencil', 'A ball and a cat', 'A cake'], 'A book and a pencil', 'عمر معه كتاب وقلم رصاص ومسطرة.'],
      ['The crayon is ___.', ['red'], 'red', 'النص يقول: a red crayon.'],
      ['Omar loves his ___.', ['school', 'house', 'dog'], 'school', 'آخر جملة: I love my school.'],
    ]],
    ['My Family', '3–4', 'I am Sara. I live with my family. My mother is kind. My father is funny. I have a baby brother. We eat together and play together. I love my family.', [['family', 'عائلة'], ['kind', 'طيّبة'], ['together', 'معًا']], [
      ['Who is kind?', ['Sara\u2019s mother', 'Sara\u2019s father', 'The baby'], 'Sara\u2019s mother', 'النص يقول: My mother is kind.'],
      ['Sara has a baby ___.', ['brother'], 'brother', 'النص يقول: I have a baby brother.'],
      ['The family eats and plays ___.', ['together', 'alone', 'at school'], 'together', 'النص يقول: We eat together and play together.'],
      ['Sara\u2019s father is ___.', ['funny', 'sad', 'small'], 'funny', 'النص يقول: My father is funny.'],
    ]],
    ['On the Farm', '5–6', 'Look at the farm. I see a cow and a goat. The duck swims in the water. The rabbit jumps on the grass. The hen lays an egg. Farms give us milk and eggs.', [['farm', 'مزرعة'], ['goat', 'ماعز'], ['grass', 'عشب']], [
      ['Where does the duck swim?', ['In the water', 'On the grass', 'In a tree'], 'In the water', 'النص يقول: The duck swims in the water.'],
      ['The rabbit ___ on the grass.', ['jumps'], 'jumps', 'النص يقول: The rabbit jumps on the grass.'],
      ['Farms give us milk and ___.', ['eggs', 'books', 'cars'], 'eggs', 'آخر جملة: Farms give us milk and eggs.'],
      ['Which animal lays an egg?', ['The hen', 'The cow', 'The goat'], 'The hen', 'النص يقول: The hen lays an egg.'],
    ]],
  ],
  2: [
    ['A Busy Morning', '1–2', 'Lina wakes up at six o\u2019clock. She brushes her teeth and eats breakfast. Then she puts her books in her bag. She says goodbye to her mother and walks to school with her friend Mona.', [['wake up', 'يستيقظ'], ['breakfast', 'فطور'], ['friend', 'صديق']], [
      ['When does Lina wake up?', ['At six o\u2019clock', 'At eight o\u2019clock', 'At noon'], 'At six o\u2019clock', 'أول جملة: Lina wakes up at six o\u2019clock.'],
      ['What does Lina eat?', ['Breakfast', 'Lunch', 'Dinner'], 'Breakfast', 'النص يقول: eats breakfast.'],
      ['Lina walks to school with ___.', ['Mona'], 'Mona', 'النص يقول: walks to school with her friend Mona.'],
      ['Before school, Lina brushes her ___.', ['teeth', 'hair only', 'shoes'], 'teeth', 'النص يقول: She brushes her teeth.'],
    ]],
    ['In Our Classroom', '3–4', 'Our classroom is big and clean. There is a board, a clock, and many desks. Our teacher sings a song with us. We read a story and draw pictures. We listen and answer questions together.', [['classroom', 'فصل دراسي'], ['board', 'سبورة'], ['together', 'معًا']], [
      ['How is the classroom?', ['Big and clean', 'Small and dark', 'Old and dirty'], 'Big and clean', 'أول جملة تصف الفصل بأنه كبير ونظيف.'],
      ['What is on the wall?', ['A clock', 'A bed', 'A sofa'], 'A clock', 'النص يذكر السبورة والساعة والمكاتب.'],
      ['The students draw ___.', ['pictures'], 'pictures', 'النص يقول: draw pictures.'],
      ['What does the teacher do with the students?', ['Sings a song', 'Cooks lunch', 'Plays football'], 'Sings a song', 'النص يقول: Our teacher sings a song with us.'],
    ]],
    ['My House', '5–6', 'We live in a small house with a garden. Mum cooks in the kitchen. Dad reads in the living room. My bedroom has a bed, a desk, and a lamp. I clean my room every day.', [['garden', 'حديقة'], ['kitchen', 'مطبخ'], ['bedroom', 'غرفة نوم']], [
      ['Where does Mum cook?', ['In the kitchen', 'In the garden', 'In the bedroom'], 'In the kitchen', 'النص يقول: Mum cooks in the kitchen.'],
      ['What is in the bedroom?', ['A bed, a desk, and a lamp', 'A sofa and a TV', 'A table and chairs'], 'A bed, a desk, and a lamp', 'النص يعدد ما في غرفة النوم.'],
      ['Dad reads in the ___ room.', ['living'], 'living', 'النص يقول: in the living room.'],
      ['How often does the writer clean the room?', ['Every day', 'Every week', 'Never'], 'Every day', 'آخر جملة: I clean my room every day.'],
    ]],
  ],
  3: [
    ['Our Class Project', '1–2', 'Our class is making a project about animals. I work with my partner, Youssef. He draws the pictures and I write the words. We share ideas and help each other. Tomorrow we will present our project to the class.', [['project', 'مشروع'], ['partner', 'شريك'], ['present', 'يقدّم']], [
      ['What is the project about?', ['Animals', 'Cars', 'Food'], 'Animals', 'أول جملة: a project about animals.'],
      ['Who draws the pictures?', ['Youssef', 'The writer', 'The teacher'], 'Youssef', 'النص يقول: He draws the pictures.'],
      ['The writer writes the ___.', ['words'], 'words', 'النص يقول: I write the words.'],
      ['When will they present the project?', ['Tomorrow', 'Today', 'Next month'], 'Tomorrow', 'آخر جملة: Tomorrow we will present.'],
    ]],
    ['The Treasure Map', '3–4', 'Adam found an old map in his grandfather\u2019s house. The map showed a river, a forest, and a big tree. Adam and his sister followed the map. Under the big tree, they found a box of old coins. It was a real adventure!', [['map', 'خريطة'], ['forest', 'غابة'], ['treasure', 'كنز']], [
      ['Where did Adam find the map?', ['In his grandfather\u2019s house', 'At school', 'In the forest'], 'In his grandfather\u2019s house', 'أول جملة توضح مكان الخريطة.'],
      ['What did they find under the tree?', ['A box of old coins', 'A dog', 'A new map'], 'A box of old coins', 'النص يقول: they found a box of old coins.'],
      ['Adam went with his ___.', ['sister'], 'sister', 'النص يقول: Adam and his sister.'],
      ['The map showed a river, a forest, and a ___.', ['big tree', 'school', 'house'], 'big tree', 'النص يذكر النهر والغابة والشجرة الكبيرة.'],
    ]],
    ['My Dream', '5–6', 'Everyone has a dream. My dream is to be a doctor. I want to help sick people and make them smile. I study hard and practise every day. I believe that with work and hope, dreams can come true.', [['dream', 'حلم'], ['goal', 'هدف'], ['believe', 'يؤمن']], [
      ['What is the writer\u2019s dream?', ['To be a doctor', 'To be an artist', 'To travel'], 'To be a doctor', 'النص يقول: My dream is to be a doctor.'],
      ['Why does the writer want this job?', ['To help sick people', 'To make money', 'To play games'], 'To help sick people', 'النص يقول: I want to help sick people.'],
      ['The writer practises every ___.', ['day'], 'day', 'النص يقول: practise every day.'],
      ['Dreams can come true with work and ___.', ['hope', 'sleep', 'luck only'], 'hope', 'آخر جملة: with work and hope.'],
    ]],
  ],
  4: [
    ['Our Five Senses', '1–2', 'We learn about the world with our five senses. We see colours with our eyes and hear sounds with our ears. We smell flowers with our noses and taste food with our tongues. With our hands, we feel if things are soft or hard. Our senses keep us safe every day.', [['sense', 'حاسة'], ['smell', 'يشم'], ['taste', 'يتذوق']], [
      ['How many senses do we have?', ['Five', 'Four', 'Six'], 'Five', 'أول جملة: our five senses.'],
      ['We hear sounds with our ___.', ['ears'], 'ears', 'النص يقول: hear sounds with our ears.'],
      ['What do we taste with?', ['Our tongues', 'Our noses', 'Our hands'], 'Our tongues', 'النص يقول: taste food with our tongues.'],
      ['Our senses keep us ___.', ['safe', 'hungry', 'tired'], 'safe', 'آخر جملة: Our senses keep us safe.'],
    ]],
    ['Animals in Danger', '3–4', 'Many wild animals are in danger. Elephants need large areas to live, and penguins need cold, clean seas. People sometimes hunt animals or pollute their homes. We can help by protecting nature and keeping rivers and seas clean. Every animal has a place in our world.', [['wild', 'بري'], ['protect', 'يحمي'], ['pollute', 'يلوّث']], [
      ['What do elephants need?', ['Large areas to live', 'Cold seas', 'Small cages'], 'Large areas to live', 'النص يقول: Elephants need large areas to live.'],
      ['Penguins need cold, clean ___.', ['seas'], 'seas', 'النص يقول: penguins need cold, clean seas.'],
      ['How can we help animals?', ['Protect nature and keep water clean', 'Hunt them', 'Take them home'], 'Protect nature and keep water clean', 'النص يقول: protecting nature and keeping rivers and seas clean.'],
      ['People sometimes ___ animals.', ['hunt', 'feed only', 'teach'], 'hunt', 'النص يقول: People sometimes hunt animals.'],
    ]],
    ['A Day at Work', '5–6', 'Every job helps our community. The farmer grows wheat, and the baker makes bread from it. The nurse helps sick people in the hospital. The builder builds houses and schools. When we respect every job, our community becomes stronger.', [['farmer', 'مزارع'], ['baker', 'خبّاز'], ['community', 'مجتمع']], [
      ['Who grows wheat?', ['The farmer', 'The baker', 'The nurse'], 'The farmer', 'النص يقول: The farmer grows wheat.'],
      ['The baker makes ___ from wheat.', ['bread'], 'bread', 'النص يقول: the baker makes bread from it.'],
      ['Where does the nurse work?', ['In the hospital', 'On a farm', 'In a bakery'], 'In the hospital', 'النص يقول: helps sick people in the hospital.'],
      ['Our community becomes stronger when we ___ every job.', ['respect', 'forget', 'stop'], 'respect', 'آخر جملة: When we respect every job.'],
    ]],
  ],
  5: [
    ['Healthy Food, Healthy Body', '1–2', 'Food gives us energy, but not all food is healthy. Fruit and vegetables help our bodies grow strong. We should drink enough water and sleep well. Exercise makes our muscles and bones stronger. A healthy body helps us learn and play happily.', [['healthy', 'صحي'], ['energy', 'طاقة'], ['exercise', 'تمرين رياضي']], [
      ['What helps our bodies grow strong?', ['Fruit and vegetables', 'Sweets only', 'Fizzy drinks'], 'Fruit and vegetables', 'النص يقول: Fruit and vegetables help our bodies grow strong.'],
      ['Exercise makes our muscles and ___ stronger.', ['bones'], 'bones', 'النص يقول: makes our muscles and bones stronger.'],
      ['We should drink enough ___.', ['water', 'coffee', 'cola'], 'water', 'النص يقول: drink enough water.'],
      ['A healthy body helps us learn and ___.', ['play happily', 'sleep all day', 'watch TV'], 'play happily', 'آخر جملة: helps us learn and play happily.'],
    ]],
    ['When Nature Changes', '3–4', 'Weather can change quickly. A storm brings strong wind and heavy rain, and floods can cover streets. In other places, drought means there is very little rain for a long time. Farmers watch the weather carefully and prepare for changes. Planting trees can also help protect the land.', [['storm', 'عاصفة'], ['flood', 'فيضان'], ['drought', 'جفاف']], [
      ['What does a storm bring?', ['Strong wind and heavy rain', 'Snow only', 'Hot sun'], 'Strong wind and heavy rain', 'النص يقول: A storm brings strong wind and heavy rain.'],
      ['Drought means very little ___.', ['rain'], 'rain', 'النص يقول: drought means there is very little rain.'],
      ['Who watches the weather carefully?', ['Farmers', 'Drivers only', 'Students'], 'Farmers', 'النص يقول: Farmers watch the weather carefully.'],
      ['Planting trees can help protect the ___.', ['land', 'sea only', 'sky'], 'land', 'آخر جملة: help protect the land.'],
    ]],
    ['Saving Our Resources', '5–6', 'Water and energy are precious resources. At home, we can save water by turning off the tap and fixing leaks. We can recycle paper, plastic, and glass instead of throwing them away. Solar energy from the sun is clean and never ends. Small actions every day can protect our earth.', [['resource', 'مورد'], ['recycle', 'يعيد التدوير'], ['solar', 'شمسي']], [
      ['How can we save water at home?', ['Turn off the tap and fix leaks', 'Use more water', 'Leave taps open'], 'Turn off the tap and fix leaks', 'النص يذكر إغلاق الصنبور وإصلاح التسرب.'],
      ['Solar energy comes from the ___.', ['sun'], 'sun', 'النص يقول: Solar energy from the sun.'],
      ['What can we recycle?', ['Paper, plastic, and glass', 'Food only', 'Nothing'], 'Paper, plastic, and glass', 'النص يعدد الورق والبلاستيك والزجاج.'],
      ['Small actions every day can protect our ___.', ['earth', 'cars', 'phones'], 'earth', 'آخر جملة: can protect our earth.'],
    ]],
  ],
  6: [
    ['Amazing Places in Egypt', '1–2', 'Egypt is full of amazing places. In Luxor, ancient temples tell stories from thousands of years ago. Alexandria lies on the Mediterranean coast, while Siwa Oasis sits in the middle of the desert. Tourists come from all over the world to see our history and enjoy our nature.', [['ancient', 'قديم'], ['coast', 'ساحل'], ['oasis', 'واحة']], [
      ['Where are the ancient temples in the text?', ['In Luxor', 'In Siwa', 'In Alexandria'], 'In Luxor', 'النص يقول: In Luxor, ancient temples.'],
      ['Alexandria lies on the Mediterranean ___.', ['coast'], 'coast', 'النص يقول: on the Mediterranean coast.'],
      ['Siwa Oasis sits in the middle of the ___.', ['desert', 'sea', 'river'], 'desert', 'النص يقول: in the middle of the desert.'],
      ['Tourists come to see our history and enjoy our ___.', ['nature', 'traffic', 'factories'], 'nature', 'آخر جملة: enjoy our nature.'],
    ]],
    ['Protecting Nature', '3–4', 'Every animal and plant has a habitat where it lives and grows. Pollution in rivers and seas destroys these homes and puts species in danger. Nature reserves protect wildlife and give animals a safe place. When we observe nature quietly and keep it clean, we preserve it for the future.', [['habitat', 'موطن طبيعي'], ['species', 'نوع'], ['reserve', 'محمية']], [
      ['What is a habitat?', ['Where an animal or plant lives and grows', 'A kind of food', 'A big city'], 'Where an animal or plant lives and grows', 'أول جملة تعرّف الموطن الطبيعي.'],
      ['Pollution puts species in ___.', ['danger'], 'danger', 'النص يقول: puts species in danger.'],
      ['What do nature reserves do?', ['Protect wildlife', 'Build factories', 'Catch animals'], 'Protect wildlife', 'النص يقول: Nature reserves protect wildlife.'],
      ['We preserve nature for the ___.', ['future', 'past', 'market'], 'future', 'آخر جملة: preserve it for the future.'],
    ]],
    ['Made in Egypt', '5–6', 'Egyptian products are known for their quality. Our cotton is famous all over the world, and farmers grow oranges that we export to many countries. Handicrafts show the skill and culture of Egyptian makers. When we buy local products, we support workers and help our country grow.', [['product', 'منتج'], ['quality', 'جودة'], ['export', 'يصدّر']], [
      ['What is famous all over the world?', ['Egyptian cotton', 'Egyptian cars', 'Egyptian phones'], 'Egyptian cotton', 'النص يقول: Our cotton is famous all over the world.'],
      ['Farmers grow oranges that we ___ to many countries.', ['export'], 'export', 'النص يقول: oranges that we export.'],
      ['Handicrafts show the skill and ___ of makers.', ['culture', 'money', 'speed'], 'culture', 'النص يقول: show the skill and culture.'],
      ['Buying local products supports ___.', ['workers', 'tourists only', 'imports'], 'workers', 'آخر جملة: we support workers.'],
    ]],
  ],
  7: [
    ['Smart Digital Life', '1–2', 'Digital devices help us learn, communicate, and create. But we must use them wisely. Keep your password secret and never share personal information with strangers. Be polite in messages and comments, and rest your eyes from the screen. A smart digital life is both useful and safe.', [['device', 'جهاز'], ['password', 'كلمة مرور'], ['online', 'عبر الإنترنت']], [
      ['What should we keep secret?', ['Our password', 'Our homework', 'Our school name only'], 'Our password', 'النص يقول: Keep your password secret.'],
      ['We should never share personal information with ___.', ['strangers'], 'strangers', 'النص يقول: never share personal information with strangers.'],
      ['How should we be in messages?', ['Polite', 'Rude', 'Silent always'], 'Polite', 'النص يقول: Be polite in messages and comments.'],
      ['A smart digital life is useful and ___.', ['safe', 'dangerous', 'boring'], 'safe', 'آخر جملة: both useful and safe.'],
    ]],
    ['Learning to Learn', '3–4', 'Good learners are not born; they build good habits. They review their notes, ask questions, and learn from mistakes instead of fearing them. Focusing on one task at a time helps memory, and short breaks keep the mind fresh. Step by step, practice turns small progress into real success.', [['habit', 'عادة'], ['mistake', 'خطأ'], ['focus', 'تركيز']], [
      ['Good learners build good ___.', ['habits', 'excuses', 'games'], 'habits', 'أول جملة: they build good habits.'],
      ['What should we do with mistakes?', ['Learn from them', 'Fear them', 'Hide them'], 'Learn from them', 'النص يقول: learn from mistakes instead of fearing them.'],
      ['Focusing on one task helps our ___.', ['memory'], 'memory', 'النص يقول: helps memory.'],
      ['Practice turns small progress into real ___.', ['success', 'failure', 'noise'], 'success', 'آخر جملة: into real success.'],
    ]],
    ['Dreams and the Future', '5–6', 'Everyone dreams about the future, but dreams need plans. A student who wants to become an engineer studies maths and science seriously. Another who loves helping people prepares to be a doctor. When we set clear goals and work for them every day, our dreams move closer to reality.', [['career', 'مهنة مستقبلية'], ['goal', 'هدف'], ['future', 'مستقبل']], [
      ['Dreams need ___.', ['plans', 'luck only', 'sleep'], 'plans', 'أول جملة: dreams need plans.'],
      ['A future engineer studies maths and ___.', ['science'], 'science', 'النص يقول: studies maths and science.'],
      ['Who prepares to be a doctor?', ['A student who loves helping people', 'A student who loves games', 'A student who hates study'], 'A student who loves helping people', 'النص يقول: Another who loves helping people.'],
      ['Dreams move closer when we set goals and ___.', ['work every day', 'wait only', 'forget them'], 'work every day', 'آخر جملة: set clear goals and work for them every day.'],
    ]],
  ],
  8: [
    ['Your Digital Footprint', '1–2', 'Everything you post online leaves a digital footprint. Photos, comments, and messages can stay on the internet for years, even after you delete them. That is why you should think before you post and check your privacy settings. A careful footprint protects your future.', [['footprint', 'بصمة رقمية'], ['privacy', 'خصوصية'], ['post', 'منشور']], [
      ['What leaves a digital footprint?', ['Everything you post online', 'Only photos', 'Only games'], 'Everything you post online', 'أول جملة توضح ذلك.'],
      ['Posts can stay online for ___.', ['years'], 'years', 'النص يقول: can stay on the internet for years.'],
      ['What should you check?', ['Your privacy settings', 'Your games', 'Your photos only'], 'Your privacy settings', 'النص يقول: check your privacy settings.'],
      ['A careful footprint protects your ___.', ['future', 'phone', 'password only'], 'future', 'آخر جملة: protects your future.'],
    ]],
    ['Facing Challenges', '3–4', 'Life is full of challenges, from difficult exams to new schools. Challenges can feel scary, but they also teach us patience and courage. When we look for solutions, ask for support, and keep trying, we grow stronger. Every problem we overcome prepares us for the next one.', [['challenge', 'تحدٍ'], ['patience', 'صبر'], ['overcome', 'يتغلب على']], [
      ['Challenges teach us patience and ___.', ['courage', 'fear', 'anger'], 'courage', 'النص يقول: teach us patience and courage.'],
      ['When facing a problem, we should look for ___.', ['solutions'], 'solutions', 'النص يقول: look for solutions.'],
      ['What else should we do?', ['Ask for support and keep trying', 'Give up quickly', 'Hide from everyone'], 'Ask for support and keep trying', 'النص يقول: ask for support, and keep trying.'],
      ['Every problem we overcome prepares us for the ___.', ['next one', 'past', 'holiday'], 'next one', 'آخر جملة: prepares us for the next one.'],
    ]],
    ['Young Innovators', '5–6', 'Innovators start with a simple idea: how can I solve this problem? They test their ideas, learn from experiments, and improve their designs again and again. Teamwork makes inventions better because different minds see different solutions. The future belongs to those who create it.', [['inventor', 'مخترع'], ['experiment', 'تجربة'], ['teamwork', 'عمل جماعي']], [
      ['Innovators start with a simple ___.', ['idea', 'machine', 'factory'], 'idea', 'أول جملة: start with a simple idea.'],
      ['They improve their designs again and ___.', ['again'], 'again', 'النص يقول: improve their designs again and again.'],
      ['Why does teamwork help?', ['Different minds see different solutions', 'It is faster always', 'One person rests'], 'Different minds see different solutions', 'النص يوضح سبب فائدة العمل الجماعي.'],
      ['The future belongs to those who ___.', ['create it', 'wait for it', 'fear it'], 'create it', 'آخر جملة: The future belongs to those who create it.'],
    ]],
  ],
  9: [
    ['Who Am I?', '1–2', 'Our identity is more than our name. It includes our background, our values, and the things we are proud of. A confident person can describe himself honestly while respecting the identities of others. When we understand who we are, we communicate with others more clearly and kindly.', [['identity', 'هوية'], ['value', 'قيمة'], ['confident', 'واثق']], [
      ['Identity includes background, values, and things we are ___ of.', ['proud', 'afraid', 'tired'], 'proud', 'النص يقول: the things we are proud of.'],
      ['A confident person describes himself ___.', ['honestly'], 'honestly', 'النص يقول: describe himself honestly.'],
      ['We should respect the identities of ___.', ['others', 'nobody', 'ourselves only'], 'others', 'النص يقول: respecting the identities of others.'],
      ['Understanding ourselves helps us communicate more clearly and ___.', ['kindly', 'loudly', 'quickly only'], 'kindly', 'آخر جملة: more clearly and kindly.'],
    ]],
    ['Machines That Learn', '3–4', 'Artificial intelligence allows machines to learn from data. A smart system can recognise faces, predict patterns, and even generate pictures from words. These tools can help doctors, teachers, and engineers, but humans must still think carefully about how to use them. Technology is powerful; wisdom makes it useful.', [['intelligence', 'ذكاء'], ['data', 'بيانات'], ['predict', 'يتنبأ']], [
      ['AI allows machines to learn from ___.', ['data', 'books only', 'people\u2019s dreams'], 'data', 'أول جملة: learn from data.'],
      ['A smart system can generate pictures from ___.', ['words'], 'words', 'النص يقول: generate pictures from words.'],
      ['Who can AI tools help?', ['Doctors, teachers, and engineers', 'Nobody', 'Only gamers'], 'Doctors, teachers, and engineers', 'النص يعدد الأطباء والمعلمين والمهندسين.'],
      ['Technology is powerful; ___ makes it useful.', ['wisdom', 'speed', 'money'], 'wisdom', 'آخر جملة: wisdom makes it useful.'],
    ]],
    ['Designing Solutions', '5–6', 'Design thinking begins with a real problem. First, designers identify what users truly need. Then they build a simple prototype and test it. Feedback shows what works and what must change. By collaborating and evaluating honestly, a small idea can become a solution that helps many people.', [['prototype', 'نموذج أولي'], ['feedback', 'ملاحظات'], ['evaluate', 'يقيّم']], [
      ['Design thinking begins with a real ___.', ['problem', 'product', 'party'], 'problem', 'أول جملة: begins with a real problem.'],
      ['After identifying needs, designers build a simple ___.', ['prototype'], 'prototype', 'النص يقول: build a simple prototype.'],
      ['What shows what must change?', ['Feedback', 'Luck', 'Advertising'], 'Feedback', 'النص يقول: Feedback shows what works and what must change.'],
      ['A small idea can become a solution that helps ___ people.', ['many', 'no', 'rich only'], 'many', 'آخر جملة: helps many people.'],
    ]],
  ],
};

const STORE_KEY = 'amergo-reading-v1';
function loadScores() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch { return {}; }
}
function saveScore(id, score, total) {
  try {
    const all = loadScores();
    const prev = all[id];
    if (!prev || score >= prev.score) all[id] = { score, total };
    localStorage.setItem(STORE_KEY, JSON.stringify(all));
  } catch {}
}

export const readingCounts = {
  texts: Object.values(TEXTS).reduce((n, rows) => n + rows.length, 0),
  questions: Object.values(TEXTS).flat().reduce((n, t) => n + t[4].length, 0),
};

export function openReading({ grade = 9, unit = 1 } = {}) {
  if (document.querySelector('.reading-dialog')) return;
  const rows = TEXTS[grade] || TEXTS[9];
  const d = document.createElement('section');
  d.className = 'reading-dialog dictionary-dialog';
  document.body.append(d);
  const close = () => { stopSystemVoice(); d.remove(); };
  d.onclose = close;

  function list() {
    stopSystemVoice();
    const scores = loadScores();
    d.innerHTML =
      '<button type="button" class="secondary" data-close-reading>رجوع</button>' +
      rows.map((t, i) => {
        const id = `g${grade}-r${i}`;
        const s = scores[id];
        return '<section class="panel"><h3 dir="ltr">' + esc(t[0]) + '</h3>' +
          '<p class="small muted">وحدات ' + esc(t[1]) + ' · ' + t[4].length + ' أسئلة فهم' +
          (s ? ' · أفضل نتيجة: ' + s.score + ' من ' + s.total : '') + '</p>' +
          '<button type="button" class="primary" data-read="' + i + '">' + (s ? 'حل أسئلة الفهم فقط' : 'اقرأ وحل الأسئلة') + '</button>' + '</section>';
      }).join('');
    d.querySelector('[data-close-reading]').addEventListener('click', close);
    d.querySelectorAll('[data-read]').forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.read), !!loadScores()[`g${grade}-r${Number(b.dataset.read)}`])));
  }

  function show(i, questionsOnly = false) {
    const [title, units, text, vocab, questions] = rows[i];
    let qi = 0, score = 0, checked = false, selected = '';
    function renderText() {
      d.innerHTML =
        '<section class="panel"><h3 dir="ltr">' + esc(title) + '</h3>' +
        '' +
        '<p dir="ltr" style="line-height:1.9">' + esc(text) + '</p>' +
        '<p>' + vocab.map(([en, ar]) => '<span class="small"><bdi dir="ltr">' + esc(en) + '</bdi> = ' + esc(ar) + '</span>').join(' · ') + '</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button type="button" class="secondary" data-listen>استمع إلى النص</button>' +
        '<button type="button" class="primary" data-start>ابدأ أسئلة الفهم</button>' +
        '<button type="button" class="plain" data-back>كل النصوص</button></div>' +
        '<p class="small muted" data-listen-state role="status"></p></section>';
      d.querySelector('[data-back]').addEventListener('click', list);
      d.querySelector('[data-start]').addEventListener('click', () => { qi = 0; score = 0; renderQuestion(); });
      d.querySelector('[data-listen]').addEventListener('click', async () => {
        const state = d.querySelector('[data-listen-state]');
        state.textContent = 'جارٍ تشغيل الصوت…';
        const kind = await playSystemVoice(text, 'en', { grade });
        state.textContent = kind === 'unavailable' ? 'تعذر تشغيل الصوت على هذا الجهاز؛ اقرأ النص بنفسك.' : 'الصوت يعمل بصوت الجهاز الإنجليزي.';
      });
    }
    function renderQuestion() {
      checked = false; selected = '';
      const [q, options, answer, explanation] = questions[qi];
      const typing = options.length === 1;
      d.innerHTML =
        '<section class="panel"><p class="small muted">سؤال ' + (qi + 1) + ' من ' + questions.length + ' · نتيجتك حتى الآن: ' + score + '</p>' +
        '<div style="height:8px;border-radius:99px;background:rgba(127,127,127,.25);overflow:hidden"><div style="height:100%;width:' + Math.round((qi / questions.length) * 100) + '%;background:currentColor;opacity:.55"></div></div>' +
        '<h3 dir="ltr">' + esc(q) + '</h3>' +
        (typing
          ? '<label>اكتب الإجابة بالإنجليزية<input dir="ltr" data-answer autocomplete="off" style="display:block;width:100%;margin-top:6px;padding:12px;border-radius:12px" /></label>'
          : '<div class="choices">' + options.map((o) => '<button type="button" class="choice" data-option="' + esc(o) + '" dir="ltr">' + esc(o) + '</button>').join('') + '</div>') +
        '<div data-feedback></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
        '<button type="button" class="primary" data-check>تحقق من الإجابة</button>' +
        '<button type="button" class="plain" data-text>ارجع إلى النص</button></div></section>';
      d.querySelector('[data-text]').addEventListener('click', renderText);
      d.querySelectorAll('[data-option]').forEach((b) => b.addEventListener('click', () => {
        if (checked) return;
        selected = b.dataset.option;
        d.querySelectorAll('[data-option]').forEach((x) => x.classList.toggle('selected', x === b));
      }));
      d.querySelector('[data-check]').addEventListener('click', () => {
        const btn = d.querySelector('[data-check]');
        if (checked) {
          qi++;
          if (qi < questions.length) renderQuestion(); else renderResult();
          return;
        }
        const given = typing ? (d.querySelector('[data-answer]')?.value || '').trim() : selected;
        const fb = d.querySelector('[data-feedback]');
        if (!given) { fb.innerHTML = '<p class="feedback">اختر أو اكتب إجابة أولًا.</p>'; return; }
        checked = true;
        const ok = given.toLowerCase().replace(/[.?!]+$/, '') === answer.toLowerCase();
        if (ok) score++;
        fb.innerHTML = '<div class="feedback ' + (ok ? 'good' : 'bad') + '"><strong>' +
          (ok ? 'إجابة صحيحة، أحسنت!' : 'ليست الإجابة الصحيحة.') + '</strong>' +
          (ok ? '' : '<p>إجابتك: <bdi dir="ltr">' + esc(given) + '</bdi><br>الإجابة الصحيحة: <bdi dir="ltr">' + esc(answer) + '</bdi></p>') +
          '<p>' + esc(explanation) + '</p></div>';
        btn.textContent = qi + 1 < questions.length ? 'السؤال التالي' : 'اعرض النتيجة';
      });
    }
    function renderResult() {
      saveScore(`g${grade}-r${i}`, score, questions.length);
      d.innerHTML =
        '<section class="panel"><h3>نتيجتك في «<span dir="ltr">' + esc(title) + '</span>»</h3>' +
        '<p style="font-size:28px"><strong>' + score + ' من ' + questions.length + '</strong></p>' +
        '<p class="muted">' + (score === questions.length ? 'ممتاز! فهمت النص كله.' : score >= Math.ceil(questions.length / 2) ? 'جيد! راجع الشرح وحاول مرة أخرى لتثبيت الفهم.' : 'لا بأس؛ اقرأ النص مرة أخرى ثم أعد المحاولة.') + '</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button type="button" class="primary" data-retry>حل الأسئلة مرة أخرى</button>' +
        '<button type="button" class="secondary" data-back>كل النصوص</button></div></section>';
      d.querySelector('[data-retry]').addEventListener('click', () => { qi = 0; score = 0; renderQuestion(); });
      d.querySelector('[data-back]').addEventListener('click', list);
    }
    if (questionsOnly) { qi = 0; score = 0; renderQuestion(); } else renderText();
  }

  openPage(d, 'reading', 'نصوص قراءة وأسئلة فهم');
  list();
}
