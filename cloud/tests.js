// Unit tests, a full-curriculum test, and admin-created tests.
// Objective questions are corrected locally; free-written answers
// (translation, rewriting, short paragraph) are graded by AI with a
// score and simple Arabic feedback, Nagwa-Class style. If AI grading
// is unavailable, free answers are marked pending — never given an
// invented score. A finished test cannot be reopened in place; its
// content can only be practised again in the training section.
import { openPage } from './pages.js';
import { lessons } from './lessons.js';
import { unitsFor } from './units.js';
import { lessonContent } from './lesson-content.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ADMIN_KEY = 'amergo-admin-tests-v1';
const DONE_KEY = 'amergo-finished-tests-v1';
const GRADES = ['الأول الابتدائي', 'الثاني الابتدائي', 'الثالث الابتدائي', 'الرابع الابتدائي', 'الخامس الابتدائي', 'السادس الابتدائي', 'الأول الإعدادي', 'الثاني الإعدادي', 'الثالث الإعدادي'];

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

function seededShuffle(items, seedText) {
  let seed = 0;
  for (const ch of seedText) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function scopeLessons(grade, scope) {
  const out = [];
  const units = scope.kind === 'full' ? [1, 2, 3, 4, 5, 6] : [scope.unit];
  for (const unit of units) {
    for (const lesson of lessons(grade, unit)) {
      if (scope.kind === 'lesson' && lesson.n !== scope.from) continue;
      if (scope.kind === 'range' && (lesson.n < scope.from || lesson.n > scope.to)) continue;
      out.push({ unit, n: lesson.n, title: lesson.title });
    }
  }
  return out;
}

function buildQuestions(grade, scope, count, types, marksEach, seedText) {
  const pool = [];
  const freePool = [];
  for (const { unit, n } of scopeLessons(grade, scope)) {
    const content = lessonContent(grade, unit, n);
    for (const q of content.exercises) {
      if (q.type === 'choice' && types.includes('choice')) pool.push({ ...q, marks: marksEach });
      if (q.type === 'typing' && types.includes('completion')) pool.push({ ...q, marks: marksEach });
    }
    if (types.includes('free')) {
      const term = content.words[0] || content.verbs[0];
      if (term?.example) {
        freePool.push({
          id: `free-translate-g${grade}-u${unit}-l${n}`, type: 'free', marks: marksEach * 2,
          prompt: 'ترجم الجملة إلى الإنجليزية', word: term.example, promptEn: term.example,
          expectedAr: `ترجمة صحيحة تستخدم كلمة ${term.en} بمعنى ${term.ar}`,
        });
        freePool.push({
          id: `free-paragraph-g${grade}-u${unit}-l${n}`, type: 'free', marks: marksEach * 2,
          prompt: 'اكتب فقرة قصيرة بالإنجليزية (٣ جمل) مستخدمًا الكلمة', word: term.en + ' = ' + term.ar,
          promptEn: term.en, expectedAr: `فقرة قصيرة صحيحة تستخدم ${term.en} في سياق مناسب لمستوى الصف`,
        });
      }
    }
  }
  const objective = seededShuffle(pool, seedText);
  const free = seededShuffle(freePool, seedText + '-free');
  const freeCount = types.includes('free') ? Math.min(free.length, Math.max(1, Math.round(count / 5))) : 0;
  const questions = [...objective.slice(0, Math.max(0, count - freeCount)), ...free.slice(0, freeCount)];
  return seededShuffle(questions, seedText + '-order');
}

export function openTests({ grade = 9, token } = {}) {
  if (document.querySelector('.tests-dialog')) return;
  const d = document.createElement('section');
  d.className = 'tests-dialog dictionary-dialog';
  document.body.append(d);
  d.onclose = () => d.remove();

  const finished = () => load(DONE_KEY, {});
  const adminTests = () => load(ADMIN_KEY, []);

  function testRow(test) {
    const done = finished()[test.id];
    return '<section class="panel"><h3>' + esc(test.title) + '</h3>' +
      '<p class="small muted">' + esc(test.detail) + (done ? ' · نتيجتك: ' + done.score + ' من ' + done.total : '') + '</p>' +
      (done
        ? '<button type="button" class="secondary" disabled>منتهٍ · تمرّن عليه في التدريب</button>'
        : '<button type="button" class="primary" data-start-test="' + esc(test.id) + '">ابدأ الاختبار</button>') +
      '</section>';
  }

  function allTests() {
    const units = unitsFor(grade, 1);
    const list = units.map((u) => ({
      id: `unit-g${grade}-u${u.number}`,
      title: 'اختبار الوحدة ' + u.number + ': ' + u.title,
      detail: '15 سؤالًا · تصحيح ذكاء اصطناعي للإجابات الحرة',
      scope: { kind: 'unit', unit: u.number }, count: 15,
      types: ['choice', 'completion', 'free'], marksEach: 1,
    }));
    list.push({
      id: `full-g${grade}`, title: 'اختبار شامل على المنهج كله',
      detail: '30 سؤالًا · الوحدات الست',
      scope: { kind: 'full' }, count: 30,
      types: ['choice', 'completion', 'free'], marksEach: 1,
    });
    for (const t of adminTests().filter((x) => x.grade === grade)) {
      list.push({ ...t, detail: 'اختبار أنشأه مدير المنصة لصفك · ' + t.count + ' سؤالًا' });
    }
    return list;
  }

  function list() {
    const tests = allTests();
    d.innerHTML =
      '<button type="button" class="secondary" data-close-tests>رجوع</button>' +
      tests.map(testRow).join('') +
      adminForm();
    d.querySelector('[data-close-tests]').addEventListener('click', () => d.remove());
    d.querySelectorAll('[data-start-test]').forEach((b) => b.addEventListener('click', () => {
      const test = tests.find((t) => t.id === b.dataset.startTest);
      if (test) runTest(test);
    }));
    bindAdmin();
  }

  function adminForm() {
    return '<details class="panel"><summary><strong>مدير المنصة: إنشاء اختبار</strong></summary>' +
      '<label>عنوان الاختبار<input data-admin-title maxlength="80" placeholder="مثال: اختبار منتصف الترم" style="display:block;width:100%;margin:6px 0;padding:12px;border-radius:12px" /></label>' +
      '<label>الصف<select data-admin-grade style="display:block;width:100%;margin:6px 0;padding:12px;border-radius:12px">' +
      GRADES.map((g, i) => '<option value="' + (i + 1) + '"' + (grade === i + 1 ? ' selected' : '') + '>' + g + '</option>').join('') + '</select></label>' +
      '<label>نطاق المحتوى<select data-admin-scope style="display:block;width:100%;margin:6px 0;padding:12px;border-radius:12px">' +
      '<option value="unit">وحدة كاملة</option><option value="lesson">درس واحد</option><option value="range">من درس إلى درس</option><option value="full">المنهج كله</option></select></label>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<label>الوحدة<input data-admin-unit type="number" min="1" max="6" value="1" style="display:block;padding:12px;border-radius:12px" /></label>' +
      '<label>من درس<input data-admin-from type="number" min="1" max="9" value="1" style="display:block;padding:12px;border-radius:12px" /></label>' +
      '<label>إلى درس<input data-admin-to type="number" min="1" max="9" value="2" style="display:block;padding:12px;border-radius:12px" /></label>' +
      '<label>عدد الأسئلة<input data-admin-count type="number" min="3" max="60" value="15" style="display:block;padding:12px;border-radius:12px" /></label>' +
      '<label>درجة كل سؤال<input data-admin-marks type="number" min="1" max="10" value="1" style="display:block;padding:12px;border-radius:12px" /></label></div>' +
      '<p class="small">أنواع الأسئلة:</p>' +
      '<label><input type="checkbox" data-admin-type value="choice" checked /> اختيار من متعدد</label> ' +
      '<label><input type="checkbox" data-admin-type value="completion" checked /> إكمال وكتابة</label> ' +
      '<label><input type="checkbox" data-admin-type value="free" checked /> إجابة حرة يصححها الذكاء الاصطناعي</label>' +
      '<p class="small muted" data-admin-state role="status"></p>' +
      '<button type="button" class="primary" data-admin-create>أنشئ الاختبار</button></details>';
  }

  function bindAdmin() {
    d.querySelector('[data-admin-create]')?.addEventListener('click', () => {
      const val = (sel) => d.querySelector(sel)?.value;
      const title = (val('[data-admin-title]') || '').trim();
      const state = d.querySelector('[data-admin-state]');
      const types = [...d.querySelectorAll('[data-admin-type]:checked')].map((x) => x.value);
      if (!title) { state.textContent = 'اكتب عنوان الاختبار أولًا.'; return; }
      if (!types.length) { state.textContent = 'اختر نوع أسئلة واحدًا على الأقل.'; return; }
      const scopeKind = val('[data-admin-scope]');
      const test = {
        id: 'admin-' + Date.now(),
        title,
        grade: Number(val('[data-admin-grade]')),
        scope: {
          kind: scopeKind,
          unit: Math.min(6, Math.max(1, Number(val('[data-admin-unit]')) || 1)),
          from: Math.max(1, Number(val('[data-admin-from]')) || 1),
          to: Math.max(1, Number(val('[data-admin-to]')) || 1),
        },
        count: Math.min(60, Math.max(3, Number(val('[data-admin-count]')) || 15)),
        marksEach: Math.min(10, Math.max(1, Number(val('[data-admin-marks]')) || 1)),
        types,
      };
      const all = adminTests();
      all.push(test);
      save(ADMIN_KEY, all);
      list();
    });
  }

  function runTest(test) {
    const questions = buildQuestions(test.grade || grade, test.scope, test.count, test.types, test.marksEach, test.id);
    const answers = new Array(questions.length).fill('');
    let i = 0;
    function renderQuestion() {
      const q = questions[i];
      d.innerHTML =
        '<section class="panel"><p class="small muted">' + esc(test.title) + ' · سؤال ' + (i + 1) + ' من ' + questions.length + ' · ' + q.marks + ' درجة</p>' +
        '<div style="height:8px;border-radius:99px;background:rgba(127,127,127,.25);overflow:hidden"><div style="height:100%;width:' + Math.round((i / questions.length) * 100) + '%;background:currentColor;opacity:.55"></div></div>' +
        '<h3>' + esc(q.prompt) + '</h3><p dir="auto" style="font-size:20px">' + esc(q.word) + '</p>' +
        (q.type === 'choice'
          ? '<div class="choices">' + q.options.map((o) => '<button type="button" class="choice" data-option="' + esc(o) + '" dir="auto">' + esc(o) + '</button>').join('') + '</div>'
          : q.type === 'free'
            ? '<label>اكتب إجابتك بالإنجليزية<textarea data-answer rows="4" maxlength="800" dir="ltr" style="display:block;width:100%;margin-top:6px;padding:12px;border-radius:12px">' + esc(answers[i]) + '</textarea></label>'
            : '<label>اكتب الإجابة<input data-answer dir="ltr" autocomplete="off" value="' + esc(answers[i]) + '" style="display:block;width:100%;margin-top:6px;padding:12px;border-radius:12px" /></label>') +
        '<p class="small muted" data-test-error></p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
        (i > 0 ? '<button type="button" class="secondary" data-prev>السابق</button>' : '') +
        '<button type="button" class="primary" data-next>' + (i + 1 < questions.length ? 'التالي' : 'سلّم الاختبار للتصحيح') + '</button></div></section>';
      d.querySelectorAll('[data-option]').forEach((b) => b.addEventListener('click', () => {
        answers[i] = b.dataset.option;
        d.querySelectorAll('[data-option]').forEach((x) => x.classList.toggle('selected', x === b));
      }));
      const capture = () => {
        const input = d.querySelector('[data-answer]');
        if (input) answers[i] = input.value.trim();
      };
      d.querySelector('[data-prev]')?.addEventListener('click', () => { capture(); i--; renderQuestion(); });
      d.querySelector('[data-next]').addEventListener('click', () => {
        capture();
        if (!answers[i]) {
          d.querySelector('[data-test-error]').textContent = 'أجب عن هذا السؤال أولًا، أو اكتب محاولتك حتى لو لم تكن متأكدًا.';
          return;
        }
        if (i + 1 < questions.length) { i++; renderQuestion(); } else gradeTest();
      });
    }

    async function gradeTest() {
      d.innerHTML = '<section class="panel"><h3>جارٍ تصحيح الاختبار…</h3><p class="muted">نصحح الأسئلة الموضوعية، ويقيّم الذكاء الاصطناعي إجاباتك الحرة بدرجة وملاحظات.</p></section>';
      const results = [];
      let score = 0, total = 0, pending = 0;
      for (let k = 0; k < questions.length; k++) {
        const q = questions[k];
        total += q.marks;
        if (q.type === 'free') {
          let graded = null;
          try {
            const auth = typeof token === 'function' ? await token() : token;
            const resp = await fetch('/api/grade-answer', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', ...(auth ? { Authorization: 'Bearer ' + auth } : {}) },
              body: JSON.stringify({
                grade: test.grade || grade,
                questionAr: q.prompt,
                promptEn: q.promptEn || '',
                expectedAr: q.expectedAr || '',
                studentAnswer: answers[k],
                maxMarks: q.marks,
              }),
              signal: AbortSignal.timeout(55000),
            });
            const body = await resp.json().catch(() => null);
            if (resp.ok && body?.ok) graded = body;
          } catch {}
          if (graded) {
            score += graded.score;
            results.push({ q, given: answers[k], score: graded.score, feedback: graded.feedbackAr, corrected: graded.correctedEn });
          } else {
            pending += q.marks;
            results.push({ q, given: answers[k], score: null, feedback: 'بانتظار تصحيح الذكاء الاصطناعي: تعذر الاتصال وقت التصحيح، فلم نخترع درجة لهذه الإجابة.', corrected: '' });
          }
        } else {
          const ok = answers[k].toLowerCase().replace(/[.?!]+$/, '') === String(q.answer).toLowerCase();
          if (ok) score += q.marks;
          results.push({
            q, given: answers[k], score: ok ? q.marks : 0,
            feedback: (ok ? 'إجابة صحيحة. ' : 'الإجابة الصحيحة: ' + q.answer + '. ') + (q.explanation || ''),
            corrected: '',
          });
        }
      }
      const done = finished();
      done[test.id] = { score, total, pending };
      save(DONE_KEY, done);
      d.innerHTML =
        '<section class="panel"><h3>نتيجة «' + esc(test.title) + '»</h3>' +
        '<p style="font-size:28px"><strong>' + score + ' من ' + total + '</strong></p>' +
        (pending ? '<p class="muted">منها ' + pending + ' درجة بانتظار تصحيح الذكاء الاصطناعي للإجابات الحرة.</p>' : '') +
        '</section>' +
        results.map((r, k) => (k>=5?'<div data-more-result hidden>':'') +
          '<section class="panel"><p class="small muted">سؤال ' + (k + 1) + ' · ' + (r.score === null ? 'بانتظار التصحيح' : r.score + ' من ' + r.q.marks) + '</p>' +
          '<p><strong>' + esc(r.q.prompt) + '</strong><br><span dir="auto">' + esc(r.q.word) + '</span></p>' +
          '<p>إجابتك: <span dir="auto">' + esc(r.given) + '</span></p>' +
          '<p>' + esc(r.feedback) + '</p>' +
          (r.corrected ? '<p dir="ltr">' + esc(r.corrected) + '</p>' : '') + '</section>' + (k>=5?'</div>':''),
        ).join('') +
        (results.length>5?'<button type="button" class="secondary" data-show-results>اعرض كل التصحيح</button>':'') +
        '<button type="button" class="primary" data-back-tests>كل الاختبارات</button>';
      d.querySelector('[data-back-tests]').addEventListener('click', list);
      d.querySelector('[data-show-results]')?.addEventListener('click', (e)=>{d.querySelectorAll('[data-more-result]').forEach(x=>x.hidden=false);e.target.remove()});
    }

    if (!questions.length) {
      d.innerHTML = '<section class="panel"><p>لا توجد أسئلة متاحة لهذا النطاق بعد.</p><button type="button" class="primary" data-back-tests>كل الاختبارات</button></section>';
      d.querySelector('[data-back-tests]').addEventListener('click', list);
      return;
    }
    renderQuestion();
  }

  openPage(d, 'tests', 'الاختبارات');
  list();
}
