// Live call with Amer, inside the original AMERGO design.
// The reply is generated live from what the learner actually said, by
// the platform's own AI service (api/live-reply.js, Groq server-side,
// Supabase-authenticated and quota-limited). It is not a direct
// Gemini Live call, and the UI says so. No key is requested, stored,
// logged, or placed in a URL anywhere in this flow.
import { openPage } from './pages.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const STATUS = {
  idle: 'لم تبدأ',
  running: 'جارية الآن',
  ok: 'نجحت',
  partial: 'نجحت جزئيًا',
  fail: 'لم تنجح',
  waiting: 'بانتظار تأكيدك',
  stopped: 'متوقفة',
};

const STEP_DEFS = [
  ['mic', '١ · إذن الميكروفون'],
  ['capture', '٢ · التقاط صوتك'],
  ['connect', '٣ · اتصال المحادثة'],
  ['hear', '٤ · سماع الرد'],
  ['lips', '٥ · حركة الشفاه مع الكلام'],
];

function poseFor(ch) {
  const c = ch.toLowerCase();
  if ('mbp'.includes(c)) return 'seal';
  if ('fv'.includes(c)) return 'tip';
  if ('ouwq'.includes(c)) return 'round';
  if ('a'.includes(c)) return 'open';
  if ('eiy'.includes(c)) return 'wide';
  if ('szcx'.includes(c)) return 'tip';
  if ('tdnlkgj'.includes(c)) return 'talk';
  if ('r'.includes(c)) return 'round';
  return '';
}

export function openLiveCall({ grade = 9, token } = {}) {
  if (document.querySelector('.live-call-dialog')) return;
  const base = window.AMERGO_ASSETS?.mark || '';
  const d = document.createElement('section');
  d.className = 'live-call-dialog dictionary-dialog';
  document.body.append(d);

  const steps = {};
  let history = [];
  let learnerText = '';
  let replyText = '';
  let stream = null;
  let recognition = null;
  let timers = [];
  let closed = false;

  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const every = (fn, ms) => { const t = setInterval(fn, ms); timers.push(t); return t; };
  const clearTimers = () => { timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); timers = []; };

  function stopMic() {
    try { recognition?.stop(); } catch {}
    recognition = null;
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
  }
  const close = () => {
    closed = true;
    clearTimers();
    stopMic();
    try { speechSynthesis.cancel(); } catch {}
    d.remove();
  };
  d.onclose = close;

  d.innerHTML =
    '<section class="panel"><button class="btn" data-close>رجوع</button><h3>اختبار مكالمة حية مع عامر</h3>' +
    '' +
    '<p class="small"><strong>حد الاستخدام قبل أن تبدأ:</strong> كل رد حي يستهلك من حصة amergo ai اليومية لحسابك (30 طلبًا في اليوم كحد أقصى، مشتركة مع محادثة الدراسة).</p>' +
    '<p class="small muted">تنبيه: الرد يأتي من خدمة amergo ai على خادم المنصة، وليست مكالمة Gemini Live مباشرة. لا تلصق أي مفتاح هنا.</p></section>' +
    '<section class="panel" style="text-align:center">' +
    '<img data-face alt="عامر" style="width:150px;height:150px;object-fit:contain" />' +
    '<p data-reply dir="ltr" style="min-height:24px"></p>' +
    '<p class="small muted" data-helper></p>' +
    '<p class="small" data-correction></p></section>' +
    '<section class="panel"><div data-controls></div>' +
    '<p class="small muted" data-evidence role="status"></p></section>' +
    '<div data-steps></div>';

  const face = d.querySelector('[data-face]');
  const controls = d.querySelector('[data-controls]');
  const evidence = d.querySelector('[data-evidence]');
  face.src = base;
  d.querySelector('[data-close]').addEventListener('click', close);

  function setStep(key, status, detail) {
    steps[key] = { status, detail };
    renderSteps();
  }
  function renderSteps() {
    d.querySelector('[data-steps]').innerHTML = STEP_DEFS.map(([key, title]) => {
      const s = steps[key] || { status: 'idle', detail: '' };
      return '<section class="panel" style="margin-top:8px"><strong>' + title + '</strong> ' +
        '<span class="small">— ' + STATUS[s.status] + '</span>' +
        (s.detail ? '<p class="small muted">' + esc(s.detail) + '</p>' : '') + '</section>';
    }).join('');
  }
  function resetSteps() {
    for (const [key] of STEP_DEFS) steps[key] = { status: 'idle', detail: '' };
    renderSteps();
  }
  function setControls(html, bind) {
    controls.innerHTML = html;
    bind?.();
  }
  function startControls() {
    setControls(
      '<button type="button" class="primary" data-start>ابدأ الاختبار بالميكروفون</button> ' +
      '<button type="button" class="secondary" data-typed-start>جرّب بالكتابة بدل الصوت</button>' +
      '<p class="small muted">عند الضغط على بدء الاختبار سيطلب الهاتف إذن الميكروفون. لن يُحفظ أي تسجيل.</p>',
      () => {
        controls.querySelector('[data-start]').addEventListener('click', () => { history = []; requestMic(); });
        controls.querySelector('[data-typed-start]').addEventListener('click', () => { history = []; typedFallback('اخترت الكتابة بدل الميكروفون، فخطوتا الإذن والالتقاط لم تُختبرا بالصوت.'); });
      },
    );
  }

  async function requestMic() {
    resetSteps();
    setStep('mic', 'running', 'نطلب إذن الميكروفون من الهاتف الآن…');
    setControls('<p class="small muted">وافق على إذن الميكروفون إذا ظهرت رسالة الهاتف.</p>');
    if (!navigator.mediaDevices?.getUserMedia) {
      setStep('mic', 'fail', 'هذا المتصفح لا يدعم فتح الميكروفون داخل الصفحة. هذه ليست مشكلة اتصال ولا غياب صوت منك؛ جرّب متصفحًا أحدث على الهاتف، أو أكمل بالكتابة لاختبار باقي الخطوات.');
      return micFailedControls();
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e) {
      const name = e?.name || '';
      if (name === 'NotAllowedError' || name === 'SecurityError') {
        setStep('mic', 'fail', 'رفضتَ إذن الميكروفون أو منعه الهاتف. هذا رفض إذن فقط: ليس فشل اتصال، وليس غياب صوت. فعّل إذن الميكروفون لهذه الصفحة من إعدادات الهاتف ثم حاول مرة أخرى، أو أكمل بالكتابة.');
      } else if (name === 'NotFoundError' || name === 'OverconstrainedError') {
        setStep('mic', 'fail', 'لم نجد ميكروفونًا متاحًا على هذا الجهاز. هذه ليست مشكلة اتصال؛ جرّب جهازًا فيه ميكروفون أو أكمل بالكتابة.');
      } else if (name === 'NotReadableError' || name === 'AbortError') {
        setStep('mic', 'fail', 'الميكروفون مشغول أو تعذر فتحه الآن. أغلق أي تطبيق يستخدم الميكروفون ثم حاول مرة أخرى، أو أكمل بالكتابة.');
      } else {
        setStep('mic', 'fail', 'تعذر فتح الميكروفون لسبب غير واضح من الهاتف. هذا ليس فشل اتصال بالمحادثة؛ حاول مرة أخرى أو أكمل بالكتابة.');
      }
      return micFailedControls();
    }
    if (closed) { stopMic(); return; }
    setStep('mic', 'ok', 'وافق الهاتف على إذن الميكروفون وفتحناه بنجاح.');
    capture();
  }

  function micFailedControls() {
    setStep('capture', 'stopped', 'لم نلتقط صوتًا لأن الميكروفون لم يُفتح.');
    setControls(
      '<button type="button" class="primary" data-retry-mic>حاول فتح الميكروفون مرة أخرى</button> ' +
      '<button type="button" class="secondary" data-typed>أكمل بالكتابة لاختبار الاتصال والصوت والشفاه</button>',
      () => {
        controls.querySelector('[data-retry-mic]').addEventListener('click', requestMic);
        controls.querySelector('[data-typed]').addEventListener('click', () => typedFallback('أكملتَ بالكتابة لأن الميكروفون لم يُفتح؛ خطوة الالتقاط الصوتي لم تنجح.'));
      },
    );
  }

  function capture() {
    setStep('capture', 'running', 'تكلّم بالإنجليزية الآن، مثل: Hello, my name is… I like…');
    let transcript = '';
    let interim = '';
    let peak = 0;
    let recognitionError = '';
    let finished = false;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setControls(
      '<p class="small">جارٍ الاستماع… <span data-count>9</span> ثوانٍ</p>' +
      '<div style="height:10px;border-radius:99px;background:rgba(127,127,127,.25);overflow:hidden"><div data-level style="height:100%;width:0%;background:currentColor;opacity:.6"></div></div>' +
      '<p class="small muted" data-heard dir="ltr"></p>' +
      '<button type="button" class="primary" data-done>خلصت كلام</button>',
      () => controls.querySelector('[data-done]').addEventListener('click', () => finish('button')),
    );
    const levelEl = controls.querySelector('[data-level]');
    const heardEl = controls.querySelector('[data-heard]');
    const countEl = controls.querySelector('[data-count]');

    let audioCtx = null;
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      every(() => {
        if (finished) return;
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (const v of data) { const x = (v - 128) / 128; sum += x * x; }
        const rms = Math.sqrt(sum / data.length);
        peak = Math.max(peak, rms);
        if (levelEl) levelEl.style.width = Math.min(100, Math.round(rms * 320)) + '%';
      }, 80);
    } catch {}

    if (Recognition) {
      recognition = new Recognition();
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.continuous = true;
      recognition.onresult = (event) => {
        interim = '';
        for (const result of event.results) {
          if (result.isFinal) transcript += result[0].transcript + ' ';
          else interim += result[0].transcript;
        }
        if (heardEl) heardEl.textContent = (transcript + interim).trim();
      };
      recognition.onerror = (event) => { recognitionError = event.error || 'unknown'; };
      try { recognition.start(); } catch { recognitionError = 'start-failed'; }
    } else {
      recognitionError = 'unsupported';
    }

    let seconds = 9;
    every(() => {
      if (finished) return;
      seconds--;
      if (countEl) countEl.textContent = String(Math.max(0, seconds));
      if (seconds <= 0) finish('timeout');
    }, 1000);

    function finish() {
      if (finished || closed) return;
      finished = true;
      clearTimers();
      const heard = (transcript + ' ' + interim).trim().replace(/\s+/g, ' ');
      stopMic();
      try { audioCtx?.close(); } catch {}
      if (heard) {
        setStep('capture', 'ok', 'التقطنا صوتك وحوّلناه إلى نص. سمعنا: «' + heard + '»');
        evidence.textContent = 'النص الذي سنرسله إلى المحادثة هو ما قلته فعلًا: ' + heard;
        connect(heard, 'voice');
      } else if (peak > 0.035) {
        const why = recognitionError === 'unsupported'
          ? 'هذا المتصفح لا يدعم تحويل الكلام إلى نص، رغم أننا التقطنا مستوى صوتك.'
          : recognitionError === 'network'
            ? 'التقطنا مستوى صوتك، لكن خدمة تحويل الكلام إلى نص فشلت بسبب الشبكة.'
            : 'التقطنا مستوى صوتك، لكن الكلام لم يكن واضحًا بما يكفي لتحويله إلى نص.';
        setStep('capture', 'partial', why + ' هذا ليس رفض إذن ولا فشل اتصال بالمحادثة. اكتب الجملة نفسها هنا لنكمل باقي الخطوات، أو حاول الكلام مرة أخرى بوضوح وقرب من الهاتف.');
        captureRetryControls();
      } else {
        setStep('capture', 'fail', 'فتحنا الميكروفون لكن لم نلتقط صوتًا مسموعًا. هذا غياب صوت: ليس رفض إذن، لأن الإذن نجح، وليس فشل اتصال. قرّب الهاتف وتكلّم بصوت واضح، أو اكتب جملتك لنكمل باقي الخطوات.');
        captureRetryControls();
      }
    }
  }

  function captureRetryControls() {
    setControls(
      '<button type="button" class="primary" data-retry-mic>تكلّم مرة أخرى</button> ' +
      '<button type="button" class="secondary" data-typed>اكتب الجملة بدل الصوت</button>',
      () => {
        controls.querySelector('[data-retry-mic]').addEventListener('click', requestMic);
        controls.querySelector('[data-typed]').addEventListener('click', () => typedFallback('كتبتَ الجملة بدل الصوت، فلم نختبر تحويل كلامك إلى نص في هذه المحاولة.'));
      },
    );
  }

  function typedFallback(note) {
    if (steps.mic?.status === 'idle') setStep('mic', 'stopped', 'لم نختبر إذن الميكروفون في هذه المحاولة.');
    if (steps.capture?.status === 'idle' || steps.capture?.status === 'running') setStep('capture', 'stopped', note);
    setControls(
      '<label>اكتب جملة بالإنجليزية كما كنت ستقولها<input dir="ltr" data-typed-input autocomplete="off" maxlength="300" placeholder="Hello, I am … I like …" style="display:block;width:100%;margin-top:6px;padding:12px;border-radius:12px" /></label>' +
      '<p class="small muted" data-typed-error></p>' +
      '<button type="button" class="primary" data-send-typed>أرسل إلى المحادثة</button>',
      () => {
        controls.querySelector('[data-send-typed]').addEventListener('click', () => {
          const value = controls.querySelector('[data-typed-input]').value.trim();
          if (!value) {
            controls.querySelector('[data-typed-error]').textContent = 'اكتب جملة أولًا حتى ترد المحادثة على كلامك أنت.';
            return;
          }
          connect(value, 'typed');
        });
      },
    );
  }

  async function connect(text, source) {
    learnerText = text;
    setStep('connect', 'running', 'نرسل ' + (source === 'voice' ? 'ما قلته فعلًا' : 'جملتك المكتوبة') + ' إلى خدمة الرد الحي وننتظر ردًا متجاوبًا معها…');
    setControls('<p class="small muted">جارٍ الاتصال… قد يستغرق الرد بضع ثوانٍ.</p>');
    let result = null;
    try {
      const auth = typeof token === 'function' ? await token() : token;
      const resp = await fetch('/api/live-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(auth ? { Authorization: 'Bearer ' + auth } : {}) },
        body: JSON.stringify({ learnerText: text, characterNameEn: 'Amer', history: history.slice(-12) }),
        signal: AbortSignal.timeout(55000),
      });
      result = await resp.json().catch(() => null);
      if (!resp.ok || !result) throw new Error('bad-response');
    } catch {
      result = null;
    }
    if (closed) return;
    if (!result?.ok || !result.replyEn) {
      setStep('connect', 'fail', 'فشل اتصال المحادثة ولم يصل رد. هذا فشل اتصال فقط: ليس رفض إذن ميكروفون، وليس غياب صوت منك، لأن جملتك وصلت إلى خطوة الاتصال.');
      setStep('hear', 'stopped', 'لا يوجد رد لنسمعه لأن الاتصال فشل.');
      setStep('lips', 'stopped', 'لا توجد حركة شفاه لأن الرد لم يصل.');
      setControls(
        '<button type="button" class="primary" data-retry-connect>أعد محاولة الاتصال بنفس الجملة</button> ' +
        '<button type="button" class="secondary" data-sound-only>اختبر الصوت والشفاه فقط بجملة تجريبية</button>',
        () => {
          controls.querySelector('[data-retry-connect]').addEventListener('click', () => connect(learnerText, source));
          controls.querySelector('[data-sound-only]').addEventListener('click', () => {
            replyText = 'This is only a sound and lip movement test.';
            showReply(replyText, 'هذه جملة تجريبية لاختبار الصوت والشفاه فقط، وليست رد محادثة.', '');
            speakReply();
          });
        },
      );
      return;
    }
    replyText = result.replyEn;
    history.push({ role: 'learner', text }, { role: 'tutor', text: replyText });
    setStep('connect', 'ok', 'وصل رد حي متجاوب مع جملتك من خدمة amergo ai على خادم المنصة.');
    evidence.textContent = 'أرسلنا: «' + text + '» ووصل الرد: «' + replyText + '»';
    showReply(replyText, result.helperAr, result.correctionAr);
    speakReply();
  }

  function showReply(reply, helper, correction) {
    d.querySelector('[data-reply]').textContent = reply;
    d.querySelector('[data-helper]').textContent = helper || '';
    d.querySelector('[data-correction]').textContent = correction ? 'تصحيح بسيط: ' + correction : '';
  }

  function speakReply() {
    if (!replyText) return;
    setStep('hear', 'running', 'نشغّل صوت الرد الآن. ارفع صوت الهاتف واستمع.');
    setStep('lips', 'running', 'نراقب حركة الشفاه أثناء الكلام المنطوق فقط.');
    setControls('<p class="small muted">جارٍ تشغيل الرد… راقب شفاه عامر.</p>');
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setStep('hear', 'fail', 'هذا المتصفح لا يدعم نطق الرد بصوت مسموع. هذا غياب صوت في جهازك، وليس رفض ميكروفون ولا فشل اتصال.');
      setStep('lips', 'fail', 'لم تتحرك الشفاه مع كلام منطوق لأن الصوت لم يعمل أصلًا؛ لا نحسب حركة صامتة نجاحًا.');
      return afterSpeechControls(false);
    }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(replyText);
    u.lang = 'en-US';
    u.rate = 0.95;
    const voices = speechSynthesis.getVoices?.() || [];
    const voice = voices.find((v) => /^en[-_]/i.test(v.lang));
    if (voice) u.voice = voice;

    let started = false;
    let ended = false;
    let poseChanges = 0;
    let currentPose = null;
    let charIndex = 0;
    let startedAt = 0;

    const applyPose = (pose) => {
      if (pose === currentPose) return;
      currentPose = pose;
      if (pose) poseChanges++;
      face.src = pose ? base + '#' + pose : base;
    };
    const tick = () => {
      if (!started || ended || closed) return;
      const elapsed = (Date.now() - startedAt) / 1000;
      const estimated = Math.floor(elapsed * 13.5);
      charIndex = Math.max(charIndex, Math.min(replyText.length - 1, estimated));
      applyPose(poseFor(replyText[charIndex] || ' '));
    };
    const ticker = every(tick, 90);

    u.onstart = () => {
      started = true;
      startedAt = Date.now();
      setStep('hear', 'waiting', 'بدأ تشغيل الصوت. بعد انتهائه سنسألك: هل سمعته بوضوح؟');
      setStep('lips', 'running', 'بدأ الكلام المنطوق، وحركة الشفاه تتبع حروف الرد الآن.');
    };
    u.onboundary = (event) => {
      if (typeof event.charIndex === 'number') charIndex = Math.max(charIndex, event.charIndex);
    };
    const finish = (errored) => {
      if (ended || closed) return;
      ended = true;
      clearInterval(ticker);
      const wasSpeaking = started || speechSynthesis.speaking;
      applyPose('');
      const restAtEnd = currentPose === '';
      if (!wasSpeaking || errored) {
        setStep('hear', 'fail', 'لم يبدأ صوت الرد على هذا الجهاز. هذا غياب صوت مسموع، وليس رفض إذن ميكروفون ولا فشل اتصال، لأن الرد وصل مكتوبًا فوق.');
        setStep('lips', 'fail', 'لم تتحرك الشفاه مع كلام منطوق لأن الصوت لم يبدأ؛ لا نحسب أي حركة صامتة نجاحًا.');
        return afterSpeechControls(false);
      }
      if (poseChanges >= 3 && restAtEnd) {
        setStep('lips', 'ok', 'تحركت الشفاه مع الكلام المنطوق (' + poseChanges + ' تغييرات في شكل الفم) وتوقفت وعادت للراحة عند انتهاء الرد.');
      } else {
        setStep('lips', 'fail', 'سمعنا بداية الكلام لكن حركة الشفاه لم تتبعه كما يجب (' + poseChanges + ' تغييرات فقط). هذه مشكلة حركة شفاه وحدها، وليست مشكلة ميكروفون أو اتصال.');
      }
      setStep('hear', 'waiting', 'انتهى تشغيل الرد. هل سمعته بوضوح من الهاتف؟');
      setControls(
        '<button type="button" class="primary" data-heard-yes>سمعته بوضوح</button> ' +
        '<button type="button" class="secondary" data-heard-no>لم أسمع صوتًا</button>',
        () => {
          controls.querySelector('[data-heard-yes]').addEventListener('click', () => {
            setStep('hear', 'ok', 'أكدتَ أنك سمعت الرد بوضوح من الهاتف.');
            afterSpeechControls(true);
          });
          controls.querySelector('[data-heard-no]').addEventListener('click', () => {
            setStep('hear', 'fail', 'لم تسمع صوتًا رغم وصول الرد وتشغيله. هذا غياب صوت مسموع عندك: ارفع صوت الهاتف وألغِ الوضع الصامت ثم أعد التشغيل. ليس رفض ميكروفون ولا فشل اتصال.');
            afterSpeechControls(false);
          });
        },
      );
    };
    u.onend = () => finish(false);
    u.onerror = () => finish(true);
    speechSynthesis.speak(u);
    later(() => { if (!started && !ended && speechSynthesis.speaking) u.onstart(); }, 900);
    later(() => finish(false), Math.max(6000, replyText.length * 220));
  }

  function afterSpeechControls(heardOk) {
    setControls(
      '<button type="button" class="primary" data-continue-voice>كمّل المحادثة: تكلّم مرة أخرى</button> ' +
      '<button type="button" class="secondary" data-continue-typed>كمّل بالكتابة</button> ' +
      '<button type="button" class="secondary" data-replay>أعد سماع الرد وراقب الشفاه</button> ' +
      '<button type="button" class="plain" data-reset>ابدأ الاختبار من جديد</button>' +
      (heardOk ? '<p class="small muted">يمكنك الرد على سؤال عامر بصوتك، وستتذكر المحادثة ما قلته قبل ذلك.</p>' : ''),
      () => {
        controls.querySelector('[data-continue-voice]').addEventListener('click', requestMic);
        controls.querySelector('[data-continue-typed]').addEventListener('click', () => typedFallback('أكملتَ المحادثة بالكتابة في هذه الجولة.'));
        controls.querySelector('[data-replay]').addEventListener('click', speakReply);
        controls.querySelector('[data-reset]').addEventListener('click', () => { history = []; resetSteps(); startControls(); });
      },
    );
  }

  openPage(d, 'live-call', 'مكالمة حية');
  resetSteps();
  startControls();
}
