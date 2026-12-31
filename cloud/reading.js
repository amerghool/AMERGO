// Original supplementary reading practice, grouped by grade and unit.
import { openPage } from './pages.js';
import { TEXTS } from './reading-content.js';
import { phrases } from './server/phrases.js';
import { playSpeechSequence, stopSystemVoice } from './system-voice.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));


export const readingCounts = {
  texts: Object.values(TEXTS).reduce((n, rows) => n + rows.length, 0),
  questions: Object.values(TEXTS).flat().reduce((n, t) => n + t[4].length, 0),
};

export function openReading({ grade = 9, term = 1, scores = {}, save = () => {} } = {}) {
  if (document.querySelector('.reading-dialog')) return;
  const rows = term === 1 ? TEXTS[grade] || [] : [];
  const d = document.createElement('section');
  d.className = 'reading-dialog dictionary-dialog';
  document.body.append(d);
  const close = () => { stopSystemVoice(); d.remove(); };
  d.onclose = close;

  function list() {
    d.dataset.view='list';
    stopSystemVoice();
    d.innerHTML =
      (rows.length ? rows.map((t, i) => {
        const id = `g${grade}-r${i}`;
        const s = scores[id];
        return '<section class="panel reading-row"><div><h3 dir="ltr">' + esc(t[0]) + '</h3>' +
          '<p class="small muted">وحدات ' + esc(t[1]) + ' · ' + t[4].length + ' أسئلة فهم' +
          (s ? ' · أفضل نتيجة: ' + s.score + ' من ' + s.total : '') + '</p></div>' +
          '<button type="button" class="primary" data-read="' + i + '">' + (s ? 'حل أسئلة الفهم فقط' : 'اقرأ وحل الأسئلة') + '</button>' + '</section>';
      }).join('') : '<section class="panel"><p>نصوص هذا الترم غير متاحة بعد.</p></section>');
    d.querySelectorAll('[data-read]').forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.read), !!scores[`g${grade}-r${Number(b.dataset.read)}`])));
  }

  function show(i, questionsOnly = false) {
    const [title, units, text, vocab, questions] = rows[i];
    let qi = 0, score = 0, checked = false, selected = '';
    function renderText() {
      d.dataset.view='text';
      d.innerHTML =
        '<section class="panel"><h3 dir="ltr">' + esc(title) + '</h3>' +
        '' +
        '<p dir="ltr" style="line-height:1.9">' + esc(text) + '</p>' +
        '<div class="reading-glossary"><h4>كلمات النص</h4><dl>' + vocab.map(([en, ar]) => '<div><dt dir="ltr">' + esc(en) + '</dt><dd>' + esc(ar) + '</dd></div>').join('') + '</dl></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button type="button" class="secondary" data-listen>استمع إلى النص</button>' +
        '<button type="button" class="primary" data-start>ابدأ أسئلة الفهم</button>' +
        '<button type="button" class="plain" data-back>كل النصوص</button></div>' +
        '<p class="small muted" data-listen-state role="status"></p></section>';
      d.querySelector('[data-back]').addEventListener('click', list);
      d.querySelector('[data-start]').addEventListener('click', () => { stopSystemVoice(); renderQuestion(); });
      d.querySelector('[data-listen]').addEventListener('click', async () => {
        const state = d.querySelector('[data-listen-state]');
        state.textContent = 'جارٍ تشغيل الصوت…';
        const kind = await playSpeechSequence(phrases(text), 'en', { grade, term });
        if(state.isConnected) state.textContent = kind === 'unavailable' ? 'النطق السحابي غير متاح الآن.' : kind === 'cancelled' ? '' : 'تم تشغيل النص.';
      });
    }
    function renderQuestion() {
      d.dataset.view='question';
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
      d.querySelector('[data-text]').addEventListener('click', () => { if(checked){qi++; if(qi>=questions.length){renderResult();return}} renderText(); });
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
      d.dataset.view='result';
      const id = `g${grade}-r${i}`;
      if(!scores[id] || score >= scores[id].score){scores[id]={score,total:questions.length}; save();}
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
