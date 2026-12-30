// Lesson-organised content layer, expandable lesson by lesson.
// Coverage is aligned with El-Moasser (المعاصر) unit/lesson topics,
// vocabulary, and question level for Egyptian primary and preparatory
// English, written originally for AMERGO — not copied from the book.
// Each lesson gets: its share of the unit's words and verbs (with Arabic
// meanings, examples, and verb conjugations), the unit grammar focus
// with a simple Arabic explanation, and a large solvable exercise pool
// (meaning, reverse, typing recall, completion, sentence ordering,
// listening, verb forms, and grammar) with immediate correction.
import { lessons } from './lessons.js';
import { scopeBank } from './practice.js';
import { verbForms } from './verb-forms.js';

// [grammar focus title, simple Arabic explanation, example] per grade/unit.
const GRAMMAR_FOCUS = [
  [
    ['verb to be (am / is / are)', 'مع I نستخدم am، ومع he/she/it نستخدم is، ومع you/we/they نستخدم are. ونعرّف بالاسم: My name is…', 'I am a student. She is kind. We are friends.'],
    ['a + colour + shape / plurals', 'نصف الشكل بلونه قبل الاسم: a red circle. وبعد الأعداد أكبر من واحد نستخدم الجمع: two squares.', 'This is a blue square. Two circles are red.'],
    ['my / your / his / her', 'قبل الاسم نستخدم صفة الملكية: my خاصتي، your خاصتك، his خاصته، her خاصتها.', 'This is my mother. He is her brother.'],
    ['can / have-has', 'بعد can يأتي الفعل الأساسي بدون إضافات. ومع I/you/we/they نستخدم have، ومع he/she/it نستخدم has.', 'I can see. She has two hands.'],
    ['present simple', 'للعادات والحقائق: مع الجمع نستخدم الفعل كما هو، ومع المفرد نضيف s. وبعد can فعل أساسي.', 'Cows eat grass. The duck swims. A duck can swim.'],
    ['can / cannot', 'can تعني يستطيع وcannot تعني لا يستطيع، وبعدهما فعل أساسي بدون إضافات.', 'Birds can fly. Fish cannot fly.'],
  ],
  [
    ['greetings / this-that', 'نحيي ونعرّف بأنفسنا: My name is… ونسأل What is your name? وthis للمفرد القريب وthat للمفرد البعيد.', 'Good morning. This is my pen. That is the door.'],
    ['how many / a-an', 'بعد how many نستخدم الجمع. وقبل صوت متحرك نستخدم an، وقبل صوت ساكن نستخدم a.', 'How many pencils? This is an orange.'],
    ['imperatives', 'الأمر يبدأ بالفعل الأساسي: Stand up. والنفي: Do not run. ومع we نستخدم الفعل الأساسي.', 'Listen and repeat. Please open your book.'],
    ['daily routines / at + time', 'مع الساعة نستخدم at، ومع he/she نضيف s للفعل في المضارع البسيط.', 'She eats breakfast at seven.'],
    ['in / on / under', 'in داخل، on فوق سطح، under تحت، behind خلف، next to بجوار.', 'The cat is in the garden. The cup is on the table.'],
    ['there is / there are', 'there is للمفرد وthere are للجمع.', 'There is a bed. There are two chairs.'],
  ],
  [
    ['present simple / verb to be', 'نصف العادات بالمضارع البسيط ونضيف s مع he/she/it. ومع I نستخدم am ومع we نستخدم are.', 'She shares her ideas. We are friends.'],
    ['possessive adjectives', 'قبل الاسم نستخدم my/your/his/her/our/their حسب المالك.', 'Ali is with his father. Mona helps her mother.'],
    ['past simple / prepositions', 'للماضي نضيف ed غالبًا وبعض الأفعال تتغير: find → found. وbetween بين، under تحت، by bus بالحافلة.', 'We visited the museum. We travelled by bus.'],
    ['past simple / sequence', 'نرتب أحداث القصة بـ first, then, finally، والأحداث المنتهية بالماضي البسيط.', 'First he found a map. Then he followed it. Finally, he found the treasure.'],
    ['everyone / let us', 'everyone مفرد ويأخذ has/is. وبعد Let us يأتي الفعل الأساسي: Let us share.', 'Everyone has a job. Let us work together.'],
    ['present continuous / want to', 'لحدث يحدث الآن: am/is/are + فعل + ing. وبعد want to فعل أساسي، وdream about تعني يحلم بـ.', 'She is drawing now. I want to be a doctor.'],
  ],
  [
    ['sense verbs + adjective', 'نستخدم see/hear/smell/taste/feel لوصف الحواس، وبعد smell/taste/look/feel تأتي صفة لا حال.', 'The bread smells nice. We hear with our ears.'],
    ['present simple questions and negatives', 'سؤال المضارع البسيط مع you/we/they يبدأ بـ Do، ومع he/she/it ننفي بـ does not وبعدها الفعل الأساسي.', 'Do you help your neighbours? He does not collect litter.'],
    ['comparatives', 'للمقارنة بين اثنين نضيف er + than غالبًا: bigger than. وcannot تعني لا يستطيع.', 'Elephants are bigger than lions. Penguins cannot fly.'],
    ['superlatives / prepositions', 'للمقارنة مع الكل نستخدم the + est: the longest river. وbetween بين وin داخل وon على.', 'The Nile is the longest river in Egypt.'],
    ['superlatives / jobs', 'المفرد في المضارع البسيط يضيف s: A baker makes bread. وللمقارنة مع الكل: the tallest.', 'A nurse helps sick people. This is the tallest building.'],
    ['share with / kind to', 'share with تعني يشارك مع، وkind to تعني طيّب مع. والجمع يأخذ فعلًا أساسيًا: Kind words make people happy.', 'Share your toys with your friend. Be kind to everyone.'],
  ],
  [
    ['frequency adverbs / should', 'ظروف التكرار always/usually/often/sometimes/never تأتي قبل الفعل الرئيسي وبعد verb to be. وshould للنصيحة ويليها فعل أساسي.', 'I always eat breakfast. We should choose healthy food.'],
    ['some / any / every', 'في الإثبات نستخدم some، وفي السؤال غالبًا any. وevery + اسم مفرد: every morning.', 'There is some water. Do you have any snacks?'],
    ['first conditional / past simple', 'الشرط الأول: If + مضارع بسيط، ثم will + فعل أساسي. وكلمات مثل last night تدل على الماضي.', 'If it rains, we will stay at home.'],
    ['at / on / in (time) / past simple', 'at مع الساعة، on مع الأيام، in مع أجزاء اليوم. وlast week تدل على الماضي.', 'We meet on Monday in the afternoon. Volunteers cleaned the park last week.'],
    ['should / must / comparatives', 'should للنصيحة وmust للضرورة وبعدهما فعل أساسي. والمقارنة: cleaner than.', 'We must save water. Wind energy is cleaner than coal.'],
    ['keep + object + adjective', 'keep + مفعول + صفة: Trees keep the air clean. والجمع يأخذ keep بدون s.', 'Keep the river clean. Trees keep the air clean.'],
  ],
  [
    ['famous for / passive voice', 'famous for تعني مشهور بـ. والمبني للمجهول في الماضي: was/were + التصريف الثالث + by.', 'Luxor is famous for its temples. The temple was built by ancient Egyptians.'],
    ['present continuous / protect from', 'لحدث يحدث الآن: am/is/are + فعل + ing. وprotect from تعني يحمي من.', 'The gardener is watering the plants. Protect animals from danger.'],
    ['present simple facts / can', 'الحقائق العامة بالمضارع البسيط ونضيف s مع المفرد. وبعد can وable to فعل أساسي.', 'The bridge goes over the Nile. A paramedic can help people.'],
    ['must not / should / so', 'must not للمنع وshould للنصيحة وبعدهما فعل أساسي. وso تعني لذلك، وis used تعني يُستخدم.', 'We must not waste water. Resources are limited, so we must save them.'],
    ['past simple / made in-of', 'سؤال الماضي يبدأ بـ Did وبعده الفعل الأساسي. وmade in + بلد، وmade of + مادة.', 'Did they visit the museum? This cotton is made in Egypt.'],
    ['turn off / every', 'turn off تعني يغلق وturn on تعني يشغّل. وevery + اسم مفرد ويأخذ فعلًا مفردًا.', 'Turn off the tap. Every drop is important.'],
  ],
  [
    ['present simple / must not', 'للعادات بالمضارع البسيط ونضيف s مع المفرد، وnever تعني أبدًا. وmust not للمنع ويليها فعل أساسي.', 'He checks his email every morning. You must not share your password.'],
    ['first conditional / present continuous', 'الشرط الأول: If + مضارع، ثم will + فعل. ولحدث الآن: am/is/are + فعل + ing.', 'If you review daily, you will remember better. They are taking notes now.'],
    ['past simple / known for', 'سؤال الماضي يبدأ بـ Did وبعده الفعل الأساسي. وknown for تعني معروف بـ.', 'Did they enter the competition? He is known for his courage.'],
    ['first conditional / before', 'الشرط الأول: If + مضارع، ثم will + فعل. وbefore تعني قبل أن، وask for تعني يطلب.', 'Think before you decide. If we hurry, we will catch the bus.'],
    ['going to / will', 'لخطة مستقبلية: am/is/are going to + فعل أساسي. وwill + فعل أساسي للمستقبل، وwant to + فعل أساسي.', 'She is going to become a doctor. We will visit the fair tomorrow.'],
    ['must / other / every', 'must + فعل أساسي للضرورة. وother + جمع، وevery + مفرد.', 'We must respect other cultures. Every country matters.'],
  ],
  [
    ['present simple and continuous / enjoy + -ing', 'every week تدل على عادة بالمضارع البسيط، وnow تدل على حدث الآن بالمضارع المستمر. وبعد enjoy فعل + ing.', 'She takes online lessons every week. Look! They are making a video now.'],
    ['passive voice / must', 'المبني للمجهول: am/is/are + التصريف الثالث. وmust + فعل أساسي، وthink before you post.', 'Your privacy must be protected. Photos are shared with permission.'],
    ['past continuous / with + noun', 'الماضي المستمر: was/were + فعل + ing لحدث كان مستمرًا. وwith courage تعني بشجاعة.', 'While they were studying, the phone rang. She faced the challenge with courage.'],
    ['passive voice / because-so-although', 'المبني للمجهول في الماضي: was + التصريف الثالث + by. وbecause لأن، so لذلك، although بالرغم من.', 'The painting was painted by a young artist. It was late, so we went home.'],
    ['comparatives and superlatives', 'للمقارنة بين اثنين: er + than، وللمقارنة مع الكل: the + est أو the most + صفة طويلة.', 'Cairo is bigger than Alexandria. That is the most famous landmark.'],
    ['conditionals / passive voice', 'الشرط الأول: If + مضارع، will + فعل. والشرط الثاني: If + ماضي، would + فعل. والمبني للمجهول: was tested by.', 'If we test the device, we will find problems. The machine was tested by engineers.'],
  ],
  [
    ['present perfect / more + adjective', 'المضارع التام: has/have + التصريف الثالث، وsince + بداية زمنية. والصفات الطويلة تأخذ more: more confident.', 'She has improved her confidence since 2023. She has become more confident.'],
    ['third conditional / before', 'الشرط الثالث: If + had + التصريف الثالث، ثم would have + التصريف الثالث. وbefore تعني قبل أن.', 'If she had called earlier, we would have talked. Listen before you reply.'],
    ['future passive / can', 'المبني للمجهول في المستقبل: will be + التصريف الثالث. وبعد can فعل أساسي.', 'The robot will be tested tomorrow. AI can generate pictures.'],
    ['too much / too many', 'too much + اسم لا يعد، وtoo many + اسم جمع. وshould/must + فعل أساسي.', 'Too much screen time hurts your eyes. Too many games waste time.'],
    ['imperatives / help + base verb', 'الأمر يبدأ بالفعل الأساسي. وhelp + مفعول + فعل أساسي. وstarts with تعني يبدأ بـ.', 'Identify the problem first. Feedback helps us improve the design.'],
    ['reported speech', 'في الكلام المنقول: am/is تصبح was، are تصبح were، will تصبح would، can تصبح could، والمضارع يصبح ماضيًا.', 'She said she was tired. He said he would read it.'],
  ],
];

export function grammarFocus(grade, unit) {
  const row = GRAMMAR_FOCUS[grade - 1]?.[unit - 1];
  return row ? { title: row[0], explanation: row[1], example: row[2] } : null;
}

const NO_GRAMMAR_TITLE = [
  /phonics/i,
  /story time/i,
  /team-project/i,
  /^let[’']s talk$/i,
  /think and create/i,
  /^writing/i,
  /let[’']s write/i,
  /writing about/i,
  /read and write/i,
  /performance review/i,
  /listen up/i,
  /goha/i,
  /old lion/i,
  /last house/i,
  /giving tree/i,
  /two frogs/i,
  /proud rose/i,
  /bundle of sticks/i,
];

export function lessonHasGrammar(grade, unit, lessonNumber) {
  const unitLessons = lessons(grade, unit);
  const lesson = unitLessons[lessonNumber - 1];
  if (!lesson) return false;
  // A one-lesson unit is a story unit: it carries no grammar point.
  if (unitLessons.length === 1) return false;
  return !NO_GRAMMAR_TITLE.some((pattern) => pattern.test(lesson.title));
}

function chunk(items, count, index) {
  if (!items.length || count < 1) return [];
  const size = Math.ceil(items.length / count);
  return items.slice(index * size, (index + 1) * size);
}

const mix = (answer, others) => [answer, ...[...new Set(others)].filter((x) => x !== answer).slice(0, 3)];

const lessonCache = new Map();
export function lessonContent(grade, unit, lessonNumber) {
  const cacheKey = grade + '-' + unit + '-' + lessonNumber;
  if (lessonCache.has(cacheKey)) return lessonCache.get(cacheKey);
  const result = buildLessonContent(grade, unit, lessonNumber);
  lessonCache.set(cacheKey, result);
  return result;
}

function buildLessonContent(grade, unit, lessonNumber) {
  const unitLessons = lessons(grade, unit);
  const count = Math.max(1, unitLessons.length);
  const index = Math.max(0, lessonNumber - 1);
  const bank = scopeBank(grade, 1, unit);
  const meanings = bank.filter((q) => q.id.endsWith('-meaning'));
  const words = meanings.filter((q) => q.track === 'words');
  const verbs = meanings.filter((q) => q.track === 'verbs');
  const myWords = chunk(words, count, index);
  const myVerbs = chunk(verbs, count, index);
  const myTerms = [...myWords, ...myVerbs];
  const termIds = new Set(myTerms.map((q) => q.id.slice(0, -8)));
  const pool = bank.filter((q) => {
    const base = q.id.replace(/-(meaning|reverse|recall|listen|spell|cloze|order|listen-sentence)$/, '');
    return termIds.has(base);
  });
  // Verb conjugation exercises for this lesson's verbs.
  const verbExercises = myVerbs.flatMap((q) => {
    const forms = verbForms(q.word);
    const others = verbs.map((v) => verbForms(v.word));
    return [
      {
        id: q.id + '-past', unit, track: 'verbs', level: 1, type: 'choice',
        prompt: 'اختر التصريف الثاني (Past Simple)', word: q.word, answer: forms.past,
        options: mix(forms.past, others.map((f) => f.past)),
        explanation: `${forms.present} → ${forms.past} → ${forms.participle} · ${q.answer}`,
        audio: null,
      },
      {
        id: q.id + '-participle', unit, track: 'verbs', level: 2, type: 'typing',
        prompt: 'اكتب التصريف الثالث (Past Participle)', word: q.word, answer: forms.participle,
        options: null,
        explanation: `${forms.present} → ${forms.past} → ${forms.participle} · ${q.answer}`,
        audio: null,
      },
    ];
  });
  // Grammar belongs to the lesson, not the whole unit: the unit's
  // grammar sentences are partitioned, without overlap, among only the
  // lessons that carry grammar, and each such lesson shows its own
  // part of the focus (title part, explanation sentence, and examples
  // completed from its own questions). Lessons without grammar get no
  // grammar questions at all.
  const hasGrammar = lessonHasGrammar(grade, unit, lessonNumber);
  const grammarLessons = unitLessons.filter((l) => lessonHasGrammar(grade, unit, l.n));
  const grammarPos = grammarLessons.findIndex((l) => l.n === lessonNumber);
  const grammarBase = bank.filter((q) => q.track === 'grammar' && q.level === 0);
  const myGrammarBase = hasGrammar ? chunk(grammarBase, Math.max(1, grammarLessons.length), grammarPos) : [];
  const myGrammarWords = new Set(myGrammarBase.map((q) => q.word));
  const grammarSlice = hasGrammar
    ? bank.filter((q) => q.track === 'grammar' && myGrammarWords.has(q.word))
    : [];
  const lessonGrammar = (() => {
    if (!hasGrammar) return null;
    const focus = grammarFocus(grade, unit);
    if (!focus) return null;
    const titleParts = [];
    { let depth = 0, cur = '';
      for (let i = 0; i < focus.title.length; i++) {
        const ch = focus.title[i];
        if (ch === '(') depth++;
        if (ch === ')') depth--;
        if (depth === 0 && focus.title.startsWith(' / ', i)) { titleParts.push(cur.trim()); cur = ''; i += 2; continue; }
        cur += ch;
      }
      if (cur.trim()) titleParts.push(cur.trim());
    }
    const sentences = focus.explanation.split(/(?<=\.)\s+/).map((t) => t.trim()).filter(Boolean);
    const part = Math.min(grammarPos, titleParts.length - 1);
    const steps = [
      'في هذا الدرس تتعرّف على القاعدة وتستخدمها في جمل قصيرة.',
      'في هذا الدرس تطبّق القاعدة مع فاعل مختلف وتلاحظ ما يتغيّر في الصيغة.',
      'في هذا الدرس تثبّت القاعدة في جمل جديدة من موضوع الدرس.',
      'في هذا الدرس تراجع القاعدة بتطبيق أوسع قبل الانتقال لما بعدها.',
    ];
    const examples = myGrammarBase.slice(0, 2).map((q) => q.word.replace('___', q.answer));
    return {
      title: titleParts[part] + (grammarPos >= titleParts.length ? ' — تطبيق هذا الدرس' : ''),
      explanation: ((sentences[Math.min(grammarPos, sentences.length - 1)] || focus.explanation).replace(/^و(?=[\u0600-\u06FF])/, '')) + ' ' + steps[Math.min(grammarPos, steps.length - 1)],
      example: examples.length ? examples.join(' ') : focus.example,
    };
  })();
  const extraExercises = myTerms.flatMap((q) => {
    const out = [];
    const example = q.example || '';
    if (example) {
      const examples = meanings.map((x) => x.example).filter(Boolean);
      const options = mix(example, examples);
      if (options.length >= 3) out.push({
        id: q.id + '-example', unit, track: q.track, level: 1, type: 'choice',
        prompt: 'اختر الجملة التي تستخدم الكلمة استخدامًا صحيحًا', word: q.word + ' = ' + q.answer,
        answer: example, options, explanation: example, audio: null,
      });
      const escaped = q.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const blanked = example.replace(new RegExp('\\b' + escaped + '\\b', 'i'), '___');
      if (blanked !== example) out.push({
        id: q.id + '-cloze-write', unit, track: q.track, level: 2, type: 'typing',
        prompt: 'أكمل الجملة بكتابة الكلمة الناقصة', word: blanked, answer: q.word,
        options: null, explanation: example + ' · ' + q.word + ' = ' + q.answer, audio: null,
      });
    }
    out.push({
      id: q.id + '-translate', unit, track: q.track, level: 1, type: 'typing',
      prompt: 'ترجم إلى الإنجليزية', word: q.answer, answer: q.word, options: null,
      explanation: q.word + ' = ' + q.answer + (example ? ' · ' + example : ''), audio: null,
    });
    return out;
  });
  // Training-section questions are deliberately harder than the lesson's
  // own questions, because the learner has already finished the lesson:
  // application and synthesis, links to previous lessons, longer
  // sentences, close distractors, rewriting, translation, and writing,
  // in an advanced El-Moasser exam style.
  const previousTerms = [];
  for (let u = 1; u <= unit; u++) {
    const maxLesson = u === unit ? index : lessons(grade, u).length;
    for (let l = 1; l <= maxLesson; l++) {
      const prevBank = scopeBank(grade, 1, u).filter((q) => q.id.endsWith('-meaning'));
      const prevWords = chunk(prevBank.filter((q) => q.track === 'words'), Math.max(1, lessons(grade, u).length), l - 1);
      previousTerms.push(...prevWords);
    }
  }
  const hardExercises = myTerms.flatMap((q, i) => {
    const out = [];
    const example = (q.example || '').replace(/[.?!]+$/, '');
    const other = myTerms[(i + 1) % Math.max(1, myTerms.length)];
    const prev = previousTerms.length ? previousTerms[(i * 3) % previousTerms.length] : null;
    if (example && other?.example) {
      const combined = example + '. ' + other.example.replace(/[.?!]+$/, '') + '.';
      const words = combined.replace(/[.?!]+$/, '').split(/\s+/);
      if (words.length >= 7) out.push({
        id: q.id + '-hard-order', unit, track: q.track, level: 3, type: 'typing',
        prompt: 'تدريب متقدم: رتّب الكلمات واكتب الجملة الطويلة كاملة', word: [...words.slice(2), ...words.slice(0, 2)].join(' / '),
        answer: words.join(' '), options: null, audio: null,
        explanation: combined + ' · جملة مركبة تربط كلمتين من الدرس.',
      });
      const escaped = q.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const blanked = combined.replace(new RegExp('\\b' + escaped + '\\b', 'i'), '___');
      if (blanked !== combined) {
        const close = [other.word, prev?.word, myTerms[(i + 2) % myTerms.length]?.word].filter(Boolean);
        out.push({
          id: q.id + '-hard-cloze', unit, track: q.track, level: 3, type: 'choice',
          prompt: 'تدريب متقدم: اختر الكلمة الأنسب للسياق الطويل', word: blanked, answer: q.word,
          options: mix(q.word, close), audio: null,
          explanation: combined + ' · ' + q.word + ' = ' + q.answer,
        });
      }
    }
    if (q.track === 'verbs') {
      const forms = verbForms(q.word);
      out.push({
        id: q.id + '-hard-verb-context', unit, track: 'verbs', level: 3, type: 'typing',
        prompt: 'تدريب متقدم: أكمل بصيغة الفعل الصحيحة في الماضي', word: 'Yesterday, we ___ (' + q.word + ') together. (' + q.answer + ')',
        answer: forms.past, options: null, audio: null,
        explanation: forms.present + ' → ' + forms.past + ' → ' + forms.participle + ' · Yesterday تدل على الماضي.',
      });
      const wrongForms = [forms.present + 's', forms.present + 'ed', 'was ' + forms.present];
      out.push({
        id: q.id + '-hard-verb-choice', unit, track: 'verbs', level: 3, type: 'choice',
        prompt: 'تدريب متقدم: اختر الجملة الصحيحة نحويًا', word: q.word + ' = ' + q.answer,
        answer: 'Yesterday, we ' + forms.past + ' together.',
        options: mix('Yesterday, we ' + forms.past + ' together.', wrongForms.map((f) => 'Yesterday, we ' + f + ' together.')),
        audio: null,
        explanation: 'مع Yesterday نستخدم التصريف الثاني: ' + forms.past + '.',
      });
    }
    if (example) {
      out.push({
        id: q.id + '-hard-rewrite', unit, track: q.track, level: 3, type: 'typing',
        prompt: 'تدريب متقدم: أعد كتابة الجملة مستخدمًا الكلمة بين القوسين', word: example + '. (' + q.word + ' = ' + q.answer + ')',
        answer: example, options: null, audio: null,
        explanation: 'إعادة الصياغة الصحيحة: ' + example + '.',
      });
    }
    return out;
  });
  const exercises = [...hardExercises, ...pool, ...verbExercises, ...extraExercises, ...grammarSlice];
  return {
    lesson: unitLessons[index] || { n: lessonNumber, title: 'Lesson ' + lessonNumber, unit },
    words: myWords.map((q) => ({ en: q.word, ar: q.answer, example: q.example || '', pos: q.pos || 'اسم' })),
    verbs: myVerbs.map((q) => ({ en: q.word, ar: q.answer, example: q.example || '', pos: 'فعل', forms: verbForms(q.word) })),
    grammar: lessonGrammar, hasGrammar, hardExercises: hardExercises.length,
    grammarExercises: grammarSlice, grammarActivity: [...myGrammarBase, ...grammarSlice.filter((q) => q.level === 1), ...grammarSlice.filter((q) => q.level === 2)].slice(0, 10),
    exercises,
  };
}

export function lessonExerciseCount(grade, unit, lessonNumber) {
  return lessonContent(grade, unit, lessonNumber).exercises.length;
}

export function coverageCounts() {
  let lessonTotal = 0, wordTotal = 0, verbTotal = 0, exerciseTotal = 0, grammarTotal = 0, withGrammar = 0, withoutGrammar = 0;
  const uniqueWords = new Set(), uniqueVerbs = new Set();
  for (let grade = 1; grade <= 9; grade++) {
    for (let unit = 1; unit <= 6; unit++) {
      for (const lesson of lessons(grade, unit)) {
        lessonTotal++;
        const content = lessonContent(grade, unit, lesson.n);
        wordTotal += content.words.length;
        verbTotal += content.verbs.length;
        exerciseTotal += content.exercises.length;
        content.words.forEach((w) => uniqueWords.add(w.en.toLowerCase()));
        content.verbs.forEach((v) => uniqueVerbs.add(v.en.toLowerCase()));
        grammarTotal += content.exercises.filter((q) => q.track === 'grammar').length;
        if (content.hasGrammar) withGrammar++; else withoutGrammar++;
      }
    }
  }
  return {
    lessons: lessonTotal,
    wordEntries: wordTotal,
    verbEntries: verbTotal,
    uniqueWords: uniqueWords.size,
    uniqueVerbs: uniqueVerbs.size,
    grammarFocuses: GRAMMAR_FOCUS.flat().length,
    lessonExercises: exerciseTotal,
    grammarExerciseSlots: grammarTotal,
    lessonsWithGrammar: withGrammar,
    lessonsWithoutGrammar: withoutGrammar,
  };
}
