// Large grammar question bank: every unit grammar focus gets dozens of
// original choose-the-correct-answer questions in El-Moasser style, each
// with a short Arabic explanation. Questions are generated from pattern
// tables (subjects, verbs, adjectives, contexts) so each focus is
// practised from many angles, not just two or three examples.
import { verbForms } from './verb-forms.js';

const q = (word, answer, wrong, explanation) => ({
  word, answer,
  options: [answer, ...[...new Set(wrong)].filter((x) => x !== answer).slice(0, 3)],
  explanation,
});

const sForm = (v) => {
  if (v === 'have') return 'has';
  if (/(s|x|z|ch|sh|o)$/.test(v)) return v + 'es';
  if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ies';
  return v + 's';
};
const ingForm = (v) => {
  if (v === 'travel') return 'travelling';
  if (/ie$/.test(v)) return v.slice(0, -2) + 'ying';
  if (/[^aeiou]e$/.test(v) && v.length > 3) return v.slice(0, -1) + 'ing';
  if (/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(v) && v.length <= 5) return v + v.slice(-1) + 'ing';
  return v + 'ing';
};

const NAMES = ['Omar', 'Sara', 'Ali', 'Mona', 'Youssef', 'Lina', 'Adam', 'Nour', 'Karim', 'Hana'];
const VERBS = ['play', 'read', 'write', 'watch', 'study', 'teach', 'wash', 'fix', 'carry', 'try', 'fly', 'swim', 'sing', 'draw', 'cook', 'clean', 'help', 'visit', 'travel', 'work', 'live', 'like', 'speak', 'listen', 'learn', 'practise', 'go', 'do', 'have', 'run', 'eat', 'drink', 'sleep', 'walk', 'talk', 'look', 'smile', 'laugh', 'dance', 'jump'];
const OBJECTS = {
  play: 'football', read: 'a story', write: 'a letter', watch: 'TV', study: 'English',
  teach: 'children', wash: 'the car', fix: 'the bike', carry: 'the bag', try: 'hard',
  fly: 'a kite', swim: 'in the pool', sing: 'a song', draw: 'a picture', cook: 'rice',
  clean: 'the room', help: 'his friend', visit: 'Grandma', travel: 'by bus', work: 'hard',
  live: 'in Cairo', like: 'music', speak: 'English', listen: 'to music', learn: 'new words',
  practise: 'English', go: 'to school', do: 'homework', have: 'a brother', run: 'in the park',
  eat: 'breakfast', drink: 'water', sleep: 'early', walk: 'to school', talk: 'to friends',
  look: 'at the board', smile: 'at people', laugh: 'a lot', dance: 'well', jump: 'high',
};

function presentSimple() {
  const out = [];
  VERBS.forEach((v, i) => {
    const name = NAMES[i % NAMES.length];
    out.push(q(`${name} ___ ${OBJECTS[v]} every day.`, sForm(v), [v, ingForm(v), verbForms(v).past],
      `مع ${name} (مفرد) نضيف s للفعل في المضارع البسيط: ${sForm(v)}.`));
    const plural = ['They', 'We', 'The students', 'My friends'][i % 4];
    out.push(q(`${plural} ___ ${OBJECTS[v]} every day.`, v, [sForm(v), ingForm(v), verbForms(v).past],
      `مع ${plural} (جمع) نستخدم الفعل الأساسي: ${v}.`));
  });
  VERBS.slice(0, 14).forEach((v, i) => {
    const name = NAMES[(i + 3) % NAMES.length];
    out.push(q(`${name} does not ___ ${OBJECTS[v]} on Fridays.`, v, [sForm(v), ingForm(v), verbForms(v).past],
      `بعد does not يأتي الفعل الأساسي: ${v}.`));
    out.push(q(`___ ${name} ${v} ${OBJECTS[v]} every day?`, 'Does', ['Do', 'Is', 'Are'],
      `سؤال المضارع البسيط مع المفرد يبدأ بـ Does.`));
  });
  return out;
}

function verbToBe() {
  const rows = [
    ['I', 'am'], ['He', 'is'], ['She', 'is'], ['It', 'is'],
    ['We', 'are'], ['You', 'are'], ['They', 'are'],
  ];
  const complements = ['happy', 'a student', 'kind', 'ready', 'at school', 'my friend', 'busy', 'hungry'];
  const out = [];
  rows.forEach(([subject, be], i) => {
    complements.forEach((c, j) => {
      if ((i + j) % 2) return;
      out.push(q(`${subject} ___ ${c}.`, be, ['am', 'is', 'are'],
        `مع ${subject} نستخدم ${be}.`));
    });
  });
  NAMES.forEach((name, i) => {
    out.push(q(`${name} ___ ${['kind', 'happy', 'a good student', 'my friend'][i % 4]}.`, 'is', ['am', 'are'],
      `الاسم المفرد يأخذ is.`));
  });
  out.push(q('The children ___ in the garden.', 'are', ['is', 'am'], 'الجمع يأخذ are.'));
  out.push(q('My books ___ on the desk.', 'are', ['is', 'am'], 'books جمع وتأخذ are.'));
  out.push(q('The cat ___ under the table.', 'is', ['are', 'am'], 'المفرد يأخذ is.'));
  return out;
}

function canModal(negative = false) {
  const skills = [
    ['swim', 'يسبح'], ['fly', 'يطير'], ['sing', 'يغني'], ['dance', 'يرقص'],
    ['draw', 'يرسم'], ['read', 'يقرأ'], ['write', 'يكتب'], ['run', 'يجري'],
    ['jump', 'يقفز'], ['climb', 'يتسلق'], ['cook', 'يطهو'],
    ['ride a bike', 'يركب دراجة'], ['speak English', 'يتكلم الإنجليزية'],
    ['play football', 'يلعب كرة القدم'], ['count to twenty', 'يعد حتى عشرين'],
    ['spell my name', 'يتهجى اسمي'],
  ];
  const subjects = ['I', 'She', 'He', 'We', 'They', 'The bird', 'The fish', 'My sister'];
  const out = [];
  skills.forEach(([skill, cue], i) => {
    const subject = subjects[i % subjects.length];
    const base = skill.split(' ')[0];
    const rest = skill.split(' ').slice(1).join(' ');
    out.push(q(`${subject} can ___${rest ? ' ' + rest : ''}. (${cue})`, base,
      [sForm(base), ingForm(base), verbForms(base).past],
      `بعد can يأتي الفعل الأساسي بدون إضافات: ${base}.`));
  });
  const facts = [
    ['Birds', 'fly', 'can'], ['Fish', 'fly', 'cannot'], ['Fish', 'swim', 'can'],
    ['A baby', 'read', 'cannot'], ['Penguins', 'fly', 'cannot'], ['Penguins', 'swim', 'can'],
    ['A cat', 'climb trees', 'can'], ['A dog', 'speak English', 'cannot'],
    ['We', 'see with our eyes', 'can'], ['We', 'hear with our eyes', 'cannot'],
    ['A duck', 'swim', 'can'], ['A duck', 'talk', 'cannot'],
    ['Elephants', 'jump', 'cannot'], ['Monkeys', 'climb trees', 'can'],
    ['A baby', 'walk', 'cannot'], ['Birds', 'sing', 'can'],
    ['Snakes', 'walk', 'cannot'], ['Horses', 'run fast', 'can'],
  ];
  facts.forEach(([subject, skill, answer]) => {
    out.push(q(`${subject} ___ ${skill}.`, answer, ['can', 'cannot', 'cans'],
      answer === 'can' ? `${subject} تستطيع: can.` : `${subject} لا تستطيع: cannot.`));
  });
  return out;
}

function possessive() {
  const owners = [
    ['I have a pen.', 'my', 'pen'], ['You have a book.', 'your', 'book'],
    ['He has a bike.', 'his', 'bike'], ['She has a bag.', 'her', 'bag'],
    ['We have a house.', 'our', 'house'], ['They have a car.', 'their', 'car'],
    ['I love my mother.', 'my', 'mother'], ['She helps her friend.', 'her', 'friend'],
  ];
  const out = owners.map(([cue, answer, noun]) =>
    q(`${cue} This is ___ ${noun}.`, answer, ['my', 'your', 'his', 'her', 'our', 'their'],
      `${answer} تعني «خاصتي/خاصته» حسب المالك في الجملة الأولى.`));
  const family = [
    ['This is ___ mother. (خاصتي)', 'my'], ['Is this ___ book? (خاصتك)', 'your'],
    ['Omar rides ___ bike to school.', 'his'], ['Sara writes in ___ notebook.', 'her'],
    ['We clean ___ classroom every day.', 'our'], ['The children play with ___ toys.', 'their'],
    ['The cat drinks ___ milk.', 'its'], ['I brush ___ teeth every morning. (خاصتي)', 'my'],
    ['She washes ___ hands before lunch.', 'her'], ['He does ___ homework at night.', 'his'],
    ['They visit ___ grandparents on Friday.', 'their'], ['We love ___ school. (خاصتنا)', 'our'],
  ];
  family.forEach(([sentence, answer]) =>
    out.push(q(sentence, answer, ['my', 'your', 'his', 'her', 'our', 'their', 'its'],
      `قبل الاسم نستخدم صفة الملكية ${answer}.`)));
  return out;
}

function coloursShapes() {
  const shapes = ['circle', 'square', 'triangle', 'rectangle', 'heart', 'diamond', 'oval', 'star'];
  const colours = ['red', 'blue', 'green', 'yellow', 'pink', 'brown', 'grey', 'purple'];
  const out = [];
  const colourClues = [
    ['red', 'like a tomato'], ['blue', 'like the sky'], ['green', 'like grass'],
    ['yellow', 'like a banana'], ['pink', 'like a rose'], ['brown', 'like chocolate'],
    ['grey', 'like an elephant'], ['purple', 'like grapes'],
  ];
  shapes.forEach((shape, i) => {
    const [colour, clue] = colourClues[i];
    out.push(q(`The ${shape} is ___, ${clue}.`, colour, colours,
      `نصف الشكل بلونه: ${colour}.`));
    out.push(q(`Two ___ are ${colours[(i + 3) % colours.length]}.`, shape + 's', [shape, 'a ' + shape, shape + 'es'],
      `بعد two نستخدم الجمع: ${shape}s.`));
    out.push(q(`I can see a ___ ${shape}, ${clue}.`, colour, colours,
      `الصفة (اللون) تأتي قبل الاسم: a ${colour} ${shape}.`));
  });
  out.push(q('A triangle has ___ sides.', 'three', ['two', 'four', 'five'], 'المثلث له ثلاثة أضلاع.'));
  out.push(q('A square has ___ sides.', 'four', ['three', 'five', 'six'], 'المربع له أربعة أضلاع.'));
  return out;
}

function greetings() {
  return [
    q('___ morning, teacher!', 'Good', ['Goodbye', 'Thank', 'Please'], 'نحيي في الصباح بـ Good morning.'),
    q('___ afternoon, Miss Sara.', 'Good', ['Goodbye', 'Hello is', 'Thank'], 'نحيي بعد الظهر بـ Good afternoon.'),
    q('___ evening, Dad.', 'Good', ['Goodbye', 'Please', 'Sorry'], 'نحيي في المساء بـ Good evening.'),
    q('Good ___. Sleep well!', 'night', ['morning', 'afternoon', 'hello'], 'قبل النوم نقول Good night.'),
    q('My name ___ Omar.', 'is', ['am', 'are'], 'مع my name نستخدم is.'),
    q('What ___ your name?', 'is', ['am', 'are'], 'نسأل عن الاسم بـ What is your name?'),
    q('How ___ you today?', 'are', ['is', 'am'], 'نسأل عن الحال بـ How are you?'),
    q('I am ___, thank you.', 'fine', ['goodbye', 'please', 'sorry'], 'نرد على How are you بـ I am fine.'),
    q('Nice to ___ you.', 'meet', ['meets', 'meeting'], 'Nice to meet you تعني سعيد بلقائك.'),
    q('___ you later!', 'See', ['Look', 'Watch', 'Say'], 'See you later تعني أراك لاحقًا.'),
    q('___ birthday to you!', 'Happy', ['Good', 'Nice', 'Fine'], 'نهنئ بعيد الميلاد بـ Happy birthday.'),
    q('Thank you very ___.', 'much', ['many', 'more', 'lot'], 'Thank you very much تعني شكرًا جزيلًا.'),
    q('You are ___.', 'welcome', ['please', 'sorry', 'fine'], 'نرد على الشكر بـ You are welcome.'),
    q('Excuse ___, where is the library?', 'me', ['I', 'my', 'mine'], 'Excuse me تعني عذرًا.'),
    q('I am ___ Egypt.', 'from', ['of from', 'at from', 'in from'], 'I am from تعني أنا من.'),
    q('She is ___ years old.', 'nine', ['nine years', 'years nine', 'old nine'], 'نقول العمر: nine years old.'),
    q('How ___ are you?', 'old', ['many', 'much', 'long'], 'نسأل عن العمر بـ How old are you?'),
    q('Where ___ you live?', 'do', ['does', 'is', 'are'], 'سؤال المضارع مع you يبدأ بـ do.'),
    q('I live ___ Cairo.', 'in', ['on', 'at in', 'to'], 'مع المدن نستخدم in.'),
    q('___ is your friend? — He is Ali.', 'Who', ['What', 'Where', 'When'], 'نسأل عن الشخص بـ Who.'),
  ];
}

function howMany() {
  const plurals = [
    ['pencils', 'أقلام رصاص'], ['books', 'كتب'], ['apples', 'تفاح'], ['chairs', 'كراسي'],
    ['students', 'طلاب'], ['cars', 'سيارات'], ['birds', 'طيور'], ['flowers', 'زهور'],
    ['eggs', 'بيض'], ['stars', 'نجوم'], ['crayons', 'أقلام تلوين'], ['desks', 'مكاتب'],
  ];
  const out = plurals.map(([p, cue]) =>
    q(`How many ___ are there? (${cue})`, p, [p.slice(0, -1), 'a ' + p.slice(0, -1), p + 's'],
      `بعد how many نستخدم الجمع: ${p}.`));
  const aAn = [
    ['apple', 'an'], ['orange', 'an'], ['egg', 'an'], ['umbrella', 'an'], ['elephant', 'an'],
    ['book', 'a'], ['pen', 'a'], ['cat', 'a'], ['dog', 'a'], ['house', 'a'], ['university', 'a'], ['hour', 'an'],
  ];
  aAn.forEach(([noun, answer]) =>
    out.push(q(`This is ___ ${noun}.`, answer, ['a', 'an', 'the a'],
      answer === 'an' ? `قبل صوت متحرك نستخدم an.` : `قبل صوت ساكن نستخدم a.`)));
  out.push(q('How many ___ do you have? — I have two brothers.', 'brothers', ['brother', 'a brother'], 'بعد how many جمع.'));
  out.push(q('There are ___ students in our class.', 'thirty', ['thirty student', 'a thirty'], 'العدد قبل الجمع.'));
  return out;
}

function imperatives() {
  const rows = [
    ['___ your book, please.', 'Open', ['Opens', 'Opening', 'Opened']],
    ['___ the door, please.', 'Close', ['Closes', 'Closing', 'Closed']],
    ['___ up, please.', 'Stand', ['Stands', 'Standing', 'Stood']],
    ['___ down, please.', 'Sit', ['Sits', 'Sitting', 'Sat']],
    ['___ carefully to your teacher.', 'Listen', ['Listens', 'Listening', 'Listened']],
    ['___ the story aloud.', 'Read', ['Reads', 'Reading', 'Readed']],
    ['___ your name here.', 'Write', ['Writes', 'Writing', 'Wrote']],
    ['___ a picture of your family.', 'Draw', ['Draws', 'Drawing', 'Drew']],
    ['___ the star yellow.', 'Colour', ['Colours', 'Colouring', 'Coloured']],
    ['___ to the board.', 'Point', ['Points', 'Pointing', 'Pointed']],
    ['___ your hand to answer.', 'Raise', ['Raises', 'Raising', 'Raised']],
    ['___ your hands before eating.', 'Wash', ['Washes', 'Washing', 'Washed']],
    ['___ your teeth every morning.', 'Brush', ['Brushes', 'Brushing', 'Brushed']],
    ['___ your room today.', 'Clean', ['Cleans', 'Cleaning', 'Cleaned']],
    ['___ your friend with homework.', 'Help', ['Helps', 'Helping', 'Helped']],
    ['___ quiet in the library.', 'Be', ['Is', 'Are', 'Being']],
    ['___ careful when you cross the street.', 'Be', ['Is', 'Are', 'Being']],
    ['___ not run in class.', 'Do', ['Does', 'Is', 'Are']],
    ['___ not shout, please.', 'Do', ['Does', 'Is', 'Are']],
    ['___ us sing a song.', 'Let', ['Lets', 'Letting', 'Leted']],
    ['___ me the book, please.', 'Give', ['Gives', 'Giving', 'Gave']],
    ['___ your bag here.', 'Put', ['Puts', 'Putting', 'Putten']],
    ['___ at the picture.', 'Look', ['Looks', 'Looking', 'Looked']],
    ['___ after me: hello.', 'Repeat', ['Repeats', 'Repeating', 'Repeated']],
  ];
  return rows.map(([sentence, answer, wrong]) =>
    q(sentence, answer, wrong, `الأمر يبدأ بالفعل الأساسي: ${answer}.`));
}

function routines() {
  const times = ['six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const out = times.map((t) =>
    q(`I get up ___ ${t} o'clock.`, 'at', ['in', 'on', 'to'], `مع الساعة نستخدم at.`));
  const habits = [
    ['She ___ breakfast at seven.', 'eats', ['eat', 'eating']],
    ['He ___ to school by bus.', 'goes', ['go', 'going']],
    ['We ___ our homework in the evening.', 'do', ['does', 'doing']],
    ['They ___ football on Friday.', 'play', ['plays', 'playing']],
    ['My mother ___ lunch at noon.', 'cooks', ['cook', 'cooking']],
    ['I ___ my teeth before bed.', 'brush', ['brushes', 'brushing']],
    ['The bus ___ at eight every morning.', 'arrives', ['arrive', 'arriving']],
    ['Sara ___ her bag before school.', 'packs', ['pack', 'packing']],
  ];
  habits.forEach(([s, a, w]) => out.push(q(s, a, w, 'روتين يومي بالمضارع البسيط.')));
  out.push(q('I go to school ___ the morning.', 'in', ['at', 'on', 'to'], 'in the morning تعني في الصباح.'));
  out.push(q('We sleep ___ night.', 'at', ['in', 'on', 'to'], 'at night تعني ليلًا.'));
  out.push(q('School starts ___ Sunday.', 'on', ['in', 'at', 'to'], 'مع أيام الأسبوع نستخدم on.'));
  out.push(q('___ , I brush my teeth. Then I eat breakfast.', 'First', ['Yesterday', 'Never', 'Finally first'], 'First لبداية الترتيب.'));
  return out;
}

function prepositions() {
  const scenes = [
    ['The cat is ___ the table. (تحت)', 'under', 'تحت الطاولة under.'],
    ['The book is ___ my bag. (داخل)', 'in', 'داخل الحقيبة in.'],
    ['The picture is ___ the wall. (على)', 'on', 'على الحائط on.'],
    ['The dog is ___ the door. (خلف)', 'behind', 'خلف الباب behind.'],
    ['The ball is ___ the chair. (تحت)', 'under', 'تحت الكرسي under.'],
    ['The lamp is ___ the desk. (فوق سطح)', 'on', 'فوق المكتب on.'],
    ['The keys are ___ the box. (داخل)', 'in', 'داخل الصندوق in.'],
    ['The boy is ___ the tree. (خلف)', 'behind', 'خلف الشجرة behind.'],
    ['The cup is ___ the table. (على)', 'on', 'على الطاولة on.'],
    ['The shoes are ___ the bed. (تحت)', 'under', 'تحت السرير under.'],
    ['The fish is ___ the water. (داخل)', 'in', 'في الماء in.'],
    ['The bird is ___ the tree. (داخل أغصانها)', 'in', 'في الشجرة in.'],
    ['The school is ___ the park. (بجوار)', 'next to', 'بجوار الحديقة next to.'],
    ['The bank is ___ the market and the library.', 'between', 'بين مكانين between.'],
    ['The car is ___ front of the house.', 'in', 'in front of تعني أمام.'],
    ['Sit ___ me, please. (بجواري)', 'next to', 'بجواري next to.'],
    ['The clock is ___ the board. (فوق دون لمس)', 'above', 'فوق السبورة above.'],
    ['The rug is ___ the floor. (على)', 'on', 'على الأرض on.'],
    ['Mum is ___ the kitchen. (داخل)', 'in', 'في المطبخ in.'],
    ['The children are ___ school.', 'at', 'at school تعني في المدرسة.'],
    ['We go ___ school by bus.', 'to', 'go to تعني يذهب إلى.'],
    ['She comes ___ Egypt.', 'from', 'come from تعني يأتي من.'],
    ['The gift is ___ you.', 'for', 'for you تعني لك.'],
    ['I play ___ my friends.', 'with', 'with تعني مع.'],
  ];
  return scenes.map(([s, a, e]) => q(s, a, ['in', 'on', 'under', 'behind', 'next to', 'between', 'at', 'to', 'from', 'for', 'with', 'above'], e));
}

function thereIsAre() {
  const singular = ['a book', 'a cat', 'a chair', 'a tree', 'a school', 'a park', 'a clock', 'a bag'];
  const plural = ['two books', 'three cats', 'many chairs', 'five trees', 'ten students', 'four cars', 'six birds', 'seven eggs'];
  const out = [];
  singular.forEach((s) => out.push(q(`There ___ ${s} here.`, 'is', ['are', 'am'], 'there is للمفرد.')));
  plural.forEach((p) => out.push(q(`There ___ ${p} here.`, 'are', ['is', 'am'], 'there are للجمع.')));
  out.push(q('___ there a library near your house?', 'Is', ['Are', 'Am'], 'سؤال المفرد يبدأ بـ Is there.'));
  out.push(q('___ there any parks in your city?', 'Are', ['Is', 'Am'], 'سؤال الجمع يبدأ بـ Are there.'));
  out.push(q('There ___ some water in the bottle.', 'is', ['are', 'am'], 'water لا تعد وتأخذ is.'));
  out.push(q('There ___ a lot of people in the market.', 'are', ['is', 'am'], 'people جمع وتأخذ are.'));
  return out;
}

function familyWords() {
  const rows = [
    ['My mother\'s sister is my ___.', 'aunt', 'أخت الأم هي الخالة aunt.'],
    ['My father\'s brother is my ___.', 'uncle', 'أخو الأب هو العم uncle.'],
    ['My aunt\'s son is my ___.', 'cousin', 'ابن الخالة أو العمة cousin.'],
    ['My mother and father are my ___.', 'parents', 'الأم والأب هما الوالدان parents.'],
    ['My grandmother and grandfather are my ___.', 'grandparents', 'الجدة والجد هما الأجداد.'],
    ['My brother is older than me. I am his ___ brother.', 'younger', 'الأصغر younger.'],
    ['Sara is my sister. I am her ___.', 'brother', 'أخوها brother.'],
    ['The baby is my little ___. She is a girl.', 'sister', 'الأخت الصغيرة sister.'],
    ['My uncle\'s wife is my ___.', 'aunt', 'زوجة العم أو الخال aunt.'],
    ['We visit our ___ every Friday. She is my mother\'s mother.', 'grandmother', 'أم الأم هي الجدة.'],
    ['My father\'s father is my ___.', 'grandfather', 'أبو الأب هو الجد.'],
    ['I have two ___. They are my mother\'s sisters.', 'aunts', 'الجمع aunts.'],
  ];
  return rows.map(([s, a, e]) => q(s, a, ['aunt', 'uncle', 'cousin', 'parents', 'grandparents', 'brother', 'sister', 'grandmother', 'grandfather', 'younger'], e));
}

function pastSimple() {
  const out = [];
  const pastRows = [
    ['play', 'football'], ['visit', 'Grandma'], ['travel', 'to Luxor'],
    ['watch', 'a film'], ['clean', 'the room'], ['cook', 'rice'],
    ['study', 'English'], ['carry', 'the bag'], ['try', 'hard'],
    ['stop', 'at the red light'], ['plan', 'the trip'], ['drop', 'the cup'],
    ['go', 'to school'], ['see', 'a bird'], ['eat', 'an apple'],
    ['drink', 'water'], ['write', 'a letter'], ['read', 'a story'],
    ['buy', 'a book'], ['teach', 'the children'], ['catch', 'the ball'],
    ['think', 'about the answer'], ['speak', 'English'], ['swim', 'in the pool'],
    ['run', 'in the park'], ['sing', 'a song'], ['draw', 'a picture'],
    ['give', 'me a pen'], ['take', 'the bus'], ['come', 'home early'],
    ['find', 'a coin'], ['make', 'a cake'], ['say', 'hello'],
    ['sleep', 'early'], ['feel', 'happy'], ['leave', 'school at two'],
    ['meet', 'a friend'], ['grow', 'tomatoes'], ['know', 'the answer'],
    ['fly', 'a kite'],
  ];
  pastRows.forEach(([v, object], i) => {
    const name = NAMES[i % NAMES.length];
    const past = verbForms(v).past;
    out.push(q(`Yesterday, ${name} ___ ${object}.`, past, [v, sForm(v), ingForm(v)],
      `Yesterday تدل على الماضي: ${v} → ${past}.`));
  });
  out.push(q('We ___ to Alexandria last summer.', 'travelled', ['travel', 'travels', 'travelling'], 'last summer تدل على الماضي.'));
  out.push(q('She ___ her homework two hours ago.', 'finished', ['finish', 'finishes', 'finishing'], 'ago تدل على الماضي.'));
  out.push(q('___ you watch the film last night?', 'Did', ['Do', 'Does', 'Are'], 'سؤال الماضي يبدأ بـ Did.'));
  out.push(q('He did not ___ to school yesterday.', 'go', ['went', 'goes', 'going'], 'بعد did not يأتي الفعل الأساسي.'));
  return out;
}

function sequence() {
  return [
    q('___, I wake up. Then I brush my teeth.', 'First', ['Finally', 'Yesterday', 'Never'], 'First لبداية الترتيب.'),
    q('First, we plant the seed. ___, we water it.', 'Then', ['Finally then', 'Yesterday', 'Never'], 'Then للخطوة التالية.'),
    q('First he found a map. Then he followed it. ___, he found the treasure.', 'Finally', ['First finally', 'Yesterday', 'Never'], 'Finally للنهاية.'),
    q('___ school, I do my homework.', 'After', ['Before after', 'Ago', 'Yesterday'], 'After تعني بعد.'),
    q('Wash your hands ___ you eat.', 'before', ['after before', 'ago', 'yesterday'], 'before تعني قبل أن.'),
    q('The story begins with a boy. In the ___, he meets a dragon.', 'middle', ['ending middle', 'title', 'author'], 'middle تعني الوسط.'),
    q('At the ___ of the story, everyone is happy.', 'end', ['beginning end', 'title', 'page'], 'end تعني النهاية.'),
    q('___ upon a time, there was a brave girl.', 'Once', ['One', 'First once', 'Yesterday'], 'Once upon a time بداية الحكايات.'),
    q('Suddenly, the door ___.', 'opened', ['open', 'opens', 'opening'], 'حدث مفاجئ في الماضي opened.'),
    q('In the end, the hero ___ the problem.', 'solved', ['solve', 'solves', 'solving'], 'الماضي solved.'),
    q('___ that, they went home.', 'After', ['Before after', 'Ago', 'Yesterday'], 'After that تعني بعد ذلك.'),
    q('Next, we ___ the pictures.', 'colour', ['colours', 'colouring yesterday', 'coloured yesterday'], 'Next للخطوة التالية بالمضارع.'),
    q('Finally, we ___ our project to the class.', 'presented', ['present yesterday', 'presents', 'presenting'], 'حدث منتهٍ بالماضي presented.'),
    q('First, mix the flour. ___, add the eggs.', 'Next', ['Finally next', 'Yesterday', 'Never'], 'Next تعني بعد ذلك.'),
    q('Before bed, I ___ a story.', 'read', ['reads', 'reading', 'readed'], 'مع I الفعل الأساسي read.'),
    q('After lunch, she ___ with her friends.', 'plays', ['play', 'playing', 'played yesterday'], 'روتين بالمضارع plays.'),
  ];
}

function everyoneTogether() {
  return [
    q('Everyone ___ a job in the group.', 'has', ['have', 'are', 'having'], 'everyone مفرد ويأخذ has.'),
    q('Everyone ___ happy today.', 'is', ['are', 'am', 'be'], 'everyone مفرد ويأخذ is.'),
    q('We learn ___ in our team.', 'together', ['alone together', 'yesterday', 'never'], 'together تعني معًا.'),
    q('Every student ___ a notebook.', 'has', ['have', 'are', 'having'], 'every + مفرد يأخذ has.'),
    q('Each child ___ a prize.', 'gets', ['get', 'getting', 'got yesterday'], 'each + مفرد يأخذ gets.'),
    q('Nobody ___ the answer.', 'knows', ['know', 'knowing', 'knew yesterday'], 'nobody مفرد ويأخذ knows.'),
    q('Somebody ___ at the door.', 'is', ['are', 'am', 'be'], 'somebody مفرد ويأخذ is.'),
    q('All the students ___ ready.', 'are', ['is', 'am', 'be'], 'all + جمع يأخذ are.'),
    q('Both of my friends ___ kind.', 'are', ['is', 'am', 'be'], 'both جمع ويأخذ are.'),
    q('Neither answer ___ correct.', 'is', ['are', 'am', 'be'], 'neither مفرد ويأخذ is.'),
    q('We help ___ other in class.', 'each', ['every each', 'all each', 'both each'], 'each other تعني بعضنا بعضًا.'),
    q('Let us work ___ to finish the project.', 'together', ['alone', 'yesterday', 'never'], 'together تعني معًا.'),
    q('Everyone in my family ___ me.', 'supports', ['support', 'supporting', 'supported yesterday'], 'everyone مفرد ويأخذ supports.'),
    q('Every day ___ a new chance.', 'is', ['are', 'am', 'be'], 'every day مفرد ويأخذ is.'),
    q('All of us ___ English.', 'learn', ['learns', 'learning', 'learned yesterday'], 'all of us جمع ويأخذ learn.'),
    q('Each of the boys ___ a ball.', 'has', ['have', 'are', 'having'], 'each مفرد ويأخذ has.'),
  ];
}

function wantTo() {
  const jobs = ['doctor', 'teacher', 'engineer', 'artist', 'scientist', 'farmer', 'writer', 'singer', 'driver', 'nurse'];
  const out = jobs.map((job) =>
    q(`I want to ___ a ${job}.`, 'be', ['am', 'is', 'being'],
      `بعد want to يأتي الفعل الأساسي be.`));
  const dreams = ['the future', 'space', 'the sea', 'a big house', 'success', 'Egypt'];
  dreams.forEach((d) => out.push(q(`She dreams ___ ${d}.`, 'about', ['of to', 'with', 'for about'],
    `dream about تعني يحلم بـ.`)));
  const actions = ['learn English', 'play football', 'visit Luxor', 'read this book', 'help my mother', 'win the prize'];
  actions.forEach((a) => out.push(q(`We want to ___ ${a.split(' ').slice(1).join(' ')}.`.replace('to  ', 'to '), a.split(' ')[0],
    [sForm(a.split(' ')[0]), ingForm(a.split(' ')[0]), verbForms(a.split(' ')[0]).past],
    `بعد want to يأتي الفعل الأساسي: ${a.split(' ')[0]}.`)));
  out.push(q('He hopes to ___ the exam.', 'pass', ['passes', 'passing', 'passed'], 'بعد hope to الفعل الأساسي.'));
  out.push(q('They plan to ___ a project.', 'make', ['makes', 'making', 'made'], 'بعد plan to الفعل الأساسي.'));
  return out;
}

function senses() {
  return [
    q('We see with our ___.', 'eyes', ['ears', 'noses', 'hands'], 'نرى بالعينين.'),
    q('We hear with our ___.', 'ears', ['eyes', 'noses', 'tongues'], 'نسمع بالأذنين.'),
    q('We smell with our ___.', 'noses', ['eyes', 'ears', 'hands'], 'نشم بالأنف.'),
    q('We taste with our ___.', 'tongues', ['noses', 'ears', 'eyes'], 'نتذوق باللسان.'),
    q('We touch with our ___.', 'hands', ['eyes', 'ears', 'noses'], 'نلمس باليدين.'),
    q('The bread smells ___.', 'nice', ['nicely', 'nicer than', 'niceness'], 'بعد smells نستخدم صفة.'),
    q('The soup tastes ___.', 'delicious', ['deliciously', 'deliciousness', 'more delicious than'], 'بعد tastes نستخدم صفة.'),
    q('You look ___ today.', 'happy', ['happily', 'happiness', 'happier than'], 'بعد look نستخدم صفة.'),
    q('The music sounds ___.', 'beautiful', ['beautifully', 'beauty', 'more beautiful than'], 'بعد sounds نستخدم صفة.'),
    q('The blanket feels ___.', 'soft', ['softly', 'softness', 'softer than'], 'بعد feels نستخدم صفة.'),
    q('I can ___ the birds singing.', 'hear', ['hears', 'hearing', 'heard'], 'بعد can الفعل الأساسي hear.'),
    q('She ___ the flowers every morning.', 'smells', ['smell', 'smelling', 'smelt yesterday'], 'مع she نضيف s.'),
    q('The lemon tastes ___.', 'sour', ['sweet', 'salty', 'bitter sour'], 'الليمون طعمه حامض sour.'),
    q('Honey tastes ___.', 'sweet', ['sour', 'salty', 'bitter'], 'العسل طعمه حلو sweet.'),
    q('The stone feels ___.', 'hard', ['soft', 'smooth hard', 'hardly'], 'الحجر صلب hard.'),
    q('The pillow feels ___.', 'soft', ['hard', 'rough', 'softly'], 'الوسادة ناعمة soft.'),
    q('Listen! I ___ a strange sound.', 'hear', ['hears', 'hearing', 'heard yesterday'], 'مع I الفعل الأساسي hear.'),
    q('Look! The sky ___ blue.', 'is', ['are', 'am', 'be'], 'المفرد يأخذ is.'),
    q('The flowers smell ___ in spring.', 'sweet', ['sweetly', 'sweetness', 'sweeter than'], 'بعد smell صفة sweet.'),
    q('This fabric feels ___ on my skin.', 'smooth', ['smoothly', 'smoothness', 'smoother than'], 'بعد feels صفة smooth.'),
  ];
}

function communityPlaces() {
  const rows = [
    ['We borrow books from the ___.', 'library', 'نستعير الكتب من المكتبة.'],
    ['We buy fruit at the ___.', 'market', 'نشتري الفاكهة من السوق.'],
    ['Sick people go to the ___.', 'hospital', 'المرضى يذهبون إلى المستشفى.'],
    ['Children play in the ___.', 'park', 'الأطفال يلعبون في الحديقة العامة.'],
    ['Children go to ___ every morning to learn with their teachers.', 'school', 'نتعلم في المدرسة school.'],
    ['We post letters at the ___.', 'post office', 'نرسل الخطابات من مكتب البريد.'],
    ['We catch the train at the ___.', 'station', 'نركب القطار من المحطة.'],
    ['Planes take off from the ___.', 'airport', 'الطائرات تقلع من المطار.'],
    ['We watch films at the ___.', 'cinema', 'نشاهد الأفلام في السينما.'],
    ['We see old statues in the ___.', 'museum', 'نرى التماثيل القديمة في المتحف.'],
    ['The baker works in a ___.', 'bakery', 'الخباز يعمل في المخبز.'],
    ['We buy medicine from the ___.', 'pharmacy', 'نشتري الدواء من الصيدلية.'],
    ['Farmers work in the ___.', 'field', 'المزارعون يعملون في الحقل.'],
    ['We swim in the ___.', 'pool', 'نسبح في حمام السباحة.'],
    ['Books are kept on shelves in the ___.', 'library', 'الكتب على رفوف المكتبة.'],
    ['We cross the river on a ___.', 'bridge', 'نعبر النهر على جسر.'],
    ['Cars stop at the traffic ___.', 'light', 'السيارات تقف عند إشارة المرور.'],
    ['We throw rubbish in the ___.', 'bin', 'نرمي القمامة في السلة.'],
    ['Our neighbours live ___ us.', 'near', 'الجيران يسكنون قربنا near.'],
    ['The market is ___ the school.', 'next to', 'السوق بجوار المدرسة next to.'],
  ];
  return rows.map(([s, a, e]) => q(s, a, ['library', 'market', 'hospital', 'park', 'school', 'post office', 'station', 'airport', 'cinema', 'museum', 'bakery', 'pharmacy', 'field', 'pool', 'bridge', 'light', 'bin', 'near', 'next to'], e));
}

const ADJ_COMP = [
  ['big', 'bigger', 'biggest'], ['small', 'smaller', 'smallest'], ['tall', 'taller', 'tallest'],
  ['short', 'shorter', 'shortest'], ['fast', 'faster', 'fastest'], ['slow', 'slower', 'slowest'],
  ['strong', 'stronger', 'strongest'], ['weak', 'weaker', 'weakest'], ['happy', 'happier', 'happiest'],
  ['easy', 'easier', 'easiest'], ['hot', 'hotter', 'hottest'], ['cold', 'colder', 'coldest'],
  ['long', 'longer', 'longest'], ['young', 'younger', 'youngest'], ['old', 'older', 'oldest'],
  ['rich', 'richer', 'richest'], ['poor', 'poorer', 'poorest'], ['clean', 'cleaner', 'cleanest'],
  ['dirty', 'dirtier', 'dirtiest'], ['heavy', 'heavier', 'heaviest'], ['light', 'lighter', 'lightest'],
  ['bright', 'brighter', 'brightest'], ['dark', 'darker', 'darkest'], ['safe', 'safer', 'safest'],
  ['brave', 'braver', 'bravest'], ['kind', 'kinder', 'kindest'], ['smart', 'smarter', 'smartest'],
  ['funny', 'funnier', 'funniest'], ['busy', 'busier', 'busiest'], ['early', 'earlier', 'earliest'],
  ['good', 'better', 'best'], ['bad', 'worse', 'worst'], ['far', 'farther', 'farthest'],
];
const COMP_SUBJECTS = [
  ['An elephant', 'a lion'], ['Cairo', 'Alexandria'], ['My brother', 'me'], ['This book', 'that one'],
  ['A cheetah', 'a horse'], ['Summer', 'winter'], ['The Nile', 'the Thames'], ['My bag', 'your bag'],
  ['A plane', 'a train'], ['Gold', 'silver'], ['This road', 'that road'], ['My sister', 'my cousin'],
];

function comparatives() {
  const out = [];
  const frames = [
    'This one is ___ than that one.', 'My brother is ___ than me.',
    'This book is ___ than that book.', 'Today is ___ than yesterday.',
  ];
  ADJ_COMP.forEach(([adj, comp, sup], i) => {
    out.push(q(`${frames[i % frames.length]} (${adj})`, comp, [adj, sup, 'more ' + adj],
      `المقارنة بين اثنين: ${comp} than.`));
  });
  out.push(q('Cairo is ___ than Alexandria. (big)', 'bigger', ['big', 'biggest', 'more big'],
    'القاهرة أكبر: bigger than.'));
  out.push(q('An elephant is ___ than a lion. (big)', 'bigger', ['big', 'biggest', 'more big'],
    'الفيل أكبر من الأسد: bigger than.'));
  out.push(q('A cheetah is ___ than a horse. (fast)', 'faster', ['fast', 'fastest', 'more fast'],
    'الفهد أسرع من الحصان: faster than.'));
  out.push(q('Summer is ___ than winter in Egypt. (hot)', 'hotter', ['hot', 'hottest', 'more hot'],
    'الصيف أحر من الشتاء: hotter than.'));
  out.push(q('She is ___ than her sister at maths.', 'better', ['good', 'best', 'more good'], 'good تصبح better في المقارنة.'));
  out.push(q('Today is ___ than yesterday.', 'worse', ['bad', 'worst', 'more bad'], 'bad تصبح worse في المقارنة.'));
  out.push(q('This exercise is ___ than the last one.', 'easier', ['easy', 'easiest', 'more easy'], 'easy تصبح easier.'));
  out.push(q('He runs ___ than me.', 'faster', ['fast', 'fastest', 'more fast'], 'المقارنة faster than.'));
  return out;
}

function superlatives() {
  const out = [];
  ADJ_COMP.forEach(([adj, comp, sup], i) => {
    const contexts = ['in our class', 'in the school', 'in Egypt', 'in the world', 'of all', 'in my family'];
    out.push(q(`She is the ___ student ${contexts[i % contexts.length]}. (${adj})`, sup, [adj, comp, 'more ' + adj],
      `المقارنة مع الكل: the ${sup}.`));
  });
  out.push(q('The Nile is the ___ river in the world.', 'longest', ['long', 'longer', 'more long'], 'الأطول على الإطلاق longest.'));
  out.push(q('Mount Everest is the ___ mountain on Earth.', 'highest', ['high', 'higher', 'more high'], 'الأعلى highest.'));
  out.push(q('This is the ___ day of my life.', 'best', ['good', 'better', 'more good'], 'good تصبح best.'));
  out.push(q('That was the ___ film I have seen.', 'worst', ['bad', 'worse', 'more bad'], 'bad تصبح worst.'));
  return out;
}

function jobs() {
  const rows = [
    ['A baker', 'makes', 'bread'], ['A nurse', 'helps', 'sick people'],
    ['A farmer', 'grows', 'wheat'], ['A driver', 'drives', 'a bus'],
    ['A teacher', 'teaches', 'students'], ['A doctor', 'treats', 'patients'],
    ['A builder', 'builds', 'houses'], ['A tailor', 'makes', 'clothes'],
    ['A mechanic', 'repairs', 'cars'], ['A fisherman', 'catches', 'fish'],
    ['A pilot', 'flies', 'planes'], ['An artist', 'paints', 'pictures'],
    ['A writer', 'writes', 'stories'], ['A singer', 'sings', 'songs'],
    ['A firefighter', 'saves', 'people'], ['A police officer', 'protects', 'the city'],
    ['A scientist', 'studies', 'nature'], ['An engineer', 'designs', 'bridges'],
    ['A swimmer', 'swims', 'fast'], ['A runner', 'runs', 'every morning'],
  ];
  const out = rows.map(([subject, verb, object]) => {
    const base = verb === 'makes' ? 'make' : verb.replace(/ies$/, 'y').replace(/es$/, '').replace(/s$/, '');
    return q(`${subject} ___ ${object}.`, verb, [base, ingForm(base), verbForms(base).past],
      `المفرد يضيف s: ${verb}.`);
  });
  out.push(q('Nurses ___ sick people in hospitals.', 'help', ['helps', 'helping', 'helped yesterday'], 'الجمع يأخذ help.'));
  out.push(q('Farmers ___ wheat and vegetables.', 'grow', ['grows', 'growing', 'grew yesterday'], 'الجمع يأخذ grow.'));
  out.push(q('Teachers ___ us new things every day.', 'teach', ['teaches', 'teaching', 'taught yesterday'], 'الجمع يأخذ teach.'));
  out.push(q('Every job ___ important.', 'is', ['are', 'am', 'be'], 'every job مفرد ويأخذ is.'));
  return out;
}

function shareWith() {
  const rows = [
    ['Share your toys ___ your friend.', 'with', 'share with تعني يشارك مع.'],
    ['Be kind ___ everyone.', 'to', 'kind to تعني طيّب مع.'],
    ['I am proud ___ my country.', 'of', 'proud of تعني فخور بـ.'],
    ['She is good ___ maths.', 'at', 'good at تعني جيد في.'],
    ['He is interested ___ science.', 'in', 'interested in تعني مهتم بـ.'],
    ['The baby is afraid ___ dogs.', 'of', 'afraid of تعني خائف من.'],
    ['We are happy ___ our results.', 'with', 'happy with تعني سعيد بـ.'],
    ['Thank you ___ your help.', 'for', 'thank you for تعني شكرًا على.'],
    ['This gift is ___ you.', 'for', 'for you تعني لك.'],
    ['I agree ___ you.', 'with', 'agree with تعني أوافقك.'],
    ['She is different ___ her sister.', 'from', 'different from تعني مختلفة عن.'],
    ['This bag is full ___ books.', 'of', 'full of تعني مليء بـ.'],
    ['He is famous ___ his paintings.', 'for', 'famous for تعني مشهور بـ.'],
    ['We are ready ___ the exam.', 'for', 'ready for تعني مستعد لـ.'],
    ['I am sorry ___ the mistake.', 'for', 'sorry for تعني آسف على.'],
    ['She is angry ___ her brother.', 'with', 'angry with تعني غاضبة من شخص.'],
    ['The room is full ___ students.', 'of', 'full of تعني مليء بـ.'],
    ['He is keen ___ football.', 'on', 'keen on تعني مولع بـ.'],
    ['We are excited ___ the trip.', 'about', 'excited about تعني متحمس لـ.'],
    ['I am worried ___ the exam.', 'about', 'worried about تعني قلق بشأن.'],
  ];
  return rows.map(([s, a, e]) => q(s, a, ['with', 'to', 'of', 'at', 'in', 'for', 'from', 'on', 'about'], e));
}

function shouldMust(kind) {
  const advice = [
    'drink enough water', 'eat healthy food', 'do your homework', 'wear a helmet',
    'cross the street carefully', 'save water', 'recycle plastic', 'respect others',
    'listen to your teacher', 'sleep early', 'brush your teeth', 'wash your hands',
    'help your parents', 'study every day', 'be kind to animals', 'keep your room tidy',
  ];
  const out = advice.map((a, i) => {
    const modal = kind === 'must' ? 'must' : 'should';
    const base = a.split(' ')[0];
    return q(`You ${modal} ___ ${a.split(' ').slice(1).join(' ')}.`, base,
      [sForm(base), ingForm(base), verbForms(base).past],
      `بعد ${modal} يأتي الفعل الأساسي: ${base}.`);
  });
  if (kind === 'shouldMust' || kind === 'must') {
    const mustRows = [
      ['You ___ wear a uniform at school. (قاعدة)', 'must', 'must للضرورة والقواعد.'],
      ['You ___ drink water. (نصيحة)', 'should', 'should للنصيحة.'],
      ['Drivers ___ stop at a red light. (قانون)', 'must', 'must للقوانين.'],
      ['You ___ eat more vegetables. (نصيحة)', 'should', 'should للنصيحة الصحية.'],
      ['Students ___ arrive on time. (قاعدة)', 'must', 'must للالتزام.'],
      ['You ___ rest if you are tired. (نصيحة)', 'should', 'should للنصيحة.'],
    ];
    mustRows.forEach(([s, a, e]) => out.push(q(s, a, ['should', 'must', 'shoulds', 'musts'], e)));
  }
  return out;
}

function habits() {
  const rows = [
    ['He exercises ___ morning.', 'every', 'every morning تعني كل صباح.'],
    ['She reads ___ day.', 'every', 'every day تعني كل يوم.'],
    ['We visit Grandma ___ Friday.', 'every', 'every Friday تعني كل جمعة.'],
    ['I ___ brush my teeth before bed. (100%)', 'always', 'always تعني دائمًا.'],
    ['She ___ goes to school by bus. (most days)', 'usually', 'usually تعني عادة.'],
    ['We ___ play football after school. (many times)', 'often', 'often تعني غالبًا.'],
    ['He ___ watches TV in the evening. (some times)', 'sometimes', 'sometimes تعني أحيانًا.'],
    ['I ___ eat junk food. (almost never)', 'rarely', 'rarely تعني نادرًا.'],
    ['She is ___ late for school. (0%)', 'never', 'never تعني أبدًا.'],
    ['They ___ help their mother at home. (100%)', 'always', 'always قبل الفعل الرئيسي.'],
    ['My father ___ drinks coffee in the morning. (most days)', 'usually', 'usually قبل الفعل الرئيسي.'],
    ['We ___ go to the park on Fridays. (many times)', 'often', 'often قبل الفعل الرئيسي.'],
    ['He is ___ happy in the morning. (100%)', 'always', 'always بعد verb to be.'],
    ['She is ___ tired after school. (some times)', 'sometimes', 'sometimes بعد verb to be.'],
    ['I ___ my homework before dinner every day.', 'do', 'مع I الفعل الأساسي do.'],
    ['She ___ up at six every morning.', 'gets', 'مع she نضيف s: gets.'],
    ['They ___ to bed at nine every night.', 'go', 'مع they الفعل الأساسي go.'],
    ['He ___ his hands before every meal.', 'washes', 'مع he نضيف es: washes.'],
    ['We ___ English every day at school.', 'study', 'مع we الفعل الأساسي study.'],
    ['The sun ___ in the east every day.', 'rises', 'حقيقة بالمضارع البسيط rises.'],
  ];
  return rows.map(([s, a, e]) => q(s, a, ['every', 'always', 'usually', 'often', 'sometimes', 'rarely', 'never', 'do', 'gets', 'go', 'washes', 'study', 'rises'], e));
}

function conditional() {
  const pairs = [
    ['it rains', 'we', 'stay at home'], ['you study hard', 'you', 'pass the exam'],
    ['we plant trees', 'the air', 'be clean'], ['she practises daily', 'she', 'improve'],
    ['you save water', 'we', 'have enough'], ['he runs fast', 'he', 'win the race'],
    ['we recycle plastic', 'the earth', 'be cleaner'], ['you listen carefully', 'you', 'understand'],
    ['it is sunny', 'we', 'go to the park'], ['she helps others', 'people', 'love her'],
    ['you read every day', 'your English', 'improve'], ['we work together', 'we', 'finish quickly'],
    ['he sleeps early', 'he', 'wake up fresh'], ['you brush your teeth', 'they', 'stay healthy'],
    ['we protect animals', 'they', 'live safely'], ['she saves money', 'she', 'buy a bike'],
    ['you practise speaking', 'you', 'speak better'], ['we save electricity', 'we', 'help the planet'],
    ['he reads the question', 'he', 'answer correctly'], ['they work as a team', 'they', 'finish the project'],
    ['you wear a helmet', 'you', 'be safe'], ['she waters the plants', 'they', 'grow well'],
    ['we keep the beach clean', 'the sea', 'stay beautiful'], ['you ask for help', 'the teacher', 'help you'],
  ];
  const out = [];
  pairs.forEach(([condition, subject, result]) => {
    const base = result.split(' ')[0];
    out.push(q(`If ${condition}, ${subject} ___ ${result.split(' ').slice(1).join(' ')}.`, 'will ' + base,
      [base, sForm(base), 'would ' + base],
      `الشرط الأول: If + مضارع، ثم will + فعل أساسي.`));
  });
  const conditions = [
    ['If you ___ daily, you will remember better.', 'review', 'بعد If مضارع بسيط review.'],
    ['If it ___ tomorrow, we will stay at home.', 'rains', 'مع it نضيف s: rains.'],
    ['If she ___ hard, she will succeed.', 'works', 'مع she نضيف s: works.'],
    ['If we ___ trees, the air will be clean.', 'plant', 'مع we الفعل الأساسي plant.'],
    ['If he ___ fast, he will win.', 'runs', 'مع he نضيف s: runs.'],
    ['If you ___ kind, people will like you.', 'are', 'مع you نستخدم are.'],
    ['If I ___ time, I will help you.', 'have', 'مع I الفعل الأساسي have.'],
    ['If they ___ early, they will catch the bus.', 'leave', 'مع they الفعل الأساسي leave.'],
  ];
  conditions.forEach(([s, a, e]) => out.push(q(s, a, ['review', 'rains', 'works', 'plant', 'runs', 'are', 'have', 'leave', 'will review', 'would review'], e)));
  return out;
}

function keepAdj() {
  const rows = [
    ['Trees keep the air ___.', 'clean', 'keep + مفعول + صفة clean.'],
    ['Keep your room ___.', 'tidy', 'keep your room tidy.'],
    ['Wash your hands to keep them ___.', 'clean', 'keep them clean.'],
    ['We must keep the river ___.', 'clean', 'keep the river clean.'],
    ['Exercise keeps your body ___.', 'healthy', 'keep your body healthy.'],
    ['A helmet keeps your head ___.', 'safe', 'keep your head safe.'],
    ['Keep the park ___ for everyone.', 'clean', 'keep the park clean.'],
    ['Reading keeps your mind ___.', 'active', 'keep your mind active.'],
    ['Keep your teeth ___ by brushing.', 'healthy', 'keep your teeth healthy.'],
    ['Sunglasses keep your eyes ___ from the sun.', 'safe', 'keep your eyes safe.'],
    ['Keep the door ___ at night.', 'closed', 'keep the door closed.'],
    ['Keep your bag ___ in class.', 'tidy', 'keep your bag tidy.'],
    ['Music keeps her ___.', 'happy', 'keep her happy.'],
    ['Keep the baby ___.', 'warm', 'keep the baby warm.'],
    ['Ice keeps the drink ___.', 'cold', 'keep the drink cold.'],
    ['Keep your voice ___ in the library.', 'quiet', 'keep your voice quiet.'],
  ];
  return rows.map(([s, a, e]) => q(s, a, [a + 'ly', a + 'ness', 'more ' + a + ' than'], e));
}

function famousFor() {
  const rows = [
    ['Luxor is famous ___ its temples.', 'for', 'famous for تعني مشهور بـ.'],
    ['Egypt is famous ___ the pyramids.', 'for', 'famous for تعني مشهور بـ.'],
    ['Aswan is known ___ the Nile.', 'for', 'known for تعني معروف بـ.'],
    ['Alexandria is famous ___ its library.', 'for', 'famous for تعني مشهور بـ.'],
    ['He is known ___ his courage.', 'for', 'known for تعني معروف بـ.'],
    ['She is famous ___ her paintings.', 'for', 'famous for تعني مشهور بـ.'],
    ['Our school is known ___ its kind teachers.', 'for', 'known for تعني معروف بـ.'],
    ['Egyptian cotton is famous ___ its quality.', 'for', 'famous for تعني مشهور بـ.'],
    ['The city is known ___ its old markets.', 'for', 'known for تعني معروف بـ.'],
    ['He is famous ___ helping poor people.', 'for', 'famous for + فعل ing.'],
    ['Siwa is famous ___ its dates and olives.', 'for', 'famous for تعني مشهور بـ.'],
    ['The Red Sea is known ___ its coral reefs.', 'for', 'known for تعني معروف بـ.'],
    ['Giza is famous ___ the Great Pyramid.', 'for', 'famous for تعني مشهور بـ.'],
    ['Our teacher is known ___ her patience.', 'for', 'known for تعني معروف بـ.'],
    ['Siwa is known ___ its salt lakes.', 'for', 'known for تعني معروف بـ.'],
    ['He is famous ___ his kind heart.', 'for', 'famous for تعني مشهور بـ.'],
  ];
  return rows.map(([s, a, e]) => q(s, a, ['for', 'of', 'with', 'by'], e));
}

function passive() {
  const rows = [
    ['The bridge', 'was built', 'engineers'], ['The temple', 'was built', 'ancient Egyptians'],
    ['The painting', 'was painted', 'a young artist'], ['The machine', 'was tested', 'engineers'],
    ['The book', 'was written', 'a famous writer'], ['The house', 'was cleaned', 'my mother'],
    ['The letter', 'was sent', 'Sara'], ['The cake', 'was made', 'Grandma'],
    ['The song', 'was sung', 'the children'], ['The car', 'was repaired', 'the mechanic'],
    ['The window', 'was broken', 'the wind'], ['The homework', 'was done', 'the students'],
  ];
  const out = rows.map(([subject, verb, agent]) => {
    const participle = verb.split(' ')[1];
    return q(`${subject} ___ by ${agent}.`, verb,
      ['was ' + participle, 'is ' + participle, participle, 'was ' + participle.replace(/ed$/, 'ing')],
      `المبني للمجهول في الماضي: was + التصريف الثالث (${participle}) + by.`);
  });
  const present = [
    ['English ___ in many countries.', 'is spoken', 'المبني للمجهول بالمضارع is spoken.'],
    ['Rice ___ in Egypt.', 'is grown', 'is grown تعني يُزرع.'],
    ['Oil ___ for energy.', 'is used', 'is used تعني يُستخدم.'],
    ['These cars ___ in Japan.', 'are made', 'الجمع are made.'],
    ['Cotton ___ in the Delta.', 'is grown', 'is grown تعني يُزرع.'],
    ['The rooms ___ every day.', 'are cleaned', 'الجمع are cleaned.'],
    ['This cotton is made ___ Egypt.', 'in', 'made in + بلد.'],
    ['The table is made ___ wood.', 'of', 'made of + مادة.'],
    ['The ring is made ___ gold.', 'of', 'made of gold.'],
    ['Our values ___ by our experiences.', 'are shaped', 'المبني للمجهول are shaped.'],
    ['The museum ___ by thousands of tourists every year.', 'is visited', 'is visited تعني يُزار.'],
    ['These products ___ to many countries.', 'are exported', 'are exported تعني تُصدَّر.'],
  ];
  const presentWrong = {
    'is spoken': ['speaks', 'is speak', 'are spoken'],
    'is grown': ['grows', 'is grow', 'are grown'],
    'is used': ['uses', 'is use', 'are used'],
    'are made': ['makes', 'are make', 'is made'],
    'are cleaned': ['cleans', 'are clean', 'is cleaned'],
    'in': ['at in', 'on in', 'by in'],
    'of': ['with of', 'by of', 'in of'],
    'are shaped': ['shapes', 'are shape', 'is shaped'],
    'is visited': ['visits', 'is visit', 'are visited'],
    'are exported': ['exports', 'are export', 'is exported'],
  };
  present.forEach(([s, a, e]) => out.push(q(s, a, presentWrong[a] || ['is', 'are', 'was'], e)));
  return out;
}

function protectFrom() {
  const rows = [
    ['We must protect animals ___ danger.', 'from', 'protect from تعني يحمي من.'],
    ['Sunscreen protects your skin ___ the sun.', 'from', 'protect from تعني يحمي من.'],
    ['We protect water ___ pollution.', 'from', 'protect from تعني يحمي من.'],
    ['Rest your eyes to protect them ___ the screen.', 'from', 'protect from تعني يحمي من.'],
    ['Trees protect the land ___ floods.', 'from', 'protect from تعني يحمي من.'],
    ['Keep your password secret to protect your account ___ strangers.', 'from', 'protect from تعني يحمي من.'],
    ['A helmet protects your head ___ injury.', 'from', 'protect from تعني يحمي من.'],
    ['We protect forests ___ fire.', 'from', 'protect from تعني يحمي من.'],
    ['Washing hands protects us ___ germs.', 'from', 'protect from تعني يحمي من.'],
    ['The fence protects the garden ___ animals.', 'from', 'protect from تعني يحمي من.'],
    ['We save money ___ waste.', 'from', 'save from تعني ينقذ من.'],
    ['He rescued the cat ___ the river.', 'from', 'rescue from تعني ينقذ من.'],
    ['Gloves protect your hands ___ the cold.', 'from', 'protect from تعني يحمي من.'],
    ['We protect the Nile ___ pollution.', 'from', 'protect from تعني يحمي من.'],
    ['A strong password protects you ___ hackers.', 'from', 'protect from تعني يحمي من.'],
    ['Trees protect birds ___ the hot sun.', 'from', 'protect from تعني يحمي من.'],
  ];
  return rows.map(([s, a, e]) => q(s, a, ['from', 'of', 'with', 'by'], e));
}

function presentFacts() {
  const rows = [
    ['The sun ___ in the east.', 'rises', 'حقيقة: الشمس تشرق من الشرق.'],
    ['Water ___ at 100 degrees.', 'boils', 'حقيقة علمية بالمضارع البسيط.'],
    ['Birds ___ south in winter.', 'fly', 'الجمع يأخذ fly.'],
    ['Fish ___ in water.', 'swim', 'الجمع يأخذ swim.'],
    ['The Earth ___ around the Sun.', 'goes', 'المفرد يضيف es: goes.'],
    ['Ice ___ in hot weather.', 'melts', 'المفرد يضيف s: melts.'],
    ['Plants ___ sunlight to grow.', 'need', 'الجمع يأخذ need.'],
    ['The Nile ___ through Egypt.', 'flows', 'المفرد يضيف s: flows.'],
    ['Bees ___ honey.', 'make', 'الجمع يأخذ make.'],
    ['A triangle ___ three sides.', 'has', 'المفرد has.'],
    ['Water ___ colourless.', 'is', 'المفرد is.'],
    ['Two and two ___ four.', 'make', 'حقيقة حسابية make.'],
    ['The moon ___ around the Earth.', 'goes', 'المفرد goes.'],
    ['Frogs ___ jump very high.', 'can', 'can للقدرة.'],
    ['Penguins ___ fly.', 'cannot', 'البطاريق لا تستطيع الطيران.'],
    ['Elephants ___ the largest land animals.', 'are', 'الجمع are.'],
    ['Cairo ___ the capital of Egypt.', 'is', 'المفرد is.'],
    ['Seasons ___ every year.', 'change', 'الجمع change.'],
    ['Rain ___ from clouds.', 'falls', 'المفرد falls.'],
    ['Fire ___ oxygen to burn.', 'needs', 'المفرد needs.'],
  ];
  return rows.map(([s, a, e]) => q(s, a, ['rises', 'boils', 'fly', 'swim', 'goes', 'melts', 'need', 'flows', 'make', 'has', 'is', 'are', 'can', 'cannot', 'change', 'falls', 'needs'], e));
}

function madeIn() {
  const rows = [
    ['This cotton is made ___ Egypt.', 'in', 'made in + بلد.'],
    ['These shoes are made ___ China.', 'in', 'made in + بلد.'],
    ['The table is made ___ wood.', 'of', 'made of + مادة.'],
    ['The ring is made ___ gold.', 'of', 'made of + مادة.'],
    ['The bottle is made ___ glass.', 'of', 'made of + مادة.'],
    ['Egyptian products are ___ good quality.', 'of', 'of good quality تعني ذو جودة عالية.'],
    ['This bag is made ___ leather.', 'of', 'made of + مادة.'],
    ['Our clothes are made ___ cotton.', 'of', 'made of + مادة.'],
    ['The car is made ___ Japan.', 'in', 'made in + بلد.'],
    ['Handicrafts are made ___ hand.', 'by', 'made by hand تعني صُنع يدويًا.'],
    ['This cake was made ___ my mother.', 'by', 'made by + الفاعل.'],
    ['Paper is made ___ trees.', 'from', 'made from تعني يُصنع من مادة تغيرت.'],
    ['This juice is made ___ fresh oranges.', 'from', 'made from تعني يُصنع من.'],
    ['Our school uniforms are made ___ cotton.', 'of', 'made of + مادة.'],
    ['These carpets are made ___ Egypt.', 'in', 'made in + بلد.'],
    ['The statue was made ___ a famous artist.', 'by', 'made by + الفاعل.'],
  ];
  return rows.map(([s, a, e]) => q(s, a, ['in', 'of', 'by', 'from', 'at'], e));
}

function turnOffEvery() {
  const rows = [
    ['Turn ___ the tap to save water.', 'off', 'turn off تعني يغلق.'],
    ['Turn ___ the light when you leave.', 'off', 'turn off تعني يطفئ.'],
    ['Turn ___ the TV, please. It is time to study.', 'off', 'turn off تعني يغلق.'],
    ['Turn ___ the radio. I want to listen.', 'on', 'turn on تعني يشغّل.'],
    ['Every drop ___ important.', 'is', 'every drop مفرد ويأخذ is.'],
    ['Every student ___ a notebook.', 'has', 'every student مفرد ويأخذ has.'],
    ['Every day ___ a new beginning.', 'is', 'every day مفرد ويأخذ is.'],
    ['She reads ___ night before bed.', 'every', 'every night تعني كل ليلة.'],
    ['We practise English ___ day.', 'every', 'every day تعني كل يوم.'],
    ['Every child ___ to learn.', 'deserves', 'every child مفرد ويأخذ deserves.'],
    ['Turn ___ the computer after finishing.', 'off', 'turn off تعني يغلق.'],
    ['Please turn ___ the fan. It is hot.', 'on', 'turn on تعني يشغّل.'],
    ['Every tree ___ us clean air.', 'gives', 'every tree مفرد ويأخذ gives.'],
    ['Turn ___ the music. The baby is sleeping.', 'off', 'turn off تعني يغلق.'],
    ['Every morning ___ a new chance to learn.', 'is', 'every morning مفرد ويأخذ is.'],
    ['Please turn ___ the light. It is dark.', 'on', 'turn on تعني يشغّل.'],
  ];
  return rows.map(([s, a, e]) => q(s, a, ['off', 'on', 'is', 'has', 'every', 'deserves', 'gives', 'of', 'away'], e));
}

function mustNot() {
  const rows = [
    'share your password', 'run in class', 'shout in the library', 'waste water',
    'talk to strangers online', 'copy homework', 'throw rubbish in the street',
    'be late for school', 'eat too much junk food', 'play with fire',
    'cross the street without looking', 'hurt animals', 'break school rules',
    'use your phone in class', 'forget your homework', 'stay up too late',
  ];
  const out = rows.map((r) => {
    const base = r.split(' ')[0];
    return q(`You must not ___ ${r.split(' ').slice(1).join(' ')}.`, base,
      [sForm(base), ingForm(base), verbForms(base).past],
      `must not للمنع ويليها الفعل الأساسي: ${base}.`);
  });
  out.push(q('You ___ share your password with anyone.', 'must not', ['must not to', 'musts not', 'must to not'], 'must not للمنع.'));
  out.push(q('Students ___ cheat in exams.', 'must not', ['must not to', 'musts not', 'must to not'], 'must not للمنع.'));
  return out;
}

function beforeAsk() {
  const rows = [
    ['Think carefully ___ you decide.', 'before', 'before تعني قبل أن.'],
    ['Think ___ you post online.', 'before', 'before تعني قبل أن.'],
    ['Listen ___ you reply.', 'before', 'before تعني قبل أن.'],
    ['Read the question ___ you answer.', 'before', 'before تعني قبل أن.'],
    ['Wash your hands ___ you eat.', 'before', 'before تعني قبل أن.'],
    ['You should ask ___ advice.', 'for', 'ask for advice يطلب نصيحة.'],
    ['Ask ___ help if you need it.', 'for', 'ask for help يطلب مساعدة.'],
    ['Ask ___ permission before you borrow.', 'for', 'ask for permission يطلب إذنًا.'],
    ['She asked ___ a glass of water.', 'for', 'ask for تعني يطلب.'],
    ['Think ___ you speak.', 'before', 'before تعني قبل أن.'],
    ['Check your work ___ you hand it in.', 'before', 'before تعني قبل أن.'],
    ['Look both ways ___ you cross.', 'before', 'before تعني قبل أن.'],
    ['Save your work ___ you close the app.', 'before', 'before تعني قبل أن.'],
    ['She asked ___ permission to leave.', 'for', 'ask for permission يطلب إذنًا.'],
    ['Stretch ___ you exercise.', 'before', 'before تعني قبل أن.'],
    ['He asked ___ directions to the station.', 'for', 'ask for directions يطلب الاتجاهات.'],
  ];
  return rows.map(([s, a, e]) => q(s, a, ['before', 'for', 'after before', 'ago', 'of'], e));
}

function futurePlans() {
  const rows = [
    ['She wants to become ___ engineer.', 'an', 'قبل صوت متحرك an.'],
    ['He wants to be ___ doctor.', 'a', 'قبل صوت ساكن a.'],
    ['By 2030, he ___ his dream job.', 'will have', 'المستقبل will have.'],
    ['Tomorrow, we ___ our grandparents.', 'will visit', 'المستقبل will visit.'],
    ['Next week, she ___ a new course.', 'will start', 'المستقبل will start.'],
    ['I ___ study medicine at university.', 'will', 'will للمستقبل.'],
    ['They ___ travel to Luxor next month.', 'will', 'will للمستقبل.'],
    ['He plans to ___ a scientist.', 'become', 'بعد plan to الفعل الأساسي.'],
    ['She hopes to ___ the competition.', 'win', 'بعد hope to الفعل الأساسي.'],
    ['We want to ___ our English.', 'improve', 'بعد want to الفعل الأساسي.'],
    ['My dream is to ___ people.', 'help', 'to + فعل أساسي.'],
    ['In the future, robots ___ in hospitals.', 'will work', 'المستقبل will work.'],
    ['She ___ be a famous artist one day.', 'will', 'will للمستقبل.'],
    ['He wants to ___ abroad.', 'study', 'بعد want to الفعل الأساسي.'],
    ['They plan to ___ a team project.', 'make', 'بعد plan to الفعل الأساسي.'],
    ['I hope to ___ my goals.', 'achieve', 'بعد hope to الفعل الأساسي.'],
    ['Next year, we ___ a new school garden.', 'will plant', 'المستقبل will plant.'],
    ['She plans to ___ a nurse.', 'become', 'بعد plan to الفعل الأساسي.'],
    ['Tomorrow, he ___ his English exam.', 'will take', 'المستقبل will take.'],
    ['They want to ___ the museum.', 'visit', 'بعد want to الفعل الأساسي.'],
  ];
  return rows.map(([s, a, e]) => q(s, a, ['an', 'a', 'will have', 'will visit', 'will start', 'will', 'become', 'win', 'improve', 'help', 'will work', 'study', 'make', 'achieve', 'will plant', 'will take', 'visit', 'would', 'wills'], e));
}

function otherEvery() {
  const rows = [
    ['We must respect ___ cultures.', 'other', 'other + جمع.'],
    ['Climate change affects ___ country.', 'every', 'every + مفرد.'],
    ['Help ___ students in your class.', 'other', 'other + جمع.'],
    ['___ student deserves a chance.', 'Every', 'every + مفرد.'],
    ['Listen to ___ opinions.', 'other', 'other + جمع.'],
    ['___ day is a new opportunity.', 'Every', 'every + مفرد.'],
    ['We learn from ___ people.', 'other', 'other + جمع.'],
    ['___ child has the right to learn.', 'Every', 'every + مفرد.'],
    ['Protect ___ animals in nature.', 'other', 'other + جمع.'],
    ['___ drop of water counts.', 'Every', 'every + مفرد.'],
    ['Respect ___ languages.', 'other', 'other + جمع.'],
    ['___ person is unique.', 'Every', 'every + مفرد.'],
    ['Listen to ___ ideas before you decide.', 'other', 'other + جمع.'],
    ['___ student can learn with practice.', 'Every', 'every + مفرد.'],
    ['Share your notes with ___ classmates.', 'other', 'other + جمع.'],
    ['___ morning is a fresh start.', 'Every', 'every + مفرد.'],
  ];
  return rows.map(([s, a, e]) => q(s, a,
    a.toLowerCase() === 'other' ? ['others', 'another', 'each'] : ['others', 'all', 'many'], e));
}

function enjoyIng() {
  const verbs = ['make', 'read', 'play', 'draw', 'sing', 'swim', 'learn', 'help', 'create', 'watch', 'listen', 'write', 'dance', 'cook', 'travel', 'paint', 'run', 'study', 'build', 'explore'];
  const objects = {
    make: 'videos', read: 'stories', play: 'football', draw: 'pictures', sing: 'songs',
    swim: 'in the pool', learn: 'English', help: 'others', create: 'art', watch: 'films',
    listen: 'to music', write: 'poems', dance: 'with friends', cook: 'with Mum',
    travel: 'to new places', paint: 'landscapes', run: 'in the morning', study: 'science',
    build: 'models', explore: 'nature',
  };
  const subjects = ['Creative students', 'She', 'He', 'We', 'They', 'My sister', 'Children'];
  return verbs.map((v, i) => {
    const subject = subjects[i % subjects.length];
    const enjoy = ['She', 'He', 'My sister'].includes(subject) ? 'enjoys' : 'enjoy';
    return q(`${subject} ${enjoy} ___ ${objects[v]}.`, ingForm(v),
      [v, sForm(v), verbForms(v).past],
      `بعد enjoy نستخدم الفعل + ing: ${ingForm(v)}.`);
  });
}

function withNoun() {
  const rows = [
    ['She faced the challenge ___ courage.', 'with', 'with courage تعني بشجاعة.'],
    ['He waited ___ patience.', 'with', 'with patience تعني بصبر.'],
    ['Treat others ___ kindness.', 'with', 'with kindness تعني بلطف.'],
    ['Handle the glass ___ care.', 'with', 'with care تعني بعناية.'],
    ['She spoke ___ confidence.', 'with', 'with confidence تعني بثقة.'],
    ['He showed his work ___ pride.', 'with', 'with pride تعني بفخر.'],
    ['They welcomed us ___ joy.', 'with', 'with joy تعني بفرح.'],
    ['Listen to others ___ respect.', 'with', 'with respect تعني باحترام.'],
    ['She solved the problem ___ patience.', 'with', 'with patience تعني بصبر.'],
    ['He climbed the mountain ___ courage.', 'with', 'with courage تعني بشجاعة.'],
    ['Write your answers ___ care.', 'with', 'with care تعني بعناية.'],
    ['She helped the old man ___ kindness.', 'with', 'with kindness تعني بلطف.'],
    ['He answered the question ___ confidence.', 'with', 'with confidence تعني بثقة.'],
    ['They built the model ___ care.', 'with', 'with care تعني بعناية.'],
    ['She welcomed the guests ___ joy.', 'with', 'with joy تعني بفرح.'],
    ['We must act ___ courage.', 'with', 'with courage تعني بشجاعة.'],
  ];
  return rows.map(([s, a, e]) => q(s, a, ['with', 'by with', 'of with', 'in with'], e));
}

function moreAdj() {
  const adjs = ['confident', 'careful', 'creative', 'active', 'patient', 'popular', 'important', 'useful', 'beautiful', 'comfortable', 'interesting', 'exciting', 'difficult', 'expensive', 'dangerous', 'famous', 'generous', 'honest', 'polite', 'responsible'];
  const contexts = [
    ['She has become', 'this year'], ['He is', 'than his brother'], ['This book is', 'than that one'],
    ['Our city is', 'than before'], ['She feels', 'now'], ['He is', 'than me'],
  ];
  return adjs.map((adj, i) => {
    const [start, end] = contexts[i % contexts.length];
    return q(`${start} ___ ${adj} ${end}.`, 'more',
      ['morer', 'more ' + adj, adj + 'est'],
      `الصفات الطويلة تأخذ more: more ${adj}.`);
  });
}

function tooMuch() {
  const rows = [
    ['Too ___ screen time hurts your eyes.', 'much', 'too much + اسم لا يعد.'],
    ['Too ___ sugar is bad for your teeth.', 'much', 'too much + اسم لا يعد.'],
    ['Too ___ noise makes it hard to study.', 'much', 'too much + اسم لا يعد.'],
    ['Too ___ games can waste your time.', 'many', 'too many + جمع.'],
    ['Too ___ apps can slow your phone.', 'many', 'too many + جمع.'],
    ['Too ___ messages can distract you.', 'many', 'too many + جمع.'],
    ['You should take a break ___ hour.', 'every', 'every hour تعني كل ساعة.'],
    ['Rest your eyes ___ 20 minutes.', 'every', 'every + مدة.'],
    ['He spends too ___ time on his phone.', 'much', 'too much time.'],
    ['There are too ___ people in the room.', 'many', 'too many people.'],
    ['Too ___ homework can make students tired.', 'much', 'too much homework.'],
    ['Too ___ cars cause traffic jams.', 'many', 'too many cars.'],
    ['Too ___ coffee can keep you awake.', 'much', 'too much + اسم لا يعد.'],
    ['Too ___ notifications distract me.', 'many', 'too many + جمع.'],
    ['Check your posture ___ hour.', 'every', 'every hour تعني كل ساعة.'],
    ['Too ___ plastic harms the sea.', 'much', 'too much + اسم لا يعد.'],
  ];
  return rows.map(([s, a, e]) => q(s, a, ['much', 'many', 'every', 'more much'], e));
}

function designThinking() {
  const rows = [
    ['Design thinking starts ___ a problem.', 'with', ['by with', 'of with', 'in with'], 'starts with تعني يبدأ بـ.'],
    ['Feedback helps us ___ the design.', 'improve', ['improves', 'improving', 'improved'], 'help + مفعول + فعل أساسي.'],
    ['___ the problem first.', 'Identify', ['Identifies', 'Identifying', 'Identified'], 'الأمر يبدأ بالفعل الأساسي.'],
    ['Then ___ a simple prototype.', 'build', ['builds', 'building', 'built'], 'الأمر يبدأ بالفعل الأساسي.'],
    ['___ the prototype with real users.', 'Test', ['Tests', 'Testing', 'Tested'], 'الأمر يبدأ بالفعل الأساسي.'],
    ['Empathy helps designers ___ users.', 'understand', ['understands', 'understanding', 'understood'], 'help + مفعول + فعل أساسي.'],
    ['Good design starts ___ the user.', 'with', ['by with', 'of with', 'in with'], 'starts with تعني يبدأ بـ.'],
    ['___ to feedback carefully.', 'Listen', ['Listens', 'Listening', 'Listened'], 'الأمر يبدأ بالفعل الأساسي.'],
    ['A prototype helps us ___ mistakes early.', 'find', ['finds', 'finding', 'found'], 'help + مفعول + فعل أساسي.'],
    ['___ your idea again and again.', 'Improve', ['Improves', 'Improving', 'Improved'], 'الأمر يبدأ بالفعل الأساسي.'],
    ['Designers work ___ their team.', 'with', ['by with', 'of with', 'in with'], 'work with تعني يعمل مع.'],
    ['___ not rush the design.', 'Do', ['Does', 'Is', 'Are'], 'النفي في الأمر: Do not + فعل أساسي.'],
    ['Iterating helps you ___ a better solution.', 'reach', ['reaches', 'reaching', 'reached'], 'help + مفعول + فعل أساسي.'],
    ['___ questions before you build.', 'Ask', ['Asks', 'Asking', 'Asked'], 'الأمر يبدأ بالفعل الأساسي.'],
    ['Every design begins ___ an idea.', 'with', ['by with', 'of with', 'in with'], 'begins with تعني يبدأ بـ.'],
    ['Testing helps teams ___ problems.', 'solve', ['solves', 'solving', 'solved'], 'help + مفعول + فعل أساسي.'],
  ];
  return rows.map(([sentence, answer, wrong, explanation]) => q(sentence, answer, wrong, explanation));
}

function storyElements() {
  const rows = [
    ['“I am tired,” she said. She said she ___ tired.', 'was', ['is', 'were', 'be'], 'في الكلام المنقول am تصبح was.'],
    ['“I will read it,” he said. He said he ___ read it.', 'would', ['will', 'did', 'woulds'], 'في الكلام المنقول will تصبح would.'],
    ['“I like the ending,” he said. He said that he ___ the ending.', 'liked', ['like', 'likes', 'liking'], 'في الكلام المنقول like تصبح liked.'],
    ['“We are ready,” they said. They said they ___ ready.', 'were', ['are', 'was', 'be'], 'في الكلام المنقول are تصبح were.'],
    ['“I can help,” Sara said. Sara said she ___ help.', 'could', ['can', 'cans', 'coulds'], 'في الكلام المنقول can تصبح could.'],
    ['“I live in Cairo,” he said. He said he ___ in Cairo.', 'lived', ['live', 'lives', 'living'], 'في الكلام المنقول live تصبح lived.'],
    ['“We will win,” they said. They said they ___ win.', 'would', ['will', 'did', 'wills'], 'في الكلام المنقول will تصبح would.'],
    ['“I am happy,” Mona said. Mona said she ___ happy.', 'was', ['is', 'are', 'be'], 'في الكلام المنقول am تصبح was.'],
    ['“He is my friend,” Ali said. Ali said he ___ his friend.', 'was', ['is', 'are', 'be'], 'في الكلام المنقول is تصبح was.'],
    ['“I want a story,” she said. She said she ___ a story.', 'wanted', ['want', 'wants', 'wanting'], 'في الكلام المنقول want تصبح wanted.'],
    ['“They are kind,” he said. He said they ___ kind.', 'were', ['are', 'was', 'be'], 'في الكلام المنقول are تصبح were.'],
    ['“I will help you,” she said. She said she ___ help me.', 'would', ['will', 'did', 'woulds'], 'في الكلام المنقول will تصبح would.'],
    ['“We like stories,” they said. They said they ___ stories.', 'liked', ['like', 'likes', 'liking'], 'في الكلام المنقول like تصبح liked.'],
    ['“I can swim,” he said. He said he ___ swim.', 'could', ['can', 'cans', 'coulds'], 'في الكلام المنقول can تصبح could.'],
    ['“She is clever,” Omar said. Omar said she ___ clever.', 'was', ['is', 'are', 'be'], 'في الكلام المنقول is تصبح was.'],
    ['“I need help,” she said. She said she ___ help.', 'needed', ['need', 'needs', 'needing'], 'في الكلام المنقول need تصبح needed.'],
  ];
  return rows.map(([sentence, answer, wrong, explanation]) => q(sentence, answer, wrong, explanation));
}

function canAI() {
  const verbs = ['generate', 'analyse', 'predict', 'recognise', 'translate', 'create', 'help', 'learn', 'write', 'draw', 'answer', 'recommend'];
  const objects = {
    generate: 'pictures from words', analyse: 'data quickly', predict: 'patterns',
    recognise: 'faces', translate: 'languages', create: 'music', help: 'doctors',
    learn: 'from data', write: 'stories', draw: 'images', answer: 'questions', recommend: 'books',
  };
  const out = verbs.map((v) =>
    q(`AI can ___ ${objects[v]}.`, v, [sForm(v), ingForm(v), verbForms(v).past],
      `بعد can يأتي الفعل الأساسي: ${v}.`));
  out.push(q('Data ___ computers learn.', 'helps', ['help', 'helping', 'helped yesterday'], 'data فاعل مفرد في هذا السياق.'));
  out.push(q('A robot ___ help in hospitals.', 'can', ['cans', 'can to', 'could yesterday'], 'can للقدرة.'));
  out.push(q('Machines learn ___ data.', 'from', ['of from', 'by from', 'with from'], 'learn from تعني يتعلم من.'));
  out.push(q('AI is powerful, but humans must think ___.', 'carefully', ['careful', 'care', 'carefulness'], 'بعد الفعل نستخدم حالًا carefully.'));
  return out;
}

const PATTERNS = {
  be: verbToBe, coloursShapes, possessive, can: () => canModal(false),
  canCannot: () => canModal(true), presentSimple, greetings, howMany,
  imperatives, routines, prepositions, thereIsAre, family: familyWords,
  pastSimple, sequence, everyone: everyoneTogether, wantTo, senses,
  communityPlaces, comparatives, superlatives, jobs, shareWith,
  should: () => shouldMust('should'), shouldMust: () => shouldMust('shouldMust'),
  must: () => shouldMust('must'), habits, conditional, keepAdj,
  famousFor, knownFor: famousFor, passive, protectFrom, presentFacts,
  madeIn, turnOffEvery, mustNot, beforeAsk, futurePlans, otherEvery,
  enjoyIng, withNoun, moreAdj, tooMuch, designThinking, storyElements,
  canAI, beforeComm: beforeAsk, mustBefore: () => [...mustNot().slice(0, 10), ...beforeAsk()],
  soPassive: passive, famousPassive: () => [...famousFor(), ...passive().slice(0, 10)],
};

// Pattern key per grade/unit, mirroring the grammar focus of each unit.
const UNIT_PATTERNS = [
  ['be', 'coloursShapes', 'possessive', 'can', 'presentSimple', 'canCannot'],
  ['greetings', 'howMany', 'imperatives', 'routines', 'prepositions', 'thereIsAre'],
  ['presentSimple', 'possessive', 'pastSimple', 'sequence', 'everyone', 'wantTo'],
  ['senses', 'presentSimple', 'comparatives', 'superlatives', 'jobs', 'shareWith'],
  ['should', 'habits', 'conditional', 'pastSimple', 'shouldMust', 'keepAdj'],
  ['famousPassive', 'protectFrom', 'presentFacts', 'soPassive', 'madeIn', 'turnOffEvery'],
  ['mustNot', 'conditional', 'knownFor', 'beforeAsk', 'futurePlans', 'otherEvery'],
  ['enjoyIng', 'mustBefore', 'withNoun', 'passive', 'comparatives', 'passive'],
  ['moreAdj', 'beforeComm', 'canAI', 'tooMuch', 'designThinking', 'storyElements'],
];

const cache = new Map();

export function generatedGrammar(grade, unit) {
  const key = grade + '-' + unit;
  if (cache.has(key)) return cache.get(key);
  const patternKey = UNIT_PATTERNS[grade - 1]?.[unit - 1] || 'presentSimple';
  const make = PATTERNS[patternKey] || presentSimple;
  const items = make();
  // Only this unit's own grammar pattern: never top up with another
  // unit's grammar, and never repeat the same sentence with a
  // different answer.
  const seen = new Set();
  const unique = items.filter((item) => {
    const k = item.word.toLowerCase();
    if (seen.has(k) || item.options.length < 3) return false;
    seen.add(k);
    return true;
  }).slice(0, 64);
  const result = unique.map((item, i) => ({
    id: `g${grade}-t1-u${unit}-grammar-gen-${i}`,
    track: 'grammar',
    type: 'choice',
    prompt: 'أكمل الجملة الصحيحة',
    word: item.word,
    answer: item.answer,
    options: item.options,
    explanation: item.explanation,
  }));
  cache.set(key, result);
  return result;
}

export function grammarBankCounts() {
  let total = 0;
  for (let grade = 1; grade <= 9; grade++) {
    for (let unit = 1; unit <= 6; unit++) total += generatedGrammar(grade, unit).length;
  }
  return { generatedGrammar: total };
}
