'use strict';
/* أحكام التجويد: مسار دروس بأمثلة من المصحف نفسه، وصوت الكلمة وحدها، ومخارج الحروف، واختبار «ما الحكم؟».
   المصادر: الشرح مختصر من المتّفق عليه في رواية حفص عن عاصم من طريق الشاطبية (تحفة الأطفال، والمقدمة الجزرية).
   مواضع الأحكام في الأمثلة من بيانات المصحف المجوّد المعتمدة في التطبيق (Global Quran عبر alquran.cloud)،
   وما لا تلوّنه تلك البيانات (الإظهار الحلقي والشفوي واللام القمرية) يُستخرج من رسم المصحف بقاعدته المعروفة.
   الصوت كلمة كلمة من منصة القرآن الكريم (Quran.com). */
(function () {
  const root = () => $('#tjRoot');
  const WBW = (s, a, p) => `https://audio.qurancdn.com/wbw/${String(s).padStart(3, '0')}_${String(a).padStart(3, '0')}_${String(p).padStart(3, '0')}.mp3`;
  const sName = (s) => C.surahs[s - 1].name;
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ===== الأحكام ===== */
  // code: رمز البيانات، أو calc: يُستخرج من الرسم
  const R = {
    izh: { n: 'الإظهار الحلقي', c: '#2f8f5b', calc: 'izh', d: 'إذا جاء بعد النون الساكنة أو التنوين حرف من حروف الحلق الستة (ء هـ ع ح غ خ) تُنطق النون واضحة من مخرجها بلا غنة زائدة.', k: 'حروفه: ء هـ ع ح غ خ' },
    a: { n: 'الإدغام بغنة', c: '#169200', d: 'إذا جاء بعد النون الساكنة أو التنوين حرف من حروف «ينمو» (ي ن م و) تدخل النون في الحرف الذي بعدها مع غنة بمقدار حركتين. ولا يكون إلا بين كلمتين.', k: 'حروفه: ي ن م و' },
    u: { n: 'الإدغام بغير غنة', c: '#169200', d: 'إذا جاء بعد النون الساكنة أو التنوين اللام أو الراء تُدغم النون فيهما إدغاماً كاملاً بلا غنة.', k: 'حرفاه: ل ر' },
    i: { n: 'الإقلاب', c: '#26bffd', d: 'إذا جاء بعد النون الساكنة أو التنوين الباء تُقلب النون ميماً مخفاة مع غنة بمقدار حركتين. وتُرسم في المصحف ميم صغيرة.', k: 'حرفه: ب' },
    f: { n: 'الإخفاء الحقيقي', c: '#9400a8', d: 'إذا جاء بعد النون الساكنة أو التنوين حرف من الحروف الخمسة عشر الباقية تُنطق النون بحالة بين الإظهار والإدغام مع غنة بمقدار حركتين.', k: 'حروفه في أوائل: صِفْ ذا ثَنا كَمْ جادَ شَخْصٌ قَدْ سَما دُمْ طَيِّباً زِدْ في تُقى ضَعْ ظالِما' },
    c: { n: 'الإخفاء الشفوي', c: '#d500b7', d: 'إذا جاء بعد الميم الساكنة الباء تُخفى الميم عند الباء مع غنة بمقدار حركتين.', k: 'حرفه: ب' },
    w: { n: 'الإدغام الشفوي', c: '#a1a1a1', d: 'إذا جاء بعد الميم الساكنة ميم متحركة تُدغم الأولى في الثانية فتصيران ميماً واحدة مشددة مع غنة. ويسمى إدغام المثلين الصغير.', k: 'حرفه: م' },
    izs: { n: 'الإظهار الشفوي', c: '#2f8f5b', calc: 'izs', d: 'إذا جاء بعد الميم الساكنة أي حرف غير الباء والميم تُنطق الميم واضحة بإطباق الشفتين بلا غنة، ويُحرص على إظهارها أكثر عند الواو والفاء.', k: 'حروفه: كل الحروف عدا ب م' },
    g: { n: 'الغنة (النون والميم المشددتان)', c: '#ff7e1e', d: 'النون والميم المشددتان يجب فيهما غنة كاملة بمقدار حركتين، وتسمى حروف الغنة.', k: 'نّ ، مّ' },
    n: { n: 'المد الطبيعي', c: '#537fff', d: 'حروف المد ثلاثة: الألف بعد فتح، والواو الساكنة بعد ضم، والياء الساكنة بعد كسر. فإن لم يأتِ بعد حرف المد همز ولا سكون مُدّ حركتين.', k: 'مقداره: حركتان' },
    o: { n: 'المد المتصل والمنفصل', c: '#000eb7', d: 'إذا جاء بعد حرف المد همز في الكلمة نفسها فهو المد المتصل، وهو واجب المد. وإذا كان حرف المد آخر كلمة والهمز أول الكلمة التي بعدها فهو المد المنفصل، وهو جائز. ويُمدّان كلاهما أربع حركات أو خمساً لحفص من طريق الشاطبية.', k: 'مقداره: ٤ أو ٥ حركات' },
    p: { n: 'المد العارض للسكون', c: '#4050ff', d: 'إذا جاء بعد حرف المد حرف ساكن سكوناً عارضاً لأجل الوقف (غالباً في آخر الآية) جاز مدّه حركتين أو أربعاً أو ستاً.', k: 'مقداره: ٢ أو ٤ أو ٦ حركات عند الوقف' },
    m: { n: 'المد اللازم', c: '#000eb7', d: 'إذا جاء بعد حرف المد سكون أصلي ثابت في الوصل والوقف مُدّ ست حركات لزوماً، كما في «الضّآلّين» وفي بعض فواتح السور مثل «الٓمٓ».', k: 'مقداره: ٦ حركات' },
    q: { n: 'القلقلة', c: '#dd0008', d: 'حروف القلقلة خمسة مجموعة في «قُطْبُ جَدٍ». إذا سكن أحدها اضطرب الصوت عند النطق به حتى يُسمع له نبرة قوية، وتكون أوضح عند الوقف.', k: 'حروفها: ق ط ب ج د' },
    l: { n: 'اللام الشمسية', c: '#aaaaaa', d: 'إذا جاء بعد «ال» حرف من الحروف الشمسية تُدغم اللام فيه ولا تُنطق، ويُنطق الحرف بعدها مشدداً، مثل «الشَّمس».', k: 'لا تُنطق اللام، والحرف بعدها مشدد' },
    qam: { n: 'اللام القمرية', c: '#2f8f5b', calc: 'qam', d: 'إذا جاء بعد «ال» حرف من الحروف القمرية تُظهر اللام ساكنة، مثل «القَمَر». حروفها مجموعة في «ابغِ حجَّك وخَفْ عقيمه».', k: 'حروفها: ابغِ حجّك وخف عقيمه' },
    h: { n: 'همزة الوصل', c: '#aaaaaa', d: 'همزة في أول الكلمة تُنطق إذا ابتدأت بها، وتسقط في درج الكلام إذا وصلتها بما قبلها، وتُرسم في المصحف ألفاً عليها صاد صغيرة (ٱ).', k: 'تُنطق في الابتداء وتسقط في الوصل' },
    s: { n: 'ما يُكتب ولا يُنطق', c: '#aaaaaa', d: 'حروف ثابتة في رسم المصحف لا تُنطق في التلاوة، كالألف بعد واو الجماعة في «ءامنوا»، وعليها في المصحف علامة الدائرة الصغيرة.', k: 'تُرى في الرسم ولا تُقرأ' },
    d: { n: 'إدغام المتجانسين', c: '#a1a1a1', d: 'حرفان اتّفقا في المخرج واختلفا في الصفة، وسكن الأول منهما فأُدغم في الثاني، مثل الدال في التاء في «عبدتُّم».', k: 'مثل: د في ت، ت في ط، ذ في ظ' },
    b: { n: 'إدغام المتقاربين', c: '#a1a1a1', d: 'حرفان تقاربا في المخرج والصفة، وسكن الأول منهما فأُدغم في الثاني، مثل اللام في الراء في «قُل رَّبِّ».', k: 'مثل: ل في ر، ق في ك' },
  };
  const LESSONS = [
    { id: 'noon', t: 'النون الساكنة والتنوين', ic: 'circle-dot', r: ['izh', 'a', 'u', 'i', 'f'], d: 'للنون الساكنة والتنوين أربعة أحكام بحسب الحرف الذي بعدها: الإظهار، والإدغام، والإقلاب، والإخفاء.' },
    { id: 'meem', t: 'الميم الساكنة', ic: 'circle', r: ['c', 'w', 'izs'], d: 'للميم الساكنة ثلاثة أحكام: الإخفاء الشفوي، والإدغام الشفوي، والإظهار الشفوي.' },
    { id: 'ghunna', t: 'الغنة', ic: 'volume-2', r: ['g'], d: 'الغنة صوت يخرج من الخيشوم (أعلى الأنف) ملازم للنون والميم.' },
    { id: 'madd', t: 'المدود', ic: 'move-horizontal', r: ['n', 'o', 'p', 'm'], d: 'المد إطالة الصوت بحرف المد. ومقداره بالحركات، والحركة قدر قبض الإصبع أو بسطه.' },
    { id: 'qalqala', t: 'القلقلة', ic: 'zap', r: ['q'], d: 'القلقلة نبرة قوية في الحرف الساكن من حروف «قطب جد».' },
    { id: 'lam', t: 'اللام الشمسية والقمرية', ic: 'sun', r: ['l', 'qam'], d: 'لام «ال» التعريف إما أن تُدغم فيما بعدها (شمسية) وإما أن تُظهر (قمرية).' },
    { id: 'silent', t: 'ما يُكتب ولا يُنطق', ic: 'eye-off', r: ['h', 's'], d: 'في رسم المصحف حروف تُكتب ولا تُقرأ، أو تُقرأ في حال دون حال.' },
    { id: 'idgham2', t: 'المتجانسان والمتقاربان', ic: 'link', r: ['d', 'b'], d: 'إدغام حرف ساكن في حرف بعده قريب منه في المخرج.' },
  ];

  /* ===== الأمثلة: تُستخرج من صفحات المصحف (جزء عمّ والفاتحة أولاً) ===== */
  const PAGES = [1, 2, 3, ...Array.from({ length: 23 }, (_, i) => 582 + i)];
  let EX = null, exLoading = null;
  function parseAyah(t) { // يحوّل النص الملوّن إلى نص عادي + مقاطع الأحكام بمواضعها
    let plain = '', spans = [], i = 0;
    const re = /\[([a-z])(?::\d+)?\[([^\]]*)\]/g; let m, last = 0;
    while ((m = re.exec(t))) { plain += t.slice(last, m.index); const st = plain.length; plain += m[2]; spans.push({ c: m[1], st, en: plain.length }); last = re.lastIndex; }
    plain += t.slice(last);
    return { plain, spans };
  }
  const wordAt = (plain, pos) => { // رقم الكلمة (من ١) التي يقع فيها الموضع، بلا علامات الوقف المنفصلة
    let k = 0; const toks = plain.split(' ');
    let off = 0; for (const w of toks) { const has = /[\u0621-\u064A\u0671]/.test(w); if (has) k++; if (pos < off + w.length + 1) return has ? k : Math.max(1, k); off += w.length + 1; }
    return k;
  };
  async function loadEx() {
    if (EX) return EX; if (exLoading) return exLoading;
    exLoading = (async () => {
      const out = {}; Object.keys(R).forEach((k) => { out[k] = []; });
      const add = (k, x) => { if (out[k].length < 40) out[k].push(x); };
      for (const p of PAGES) {
        let r; try { r = await window.api.tajweedPage(p); } catch { r = null; }
        if (!r || !r.ok) continue;
        for (const A of r.ayat) {
          const { plain, spans } = parseAyah(A.t);
          for (const sp of spans) if (R[sp.c]) add(sp.c, { s: A.s, a: A.a, plain, st: sp.st, en: sp.en, w1: wordAt(plain, sp.st), w2: wordAt(plain, Math.max(sp.st, sp.en - 1)) });
          // ما لا تلوّنه البيانات يُستخرج بقاعدته من الرسم
          let m;
          const rIzh = /(ن\u0652|[\u064B-\u064D]\u0627?\u0649?)(\s?)(?=[ءأإؤئهعحغخ])/g;
          while ((m = rIzh.exec(plain))) { const st = m.index, en = m.index + m[0].length + 1; add('izh', { s: A.s, a: A.a, plain, st, en, w1: wordAt(plain, st), w2: wordAt(plain, en - 1) }); }
          const rIzs = /م\u0652(\s?)(?=[^\sمب\u0640ـ])/g;
          while ((m = rIzs.exec(plain))) { const st = m.index, en = m.index + m[0].length + 1; add('izs', { s: A.s, a: A.a, plain, st, en, w1: wordAt(plain, st), w2: wordAt(plain, en - 1) }); }
          const rQ = /ٱل\u0652[\u0621-\u064A]/g;
          while ((m = rQ.exec(plain))) { const st = m.index, en = m.index + m[0].length; add('qam', { s: A.s, a: A.a, plain, st, en, w1: wordAt(plain, st), w2: wordAt(plain, st) }); }
        }
      }
      for (const k in out) out[k] = uniq(out[k]);
      EX = out; return out;
    })();
    try { return await exLoading; } finally { exLoading = null; }
  }
  const uniq = (L) => { const seen = new Set(); return L.filter((x) => { const k = x.s + ':' + x.a + ':' + x.st; if (seen.has(k)) return false; seen.add(k); return true; }); };
  const words = (x) => x.plain.split(' ').filter((w) => /[\u0621-\u064A\u0671]/.test(w));
  function exHtml(x, k, big) { // الكلمتان مع إضاءة موضع الحكم
    const W = x.plain.split(' '); let off = 0, a = -1, b = -1;
    W.forEach((w, i) => { const e = off + w.length; if (a < 0 && x.st < e + 1) a = i; if (x.en - 1 <= e && b < 0 && i >= a) b = i; off = e + 1; });
    if (b < a) b = a;
    let s0 = 0; for (let i = 0; i < a; i++) s0 += W[i].length + 1;
    const seg = W.slice(a, b + 1).join(' '), rs = x.st - s0, re2 = x.en - s0;
    const hl = esc(seg.slice(0, rs)) + `<mark style="--tc:${R[k].c}">${esc(seg.slice(rs, re2))}</mark>` + esc(seg.slice(re2));
    return `<button class="tj-ex${big ? ' big' : ''}" data-play="${x.s},${x.a},${x.w1},${x.w2}"><b>${hl}</b><small>${sName(x.s)} ${AR(x.a)} 🔊</small></button>`;
  }
  // تشغيل الكلمة أو الكلمتين متتاليتين
  let au = null;
  function playWords(s, a, w1, w2, btn) {
    try { if (au) au.pause(); } catch {}
    $$('#tjRoot .playing').forEach((z) => z.classList.remove('playing'));
    const L = []; for (let w = w1; w <= w2; w++) L.push(WBW(s, a, w));
    let i = 0; if (btn) btn.classList.add('playing');
    const next = () => { if (i >= L.length) { if (btn) btn.classList.remove('playing'); return; } au = new Audio(L[i++]); au.onended = next; au.onerror = () => { if (btn) btn.classList.remove('playing'); toast('تعذّر تشغيل الصوت، تأكد من الاتصال بالإنترنت'); }; au.play().catch(() => { if (btn) btn.classList.remove('playing'); }); };
    next();
  }

  /* ===== مخارج الحروف (المقدمة الجزرية: ١٧ مخرجاً في خمسة مواضع) ===== */
  const MK = [
    { z: 'jawf', n: 'الجوف', L: ['ا', 'و', 'ي'], d: 'حروف المد الثلاثة (الألف، والواو الساكنة بعد ضم، والياء الساكنة بعد كسر) تخرج من الجوف، وهو الخلاء داخل الحلق والفم، وتنتهي بانتهاء الهواء.' },
    { z: 'h1', n: 'أقصى الحلق', L: ['ء', 'ه'], d: 'أبعد الحلق مما يلي الصدر: الهمزة والهاء.' },
    { z: 'h2', n: 'وسط الحلق', L: ['ع', 'ح'], d: 'وسط الحلق: العين والحاء.' },
    { z: 'h3', n: 'أدنى الحلق', L: ['غ', 'خ'], d: 'أقرب الحلق إلى الفم: الغين والخاء.' },
    { z: 't1', n: 'أقصى اللسان', L: ['ق', 'ك'], d: 'أقصى اللسان مع ما فوقه من الحنك الأعلى: القاف، وتحتها قليلاً مما يلي الفم الكاف.' },
    { z: 't2', n: 'وسط اللسان', L: ['ج', 'ش', 'ي'], d: 'وسط اللسان مع ما يحاذيه من الحنك الأعلى: الجيم والشين والياء غير المدية.' },
    { z: 't3', n: 'حافة اللسان', L: ['ض'], d: 'إحدى حافتي اللسان أو كلتاهما مع ما يحاذيها من الأضراس العليا: الضاد.' },
    { z: 't4', n: 'حافة اللسان إلى طرفه', L: ['ل'], d: 'أدنى حافة اللسان إلى منتهى طرفه مع ما يحاذيها من لثة الأسنان العليا: اللام.' },
    { z: 't5', n: 'طرف اللسان', L: ['ن', 'ر'], d: 'طرف اللسان تحت مخرج اللام قليلاً: النون، والراء قريبة منه مع ظهر اللسان.' },
    { z: 't6', n: 'طرف اللسان وأصول الثنايا العليا', L: ['ط', 'د', 'ت'], d: 'طرف اللسان مع أصول الثنايا العليا: الطاء والدال والتاء.' },
    { z: 't7', n: 'طرف اللسان والثنايا (الصفير)', L: ['ص', 'ز', 'س'], d: 'طرف اللسان مع ما بين الثنايا العليا والسفلى: الصاد والزاي والسين، وتسمى حروف الصفير.' },
    { z: 't8', n: 'طرف اللسان وأطراف الثنايا العليا', L: ['ظ', 'ذ', 'ث'], d: 'طرف اللسان مع أطراف الثنايا العليا: الظاء والذال والثاء.' },
    { z: 's1', n: 'الشفة السفلى والثنايا العليا', L: ['ف'], d: 'بطن الشفة السفلى مع أطراف الثنايا العليا: الفاء.' },
    { z: 's2', n: 'الشفتان', L: ['ب', 'م', 'و'], d: 'الشفتان معاً: الباء والميم بانطباقهما، والواو غير المدية بانفتاحهما.' },
    { z: 'kh', n: 'الخيشوم', L: ['نّ', 'مّ'], d: 'الخيشوم أعلى الأنف من الداخل، ومنه تخرج الغنة الملازمة للنون والميم.' },
  ];
  async function makharijExample(letter) { // كلمة من جزء عمّ فيها الحرف ساكناً (أو حرف مد)، لسماع مخرجه
    const ex = await loadEx(); const pool = [];
    for (const k in ex) for (const x of ex[k]) pool.push(x);
    const L = letter.replace('ّ', '');
    for (const x of pool) {
      const W = words(x);
      for (let i = 0; i < W.length; i++) {
        const w = W[i];
        const hit = letter.includes('ّ') ? w.includes(L + 'ّ') : ['ا', 'و', 'ي'].includes(letter) ? new RegExp((letter === 'ا' ? '\u064E' : letter === 'و' ? '\u064F' : '\u0650') + letter + '(?![\u064B-\u0652])').test(w) : w.slice(1).includes(L + 'ْ');
        if (hit) return { s: x.s, a: x.a, w: i + 1, t: w };
      }
    }
    return null;
  }

  /* ===== الحالة والعرض ===== */
  let done = store.get('tjDone', []), cur = null, quiz = null, mkZ = null;
  const SRC = `<details class="tj-src"><summary>📚 مصادر هذا القسم</summary>
    <p>• الشرح مختصر من المتّفق عليه في <b>رواية حفص عن عاصم من طريق الشاطبية</b>، على ما في متنَي <b>«تحفة الأطفال»</b> للجمزوري و<b>«المقدمة الجزرية»</b> لابن الجزري.</p>
    <p>• مواضع الأحكام في الأمثلة من <b>بيانات المصحف المجوّد</b> المعتمدة في التطبيق (مشروع Global Quran عبر alquran.cloud). وما لا تلوّنه تلك البيانات (الإظهار الحلقي، والإظهار الشفوي، واللام القمرية) يُستخرج من رسم المصحف بقاعدته.</p>
    <p>• الصوت كلمةً كلمة من <b>منصة القرآن الكريم (Quran.com)</b>.</p>
    <p>• هذا القسم عون على التعلّم، ولا يغني عن <b>التلقّي من معلّم متقن</b>.</p></details>`;
  async function render() {
    const el = root(); if (!el) return;
    if (quiz) return drawQuiz();
    if (cur === 'makharij') return renderMakharij();
    if (cur) return renderLesson(LESSONS.find((l) => l.id === cur));
    const pct = Math.round(done.length / LESSONS.length * 100);
    el.innerHTML = `<div class="nr-head"><h2>أحكام التجويد</h2><p>دروس متدرجة، كل حكم بأمثلة من المصحف تسمع فيها الكلمة وحدها، وبعد كل درس اختبار قصير يفتح الدرس الذي بعده.</p>
      <div class="nr-prog"><i style="width:${pct}%"></i></div><small>${AR(done.length)} من ${AR(LESSONS.length)} دروس</small></div>
      ${SRC}
      <div class="nr-list">
        <button class="nr-it tj-mk" data-l="makharij"><span class="nr-n">✦</span><span><b>مخارج الحروف</b><small>من أين يخرج كل حرف؟ رسم توضيحي وصوت</small></span></button>
        ${LESSONS.map((L, i) => { const open = i === 0 || done.includes(LESSONS[i - 1].id) || done.includes(L.id); return `<button class="nr-it${done.includes(L.id) ? ' done' : ''}${open ? '' : ' locked'}" data-l="${L.id}"${open ? '' : ' disabled'}><span class="nr-n">${done.includes(L.id) ? '✓' : open ? AR(i + 1) : '🔒'}</span><span><b>${L.t}</b><small>${L.r.map((k) => R[k].n).join('، ')}</small></span></button>`; }).join('')}
        <button class="nr-it" data-qall="1"${done.length ? '' : ' disabled'}><span class="nr-n">؟</span><span><b>ما الحكم؟</b><small>${done.length ? 'اختبار من كل ما تعلّمته' : 'يُفتح بعد أول درس'}</small></span></button>
      </div>`;
  }
  async function renderLesson(L) {
    const el = root();
    el.innerHTML = `<button class="nr-back" data-back="1">→ كل الدروس</button><div class="nr-head"><h2>${L.t}</h2><p>${L.d}</p></div><div class="empty">جارٍ تحميل الأمثلة من المصحف…</div>`;
    const ex = await loadEx(); if (cur !== L.id) return;
    el.innerHTML = `<button class="nr-back" data-back="1">→ كل الدروس</button><div class="nr-head"><h2>${L.t}</h2><p>${L.d}</p></div>
      ${L.r.map((k) => `<div class="tj-rule" style="--tc:${R[k].c}"><h3><i></i>${R[k].n}</h3><p>${R[k].d}</p><p class="tj-k">${R[k].k}</p>
        <div class="tj-exs">${(ex[k] || []).slice(0, 6).map((x) => exHtml(x, k)).join('') || '<span class="muted">لا توجد أمثلة محمّلة (تحتاج اتصالاً بالإنترنت أول مرة).</span>'}</div></div>`).join('')}
      <div class="hz-row"><button class="primary" data-qles="${L.id}">اختبار الدرس (٥ أسئلة)</button></div>
      ${SRC}`;
  }
  let art = null, mkL = null, mkSlow = store.get('tjSlow', false), mkLab = store.get('tjLabels', true);
  const artKey = (z, l) => (z === 'jawf' ? (l === 'ا' ? 'ا' : l + 'م') : l);
  function animate(z, l) { if (!art || !l) return; art.play(artKey(z, l), mkSlow); }
  async function renderMakharij() {
    const el = root();
    el.innerHTML = `<button class="nr-back" data-back="1">→ كل الدروس</button><div class="nr-head"><h2>مخارج الحروف</h2><p>اضغط على حرف لترى في الرسم كيف تتحرك أعضاء النطق عنده، ومن أين يخرج الهواء، ثم اسمعه في كلمة قرآنية.</p></div>
      <div class="tj-mkbox"><div class="tj-art"><canvas id="tjArt"></canvas>
        <div class="tj-artbar"><button data-mkre="1">↻ أعد الحركة</button><button data-mkslow="1" class="${mkSlow ? 'on' : ''}">🐢 أبطأ</button><button data-mklab="1" class="${mkLab ? 'on' : ''}">الأسماء</button></div>
        <div class="tj-leg"><span><i class="a"></i>هواء</span><span><i class="p"></i>هواء محبوس ثم ينطلق</span><span><i class="m"></i>موضع المخرج</span><span><i class="n"></i>غنة من الخيشوم</span></div></div>
        <div class="tj-mkside">${'<div class="tj-letters" id="tjMkLet">' + MK.map((m) => m.L.map((l) => `<button class="nr-l" data-mk="${m.z}" data-ml="${l}"><b>${l}</b></button>`).join('')).join('') + '</div>'}<div class="tj-mkinfo" id="tjMkInfo"></div></div></div>
      <p class="stats-note">الرسم مقطع جانبي في منتصف الرأس، وأوضاعه تقريبية للتعليم مبنية على تعيين المخارج في «المقدمة الجزرية» وعلم الأصوات؛ والنطق الصحيح يؤخذ بالتلقّي من معلّم.</p>`;
    art = window.QArtic ? window.QArtic.create($('#tjArt'), { labels: mkLab }) : null;
    showMk(mkZ, mkL, false);
  }
  async function showMk(z, l, play) {
    mkZ = z; mkL = l;
    const M = MK.find((m) => m.z === z), info = $('#tjMkInfo'); if (!info) return;
    document.querySelectorAll('#tjMkLet [data-ml]').forEach((b) => b.classList.toggle('on', b.dataset.ml === l && b.dataset.mk === z));
    info.innerHTML = M ? `<h3>${l ? `<span class="tj-bigl">${l}</span>` : ''}${M.n}</h3><p>${M.d}</p>${l && MKH[artKey(z, l)] ? `<p class="tj-how">${MKH[artKey(z, l)]}</p>` : ''}<div class="tj-exs" id="tjMkEx"></div>` : '<p class="muted">اختر حرفاً.</p>';
    if (play) animate(z, l);
    if (!M) return;
    const box = $('#tjMkEx'), L = l ? [l] : M.L.slice(0, 3); let h = '';
    for (const x of L) { const e = await makharijExample(x); if (e) h += `<button class="tj-ex" data-play="${e.s},${e.a},${e.w},${e.w}" data-anim="${x}"><b>${esc(e.t)}</b><small>${x} · ${sName(e.s)} ${AR(e.a)} 🔊</small></button>`; }
    if (box && mkZ === M.z && mkL === l) box.innerHTML = h || '<span class="muted">الأمثلة تحتاج اتصالاً بالإنترنت أول مرة.</span>';
  }
  // ماذا يحدث في الرسم لكل حرف (وصف صوتي مختصر)
  const MKH = {
    'ا': 'ينفتح الفك وينخفض اللسان، ويمضي الهواء حرّاً حتى ينقطع الصوت.', 'وم': 'تستدير الشفتان ويرتفع أقصى اللسان قليلاً، والهواء يجري بلا حبس.', 'يم': 'يرتفع وسط اللسان نحو الحنك دون أن يلمسه، والهواء يجري بلا حبس.',
    'ء': 'ينطبق الوتران الصوتيان فيُحبس الهواء ثم ينطلق دفعة واحدة.', 'ه': 'ينفتح ما بين الوترين قليلاً فيخرج الهواء بهمس.',
    'ع': 'يرجع جذر اللسان نحو جدار الحلق ويضيق المجرى، ويجري الصوت.', 'ح': 'يرجع جذر اللسان نحو جدار الحلق فيضيق المجرى، ويخرج الهواء بحفيف.',
    'غ': 'يرتفع أقصى اللسان نحو اللهاة ويضيق المجرى دون انطباق.', 'خ': 'يرتفع أقصى اللسان نحو اللهاة ويضيق المجرى دون انطباق، بهمس.',
    'ق': 'ينطبق أقصى اللسان على ما فوقه عند اللهاة، فيُحبس الهواء ثم ينطلق، ويرتفع أقصى اللسان (تفخيم).', 'ك': 'ينطبق أقصى اللسان على الحنك أمام مخرج القاف قليلاً، ثم ينطلق الهواء.',
    'ج': 'ينطبق وسط اللسان على الحنك الصلب ثم ينفصل.', 'ش': 'يقترب وسط اللسان من الحنك فيتفشّى الهواء.', 'ي': 'يقترب وسط اللسان من الحنك دون انطباق.',
    'ض': 'تلتصق حافة اللسان بالأضراس العليا (الخط المنقّط) ويرتفع أقصاه.', 'ل': 'يلتصق طرف اللسان باللثة ويخرج الهواء من جانبيه.',
    'ن': 'يلتصق طرف اللسان باللثة، وتنخفض اللهاة فيخرج الهواء من الأنف (الغنة).', 'ر': 'يقرع طرف اللسان اللثة قرعاً خفيفاً، ولا يُكرَّر.',
    'ط': 'يلتصق طرف اللسان بأصول الثنايا العليا ويرتفع أقصاه، ثم ينطلق الهواء.', 'د': 'يلتصق طرف اللسان بأصول الثنايا العليا ثم ينطلق الهواء.', 'ت': 'يلتصق طرف اللسان بأصول الثنايا العليا ثم ينطلق الهواء بهمس.',
    'ص': 'يقترب طرف اللسان من الثنايا فيخرج الهواء بصفير، مع تفخيم.', 'ز': 'يقترب طرف اللسان من الثنايا فيخرج الهواء بصفير.', 'س': 'يقترب طرف اللسان من الثنايا فيخرج الهواء بصفير وهمس.',
    'ظ': 'يخرج طرف اللسان إلى أطراف الثنايا العليا، مع تفخيم.', 'ذ': 'يخرج طرف اللسان إلى أطراف الثنايا العليا.', 'ث': 'يخرج طرف اللسان إلى أطراف الثنايا العليا، بهمس.',
    'ف': 'ترتفع الشفة السفلى إلى أطراف الثنايا العليا ويخرج الهواء بينهما.', 'ب': 'تنطبق الشفتان فيُحبس الهواء ثم تنفتحان.', 'م': 'تنطبق الشفتان، وتنخفض اللهاة فيخرج الهواء من الأنف.',
    'و': 'تستدير الشفتان دون انطباق.', 'نّ': 'النون المشددة: غنة كاملة بمقدار حركتين، والهواء من الأنف.', 'مّ': 'الميم المشددة: غنة كاملة بمقدار حركتين، والهواء من الأنف.',
  };
  /* ===== اختبار «ما الحكم؟» ===== */
  async function startQuiz(keys, lessonId) {
    const ex = await loadEx(), Q = [];
    const pool = keys.filter((k) => (ex[k] || []).length);
    for (let i = 0; i < (lessonId ? 5 : 10) && pool.length; i++) {
      const k = pool[i % pool.length === 0 ? Math.floor(Math.random() * pool.length) : Math.floor(Math.random() * pool.length)], x = ex[k][Math.floor(Math.random() * ex[k].length)];
      const others = shuffle(Object.keys(R).filter((z) => z !== k && (keys.includes(z) || Math.random() < 0.35))).slice(0, 3);
      while (others.length < 3) { const z = Object.keys(R)[Math.floor(Math.random() * Object.keys(R).length)]; if (z !== k && !others.includes(z)) others.push(z); }
      Q.push({ k, x, opts: shuffle([k, ...others]) });
    }
    quiz = { Q, i: 0, ok: 0, ans: null, lessonId }; drawQuiz();
  }
  function drawQuiz() {
    const el = root(), z = quiz.Q[quiz.i];
    if (!z) {
      const pass = quiz.ok >= Math.ceil(quiz.Q.length * 0.8);
      if (quiz.lessonId && pass && !done.includes(quiz.lessonId)) { done.push(quiz.lessonId); store.set('tjDone', done); }
      el.innerHTML = `<div class="hz-qz-end"><div class="v">${AR(quiz.ok)} / ${AR(quiz.Q.length)}</div><div>${pass ? (quiz.lessonId ? 'أحسنت! اجتزت الدرس وفُتح الدرس التالي ✨' : 'ممتاز ✨') : 'راجع الدرس ثم أعد الاختبار؛ تحتاج ٤ من ٥ على الأقل'}</div>
        <div class="hz-row" style="justify-content:center"><button data-qagain="1">أعد الاختبار</button><button class="primary" data-back="1">رجوع</button></div></div>`;
      return;
    }
    el.innerHTML = `<button class="nr-back" data-back="1">→ رجوع</button><div class="hz-qz"><div class="hz-qz-n">السؤال ${AR(quiz.i + 1)} من ${AR(quiz.Q.length)} · صحيح ${AR(quiz.ok)}</div>
      <div class="hz-qz-q">ما حكم الموضع الملوّن؟</div><div class="tj-qex">${exHtml(z.x, quiz.ans == null ? '_' : z.k, true)}</div>
      <div class="hz-qz-o">${z.opts.map((k) => `<button data-tqo="${k}" class="tj-opt ${quiz.ans == null ? '' : k === z.k ? 'ok' : k === quiz.ans ? 'bad' : ''}">${R[k].n}</button>`).join('')}</div>
      ${quiz.ans != null ? `<p class="stats-note">${R[z.k].d}</p><div class="hz-row"><button class="primary" data-tqn="1">${quiz.i + 1 < quiz.Q.length ? 'التالي' : 'النتيجة'}</button></div>` : ''}</div>`;
  }
  R._ = { n: '', c: '#e0b341' };

  document.addEventListener('viewshown', (e) => { if (e.detail === 'tajweed') render(); });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#tjRoot')) return;
    const pl = e.target.closest('[data-play]'); if (pl) { if (pl.dataset.anim) animate(mkZ, pl.dataset.anim); const [s, a, w1, w2] = pl.dataset.play.split(',').map(Number); playWords(s, a, w1, w2, pl); return; }
    if (e.target.closest('[data-back]')) { if (quiz) { const lid = quiz.lessonId; quiz = null; cur = lid || null; } else { cur = null; mkZ = null; } render(); $('#view-tajweed').scrollTop = 0; return; }
    const l = e.target.closest('[data-l]'); if (l && !l.disabled) { cur = l.dataset.l; render(); $('#view-tajweed').scrollTop = 0; return; }
    const mk = e.target.closest('[data-mk]'); if (mk) { showMk(mk.dataset.mk, mk.dataset.ml, true); return; }
    if (e.target.closest('[data-mkre]')) { animate(mkZ, mkL); return; }
    if (e.target.closest('[data-mkslow]')) { mkSlow = !mkSlow; store.set('tjSlow', mkSlow); e.target.closest('button').classList.toggle('on', mkSlow); animate(mkZ, mkL); return; }
    if (e.target.closest('[data-mklab]')) { mkLab = !mkLab; store.set('tjLabels', mkLab); e.target.closest('button').classList.toggle('on', mkLab); if (art) art.setLabels(mkLab); return; }
    const ql = e.target.closest('[data-qles]'); if (ql) { const L = LESSONS.find((x) => x.id === ql.dataset.qles); startQuiz(L.r, L.id); return; }
    if (e.target.closest('[data-qall]')) { const keys = LESSONS.filter((L) => done.includes(L.id)).flatMap((L) => L.r); startQuiz(keys.length ? keys : LESSONS[0].r, null); return; }
    const o = e.target.closest('[data-tqo]'); if (o && quiz && quiz.ans == null) { quiz.ans = o.dataset.tqo; if (quiz.ans === quiz.Q[quiz.i].k) quiz.ok++; drawQuiz(); return; }
    if (e.target.closest('[data-tqn]')) { quiz.i++; quiz.ans = null; drawQuiz(); return; }
    if (e.target.closest('[data-qagain]')) { const lid = quiz.lessonId, keys = lid ? LESSONS.find((x) => x.id === lid).r : [...new Set(quiz.Q.map((q) => q.k))]; startQuiz(keys, lid); }
  });
})();
