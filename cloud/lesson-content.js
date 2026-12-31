// Original supplementary practice distributed across term-one lesson headings; exact lesson coverage requires teacher review.
import { lessons } from './lessons.js';
import { scopeBank } from './practice.js';
import { verbForms } from './verb-forms.js';

import { unitGrammar } from './grammar-bank.js';
import { curriculumCoverage } from './curriculum-rules.js';

// The revision source supports unit-level topics. Do not guess a lesson
// placement based on its title or distribute a unit's exercises by count.
export function grammarFocus(grade,unit){
 const list=unitGrammar(grade,1,unit);
 return list.length?{title:list.map(r=>r.title).join(' / '),explanation:list.map(r=>r.explanation).join(' '),example:list.map(r=>r.example).join(' ')}:null;
}
export function lessonHasGrammar(){return false;}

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
  // No lesson-specific conjugation target until a full lesson source is reviewed.
  const usePast=false,useParticiple=false;
  const verbExercises=myVerbs.flatMap(q=>{
    const forms=verbForms(q.word),others=verbs.map(v=>verbForms(v.word)),out=[];
    if(usePast)out.push({
      id:q.id+'-past',unit,track:'verbs',level:1,type:'choice',
      prompt:'اختر التصريف الثاني (Past Simple)',word:q.word,answer:forms.past,
      options:mix(forms.past,others.map(f=>f.past)),explanation:forms.present+' → '+forms.past+' · '+q.answer,audio:null
    });
    if(useParticiple)out.push({
      id:q.id+'-participle',unit,track:'verbs',level:2,type:'typing',
      prompt:'اكتب التصريف الثالث (Past Participle)',word:q.word,answer:forms.participle,
      options:null,explanation:forms.present+' → '+forms.participle+' · '+q.answer,audio:null
    });
    return out;
  });
  const hasGrammar=false,grammarSlice=[],myGrammarBase=[],lessonGrammar=null;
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
  // Supplementary synthesis is reserved for older learners.
  const previousTerms = [];
  for (let u = 1; u <= unit; u++) {
    const maxLesson = u === unit ? index : lessons(grade, u).length;
    for (let l = 1; l <= maxLesson; l++) {
      const prevBank = scopeBank(grade, 1, u).filter((q) => q.id.endsWith('-meaning'));
      const prevWords = chunk(prevBank.filter((q) => q.track === 'words'), Math.max(1, lessons(grade, u).length), l - 1);
      previousTerms.push(...prevWords);
    }
  }
  const hardExercises = grade<=2?[]:myTerms.flatMap((q, i) => {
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
    if (q.track === 'verbs' && usePast) {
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
    verbFormLevel:useParticiple?3:usePast?2:1,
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
    grammarFocuses: curriculumCoverage().filter(c=>c.ruleIds.length>0).length,
    lessonExercises: exerciseTotal,
    grammarExerciseSlots: grammarTotal,
    lessonsWithGrammar: withGrammar,
    lessonsWithoutGrammar: withoutGrammar,
  };
}
