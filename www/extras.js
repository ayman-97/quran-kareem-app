'use strict';
/* آية لحالتك · حديقتك · الآية المتحركة · خيط الآيات */
(function () {
  /* ================= أدوات مشتركة ================= */
  const strip = (t) => String(t || '').replace(/\[[a-z](?::\d+)?\[/g, '').replace(/[\[\]]/g, '');
  const pageOf = (s, a) => C.surahs[s - 1].pages[a - 1] || C.surahs[s - 1].start;
  const sName = (s) => C.surahs[s - 1].name;
  // نص الآية: للعرض بخط مجمّع الملك فهد (مع علامة نهاية الآية الرسمية)، وللنسخ والفيديو من النص العثماني الموثّق
  const escH = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  async function getAyah(s, a) {
    const plain = await window.QT.plain(s, a);
    if (!plain) throw new Error('missing');
    let html;
    try { html = await window.qpcAyahHtml(s, a); } catch { html = `${escH(plain)} <span class="ayn">۝${AR(a)}</span>`; }
    return { html, plain };
  }
  window.getAyahText = getAyah;
  let offsets = null;
  const gNum = (s, a) => { if (!offsets) { offsets = [0]; for (let i = 0; i < 114; i++) offsets.push(offsets[i] + C.surahs[i].pages.length); } return offsets[s - 1] + a; };
  const verseEd = () => store.get('verseEd', 'ar.alafasy');
  const verseUrl = (ed, s, a) => verseAudioUrl(ed, s, a, gNum(s, a));
  function playAyah(s, a) {
    const ed = verseEd(), r = VERSE_RECITERS.find((x) => x[0] === ed) || VERSE_RECITERS[0];
    playQueue([{ url: verseUrl(ed, s, a), ed, abs: true, verse: true, s, a, page: pageOf(s, a), title: `سورة ${sName(s)} — الآية ${AR(a)}`, sub: r[1] }]);
  }
  function goAyah(s, a) { window.hlAyah = { s, a }; setPage(pageOf(s, a)); showView('mushaf'); }
  const ref = (s, a, b) => `${sName(s)} ${AR(a)}${b && b > a ? '–' + AR(b) : ''}`;

  /* ================= ٣) آية لحالتك ================= */
  const MOODS = [
    ['anx', 'القلق والخوف', '#4b6cb7', 'ألا بذكر الله تطمئن القلوب', [[13, 28], [3, 173], [9, 51], [20, 46], [65, 3]], ['حسبنا الله ونعم الوكيل', 'آل عمران ١٧٣']],
    ['sad', 'الحزن والهم', '#5c6b8a', 'لا تحزن إن الله معنا', [[9, 40], [94, 5, 6], [93, 3, 5], [3, 139], [12, 86]], ['لا إله إلا أنت سبحانك إني كنت من الظالمين', 'دعاء ذي النون — الأنبياء ٨٧']],
    ['hard', 'الضيق والشدة', '#7a5c3a', 'ومن يتق الله يجعل له مخرجاً', [[65, 2, 3], [27, 62], [2, 214], [2, 286]], ['لا إله إلا الله العظيم الحليم، لا إله إلا الله رب العرش العظيم، لا إله إلا الله رب السماوات ورب الأرض ورب العرش الكريم', 'دعاء الكرب — متفق عليه']],
    ['sin', 'الذنب والندم', '#6b4c7a', 'لا تقنطوا من رحمة الله', [[39, 53], [3, 135], [4, 110], [25, 70], [11, 114]], ['ربنا ظلمنا أنفسنا وإن لم تغفر لنا وترحمنا لنكونن من الخاسرين', 'الأعراف ٢٣']],
    ['lone', 'الوحدة', '#3a7a7a', 'فإني قريب', [[2, 186], [50, 16], [57, 4], [20, 46]], ['رب لا تذرني فرداً وأنت خير الوارثين', 'الأنبياء ٨٩']],
    ['sick', 'المرض والألم', '#3a7a55', 'وإذا مرضت فهو يشفين', [[26, 80], [21, 83, 84], [17, 82], [2, 155, 157]], ['أذهب البأس رب الناس، اشفِ وأنت الشافي، لا شفاء إلا شفاؤك، شفاءً لا يغادر سقماً', 'متفق عليه']],
    ['anger', 'الغضب', '#a5483a', 'والكاظمين الغيظ والعافين عن الناس', [[3, 134], [7, 199, 200], [41, 34], [42, 37]], ['أعوذ بالله من الشيطان الرجيم', 'متفق عليه']],
    ['despair', 'اليأس والإحباط', '#5a5a5a', 'ولا تيأسوا من روح الله', [[12, 87], [15, 56], [2, 216], [94, 5, 6]], ['ربنا آتنا من لدنك رحمة وهيئ لنا من أمرنا رشداً', 'الكهف ١٠']],
    ['loss', 'الفقد والمصيبة', '#4a5a6a', 'إنا لله وإنا إليه راجعون', [[2, 155, 157], [64, 11], [3, 185], [9, 51]], ['إنا لله وإنا إليه راجعون، اللهم أجرني في مصيبتي واخلف لي خيراً منها', 'رواه مسلم']],
    ['wrong', 'الظلم', '#7a3a4a', 'ولا تحسبن الله غافلاً عما يعمل الظالمون', [[14, 42], [40, 44], [26, 227], [42, 39, 40]], ['وأفوض أمري إلى الله إن الله بصير بالعباد', 'غافر ٤٤']],
    ['confused', 'الحيرة واتخاذ القرار', '#5a6a3a', 'فإذا عزمت فتوكل على الله', [[3, 159], [2, 216], [18, 24], [65, 3]], ['رب اشرح لي صدري ويسر لي أمري', 'طه ٢٥–٢٦ — ومع الأمر المهم: صلاة الاستخارة']],
    ['rizq', 'الرزق والدَّين', '#8a6d1f', 'وما من دابة في الأرض إلا على الله رزقها', [[11, 6], [65, 2, 3], [71, 10, 12], [51, 22]], ['اللهم اكفني بحلالك عن حرامك، وأغنني بفضلك عمن سواك', 'رواه الترمذي']],
    ['thanks', 'الشكر والفرح', '#2f8a6b', 'لئن شكرتم لأزيدنكم', [[14, 7], [10, 58], [16, 18], [93, 11], [27, 40]], ['رب أوزعني أن أشكر نعمتك التي أنعمت علي وعلى والدي وأن أعمل صالحاً ترضاه', 'النمل ١٩']],
    ['calm', 'الطمأنينة والسكينة', '#2f6f8f', 'هو الذي أنزل السكينة في قلوب المؤمنين', [[48, 4], [13, 28], [89, 27, 30], [2, 255], [3, 173]], ['حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم', 'التوبة ١٢٩']],
    ['study', 'الدراسة والامتحان', '#3a5f9a', 'وقل رب زدني علماً', [[20, 25, 28], [20, 114], [94, 5, 6], [65, 3], [2, 286]], ['رب اشرح لي صدري ويسر لي أمري واحلل عقدة من لساني يفقهوا قولي', 'طه ٢٥–٢٨']]
  ];
  let moodCur = null;
  function renderMood() {
    const root = $('#moodRoot');
    if (!moodCur) {
      root.innerHTML = `<div class="ex-head"><h2>${ic('heart')} آية لحالتك</h2><span class="sub">كيف تشعر الآن؟ اختر حالك تجد آيات تواسيك وتذكّرك، مع دعاء مناسب.</span></div>
        <div class="md-grid">${MOODS.map(([k, n, c, q]) => `<button class="md-card" data-md="${k}" style="--mc:${c}"><b>${n}</b><span>﴿${q}﴾</span></button>`).join('')}</div>`;
      return;
    }
    const [, n, c, q, refs, dua] = MOODS.find((m) => m[0] === moodCur);
    root.innerHTML = `<div class="ex-head" style="--mc:${c}"><button class="ex-back" data-md="">${ic('arrow-right')} كل الحالات</button><h2 class="md-title">${n}</h2><span class="sub">﴿${q}﴾</span></div>
      <div class="md-list">${refs.map(([s, a, b]) => `<div class="md-ay" data-s="${s}" data-a="${a}" data-b="${b || a}"><div class="md-tx"><span class="status">جارٍ التحميل…</span></div>
        <div class="md-f"><span class="md-ref">${ref(s, a, b)}</span><div class="md-btns"><button data-act="play">${ic('play')} استماع</button><button data-act="tf">${ic('book-open-text')} التفسير</button><button data-act="go">${ic('book-open')} المصحف</button><button data-act="vid">${ic('video')} فيديو</button></div></div><div class="md-tf hidden"></div></div>`).join('')}
        <div class="md-dua" style="--mc:${c}"><div class="k">${ic('hand-heart')} دعاء</div><div class="x">${dua[0]}</div><div class="s">${dua[1]}</div></div></div>`;
    $$('#moodRoot .md-ay').forEach(async (el) => {
      const s = +el.dataset.s, a = +el.dataset.a, b = +el.dataset.b;
      try {
        const parts = [];
        for (let i = a; i <= b; i++) { const x = await getAyah(s, i); parts.push(x.html); }
        el.querySelector('.md-tx').innerHTML = parts.join(' ');
      } catch { el.querySelector('.md-tx').innerHTML = '<span class="status">تعذّر تحميل نص الآية.</span>'; }
    });
  }
  $('#moodRoot').addEventListener('click', async (e) => {
    const m = e.target.closest('[data-md]'); if (m) { moodCur = m.dataset.md || null; renderMood(); $('#view-mood').scrollTop = 0; return; }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const card = b.closest('.md-ay'), s = +card.dataset.s, a = +card.dataset.a, last = +card.dataset.b;
    if (b.dataset.act === 'play') {
      const ed = verseEd(), r = VERSE_RECITERS.find((x) => x[0] === ed) || VERSE_RECITERS[0], q = [];
      for (let i = a; i <= last; i++) q.push({ url: verseUrl(ed, s, i), ed, abs: true, verse: true, s, a: i, page: pageOf(s, i), title: `سورة ${sName(s)} — الآية ${AR(i)}`, sub: r[1] });
      playQueue(q);
    }
    if (b.dataset.act === 'go') goAyah(s, a);
    if (b.dataset.act === 'vid') { const L = []; for (let i = a; i <= last; i++) L.push([s, i]); const m = MOODS.find((z) => z[0] === moodCur); sugHook(m ? m[3] : ''); window.openAyahVideo(s, a, L); }
    if (b.dataset.act === 'tf') {
      const box = card.querySelector('.md-tf');
      if (!box.classList.contains('hidden')) { box.classList.add('hidden'); return; }
      box.classList.remove('hidden'); box.innerHTML = '<span class="status">جارٍ تحميل التفسير…</span>';
      try {
        const out = [];
        for (let i = a; i <= last; i++) { const t = await tafsirForAyah('qe:arabic_mokhtasar', s, i); if (t.t && !out.includes(t.t)) out.push(t.t); }
        box.innerHTML = `<div class="k">المختصر في التفسير</div>${out.map((t) => `<p>${t.replace(/</g, '&lt;').replace(/\n/g, '<br>')}</p>`).join('') || '<span class="status">لا يوجد تفسير.</span>'}`;
      } catch { box.innerHTML = '<span class="status">يحتاج التفسير إلى الإنترنت أول مرة.</span>'; }
    }
  });

  /* ================= ٤) حديقتك ================= */
  const dKey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  function dayPoints(k) {
    const pages = (wird.history || {})[k] || 0;
    const pr = Object.keys(store.get('prayLog', {})[k] || {}).length;
    const sn = Object.keys(store.get('sunnahLog', {})[k] || {}).length;
    const mh = store.get('muhasaba', {})[k];
    const mhs = mh ? Object.keys(mh).filter((x) => x !== 'note').length : 0;
    const g = store.get('gardenExtra', {})[k] || 0;
    const p = Math.min(pages, 20) / 20 * 4 + pr * 0.6 + sn * 0.25 + (mhs ? 1 : 0) + g;
    return { p, pages, pr, sn, mhs, g };
  }
  const stageOf = (p) => (p <= 0 ? 0 : p < 1 ? 1 : p < 3 ? 2 : p < 5 ? 3 : p < 7 ? 4 : 5);
  const NEXT = [0.01, 1, 3, 5, 7, 7];
  const STAGE_N = ['أرض تنتظر', 'بذرة', 'نبتة', 'شجيرة', 'شجرة', 'شجرة مزهرة'];
  function plant(stage, dry, big) {
    const v = big ? 'viewBox="0 0 120 120"' : 'viewBox="0 0 120 120"';
    const leaf = dry ? '#b59a6a' : '#3aa37f', leaf2 = dry ? '#9c8456' : '#2c8a69', trunk = dry ? '#8a7350' : '#7a5230';
    let g = `<ellipse cx="60" cy="106" rx="40" ry="9" fill="${dry ? '#c9b48c' : '#a67c52'}"/>`;
    if (stage === 0) g += dry ? '<path d="M50 104 l6 -6 M64 104 l-4 -5 M70 104 l3 -4" stroke="#a58e66" stroke-width="2" stroke-linecap="round"/>' : '';
    if (stage === 1) g += `<ellipse cx="60" cy="100" rx="7" ry="5" fill="#8a5a2a"/><path d="M60 96 q2 -8 7 -10" stroke="${leaf}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (stage === 2) g += `<path d="M60 104 V78" stroke="${leaf2}" stroke-width="4" stroke-linecap="round"/><path d="M60 86 q-16 -4 -18 -16 q14 2 18 16z" fill="${leaf}"/><path d="M60 80 q16 -4 18 -16 q-14 2 -18 16z" fill="${leaf}"/>`;
    if (stage === 3) g += `<path d="M60 104 V62" stroke="${trunk}" stroke-width="5" stroke-linecap="round"/>${[[60, 58, 18], [44, 72, 14], [76, 70, 14], [52, 84, 11], [70, 86, 11]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${leaf}" opacity=".95"/>`).join('')}`;
    if (stage >= 4) g += `<path d="M60 104 V58 M60 78 l-14 -12 M60 70 l13 -11" stroke="${trunk}" stroke-width="7" stroke-linecap="round"/>${[[60, 40, 26], [36, 56, 20], [84, 54, 20], [48, 30, 16], [74, 30, 16], [60, 62, 18]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? leaf2 : leaf}"/>`).join('')}`;
    if (stage === 5) g += [[44, 36], [70, 26], [82, 52], [36, 58], [60, 52], [56, 22], [74, 44]].map(([x, y]) => `<g transform="translate(${x} ${y})">${dry ? '' : '<circle r="4.5" fill="#f4a6c0"/><circle r="1.8" fill="#f6e3a1"/>'}</g>`).join('');
    return `<svg ${v} class="plant${dry ? ' dry' : ''}">${g}</svg>`;
  }
  function renderGarden() {
    const now = new Date(), tk = dKey(now), T = dayPoints(tk), ts = stageOf(T.p);
    const days = [];
    for (let i = 27; i >= 1; i--) { const d = new Date(now); d.setDate(d.getDate() - i); const k = dKey(d); const pts = dayPoints(k).p; days.push({ k, d, st: stageOf(pts) }); }
    let trees = 0, flowers = 0; const all = new Set([...Object.keys(wird.history || {}), ...Object.keys(store.get('prayLog', {})), ...Object.keys(store.get('muhasaba', {}))]);
    all.forEach((k) => { const st = stageOf(dayPoints(k).p); if (st >= 4) trees++; if (st === 5) flowers++; });
    let streak = 0; for (let i = 0; i < 400; i++) { const d = new Date(now); d.setDate(d.getDate() - i); const st = stageOf(dayPoints(dKey(d)).p); if (st >= 2) streak++; else if (i > 0) break; }
    const need = NEXT[ts] - T.p, wd = new Intl.DateTimeFormat('ar', { weekday: 'short', day: 'numeric' });
    const tips = [];
    if (T.pages < 20) tips.push(`اقرأ ${AR(Math.min(5, 20 - T.pages))} صفحات`);
    if (T.pr < 5) tips.push('علّم صلواتك في صفحة المواقيت');
    if (!T.mhs) tips.push('حاسب نفسك قبل النوم');
    if (T.sn < 3) tips.push('صلِّ السنن الرواتب');
    $('#gardenRoot').innerHTML = `<div class="ex-head"><h2>${ic('sprout')} حديقتك</h2><span class="sub">كل يوم شجرة: تنمو بقراءتك وصلاتك وأذكارك ومحاسبتك لنفسك، وتذبل إن انقطعت.</span></div>
      <div class="gd-today">
        <div class="gd-big">${plant(ts, false, true)}</div>
        <div class="gd-info"><div class="k">شجرة اليوم</div><div class="v">${STAGE_N[ts]}</div>
          <div class="gd-bar"><i style="width:${Math.min(100, T.p / 7 * 100)}%"></i></div>
          <div class="gd-st">${ts < 5 ? `لتصل إلى «${STAGE_N[ts + 1]}»: ${tips.slice(0, 2).join(' أو ') || 'أكمل أعمالك'}` : 'ما شاء الله! شجرتك اليوم مزهرة.'}</div>
          <div class="gd-chips"><span>${ic('book-open')} ${AR(T.pages)} صفحة</span><span>${ic('clock')} ${AR(T.pr)} صلوات</span><span>${ic('moon-star')} ${AR(T.sn)} سنن</span><span>${ic('notebook-pen')} ${T.mhs ? 'حاسبت نفسك' : 'لم تحاسب بعد'}</span></div>
          <div class="gd-acts"><button data-gd="dhikr">${ic('circle-dot')} ذكرت الله اليوم (+١)</button><button data-gd="sadaqa">${ic('gift')} تصدّقت اليوم (+١)</button></div>
        </div>
      </div>
      <div class="gd-stats"><div><b>${AR(trees)}</b><span>شجرة كبيرة زرعتها</span></div><div><b>${AR(flowers)}</b><span>شجرة مزهرة</span></div><div><b>${AR(streak)}</b><span>يوماً متتالياً من النمو</span></div></div>
      <h3 class="gd-h">آخر أربعة أسابيع</h3>
      <div class="gd-grid">${days.map((x) => `<div class="gd-cell" title="${STAGE_N[x.st]}">${plant(x.st, x.st <= 1, false)}<span>${wd.format(x.d)}</span></div>`).join('')}<div class="gd-cell today">${plant(ts, false, false)}<span>اليوم</span></div></div>`;
  }
  $('#gardenRoot').addEventListener('click', (e) => {
    const b = e.target.closest('[data-gd]'); if (!b) return;
    const G = store.get('gardenExtra', {}), k = dKey(new Date()), mark = store.get('gardenMarks', {});
    mark[k] = mark[k] || {};
    if (mark[k][b.dataset.gd]) { toast('سجّلتها اليوم من قبل'); return; }
    mark[k][b.dataset.gd] = 1; G[k] = (G[k] || 0) + 1;
    store.set('gardenExtra', G); store.set('gardenMarks', mark); renderGarden(); toast('نمت شجرتك، بارك الله فيك');
  });
  window.gardenToday = () => { const T = dayPoints(dKey(new Date())); const st = stageOf(T.p); return { st, name: STAGE_N[st], svg: plant(st, false, false) }; };
  window.gardenStats = () => { let trees = 0, flowers = 0; const all = new Set([...Object.keys(wird.history || {}), ...Object.keys(store.get('prayLog', {})), ...Object.keys(store.get('muhasaba', {}))]); all.forEach((k) => { const st = stageOf(dayPoints(k).p); if (st >= 4) trees++; if (st === 5) flowers++; }); return { trees, flowers }; };

  /* ================= ٦) خيط الآيات ================= */
  let IDX = null, idxP = null;
  const normAr = (t) => t.replace(/[ً-ٰۖ-ۭـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  function stem(w) {
    w = w.replace(/^(و|ف)?(ب|ك|ل)?(ال)/, '');
    if (w.length > 4) w = w.replace(/^(و|ف)(?=...)/, '');
    if (w.length > 4) w = w.replace(/(هما|كما|تما|هم|هن|كم|كن|نا|ها|ون|ين|ان|ات|وا|يه|ته)$/, '');
    if (w.length > 3) w = w.replace(/(ه|ك|ي|ت)$/, '');
    return w;
  }
  const STOP = new Set(['الله', 'من', 'في', 'على', 'الي', 'عن', 'ان', 'لا', 'ما', 'ثم', 'او', 'قد', 'لم', 'لن', 'هو', 'هي', 'هم', 'كان', 'قال', 'الذي', 'الذين', 'التي', 'ذلك', 'تلك', 'هذا', 'هذه', 'كل', 'بما', 'انا', 'انه', 'اذا', 'اذ', 'لكم', 'لهم', 'به', 'بها', 'فيه', 'فيها', 'منه', 'منهم', 'ولا', 'وما', 'ومن', 'يا', 'ايها', 'الا', 'بل', 'حتي', 'لعل', 'عند', 'بعد', 'قبل', 'غير', 'شيء', 'يوم', 'ربك', 'رب', 'ربه', 'كانوا', 'قالوا', 'اولئك', 'امنوا', 'لكن', 'ولكن', 'اني', 'لنا', 'علي', 'فان', 'وهو', 'وهي', 'بين', 'شاء', 'وان', 'ولو', 'اما', 'لما', 'كيف', 'اين', 'اولي', 'كنتم', 'انتم', 'عليهم', 'عليكم', 'اليهم']);
  async function buildIdx() {
    if (IDX) return IDX;
    return idxP || (idxP = (async () => {
      const r = await window.api.allAyat();
      if (!r.ok) throw new Error(r.error || 'no data');
      const ay = r.ayat, post = new Map(), sets = [];
      ay.forEach((x, i) => {
        const st = new Set();
        for (const w0 of normAr(x.t).split(/\s+/)) { if (w0.length < 3) continue; const w = stem(w0); if (w.length < 3 || STOP.has(w0) || STOP.has(w)) continue; st.add(w); }
        sets.push(st);
        st.forEach((w) => { if (!post.has(w)) post.set(w, []); post.get(w).push(i); });
      });
      const N = ay.length, idf = new Map();
      post.forEach((l, w) => idf.set(w, Math.log(N / l.length)));
      const norm = sets.map((st) => Math.sqrt([...st].reduce((s, w) => s + idf.get(w) ** 2, 0)) || 1);
      IDX = { ay, sets, post, idf, norm, at: new Map(ay.map((x, i) => [x.s + ':' + x.a, i])) };
      return IDX;
    })());
  }
  function related(i, n) {
    const { sets, post, idf, norm, ay } = IDX, sc = new Map();
    sets[i].forEach((w) => { const wi = idf.get(w); if (wi < 1.2) return; for (const j of post.get(w)) if (j !== i) sc.set(j, (sc.get(j) || 0) + wi * wi); });
    const out = [];
    sc.forEach((v, j) => { const near = ay[j].s === ay[i].s && Math.abs(ay[j].a - ay[i].a) <= 1; out.push([j, v / (norm[i] * norm[j]) * (near ? 0.6 : 1)]); });
    out.sort((a, b) => b[1] - a[1]);
    return out.slice(0, n || 8).map(([j, v]) => ({ j, v, shared: [...sets[i]].filter((w) => sets[j].has(w)).sort((a, b) => idf.get(b) - idf.get(a)).slice(0, 4) }));
  }
  let trail = store.get('threadTrail', []);
  async function renderThread() {
    const root = $('#threadRoot');
    const head = `<div class="ex-head"><h2>${ic('git-branch')} خيط الآيات</h2><span class="sub">اضغط على أي آية مرتبطة لتنتقل إليها، فيتكوّن خيط من المعاني تتبعه.</span></div>`;
    if (!trail.length) {
      root.innerHTML = head + `<div class="th-empty"><p>ابدأ الخيط من آية تختارها: في المصحف اضغط على أي آية ثم اختر «خيط الآيات».</p>
        <div class="th-starts">${[[2, 255], [13, 28], [39, 53], [94, 5], [3, 190], [24, 35]].map(([s, a]) => `<button data-th="${s}:${a}">${ref(s, a)}</button>`).join('')}</div></div>`;
      return;
    }
    root.innerHTML = head + '<div class="status">جارٍ تجهيز الخيط…</div>';
    try { await buildIdx(); } catch { root.innerHTML = head + '<div class="status">يحتاج الخيط إلى نص المصحف، وتعذّر تحميله الآن.</div>'; return; }
    const cur = trail[trail.length - 1], [s, a] = cur.split(':').map(Number), i = IDX.at.get(cur);
    let txt = ''; try { txt = (await getAyah(s, a)).html; } catch { txt = escH(IDX.ay[i].t); }
    const rel = related(i, 8);
    root.innerHTML = head + `<div class="th-trail">${trail.map((k, n) => { const [ts, ta] = k.split(':').map(Number); return `<button class="${n === trail.length - 1 ? 'on' : ''}" data-tr="${n}">${ref(ts, ta)}</button>`; }).join(`<span class="th-sep">${ic('chevron-left')}</span>`)}<button class="ghost th-clear" data-clear="1" title="بدء خيط جديد">${ic('x')}</button></div>
      <div class="th-cur"><div class="md-tx">${txt}</div>
        <div class="md-f"><span class="md-ref">سورة ${sName(s)} — الآية ${AR(a)}</span><div class="md-btns"><button data-p="${s}:${a}">${ic('play')} استماع</button><button data-go="${s}:${a}">${ic('book-open')} المصحف</button><button data-tfa="${s}:${a}">${ic('book-open-text')} التفسير</button></div></div></div>
      <h3 class="gd-h">آيات مرتبطة بها</h3>
      <div class="th-list">${rel.map((r) => { const x = IDX.ay[r.j]; return `<button class="th-it" data-th="${x.s}:${x.a}"><div class="t">${escH((window.QT.getSync(x.s, x.a) || x).t.replace(/^۞\s*/, ''))}</div><div class="m"><span class="md-ref">${ref(x.s, x.a)}</span><span class="th-w">${r.shared.map((w) => `<i>${(x.t.split(/\s+/).find((ww) => stem(normAr(ww)) === w) || w).replace(/[\u064B-\u0652]/g, '')}</i>`).join('')}</span></div></button>`; }).join('') || '<div class="status">لم أجد آيات مرتبطة بوضوح.</div>'}</div>`;
  }
  window.openThread = (s, a) => { const k = s + ':' + a; if (trail[trail.length - 1] !== k) trail.push(k); if (trail.length > 12) trail = trail.slice(-12); store.set('threadTrail', trail); showView('thread'); };
  $('#threadRoot').addEventListener('click', (e) => {
    const t = e.target.closest('[data-th]'); if (t) { window.openThread(...t.dataset.th.split(':').map(Number)); renderThread(); $('#view-thread').scrollTop = 0; return; }
    const tr = e.target.closest('[data-tr]'); if (tr) { trail = trail.slice(0, +tr.dataset.tr + 1); store.set('threadTrail', trail); renderThread(); return; }
    if (e.target.closest('[data-clear]')) { trail = []; store.set('threadTrail', trail); renderThread(); return; }
    const p = e.target.closest('[data-p]'); if (p) { playAyah(...p.dataset.p.split(':').map(Number)); return; }
    const g = e.target.closest('[data-go]'); if (g) { goAyah(...g.dataset.go.split(':').map(Number)); return; }
    const f = e.target.closest('[data-tfa]'); if (f && window.openAyahDialog) { const [s, a] = f.dataset.tfa.split(':').map(Number); openAyahDialog(s, a, 'sel'); }
  });

  /* ================= ٥) الآية المتحركة (فيديو) ================= */
  // الخلفيات: تدرّج الألوان، ولون النص، ولون التمييز، ولون الزخرفة
  const VTH = {
    green: { n: 'أخضر', g: ['#1d6b52', '#0b2e24'], fg: '#fff8e6', ac: '#f6e3a1', bd: '#d9b25a' },
    night: { n: 'ليلي', g: ['#22304a', '#0a0f17'], fg: '#f2ead6', ac: '#e5c77a', bd: '#8a6d1f' },
    dawn: { n: 'فجر', g: ['#7a4a6a', '#1f2a4a'], fg: '#fff4ea', ac: '#ffd9a8', bd: '#e5b48a' },
    sand: { n: 'رملي', g: ['#f3e3bf', '#c9a66b'], fg: '#2b2416', ac: '#14533f', bd: '#8a6d1f' },
    gold: { n: 'أسود وذهبي', g: ['#1c1a16', '#050504'], fg: '#f7e7b4', ac: '#e9c46a', bd: '#c9a24b' },
    ocean: { n: 'بحر', g: ['#0f5c73', '#062433'], fg: '#eefbff', ac: '#9fe7f5', bd: '#5fc4d9' },
    royal: { n: 'ملكي', g: ['#4a2a6e', '#160b26'], fg: '#f6eefe', ac: '#e7c6ff', bd: '#c9a24b' },
    rose: { n: 'وردي', g: ['#8a3b55', '#2e1020'], fg: '#fff0f4', ac: '#ffc9d6', bd: '#e39bb0' },
    sunset: { n: 'غروب', g: ['#e0874a', '#5a2346', '#1d1030'], fg: '#fff6ea', ac: '#ffe0a8', bd: '#ffcf8a' },
    sky: { n: 'سماء', g: ['#dff1fb', '#9ccbe6'], fg: '#0f2c40', ac: '#0b6d8f', bd: '#3d8fb3' },
    paper: { n: 'ورقي', g: ['#fffaf0', '#efe3c8'], fg: '#1b1b1b', ac: '#14533f', bd: '#b8923f' },
    forest: { n: 'غابة', g: ['#3d5a2a', '#141f0d'], fg: '#f3f7e6', ac: '#d7e8a0', bd: '#a9c46a' }
  };
  const VPAT = { lattice: 'شبكة', stars: 'نجوم إسلامية', sky: 'سماء مرصّعة', arches: 'أقواس', none: 'بلا زخرفة' };
  const VFX = { word: 'كلمة كلمة', line: 'سطراً سطراً', karaoke: 'تلوين مع التلاوة', whole: 'الآية كاملة', scroll: 'شريط متحرك' };
  const VFONT = { naskh: 'أميري', scheh: 'شهرزاد', noto: 'نسخ حديث', lateef: 'لطيف', mushaf: 'خط المصحف' };
  const VFAM = { naskh: ['AmiriQ', 1], scheh: ['ScheherazadeQ', 1.05], noto: ['NotoNaskhQ', 0.92], lateef: ['LateefQ', 1.28] };
  const VWA = { rise: 'صعود خفيف', fade: 'تلاشٍ', zoom: 'تكبير', drop: 'نزول', type: 'كتابة', sew: 'خطّ بالقلم', none: 'فوري' };
  const VCRAFT = { none: 'بلا', kiswa: 'تطريز على الكسوة', scroll: 'مخطوطة ملفوفة', letter: 'رسالة مختومة' };
  const VBRPOS = { bl: 'أسفل اليسار', br: 'أسفل اليمين', tl: 'أعلى اليسار', tr: 'أعلى اليمين', bc: 'أسفل الوسط' };
  const VBOX = { none: 'بلا', band: 'شريط عرضي', dark: 'صندوق داكن', light: 'صندوق فاتح', glass: 'زجاجي' };
  const VFRAME = { classic: 'خطان', corners: 'زخرفة الأركان', arch: 'قوس محراب', mushaf: 'إطار المصحف', minimal: 'بلا إطار', glass: 'بطاقة زجاجية', cinema: 'سينمائي' };
  const VNUM = { auto: 'تلقائي', same: 'مثل النص', gold: 'ذهبي', green: 'أخضر فاتح', white: 'أبيض' };
  const VWAVE = { none: 'بلا', bars: 'أعمدة', line: 'خط متموّج' };
  const VQ = { 720: 'عادية ٧٢٠', 1080: 'عالية ١٠٨٠' };
  const VMODE = { auto: 'تلقائي (المخرج)', text: 'نص الآيات', mushaf: 'صفحة المصحف', sent: 'الجمل المرقّمة', evo: 'الرمز المتطوّر', list: 'القائمة المرقّمة', circle: 'الدائرة', cols: 'العمودان', qa: 'السؤال والجواب' };
  const TPLM = ['sent', 'evo', 'list', 'circle', 'cols', 'qa'];
  const VPAL = { auto: 'تلقائي', night: 'ليلي ذهبي', paper: 'ورقي كريمي', earth: 'طبيعي ترابي', ramadan: 'رمضاني', eid: 'العيد' };
  const VPOS = { top: 'أعلى الشاشة', center: 'وسط الشاشة', bottom: 'أسفل الشاشة (لوحة)' };
  const VGRP = { auto: 'تُجمع في شاشة واحدة', one: 'آية في كل شاشة' };
  const VSUB = { none: 'بلا', tafsir: 'تفسير مختصر', en: 'ترجمة إنجليزية' };
  const VTR = { fade: 'تلاشٍ', slide: 'انزلاق', rise: 'صعود', zoom: 'تكبير', blur: 'تمويه', none: 'بلا' };
  const VAR = { v: ['طولي ٩:١٦', 720, 1280], sq: ['مربع', 720, 720], h: ['عرضي ١٦:٩', 1280, 720] };
  const VDEF = { th: 'green', pat: 'lattice', fx: 'word', src: 'theme', dim: 35, dc: 'black', tc: 'auto', grad: true, shadow: true, blur: false, mode: 'text', pos: 'center', grp: 'auto', sub: 'none', tr: 'fade', ar: 'v', fz: 100, font: 'naskh', gold: false, outline: false, box: 'none', frame: 'classic', scene: 'auto', smot: 'mid', slink: 'full', pal: 'auto', hookOn: false, hook: '', occ: true, sdim: true, smorph: true, numc: 'auto', wave: 'none', sig: '', q: '720', wa: 'rise', tcol: '', shs: -1, shc: '#000000', boxo: 45, ty: 0, lhs: 100, brandOn: true, craft: 'none' };
  let vOpt = Object.assign({}, VDEF, store.get('vidOpts', {}));
  // أُزيلت الرسوم المتحركة والمشاهد المرسومة: من كان يستعملها يعود إلى القالب والمخرج
  if (vOpt.src === 'scene' || vOpt.src === 'cartoon') vOpt.src = 'theme';
  if (vOpt.mode === 'cartoon' || vOpt.mode === 'scene') vOpt.mode = 'auto';
  if (vOpt.look) delete vOpt.look;
  // هوية المستخدم: تُحفظ وحدها وتُطبَّق على كل فيديو
  const vBrand = Object.assign({ name: vOpt.sig || '', logo: '', col: false, fg: '#fff8e6', ac: '#f1d98b', corner: 'bl', size: 100 }, store.get('vidBrand', {}));
  const saveBrand = () => store.set('vidBrand', vBrand);
  // خلفية لكل آية (من صفحة «فيديو من آية»): «سورة:آية» → { kind, el, url }
  const vAyBg = new Map();
  if (!vOpt.dir1) { vOpt.mode = 'auto'; vOpt.pal = 'auto'; vOpt.dir1 = true; store.set('vidOpts', vOpt); } // المخرج التلقائي هو الافتراضي
  // خلفية من الجهاز (صورة أو فيديو) مع طبقة تعتيم
  const VDC = { black: ['أسود', '#000000'], green: ['أخضر', '#0b3a2c'], brown: ['بني', '#3b2414'], navy: ['كحلي', '#0f1c38'], white: ['أبيض', '#ffffff'] };
  const VTC = { auto: ['تلقائي', ''], white: ['أبيض', '#fff8e6'], gold: ['ذهبي', '#f1d98b'], black: ['أسود', '#141414'] };
  let vMedia = null, vMediaKind = '', vMediaUrl = '', vMediaLum = 0.5;
  const mW = (m) => m.videoWidth || m.naturalWidth || m.width, mH = (m) => m.videoHeight || m.naturalHeight || m.height;
  function drawCover(x, m, W, H, blur) {
    const sw = mW(m), sh = mH(m); if (!sw || !sh) return;
    const k = Math.max(W / sw, H / sh) * (blur ? 1.08 : 1), dw = sw * k, dh = sh * k;
    x.save(); if (blur) x.filter = 'blur(10px)';
    x.drawImage(m, (W - dw) / 2, (H - dh) / 2, dw, dh); x.restore();
  }
  const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  function drawDim(x, W, H) {
    const a = vOpt.dim / 100, c = (VDC[vOpt.dc] || VDC.black)[1];
    if (!a) return;
    if (vOpt.grad) {
      const g = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, H * 0.62);
      g.addColorStop(0, rgba(c, Math.min(1, a * 1.3))); g.addColorStop(0.55, rgba(c, a)); g.addColorStop(1, rgba(c, a * 0.35));
      x.fillStyle = g;
    } else x.fillStyle = rgba(c, a);
    x.fillRect(0, 0, W, H);
  }
  // إضاءة وسط الخلفية (حيث النص) بعد التعتيم، لاختيار لون النص تلقائياً
  function lumOf(m) {
    try {
      const c = document.createElement('canvas'); c.width = 36; c.height = 64; const x = c.getContext('2d', { willReadFrequently: true });
      drawCover(x, m, 36, 64, false); const d = x.getImageData(6, 18, 24, 28).data; let L = 0;
      for (let i = 0; i < d.length; i += 4) L += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
      return L / (d.length / 4);
    } catch { return 0.5; }
  }
  function mediaColors() {
    let fg = (VTC[vOpt.tc] || VTC.auto)[1];
    if (!fg) {
      const a = Math.min(1, (vOpt.dim / 100) * (vOpt.grad ? 1.3 : 1)), oc = vOpt.dc === 'white' ? 1 : 0.05;
      fg = vMediaLum * (1 - a) + oc * a > 0.46 ? '#141414' : '#fff8e6';
    }
    const dark = fg === '#141414';
    return { fg, ac: dark ? '#14533f' : '#f1d98b', bd: dark ? '#8a6d1f' : '#d9b25a', sh: dark ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.85)', g: ['#000', '#000'] };
  }
  function mediaPreview() {
    const cv = $('#vidMPrev'); if (!cv || !vMedia) return;
    const x = cv.getContext('2d'), W = cv.width, H = cv.height, c = mediaColors();
    x.clearRect(0, 0, W, H); drawCover(x, vMedia, W, H, vOpt.blur); drawDim(x, W, H);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
    if (vOpt.shadow) { x.shadowColor = c.sh; x.shadowBlur = 6; }
    x.fillStyle = c.ac; x.font = '12px AmiriQ, serif'; x.fillText('سورة الشرح — الآية ٦', W / 2, 56);
    x.fillStyle = c.fg; x.font = '20px AmiriQ, "Noto Naskh Arabic", serif'; x.fillText('إِنَّ مَعَ الْعُسْرِ', W / 2, H / 2 - 16); x.fillText('يُسْرًا', W / 2, H / 2 + 18);
    x.shadowBlur = 0; x.strokeStyle = c.bd; x.lineWidth = 1.5; x.strokeRect(8, 8, W - 16, H - 16);
  }
  function mediaUi() {
    const med = (vOpt.src === 'image' || vOpt.src === 'video') && vMedia, scn = false;
    $$('#vidSrc button').forEach((b) => b.classList.toggle('on', b.dataset.vs === (scn ? 'scene' : med ? vOpt.src : 'theme')));
    $('#vidThemeBox').classList.toggle('hidden', !!med); $('#vidMediaBox').classList.toggle('hidden', !med);
    tplUi();
    if (!med) return;
    $('#vidDim').value = vOpt.dim; $('#vidDimV').textContent = AR(vOpt.dim);
    $('#vidDc').innerHTML = Object.entries(VDC).map(([k, [n, c]]) => `<button type="button" class="vdot${k === vOpt.dc ? ' on' : ''}" data-dc="${k}" title="${n}" style="background:${c}"></button>`).join('');
    $('#vidTc').innerHTML = Object.entries(VTC).map(([k, [n]]) => `<button type="button" class="vchip${k === vOpt.tc ? ' on' : ''}" data-tc="${k}">${n}</button>`).join('');
    $('#vidGrad').checked = vOpt.grad; $('#vidShadow').checked = vOpt.shadow; $('#vidBlur').checked = vOpt.blur;
    mediaPreview();
  }
  function clearMedia() { if (vMedia && vMediaKind === 'video') { vMedia.pause(); vMedia.removeAttribute('src'); vMedia.load(); } if (vMediaUrl) URL.revokeObjectURL(vMediaUrl); vMedia = null; vMediaKind = ''; vMediaUrl = ''; }
  /* فتح صورة من الجهاز بأكثر من طريقة، مع تصغيرها إلى ١٩٢٠ بكسل لتخفيف الذاكرة،
     وتحويل صور HEIC (صيغة بعض الهواتف) إلى JPG عبر نظام أندرويد لأن المتصفح لا يفتحها */
  const MAXPX = 1920;
  function shrink(src, w, h) {
    const k = Math.min(1, MAXPX / Math.max(w, h)); if (k >= 1 && !(src instanceof ImageBitmap)) return src;
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); if (src.close) src.close(); return c;
  }
  async function isHeif(file) {
    if (/hei[cf]/i.test(file.type) || /\.(heic|heif)$/i.test(file.name || '')) return true;
    try { const b = new Uint8Array(await file.slice(4, 12).arrayBuffer()); const t = String.fromCharCode(...b); return /^ftyp(heic|heix|hevc|hevx|mif1|msf1)/.test(t); } catch { return false; }
  }
  /* في الهاتف: يحوّل نظام أندرويد صورة HEIC إلى JPG (أندرويد 9 فما فوق) */
  async function nativeHeic(file) {
    const PW = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Power;
    if (!PW || !PW.toJpeg) return null;
    const b64 = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = rej; fr.readAsDataURL(file); });
    const r = await PW.toJpeg({ b64, max: MAXPX });
    const bin = atob(r.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return new Blob([u8], { type: 'image/jpeg' });
  }
  async function decodeImageFile(file, depth) {
    if (!file || !file.size) throw new Error('الملف فارغ؛ إن كانت الصورة في التخزين السحابي فنزّلها إلى الهاتف أولاً');
    try { const bmp = await createImageBitmap(file); return shrink(bmp, bmp.width, bmp.height); } catch {}
    try {
      const u = URL.createObjectURL(file), im = new Image();
      await new Promise((res, rej) => { im.onload = res; im.onerror = rej; im.src = u; });
      URL.revokeObjectURL(u); return shrink(im, im.naturalWidth, im.naturalHeight);
    } catch {}
    if (!depth && await isHeif(file)) {
      $('#vidSt').textContent = 'الصورة بصيغة HEIC، جارٍ تحويلها…';
      let out = null; try { out = await nativeHeic(file); } catch {}
      if (out) return decodeImageFile(out, 1);
      throw new Error('الصورة بصيغة HEIC ولا يمكن فتحها هنا؛ اختر صورة JPG أو PNG، أو غيّر إعداد الكاميرا إلى «الأكثر توافقاً»');
    }
    throw new Error('صيغة الصورة غير مدعومة؛ اختر صورة JPG أو PNG');
  }
  async function loadMedia(file, kind) {
    const st = (t) => { $('#vidSt').textContent = t; };
    clearMedia();
    const url = URL.createObjectURL(file);
    try {
      if (kind === 'image') {
        st('جارٍ تجهيز الصورة…');
        const im = await decodeImageFile(file);
        vMedia = im; vMediaLum = lumOf(im);
      } else {
        st('جارٍ تجهيز الفيديو…');
        const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
        await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error('صيغة الفيديو غير مدعومة')); setTimeout(() => rej(new Error('تعذّر فتح الفيديو')), 20000); });
        // متوسط الإضاءة من عدة لحظات في الفيديو
        const seek = (t) => new Promise((res) => { v.onseeked = res; v.currentTime = t; setTimeout(res, 1500); });
        let L = 0, n = 0; for (const f of [0.1, 0.35, 0.6, 0.85]) { await seek(v.duration * f || 0); L += lumOf(v); n++; }
        await seek(0); vMedia = v; vMediaLum = L / n;
      }
      vMediaKind = kind; vMediaUrl = url; vOpt.src = kind; if (TPLM.includes(vOpt.mode)) vOpt.mode = 'auto'; if (TPLM.includes(vDirMode)) vDirMode = 'text'; store.set('vidOpts', vOpt); dirHintKey = ''; if (vOpt.mode === 'auto') dirHint();
      st(kind === 'video' ? 'اختير الفيديو. يُكتم صوته في الفيديو النهائي، ويُكرَّر إن كان أقصر من التلاوة.' : 'اختيرت الصورة. اضبط التعتيم ولون النص حتى يتضح النص.');
    } catch (e) { URL.revokeObjectURL(url); vOpt.src = 'theme'; st('تعذّر فتح الملف: ' + ((e && e.message) || 'صيغة غير مدعومة')); }
    mediaUi(); liveSoon(0);
  }
  function vOptsUi() {
    const chip = (k, v, cur, attr) => `<button type="button" class="vchip${k === cur ? ' on' : ''}" ${attr}="${k}">${v}</button>`;
    $('#vidTheme').innerHTML = Object.entries(VTH).map(([k, t]) => `<button type="button" class="vsw${k === vOpt.th ? ' on' : ''}" data-vt="${k}" title="${t.n}"><i style="background:linear-gradient(160deg,${t.g.join(',')});color:${t.fg};border-color:${t.bd}">ب</i><span>${t.n}</span></button>`).join('');
    $('#vidPat').innerHTML = Object.entries(VPAT).map(([k, v]) => chip(k, v, vOpt.pat, 'data-vp')).join('');
    [['#vidFx', VFX, 'fx', 'data-vf'], ['#vidMode', VMODE, 'mode', 'data-vm'], ['#vidPal', VPAL, 'pal', 'data-vpl'], ['#vidPos', VPOS, 'pos', 'data-vpo'], ['#vidGrp', VGRP, 'grp', 'data-vg'], ['#vidSub', VSUB, 'sub', 'data-vsb'], ['#vidTr', VTR, 'tr', 'data-vtr'],
      ['#vidFont', VFONT, 'font', 'data-vfn'], ['#vidWa', VWA, 'wa', 'data-vwa'], ['#vidBox', VBOX, 'box', 'data-vbx'], ['#vidFrame', VFRAME, 'frame', 'data-vfr'], ['#vidNum', VNUM, 'numc', 'data-vnm'], ['#vidWave', VWAVE, 'wave', 'data-vwv'], ['#vidQ', VQ, 'q', 'data-vq'], ['#vidCraft', VCRAFT, 'craft', 'data-vcr']]
      .forEach(([box, M, key, attr]) => { $(box).innerHTML = Object.entries(M).map(([k, v]) => chip(k, v, vOpt[key], attr)).join(''); });
    $('#vidAr').innerHTML = Object.entries(VAR).map(([k, v]) => chip(k, v[0], vOpt.ar, 'data-var')).join('');
    $('#vidTextBox').classList.toggle('hidden', vOpt.mode === 'mushaf');
    $('#vidFz').value = vOpt.fz || 100; $('#vidFzV').textContent = AR(vOpt.fz || 100);
    $('#vidGold').checked = !!vOpt.gold; $('#vidOutline').checked = !!vOpt.outline;
    textCtlUi(); brandUi();
  }
  function textCtlUi() {
    $('#vidTcol').value = vOpt.tcol || '#fff8e6'; $('#vidTcolX').classList.toggle('on', !vOpt.tcol);
    const sh = vOpt.shs >= 0 ? vOpt.shs : 14; $('#vidShs').value = sh; $('#vidShsV').textContent = sh ? AR(sh) : 'بلا'; $('#vidShc').value = vOpt.shc || '#000000';
    $('#vidBoxo').value = vOpt.boxo || 45; $('#vidBoxoV').textContent = AR(vOpt.boxo || 45); $('#vidBoxoSec').classList.toggle('hidden', !vOpt.box || vOpt.box === 'none');
    $('#vidTy').value = vOpt.ty || 0; $('#vidTyV').textContent = !vOpt.ty ? 'في مكانه' : (vOpt.ty < 0 ? 'أعلى ' : 'أسفل ') + AR(Math.abs(vOpt.ty)) + '٪';
    $('#vidLh').value = vOpt.lhs || 100; $('#vidLhV').textContent = AR(vOpt.lhs || 100);
    $('#vidWaSec').classList.toggle('hidden', vOpt.fx !== 'word');
  }
  function brandUi() {
    $('#vidBrandOn').checked = vOpt.brandOn !== false; $('#vidBrandBox').classList.toggle('vdim', vOpt.brandOn === false);
    $('#vidSig').value = vBrand.name || '';
    $('#vidLogoImg').classList.toggle('hidden', !vBrand.logo); if (vBrand.logo) $('#vidLogoImg').src = vBrand.logo; $('#vidLogoX').classList.toggle('hidden', !vBrand.logo);
    $('#vidLogoBtn').textContent = vBrand.logo ? 'تغيير الشعار' : 'شعار من جهازك';
    $('#vidBrCol').checked = !!vBrand.col; $('#vidBrFg').value = vBrand.fg; $('#vidBrAc').value = vBrand.ac;
    $('#vidBrPos').innerHTML = Object.entries(VBRPOS).map(([k, v]) => `<button type="button" class="vchip${k === vBrand.corner ? ' on' : ''}" data-vbp="${k}">${v}</button>`).join('');
    $('#vidBrSz').value = vBrand.size || 100; $('#vidBrSzV').textContent = AR(vBrand.size || 100);
  }
  // رسم الزخرفة على الخلفية
  function drawPattern(x, W, H, th, pat, t) {
    x.save(); x.strokeStyle = th.bd; x.fillStyle = th.bd;
    if (pat === 'lattice') {
      x.globalAlpha = 0.07; x.lineWidth = 1;
      for (let k = -H; k < W; k += 36) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + H, H); x.stroke(); x.beginPath(); x.moveTo(k + H, 0); x.lineTo(k, H); x.stroke(); }
    } else if (pat === 'stars') {
      x.globalAlpha = 0.1; x.lineWidth = 1.5;
      const st = (cx, cy, r) => { for (const rot of [0, Math.PI / 4]) { x.beginPath(); for (let i = 0; i < 4; i++) { const a = rot + i * Math.PI / 2 + Math.PI / 4; const px = cx + r * Math.cos(a), py = cy + r * Math.sin(a); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.closePath(); x.stroke(); } x.beginPath(); x.arc(cx, cy, r * 0.35, 0, 7); x.stroke(); };
      for (let yy = 0, row = 0; yy < H + 90; yy += 90, row++) for (let xx = row % 2 ? 45 : 0; xx < W + 90; xx += 90) st(xx, yy, 30);
    } else if (pat === 'sky') {
      let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 140; i++) { const px = rnd() * W, py = rnd() * H, r = rnd() * 2.2 + 0.4, ph = rnd() * 6; x.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2 + ph)); x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
      x.save(); x.beginPath(); x.rect(0, 0, W, H); x.arc(W - 102, 118, 37, 0, 7); x.clip('evenodd'); x.globalAlpha = 0.22; x.beginPath(); x.arc(W - 118, 128, 40, 0, 7); x.fill(); x.restore();
    } else if (pat === 'arches') {
      x.globalAlpha = 0.14; x.lineWidth = 2;
      const arch = (cx, by, w, h) => { x.beginPath(); x.moveTo(cx - w / 2, by); x.lineTo(cx - w / 2, by - h * 0.55); x.quadraticCurveTo(cx - w / 2, by - h, cx, by - h * 1.08); x.quadraticCurveTo(cx + w / 2, by - h, cx + w / 2, by - h * 0.55); x.lineTo(cx + w / 2, by); x.stroke(); };
      for (let i = 0; i < 6; i++) arch(60 + i * 120, H - 40, 96, 210);
      x.globalAlpha = 0.1; arch(W / 2, H - 40, 560, 1100);
    }
    x.restore();
  }
  let vBlob = null, vName = '', vBusy = false, vList = [];
  const MAXV = 30;
  const nAyat = (s) => C.surahs[s - 1].pages.length;
  function vidTitle() {
    const f = vList[0], l = vList[vList.length - 1];
    if (vList.length === 1) return `فيديو الآية — سورة ${sName(f[0])} ${AR(f[1])}`;
    if (f[0] === l[0]) return `فيديو الآيات — سورة ${sName(f[0])} ${AR(f[1])}–${AR(l[1])}`;
    return `فيديو الآيات — ${sName(f[0])} ${AR(f[1])} إلى ${sName(l[0])} ${AR(l[1])}`;
  }
  /* الآيات: مقطع أو أكثر، ويمكن أن تكون من سور مختلفة (حتى MAXV آية) */
  let vRanges = [];
  function rangesToList() { vList = []; for (const r of vRanges) for (let a = r.a1; a <= r.a2 && vList.length < MAXV; a++) vList.push([r.s, a]); }
  const optN = (lo, hi, v) => Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => `<option value="${lo + i}"${lo + i === v ? ' selected' : ''}>${AR(lo + i)}</option>`).join('');
  function rangesUi() {
    rangesToList(); if (!vDirLock) { vShotOv = {}; vDirMode = null; }
    if (vOpt.mode === 'auto') setTimeout(dirHint, 0);
    $('#vidRanges').innerHTML = vRanges.map((r, i) => `<div class="vr-row" data-i="${i}"><b>${sName(r.s)}</b><label>من <select data-k="a1">${optN(1, nAyat(r.s), r.a1)}</select></label><label>إلى <select data-k="a2">${optN(r.a1, Math.min(nAyat(r.s), r.a1 + MAXV - 1), r.a2)}</select></label>${vRanges.length > 1 ? `<button type="button" class="vr-del" data-del="${i}" aria-label="حذف">✕</button>` : ''}</div>`).join('');
    const total = vRanges.reduce((t, r) => t + r.a2 - r.a1 + 1, 0);
    $('#vidRangeN').textContent = `${AR(vList.length)} ${vList.length === 1 ? 'آية' : 'آيات'}` + (total > MAXV ? ` (الحد الأعلى ${AR(MAXV)} آية)` : '');
    $('#vidTitle').textContent = vidTitle();
  }
  $('#vidRanges').addEventListener('change', (e) => {
    const sel = e.target.closest('select[data-k]'); if (!sel || vBusy) return;
    const r = vRanges[+sel.closest('[data-i]').dataset.i]; r[sel.dataset.k] = +sel.value;
    if (r.a2 < r.a1) r.a2 = r.a1; if (r.a2 > r.a1 + MAXV - 1) r.a2 = r.a1 + MAXV - 1;
    rangesUi();
  });
  $('#vidRanges').addEventListener('click', (e) => { const b = e.target.closest('[data-del]'); if (!b || vBusy) return; vRanges.splice(+b.dataset.del, 1); rangesUi(); });
  const addFill = () => { const s = +$('#vidAddS').value, n = nAyat(s), a1 = Math.min(+$('#vidAddA1').value || 1, n); $('#vidAddA1').innerHTML = optN(1, n, a1); $('#vidAddA2').innerHTML = optN(a1, Math.min(n, a1 + MAXV - 1), a1); };
  $('#vidAdd').onclick = () => {
    const box = $('#vidAddBox'); box.classList.toggle('hidden');
    if (!box.classList.contains('hidden') && !$('#vidAddS').options.length) { $('#vidAddS').innerHTML = C.surahs.map((x, i) => `<option value="${i + 1}">${AR(i + 1)}. ${x.name}</option>`).join(''); addFill(); }
  };
  $('#vidAddS').onchange = () => { $('#vidAddA1').value = 1; addFill(); };
  $('#vidAddA1').onchange = addFill;
  $('#vidAddOk').onclick = () => {
    if (vBusy) return;
    vRanges.push({ s: +$('#vidAddS').value, a1: +$('#vidAddA1').value, a2: +$('#vidAddA2').value });
    $('#vidAddBox').classList.add('hidden'); rangesUi();
  };
  // list: قائمة [سورة، آية] اختيارية (من التحديد بالسحب)
  /* اقتراح آيات للفيديو: آية اليوم، ومناسبة اليوم (رمضان، العيد، الجمعة)، وآيات لحال المستخدم */
  const SUG_OCC = { ramadan: ['آيات رمضان', [[2, 183, 185], [2, 186], [97, 1, 5]]], eid: ['آيات العيد', [[2, 185], [5, 3], [22, 36, 37], [108, 1, 3], [10, 58]]] };
  let sugCur = null;
  // العنوان الافتتاحي يُملأ من الحالة المختارة، ما لم يكتب المستخدم عنواناً بنفسه
  function sugHook(q) { if (!q) return; if (!vOpt.hook || vOpt.hookAuto) { vOpt.hook = q; vOpt.hookAuto = true; store.set('vidOpts', vOpt); const h = document.getElementById('vidHook'); if (h) h.value = q; } }
  function sugGroups() {
    const g = [];
    if (window.dailyAyah) { const [s, a] = window.dailyAyah(); g.push(['today', 'آية اليوم', 'آية اليوم', [[s, a]]]); }
    const oc = window.QTpl && window.QTpl.occasion(); if (oc) g.push(['occ', SUG_OCC[oc][0], SUG_OCC[oc][0], SUG_OCC[oc][1]]);
    if (new Date().getDay() === 5) g.push(['fri', 'يوم الجمعة', 'من هدي يوم الجمعة', [[62, 9, 10], [18, 1, 10]]]);
    for (const m of MOODS) g.push([m[0], m[1], m[3], m[4], m[2]]);
    return g;
  }
  async function sugUi() {
    const box = $('#vidSug'), G = sugGroups();
    box.innerHTML = `<div class="vsug-chips">${G.map(([k, n, , , c]) => `<button type="button" class="vchip${sugCur === k ? ' on' : ''}" data-sg="${k}"${c ? ` style="--mc:${c}"` : ''}>${n}</button>`).join('')}</div><div class="vsug-list" id="vidSugList"></div>`;
    const cur = G.find((z) => z[0] === sugCur); if (!cur) return;
    const L = $('#vidSugList');
    L.innerHTML = `<p class="vsc-hint">﴿${cur[2]}﴾ — اختر آية لتصنع منها الفيديو:</p>` + cur[3].map(([s, a, b]) => `<button type="button" class="vsug-it" data-s="${s}" data-a="${a}" data-b="${b || a}"><span class="tx">…</span><span class="rf">${ref(s, a, b)}</span></button>`).join('');
    for (const el of L.querySelectorAll('.vsug-it')) { try { const t = (await getAyah(+el.dataset.s, +el.dataset.a)).plain; el.querySelector('.tx').textContent = t.length > 90 ? t.slice(0, 88) + '…' : t; } catch { el.querySelector('.tx').textContent = ''; } }
  }
  $('#vidSugBtn').onclick = () => { const b = $('#vidSug'); b.classList.toggle('hidden'); if (!b.classList.contains('hidden')) sugUi(); };
  $('#vidSug').addEventListener('click', (e) => {
    const c = e.target.closest('[data-sg]'); if (c) { sugCur = sugCur === c.dataset.sg ? null : c.dataset.sg; sugUi(); return; }
    const it = e.target.closest('.vsug-it'); if (!it || vBusy) return;
    const s = +it.dataset.s, a = +it.dataset.a, b = +it.dataset.b, G = sugGroups().find((z) => z[0] === sugCur);
    vRanges = [{ s, a1: a, a2: b }]; rangesUi(); sugHook(G ? G[2] : '');
    $('#vidSug').classList.add('hidden'); toast(`اخترت ${ref(s, a, b)}`);
  });
  function openVideo(s, a, list) {
    vRanges = [];
    const L = Array.isArray(list) && list.length ? list : [[s, a]];
    for (const [ss, aa] of L) { const r = vRanges[vRanges.length - 1]; if (r && r.s === ss && r.a2 === aa - 1) r.a2 = aa; else vRanges.push({ s: ss, a1: aa, a2: aa }); }
    $('#vidOverlay').classList.remove('hidden');
    $('#vidAddBox').classList.add('hidden');
    rangesUi();
    vOptsUi(); mediaUi();
    $('#vidRec').innerHTML = recOptions();
    $('#vidOut').innerHTML = ''; $('#vidSave').classList.add('hidden'); $('#vidShare').classList.add('hidden'); $('#vidCover').classList.add('hidden');
    $('#vidSt').textContent = 'اختر الآيات والقارئ والنمط، ثم «معاينة» أو «إنشاء الفيديو».';
    liveJob = null; liveSoon(60);
    vBlob = null;
  }
  window.openAyahVideo = openVideo;

  /* ================= صفحة «فيديو من آية» =================
     ١) اختيار الآيات (أو اقتراح لليوم وللحالة) ٢) سيناريو يكتبه المخرج ويمكن تعديل كل لقطة ٣) معاينة وإنشاء */
  const vm = { s: 1, a1: 1, a2: 7, mode: null, ov: {}, sg: null };
  const ayBgOf = (s0, a0) => vAyBg.get(s0 + ':' + a0);
  const vmList = () => { const out = []; for (let a = vm.a1; a <= vm.a2 && out.length < MAXV; a++) out.push([vm.s, a]); return out; };
  function renderVidMaker() {
    const root = $('#vmRoot'), n = C.surahs[vm.s - 1].pages.length;
    vm.a1 = Math.min(vm.a1, n); vm.a2 = Math.max(vm.a1, Math.min(vm.a2, n, vm.a1 + MAXV - 1));
    const G = sugGroups();
    root.innerHTML = `<div class="ex-head"><h2>${ic('video')} فيديو من آية</h2><span class="sub">اختر الآيات وطريقة عرضها وخلفية كل آية، ثم أنشئ الفيديو بتصميمك.</span></div>
      <div class="vm-step"><div class="vm-n">١</div><div class="vm-b"><b>اختر الآيات</b>
        <div class="vm-pick"><label>السورة <select id="vmS">${C.surahs.map((x) => `<option value="${x.n}"${x.n === vm.s ? ' selected' : ''}>${AR(x.n)}. ${x.name}</option>`).join('')}</select></label>
        <label>من <select id="vmA1">${optN(1, n, vm.a1)}</select></label><label>إلى <select id="vmA2">${optN(vm.a1, Math.min(n, vm.a1 + MAXV - 1), vm.a2)}</select></label></div>
        <div class="vm-or">أو خذ اقتراحاً:</div>
        <div class="vsug-chips">${G.map(([k, nm, , , c]) => `<button type="button" class="vchip${vm.sg === k ? ' on' : ''}" data-vsg="${k}"${c ? ` style="--mc:${c}"` : ''}>${nm}</button>`).join('')}</div>
        <div class="vsug-list" id="vmSug"></div></div></div>
      <div class="vm-step"><div class="vm-n">٢</div><div class="vm-b"><b>طريقة العرض والخلفيات</b><div id="vmScript"><span class="status">المخرج يقرأ الآيات…</span></div></div></div>
      <div class="vm-step"><div class="vm-n">٣</div><div class="vm-b"><b>المعاينة والإنشاء</b><p class="vsc-hint">تفتح نافذة الفيديو بهذا السيناريو؛ اختر القارئ ثم «معاينة» أو «إنشاء الفيديو».</p>
        <button class="primary vm-go" id="vmGo">${ic('video')} معاينة وإنشاء الفيديو</button></div></div>`;
    vmSugList(); vmScript();
  }
  async function vmSugList() {
    const box = $('#vmSug'), cur = sugGroups().find((z) => z[0] === vm.sg); if (!box) return;
    if (!cur) { box.innerHTML = ''; return; }
    box.innerHTML = `<p class="vsc-hint">﴿${cur[2]}﴾</p>` + cur[3].map(([s, a, b]) => `<button type="button" class="vsug-it" data-s="${s}" data-a="${a}" data-b="${b || a}"><span class="tx">…</span><span class="rf">${ref(s, a, b)}</span></button>`).join('');
    for (const el of box.querySelectorAll('.vsug-it')) { try { const t = (await getAyah(+el.dataset.s, +el.dataset.a)).plain; el.querySelector('.tx').textContent = t.length > 90 ? t.slice(0, 88) + '…' : t; } catch {} }
  }
  const esc2 = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let vmTok = 0;
  async function vmScript() {
    const box = $('#vmScript'); if (!box) return; const tok = ++vmTok;
    let d; try { d = await directFor(vmList()); } catch { box.innerHTML = '<span class="status">تعذّر قراءة الآيات.</span>'; return; }
    if (tok !== vmTok) return;
    const QS = window.QScenes, QT = window.QTpl, m = vm.mode || d.mode;
    const opts = [['', `تلقائي — ${QT.MODE_NAME[d.mode]}`], ...Object.entries(QT.MODE_NAME).map(([k, v]) => [k, v])];
    let h = `<div class="vm-mode"><label>طريقة العرض <select id="vmMode">${opts.map(([k, v]) => `<option value="${k}"${(vm.mode || '') === k ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
      <p class="vsc-hint">${vm.mode ? 'اخترتَ طريقة العرض بنفسك.' : 'سبب الاختيار: ' + esc2(d.why)}</p></div>`;
    const A = d.ana, row = (n, txt, extra) => `<div class="vm-row"><div class="vm-rn">${AR(n)}</div><div class="vm-rt">${txt}</div>${extra || ''}</div>`;
    if (m === 'evo') {
      const st = QT.stagesOf(d.segs, QS);
      h += st.map((z, k) => row(k + 1, `<span class="q">${esc2(z.tk ? z.tk.t : z.label)}</span> <small>${esc2(z.gloss || '')}</small>`)).join('') || '<span class="status">لا توجد مراحل واضحة؛ سيظهر رمز هادئ.</span>';
    } else if (m === 'list') h += A.listItems.map((it, k) => row(k + 1, `<span class="q">${esc2(it.toks.map((t) => t.t).join(' '))}</span>`)).join('');
    else if (m === 'circle') h += A.names.length ? A.names.map((z, k) => row(k + 1, `<span class="q">${z.n[1]}</span> <small>${z.n[2]}</small>`)).join('') : '<span class="status">لا توجد أسماء حسنى في هذه الآيات؛ ستُعرض جملاً مرقّمة.</span>';
    else if (m === 'cols') h += A.cols ? (A.cols.kind === 'fatiha' ? A.cols.rows.map((r, k) => row(k + 1, `<span class="q">${esc2(r.r.map((t) => t.t).join(' '))}</span> ← <small>${r.l}</small>`)).join('') : `<p>${esc2(A.cols.titles[0])} ↔ ${esc2(A.cols.titles[1])}</p>` + A.cols.items.map((it, k) => row(k + 1, `<span class="q">${esc2(it.toks.map((t) => t.t).join(' '))}</span> <small>${it.side ? A.cols.titles[1] : A.cols.titles[0]}</small>`)).join('')) : '<span class="status">لا يوجد فريقان متقابلان؛ ستُعرض قائمة مرقّمة.</span>';
    else if (m === 'qa') h += A.qa ? A.qa.map((p, k) => row(k + 1, `<span class="q">س: ${esc2(p.q.toks.map((t) => t.t).join(' '))}</span>${p.a.length ? `<br><small>ج: ${esc2(p.a.map((z) => z.toks.map((t) => t.t).join(' ')).join(' '))}</small>` : ''}`)).join('') : '<span class="status">لا يوجد سؤال؛ ستُعرض جملاً مرقّمة.</span>';
    else h += A.sents.map((z, k) => row(k + 1, `<span class="q">${esc2(z.toks.map((t) => t.t).join(' '))}</span>`)).join('');
    // خلفية لكل آية: صورة أو مقطع من جهازك، والآية بلا خلفية تأخذ خلفية ما قبلها
    const L = vmList();
    h += `<div class="vm-bgs-h"><b>خلفية لكل آية</b><p class="vsc-hint">اختر صورة أو مقطعاً من جهازك لأي آية؛ والآية التي لا تختار لها شيئاً تبقى على خلفية ما قبلها. عند اختيار خلفيات تُعرض الآيات نصّاً فوقها.</p></div><div class="vm-bgs">`;
    let prev = null;
    for (const [s0, a0] of L) {
      const k = s0 + ':' + a0, b = vAyBg.get(k); let txt = ''; try { txt = (await getAyah(s0, a0)).plain; } catch {}
      if (tok !== vmTok) return;
      const th = b ? (b.kind === 'video' ? `<video src="${b.url}" muted playsinline></video>` : `<img src="${b.url}" alt="">`) : '';
      h += `<div class="vm-bg" data-bk="${k}"><span class="vm-rn">${AR(a0)}</span><span class="q">${esc2(txt.length > 60 ? txt.slice(0, 58) + '…' : txt)}</span>${th}${!b && prev ? '<span class="inh">مثل ما قبلها</span>' : ''}
        <button type="button" class="vchip" data-bgk="image">صورة</button><button type="button" class="vchip" data-bgk="video">مقطع</button>${b ? '<button type="button" class="vchip" data-bgk="del">إزالة</button>' : ''}</div>`;
      if (b) prev = b;
    }
    h += '</div>';
    box.innerHTML = h;
  }
  // اختيار ملف خلفية لآية واحدة
  async function pickAyBg(k, kind) {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = kind === 'video' ? 'video/*' : 'image/*';
    inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return; const url = URL.createObjectURL(f);
      try {
        let el;
        if (kind === 'image') { const im = await decodeImageFile(f); el = im; }
        else { const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.src = url; await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error('صيغة الفيديو غير مدعومة')); setTimeout(() => rej(new Error('تعذّر فتح الفيديو')), 20000); }); el = v; }
        const old = vAyBg.get(k); if (old) { if (old.kind === 'video') old.el.pause(); URL.revokeObjectURL(old.url); }
        vAyBg.set(k, { kind, el, url }); vmScript();
      } catch (e) { URL.revokeObjectURL(url); toast('تعذّر فتح الملف: ' + ((e && e.message) || 'صيغة غير مدعومة')); }
    };
    inp.click();
  }
  $('#vmRoot').addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'vmS') { vm.s = +t.value; vm.a1 = 1; vm.a2 = Math.min(C.surahs[vm.s - 1].pages.length, 7); vm.ov = {}; renderVidMaker(); }
    else if (t.id === 'vmA1') { vm.a1 = +t.value; vm.a2 = Math.max(vm.a1, vm.a2); vm.ov = {}; renderVidMaker(); }
    else if (t.id === 'vmA2') { vm.a2 = +t.value; vm.ov = {}; vmScript(); }
    else if (t.id === 'vmMode') { vm.mode = t.value || null; vmScript(); }
    else if (t.dataset.shot != null) { vm.ov[+t.dataset.shot] = t.value; vmScript(); }
  });
  $('#vmRoot').addEventListener('click', (e) => {
    const bg = e.target.closest('[data-bgk]'); if (bg) { const k = bg.closest('[data-bk]').dataset.bk, kind = bg.dataset.bgk; if (kind === 'del') { const o = vAyBg.get(k); if (o) { if (o.kind === 'video') o.el.pause(); URL.revokeObjectURL(o.url); } vAyBg.delete(k); vmScript(); } else pickAyBg(k, kind); return; }
    const c = e.target.closest('[data-vsg]'); if (c) { vm.sg = vm.sg === c.dataset.vsg ? null : c.dataset.vsg; $$('#vmRoot [data-vsg]').forEach((b) => b.classList.toggle('on', b.dataset.vsg === vm.sg)); vmSugList(); return; }
    const it = e.target.closest('.vsug-it');
    if (it) { vm.s = +it.dataset.s; vm.a1 = +it.dataset.a; vm.a2 = +it.dataset.b; vm.ov = {}; const G = sugGroups().find((z) => z[0] === vm.sg); if (G) sugHook(G[2]); renderVidMaker(); $('#view-vidmaker').scrollTop = 9999; return; }
    if (e.target.closest('#vmGo')) {
      if (vOpt.mode !== 'auto') { vOpt.mode = 'auto'; store.set('vidOpts', vOpt); }
      const L = vmList(); vDirLock = true; vShotOv = {}; vDirMode = vm.mode || (L.some(([s0, a0]) => vAyBg.has(s0 + ':' + a0)) ? 'text' : null);
      try { openVideo(L[0][0], L[0][1], L); } finally { vDirLock = false; }
    }
  });
  document.addEventListener('viewshown', (e) => { if (e.detail === 'vidmaker') renderVidMaker(); });
  function b64ToBuf(b64) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
  // قصّ الصمت من أول التلاوة وآخرها حتى لا يحدث سكوت طويل بين الآيات
  function trimSilence(buf) {
    const sr = buf.sampleRate, n = buf.length, d = buf.getChannelData(0);
    let mx = 0; for (let i = 0; i < n; i += 8) { const v = Math.abs(d[i]); if (v > mx) mx = v; }
    const th = Math.max(0.006, mx * 0.03), win = Math.max(1, Math.round(sr * 0.012));
    const loud = (i) => { let e = 0; for (let j = i; j < Math.min(n, i + win); j += 2) e = Math.max(e, Math.abs(d[j])); return e >= th; };
    let a = 0; while (a < n && !loud(a)) a += win;
    let b = n; while (b > a && !loud(Math.max(0, b - win))) b -= win;
    a = Math.max(0, a - Math.round(sr * 0.05)); b = Math.min(n, b + Math.round(sr * 0.12));
    if (b - a < sr * 0.3) { a = 0; b = n; }
    return { a0: a, a1: b, dur: (b - a) / sr };
  }
  const stripH = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const ease = (p) => (p < 0 ? 0 : p > 1 ? 1 : p * p * (3 - 2 * p));
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const mix = (a, b, p) => a + (b - a) * p;

  /* ===== قصّ الآيات من تسجيل السورة كاملة دون تنزيله كله =====
     يُقرأ رأس ملف MP3 (معدّل البت وجدول Xing إن كان متغيّراً) لحساب موضع الوقت المطلوب بالبايت،
     ثم يُنزَّل ذلك الجزء وحده ويُفكّ، ويُقصّ بدقة بتوقيت الآيات. الملفات الصغيرة تُنزَّل كاملة. */
  const MBR1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], MBR2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
  const MSR = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
  function mp3Hdr(u, i) {
    if (i + 4 > u.length || u[i] !== 0xFF || (u[i + 1] & 0xE0) !== 0xE0) return null;
    const ver = (u[i + 1] >> 3) & 3, lay = (u[i + 1] >> 1) & 3, bri = u[i + 2] >> 4, sri = (u[i + 2] >> 2) & 3, pad = (u[i + 2] >> 1) & 1;
    if (ver === 1 || lay !== 1 || bri === 0 || bri === 15 || sri === 3) return null;
    const br = (ver === 3 ? MBR1 : MBR2)[bri] * 1000, sr = MSR[ver][sri], spf = ver === 3 ? 1152 : 576;
    return { ver, br, sr, spf, len: Math.floor((spf / 8) * br / sr) + pad, mono: (u[i + 3] >> 6) === 3 };
  }
  function mp3Find(u, from, need) {
    for (let i = Math.max(0, from); i < u.length - 4; i++) {
      const h = mp3Hdr(u, i); if (!h || (need && (h.sr !== need.sr || h.ver !== need.ver))) continue;
      const j = i + h.len; if (j + 4 > u.length || mp3Hdr(u, j)) return { i, h };
    }
    return null;
  }
  const u8 = (r) => new Uint8Array(b64ToBuf(r.data));
  const mp3Inf = new Map();
  async function mp3Info(url) {
    if (mp3Inf.has(url)) return mp3Inf.get(url);
    if (!window.api.fetchRange) throw new Error('range');
    const r = await window.api.fetchRange(url, 0, 65535); if (!r || !r.ok) throw new Error('تعذّر تنزيل التلاوة، تأكد من الاتصال بالإنترنت');
    let u = u8(r), base = 0;
    const I = { whole: r.partial ? null : u, total: r.partial ? r.total : u.length };
    let st = 0;
    if (u[0] === 0x49 && u[1] === 0x44 && u[2] === 0x33) st = 10 + (((u[6] & 127) << 21) | ((u[7] & 127) << 14) | ((u[8] & 127) << 7) | (u[9] & 127)) + (u[5] & 0x10 ? 10 : 0);
    if (st + 64 > u.length && !I.whole) { const r2 = await window.api.fetchRange(url, st, st + 32767); if (!r2 || !r2.ok) throw new Error('range'); u = u8(r2); base = st; }
    const f = mp3Find(u, st - base); if (!f) throw new Error('صيغة ملف التلاوة غير مدعومة');
    const h = f.h, side = h.ver === 3 ? (h.mono ? 17 : 32) : (h.mono ? 9 : 17), xo = f.i + 4 + side;
    const tag = String.fromCharCode(u[xo], u[xo + 1], u[xo + 2], u[xo + 3]);
    I.h = h; I.audioStart = base + f.i; I.vbr = false; I.frames = 0; I.toc = null;
    if (tag === 'Xing' || tag === 'Info') {
      I.vbr = tag === 'Xing'; const fl = u[xo + 7]; let p = xo + 8;
      if (fl & 1) { I.frames = ((u[p] << 24) | (u[p + 1] << 16) | (u[p + 2] << 8) | u[p + 3]) >>> 0; p += 4; }
      if (fl & 2) p += 4;
      if (fl & 4) I.toc = Array.from(u.slice(p, p + 100));
      I.audioStart += h.len; // إطار الوسم بلا صوت؛ يبدأ الصوت بعده
    } else if (String.fromCharCode(u[f.i + 36], u[f.i + 37], u[f.i + 38], u[f.i + 39]) === 'VBRI') {
      // وسم VBRI (من بعض المرمِّزات): معدّل متغيّر بلا جدول نعتمد عليه
      I.vbr = true; I.frames = ((u[f.i + 50] << 24) | (u[f.i + 51] << 16) | (u[f.i + 52] << 8) | u[f.i + 53]) >>> 0; I.audioStart += h.len;
    } else {
      // بلا وسم: نتأكد أن المعدّل ثابت فعلاً بفحص الإطارات الأولى؛ إن تغيّر فالملف متغيّر المعدّل بلا جدول
      let q = f.i, n = 0; const brs = new Set();
      while (n < 400) { const hh = mp3Hdr(u, q); if (!hh) break; brs.add(hh.br); q += hh.len; n++; }
      if (brs.size > 1) I.vbr = true;
    }
    if (!I.total) I.total = I.audioStart + 1e9;
    I.dur = I.frames ? (I.frames * h.spf) / h.sr : ((I.total - I.audioStart) * 8) / h.br;
    // ملف موسوم «متغيّر» لكن معدّله الفعلي ثابت (المتوسط يساوي معدّل الإطار): يُعامل ثابتاً فيُقصّ بدقة
    if (I.vbr && I.frames && r.partial) { const avg = ((I.total - I.audioStart) * 8) / I.dur; if (Math.abs(avg - h.br) / h.br < 0.012) { I.vbr = false; I.cbrTag = true; } }
    mp3Inf.set(url, I); return I;
  }
  function mp3ByteAt(I, t) {
    if (!I.vbr) return I.audioStart + (t * I.h.br) / 8;
    const p = Math.max(0, Math.min(99.999, (t / I.dur) * 100)); let b;
    if (I.toc) { const i = Math.floor(p), a = I.toc[i], c = i < 99 ? I.toc[i + 1] : 256; b = (a + (c - a) * (p - i)) / 256; } else b = p / 100;
    return I.audioStart + b * (I.total - I.audioStart);
  }
  function mp3TimeAt(I, byte) {
    if (!I.vbr) return ((byte - I.audioStart) * 8) / I.h.br;
    const f = ((byte - I.audioStart) / (I.total - I.audioStart)) * 256;
    if (I.toc) for (let i = 0; i < 100; i++) { const a = I.toc[i], c = i < 99 ? I.toc[i + 1] : 256; if (f <= c || i === 99) return ((i + (c > a ? (f - a) / (c - a) : 0)) / 100) * I.dur; }
    return (f / 256) * I.dur;
  }
  const cutCache = new Map();
  // يعيد صوتاً أحادياً (Float32Array) للفترة [from, to] بالثواني من ملف السورة
  /* ===== كل قرّاء المصحف في الفيديو =====
     قرّاء بتوقيت دقيق (Quran.com وmp3quran)، وقرّاؤك المفضلون عبر الإنترنت، والقرّاء على جهازك.
     ومن ليس له توقيت آيات يُستخرج توقيته تقديرياً من مواضع السكتات في التلاوة ومن طول كل آية */
  const favList = () => { try { return (typeof favOnline !== 'undefined' && favOnline) || []; } catch { return []; } };
  const localList = () => { try { return (typeof C !== 'undefined' && C && C.audio && C.audio.reciters) || []; } catch { return []; } };
  function recDefault() { // القارئ المختار في المصحف إن أمكن
    const r = String(store.get('reciter', '') || '');
    if (r.startsWith('v:')) return r.slice(2);
    if (r.startsWith('o:') && favList().some((m) => 'o:' + m.id === r)) return r;
    if (r && localList().some((x) => x.id === r)) return 'p:' + r;
    return verseEd();
  }
  function recOptions() {
    const def = recDefault(), o = (v, n) => `<option value="${escH(v)}"${v === def ? ' selected' : ''}>${escH(n)}</option>`;
    let h = '<optgroup label="بتوقيت دقيق للآيات">' + VERSE_RECITERS.map(([id, n]) => o(id, n)).join('') + '</optgroup>';
    const F = favList(); if (F.length) h += '<optgroup label="قرّاؤك المفضلون عبر الإنترنت">' + F.map((m) => o('o:' + m.id, `${m.name} — ${m.moshaf || ''}`)).join('') + '</optgroup>';
    const L = localList(); if (L.length) h += '<optgroup label="على جهازك">' + L.map((r) => o('p:' + r.id, r.name)).join('') + '</optgroup>';
    return h;
  }
  const recName = (ed) => { const o = [...$('#vidRec').options].find((z) => z.value === ed); return o ? o.textContent.replace(/\s*—.*$/, '') : ''; };
  const p3 = (n) => String(n).padStart(3, '0');
  const wholeCache = new Map();
  async function loadWhole(url, dac) {
    if (wholeCache.has(url)) return wholeCache.get(url);
    let buf;
    if (/^https?:/i.test(url)) {
      try { const I = await mp3Info(url); if (I.total > 22e6) throw new Error('big'); } catch (e) { if (e.message === 'big') throw new Error('هذه السورة طويلة جداً لتقدير توقيت آياتها عند هذا القارئ؛ اختر قارئاً من «بتوقيت دقيق للآيات»'); }
      const r = await window.api.fetchBin(url); if (!r || !r.ok) throw new Error('تعذّر تنزيل التلاوة، تأكد من الاتصال بالإنترنت'); buf = u8(r).buffer; }
    else { const r = await fetch(url); if (!r.ok) throw new Error('تعذّر قراءة ملف التلاوة من جهازك'); buf = await r.arrayBuffer(); }
    // تُفكّ بمعدل ٢٢ كيلوهرتز لتوفير الذاكرة (يكفي للتلاوة)، ثم يُعاد المعدل عند القص
    const dc = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 22050 });
    let ab; try { ab = await dc.decodeAudioData(buf); } finally { dc.close().catch(() => {}); }
    if (wholeCache.size > 2) wholeCache.delete(wholeCache.keys().next().value);
    wholeCache.set(url, ab); return ab;
  }
  const letters = (t) => String(t || '').replace(/[^\u0621-\u064A]/g, '').length;
  /* محاذاة الآيات على السكتات: items أطوال الآيات بالحروف، وpres بدائل ما قبل الآية الأولى (استعاذة/بسملة).
     يختار من السكتات حدوداً تجعل طول كل آية أقرب ما يكون لنسبة حروفها، ويفضّل السكتات الطويلة */
  function alignAyat(ab, items, pres) {
    const sr = ab.sampleRate, hop = Math.round(sr / 50), n = Math.floor(ab.length / hop), d0 = ab.getChannelData(0), d1 = ab.numberOfChannels > 1 ? ab.getChannelData(1) : null;
    const env = new Float32Array(n);
    for (let i = 0; i < n; i++) { let e = 0; for (let j = i * hop, J = j + hop; j < J; j += 2) { const v = d1 ? (d0[j] + d1[j]) * 0.5 : d0[j]; e += v * v; } env[i] = Math.sqrt(e / (hop / 2)); }
    const so = Float32Array.from(env).sort(), q = (p) => so[Math.min(n - 1, Math.floor(p * n))], lo = q(0.08), hi = q(0.7), thr = lo + (hi - lo) * 0.16;
    let S = 0; while (S < n && env[S] < thr) S++; let E = n - 1; while (E > S && env[E] < thr) E--;
    const C2 = []; // السكتات: [بدايتها، نهايتها] بالثواني
    for (let i = S; i <= E; i++) { if (env[i] >= thr) continue; let j = i; while (j <= E && env[j] < thr) j++; if (j - i >= 6) C2.push([i / 50, j / 50]); i = j; }
    const tS = S / 50, tE = (E + 1) / 50;
    let best = null;
    for (const pre of pres) {
      const segs = pre.concat(items), L = segs.reduce((a, b) => a + b, 0) || 1, rate = (tE - tS) / L, K = segs.length - 1;
      if (K > C2.length) continue;
      const exp = segs.map((x) => Math.max(0.6, x * rate)), cum = []; { let c = 0; for (let i = 0; i < K; i++) { c += exp[i]; cum.push(c); } }
      const cost = (dd, e) => (dd - e) * (dd - e) / (e + 0.8);
      // dp[i][j]: أفضل كلفة حين يكون الحدّ i عند السكتة j
      let prev = new Float64Array(C2.length).fill(Infinity), back = [];
      const win = (i) => { const c = tS + cum[i]; return [c - Math.max(6, cum[i] * 0.45), c + Math.max(6, cum[i] * 0.45)]; };
      for (let j = 0; j < C2.length; j++) { const [a0, b0] = win(0), m = (C2[j][0] + C2[j][1]) / 2; if (m < a0 || m > b0) continue; prev[j] = cost(C2[j][0] - tS, exp[0]) - 1.5 * (C2[j][1] - C2[j][0]); }
      back.push(null);
      for (let i = 1; i < K; i++) {
        const cur = new Float64Array(C2.length).fill(Infinity), bk = new Int32Array(C2.length).fill(-1), [a0, b0] = win(i);
        for (let j = i; j < C2.length; j++) {
          const m = (C2[j][0] + C2[j][1]) / 2; if (m < a0 || m > b0) continue;
          let bv = Infinity, bj = -1;
          for (let k = j - 1; k >= 0; k--) { if (prev[k] === Infinity) continue; const dd = C2[j][0] - C2[k][1]; if (dd > exp[i] * 3 + 10) break; const v = prev[k] + cost(dd, exp[i]); if (v < bv) { bv = v; bj = k; } }
          if (bj >= 0) { cur[j] = bv - 1.5 * (C2[j][1] - C2[j][0]); bk[j] = bj; }
        }
        prev = cur; back.push(bk);
      }
      let bv = Infinity, bj = -1;
      if (K === 0) bv = cost(tE - tS, exp[0]);
      else for (let j = 0; j < C2.length; j++) { if (prev[j] === Infinity) continue; const v = prev[j] + cost(tE - C2[j][1], exp[K]); if (v < bv) { bv = v; bj = j; } }
      if (bv === Infinity) continue;
      const bs = []; for (let i = K - 1, j = bj; i >= 0; i--) { bs.unshift(j); j = i > 0 ? back[i][j] : -1; }
      if (!best || bv < best.v) best = { v: bv, bs, np: pre.length, K };
    }
    const out = [];
    if (!best) { // بلا سكتات كافية: تقسيم بالنسبة وحدها
      const L = items.reduce((a, b) => a + b, 0) || 1; let c = tS; for (const x of items) { const d = (tE - tS) * x / L; out.push([c, c + d]); c += d; } return out;
    }
    const st = [tS].concat(best.bs.map((j) => C2[j][1] - 0.06)), en = best.bs.map((j) => C2[j][0] + 0.1).concat([tE + 0.15]);
    for (let i = best.np; i < st.length; i++) out.push([Math.max(0, st[i]), Math.min(ab.duration, en[i])]);
    return out;
  }
  const ISTI = letters('أعوذ بالله من الشيطان الرجيم'), BASM = letters('بسم الله الرحمن الرحيم');
  const alCache = new Map();
  // توقيت آية واحدة لأي قارئ: { u, from, to, wt, ab, approx }
  async function ayahTiming(ed, s, a, dac) {
    if (!/^[op]:/.test(ed)) {
      const sr0 = window.reciteSrc(ed); if (!sr0) throw new Error('اختر قارئاً من القائمة');
      const T = await window.surahTimings(sr0, s, true);
      if (!T.t[a]) throw new Error('توقيت الآيات غير متوفر لهذا القارئ في هذه السورة');
      return { u: T.u, from: T.t[a][0] / 1000, to: T.t[a][1] / 1000, wt: T.w && T.w[a] && T.w[a].length ? T.w[a] : null, key: T.u };
    }
    let url, list, pres;
    if (ed.startsWith('o:')) {
      const m = favList().find((z) => 'o:' + z.id === ed); if (!m) throw new Error('القارئ غير موجود');
      // إن كان لهذا القارئ توقيت دقيق في mp3quran فهو أولى
      try { const R = (await mqReads()).find((z) => String(z.u).replace(/\/$/, '') === String(m.server).replace(/\/$/, '')); if (R) { const T = await window.surahTimings({ k: 'm', id: R.id }, s); if (T.t[a]) return { u: T.u, from: T.t[a][0] / 1000, to: T.t[a][1] / 1000, wt: null, key: T.u }; } } catch {}
      if (m.surahs && !m.surahs.includes(s)) throw new Error(`سورة ${C.surahs[s - 1].name} غير متوفرة عند هذا القارئ`);
      url = m.server + p3(s) + '.mp3'; list = []; for (let k = 1; k <= C.surahs[s - 1].pages.length; k++) list.push([s, k]);
      pres = s === 1 || s === 9 ? [[], [ISTI]] : [[], [BASM], [ISTI, BASM]];
    } else {
      const r = localList().find((z) => 'p:' + z.id === ed); if (!r) throw new Error('القارئ غير موجود');
      const pg = C.surahs[s - 1].pages[a - 1]; if (!r.pages.includes(pg)) throw new Error(`الصفحة ${AR(pg)} غير موجودة عند هذا القارئ على جهازك`);
      url = `Audio/${r.id}/${pg}.${r.ext}`; list = [];
      for (const z of C.surahs) { if (pg < z.start || pg > z.end) continue; z.pages.forEach((q, i) => { if (q === pg) list.push([z.n, i + 1]); }); }
      pres = [[], [ISTI]];
    }
    if (!alCache.has(url)) {
      const ab = await loadWhole(url, dac);
      const items = [], keys = [];
      for (const [s1, a1] of list) {
        if (a1 === 1 && s1 !== 1 && s1 !== 9 && items.length) { items.push(BASM); keys.push(null); } // بسملة السورة التالية داخل الصفحة
        let n = 30; try { n = letters(await window.QT.plain(s1, a1)) || 30; } catch {}
        items.push(n); keys.push(s1 + ':' + a1);
      }
      const r = alignAyat(ab, items, pres), t = {}; keys.forEach((k, i) => { if (k && r[i]) t[k] = r[i]; });
      alCache.set(url, { ab, t });
    }
    const A = alCache.get(url), z = A.t[s + ':' + a]; if (!z) throw new Error('تعذّر تحديد موضع الآية في التلاوة');
    return { u: url, from: z[0], to: z[1], wt: null, ab: A.ab, approx: true, key: url };
  }
  function cutBuf(ab, from, to) {
    const sr = ab.sampleRate, k0 = Math.max(0, Math.round(from * sr)), k1 = Math.min(ab.length, Math.round(to * sr)), m = new Float32Array(Math.max(1, k1 - k0)), nc = ab.numberOfChannels;
    for (let c = 0; c < nc; c++) { const d = ab.getChannelData(c); for (let i = 0; i < m.length; i++) m[i] += d[k0 + i] / nc; }
    // إلى ٤٤١٠٠ (معدل الفيديو)
    const R = 44100 / sr, out = new Float32Array(Math.max(1, Math.floor(m.length * R)));
    for (let i = 0; i < out.length; i++) { const x = i / R, i0 = Math.floor(x), f = x - i0; out[i] = (m[i0] || 0) * (1 - f) + (m[i0 + 1] || 0) * f; }
    const sr2 = 44100;
    const fade = Math.min(out.length >> 2, Math.round(sr2 * 0.02)); for (let i = 0; i < fade; i++) { const g = i / fade; out[i] *= g; out[out.length - 1 - i] *= g; }
    return out;
  }
  async function cutAudio(url, from, to, dac) {
    const ck = `${url}|${from}|${to}|${dac.sampleRate}`; if (cutCache.has(ck)) return cutCache.get(ck);
    const I = await mp3Info(url);
    let bytes, t0, ab;
    const BIG = 40e6; // لا يُنزَّل ملف أكبر من هذا كاملاً ولا يُفك كاملاً (سورة البقرة تتجاوز ١٥٠ م.ب، وفكّها يُعلّق التطبيق)
    const whole = async () => { if (!I.whole) { const r = await window.api.fetchRange(url, 0, I.total - 1); if (!r || !r.ok) throw new Error('تعذّر تنزيل التلاوة'); I.whole = u8(r); } bytes = I.whole; t0 = 0; ab = await dac.decodeAudioData(bytes.slice().buffer); };
    const part = async (m) => {
      const b0 = Math.max(I.audioStart, Math.floor(mp3ByteAt(I, Math.max(0, from - m)))), b1 = Math.min(I.total - 1, Math.ceil(mp3ByteAt(I, to + m)));
      const r = await window.api.fetchRange(url, b0, b1); if (!r || !r.ok) throw new Error('تعذّر تنزيل التلاوة، تأكد من الاتصال بالإنترنت');
      const u = u8(r), f = mp3Find(u, 0, I.h); if (!f) throw new Error('تعذّر قراءة ملف التلاوة');
      bytes = u.subarray(f.i); t0 = mp3TimeAt(I, b0 + f.i); ab = await dac.decodeAudioData(bytes.slice().buffer);
    };
    // هل يغطي الجزء المنزَّل الفترة كاملة؟ وهل طوله يطابق المعدّل الثابت المفترض؟
    const good = () => { const cbrOk = I.vbr || Math.abs(ab.duration - (bytes.length * 8) / I.h.br) < ab.duration * 0.03 + 0.3; return cbrOk && t0 <= from + 0.05 && t0 + ab.duration >= to - 0.05; };
    if (I.whole || I.total < (window.__cutSmall || 6e6) || (I.vbr && I.total < 25e6) || (I.vbr && !I.toc && I.total < BIG)) await whole();
    else {
      const m0 = I.vbr ? Math.max(4, I.dur * 0.004) : 1.5;
      await part(m0);
      if (!good()) {
        if (I.total < BIG) { I.vbr = true; I.toc = null; await whole(); }
        else { await part(m0 * 4 + 6); if (t0 > from + 0.05 || t0 + ab.duration < to - 0.05) throw new Error('تعذّر قصّ هذه الآية من تلاوة السورة الطويلة؛ جرّب قارئاً آخر'); }
      }
    }
    const sr = ab.sampleRate, k0 = Math.max(0, Math.round((from - t0) * sr)), k1 = Math.min(ab.length, Math.round((to - t0) * sr));
    if (k1 - k0 < sr * 0.2) throw new Error('تعذّر قصّ التلاوة');
    const out = new Float32Array(k1 - k0), nc = ab.numberOfChannels;
    for (let c = 0; c < nc; c++) { const d = ab.getChannelData(c); for (let i = 0; i < out.length; i++) out[i] += d[k0 + i] / nc; }
    const fade = Math.min(out.length >> 2, Math.round(sr * 0.015));
    for (let i = 0; i < fade; i++) { const g = i / fade; out[i] *= g; out[out.length - 1 - i] *= g; }
    const res = { pcm: out, sr }; cutCache.set(ck, res);
    if (cutCache.size > 12) cutCache.delete(cutCache.keys().next().value);
    return res;
  }

  /* ================= محرك فيديو الآيات =================
     prepareJob: يجهّز الصوت (مقصوصاً من تسجيل السورة) والنصوص والتخطيط ودالة رسم الإطار frame(t).
     ثم: معاينة بالزمن الحقيقي، أو إنشاء سريع (WebCodecs + MP4) أو عادي (MediaRecorder) إن لم يُدعم. */
  const QMUL = { 720: 1, 1080: 1.5 };
  const vBitrate = (W, H) => (W * H > 1.2e6 ? 5000000 : 2500000);
  let vJob = null, vJobKey = '', vPrevStop = null;
  let vShotOv = {}, vDirLock = false; // تعديلات السيناريو: { رقم اللقطة: المشهد }
  let vDirMode = null; // طريقة عرض اختارها المستخدم في صفحة «فيديو من آية» بدل اختيار المخرج
  const jobKey = () => JSON.stringify([vList, $('#vidRec').value, vOpt, vMediaUrl, vDirMode, vBrand, vList.map(([s0, a0]) => (ayBgOf(s0, a0) || {}).url || '')]);
  const GOLD = ['#fff3c4', '#e9c45c', '#b98a2c', '#f7df90', '#c9962f'];

  window.__vidJob = () => vJob;
  /* المخرج التلقائي: يُحلَّل نص الآيات (دون الصوت) ويُختار له طريقة العرض والمشهد والألوان */
  const dirCache = new Map();
  async function directFor(list) {
    const k = JSON.stringify(list); if (dirCache.has(k)) return dirCache.get(k);
    const segs = []; let t = 0;
    for (const [s, a] of list) {
      const { plain } = await getAyah(s, a);
      const toks = plain.replace(/\s+([ۖ-ۜ])/g, ' $1').split(/[ \t\n]+/).filter(Boolean).map((w) => { const o = { t: w, at: t }; t += 0.5; return o; });
      const st0 = toks.length ? toks[0].at : t; toks.push({ t: '۝' + AR(a), num: true, at: t });
      segs.push({ s, a, start: st0, dur: t - st0, toks }); t += 0.3;
    }
    const d = window.QTpl.direct(segs); d.segs = segs; dirCache.set(k, d); if (dirCache.size > 30) dirCache.delete(dirCache.keys().next().value);
    return d;
  }
  // إعدادات المخرج تُطبَّق مؤقتاً على هذا الفيديو دون تغيير إعدادات المستخدم المحفوظة
  function dirOpts(d, force) {
    // صورة أو فيديو من الجهاز: القوالب لها خلفياتها، فيُعرض النص فوق خلفية المستخدم
    const med = (vOpt.src === 'image' || vOpt.src === 'video') && vMedia;
    const cr = vOpt.craft && vOpt.craft !== 'none';
    const m = force || ((med || cr) && (!vDirMode || TPLM.includes(vDirMode)) ? 'text' : vDirMode || d.mode), o = {};
    o.mode = m;
    if (vOpt.pal === 'auto') o.pal = d.pal;
    return o;
  }
  async function prepareJob(st, dry) {
    if (vOpt.mode !== 'auto' && vOpt.pal !== 'auto') return prepareJob0(st, null, dry);
    const key = jobKey(); if (!dry && vJob && vJobKey === key) return vJob;
    st('المخرج يقرأ الآيات ويختار طريقة العرض…');
    const d = await directFor(vList), saved = vOpt;
    vOpt = Object.assign({}, saved, vOpt.mode === 'auto' ? dirOpts(d) : { pal: d.pal });
    if (vOpt.pal === 'auto') vOpt.pal = d.pal;
    try { return await prepareJob0(st, key, dry); } finally { vOpt = saved; }
  }
  // dry: معاينة حيّة سريعة بلا صوت (توقيت تقديري للكلمات) ولا تغيّر الفيديو المجهّز
  async function prepareJob0(st, key0, dry) {
    const key = key0 || jobKey(); if (!dry && vJob && vJobKey === key) return vJob;
    const tplMode = TPLM.includes(vOpt.mode) && window.QTpl ? vOpt.mode : null;
    const CR = !TPLM.includes(vOpt.mode) && vOpt.mode !== 'mushaf' && VCRAFT[vOpt.craft] && vOpt.craft !== 'none' ? vOpt.craft : null; // المظهر اليدوي
    const CRI = CR === 'scroll' || CR === 'letter' ? 2.8 : 0; // افتتاحية فتح المخطوطة أو الرسالة
    const INTRO = CRI || (vOpt.hookOn ? 2.4 : 0); // العنوان الافتتاحي قبل التلاوة
    // الخلفية: صورة أو مقطع واحد للفيديو كله، أو خلفية لكل آية (الآية بلا خلفية تأخذ خلفية ما قبلها)
    const AYB = vList.map(([s0, a0]) => ayBgOf(s0, a0) || null), hasAy = !tplMode && AYB.some(Boolean);
    const gM = !tplMode && (vOpt.src === 'image' || vOpt.src === 'video') && vMedia ? vMedia : null;
    const useM = !!(gM || hasAy), mv = gM && vMediaKind === 'video' && !hasAy ? vMedia : null;
    const AY_TH = { fg: '#fffaf0', ac: '#f6dc94', bd: '#e8c56a', sh: 'rgba(0,0,0,.85)', g: ['#000', '#000'] };
    const list = vList.slice(), ed = $('#vidRec').value, pat = useM ? 'none' : vOpt.pat;
    let th0 = hasAy ? Object.assign({}, AY_TH, (VTC[vOpt.tc] || VTC.auto)[1] ? { fg: VTC[vOpt.tc][1] } : {}) : useM ? mediaColors() : Object.assign({}, VTH[vOpt.th] || VTH.green);
    // الهوية: ألوان المستخدم، ثم لون النص الذي اختاره لهذا الفيديو
    const brandOn = vOpt.brandOn !== false;
    if (brandOn && vBrand.col) th0 = Object.assign({}, th0, { fg: vBrand.fg, ac: vBrand.ac, bd: vBrand.ac });
    if (vOpt.tcol) th0 = Object.assign({}, th0, { fg: vOpt.tcol });
    let logoImg = null;
    if (brandOn && vBrand.logo) { logoImg = new Image(); logoImg.src = vBrand.logo; await logoImg.decode().catch(() => { logoImg = null; }); }
    const FR = VFRAME[vOpt.frame] ? vOpt.frame : 'classic';
    const CRTH = { kiswa: { g: ['#141210', '#050505'], fg: '#e2c27a', ac: '#f6e0a0', bd: '#b8913a', sh: 'rgba(0,0,0,.85)' },
      scroll: { g: ['#3a2a1c', '#120c07'], fg: '#2b1c0e', ac: '#8a2a14', bd: '#7a5a30', sh: 'rgba(0,0,0,0)' },
      letter: { g: ['#2b3238', '#0d1114'], fg: '#22190f', ac: '#8a2a14', bd: '#7a5a30', sh: 'rgba(0,0,0,0)' } };
    const th = CR ? Object.assign({}, CRTH[CR], vOpt.tcol && CR === 'kiswa' ? {} : {}) : FR === 'mushaf' ? Object.assign({}, th0, { fg: '#1f3a2e', ac: '#14533f', sh: 'rgba(255,255,255,.7)' }) : th0;
    const mode = vOpt.mode === 'mushaf' ? 'mushaf' : 'text', fx = tplMode ? 'word' : mode === 'text' ? vOpt.fx : 'word', scroll = fx === 'scroll';
    const bottom = !tplMode && mode === 'text' && vOpt.pos === 'bottom' && !scroll;
    const subK = mode === 'text' && !scroll ? vOpt.sub : 'none', trK = vOpt.tr, mush = vOpt.font === 'mushaf';
    // الظل: قوة يختارها المستخدم (٠ بلا ظل)، وإلا الظل التلقائي مع الصور
    const shN = CR === 'kiswa' ? 4 : CR ? 0 : vOpt.shs >= 0 ? +vOpt.shs : (useM && vOpt.shadow ? 14 : 0), shd = shN > 0, shC = vOpt.shs >= 0 ? rgba(/^#[0-9a-f]{6}$/i.test(vOpt.shc || '') ? vOpt.shc : '#000000', 0.9) : null;
    // أعلى الشاشة: آية في أعلى الشاشة، فوقها «سورة … · الآية …» بخط صغير، ويبقى باقي الشاشة للخلفية
    const clean = vOpt.pos === 'top' && mode === 'text' && !scroll;
    const [, W0, H0] = VAR[vOpt.ar] || VAR.v, qm = dry ? 1 : QMUL[vOpt.q] || 1, W = Math.round(W0 * qm), H = Math.round(H0 * qm);
    const land = W >= H, u = Math.min(W, H) / 720;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    const [FAM, FK] = VFAM[vOpt.font] || VFAM.naskh;
    await Promise.all([document.fonts.load('40px AmiriQ'), document.fonts.load(`40px ${FAM}`)]).catch(() => {});
    const FONT = (fs) => `${fs * FK}px ${FAM}, AmiriQ, "Noto Naskh Arabic", serif`;
    const MUSH_K = 0.92; // خط المصحف أكبر قليلاً من النسخي بالمقاس نفسه
    const fontOf = (tk, fs) => (tk.fam ? `${fs * MUSH_K}px ${tk.fam}` : FONT(fs));

    // ١) الصوت: تجميع الآيات المتتالية من السورة نفسها في مقطع واحد متصل
    const runs = [];
    const GAPR = 0.6, segs = [], parts = []; let tcur = 0.35 + INTRO, nDone = 0;
    if (dry) { // توقيت تقديري: نصف ثانية للكلمة
      for (const [s, a] of list) { let n = 6; try { n = (await getAyah(s, a)).plain.split(/\s+/).filter(Boolean).length; } catch {} const dur = Math.max(1.5, n * 0.5); segs.push({ k: segs.length, s, a, start: tcur, dur, wt: null }); tcur += dur + GAPR; }
    } else {
    const dac = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 44100 });
    try {
      // توقيت كل آية، ثم تجميع المتتالي من الملف نفسه في مقطع واحد متصل
      const info = [];
      for (const [s, a] of list) { st(`جارٍ تجهيز التلاوة… ${AR(info.length + 1)} من ${AR(list.length)}`); info.push(Object.assign({ s, a }, await ayahTiming(ed, s, a, dac))); }
      for (const z of info) { const r = runs[runs.length - 1]; if (r && r.key === z.key && r.s === z.s && r.a2 === z.a - 1 && z.from >= r.to - 0.05) { r.a2 = z.a; r.to = z.to; r.items.push(z); } else runs.push({ key: z.key, u: z.u, ab: z.ab, s: z.s, a1: z.a, a2: z.a, from: z.from, to: z.to, items: [z] }); }
      for (const run of runs) {
        const from = run.from, to = run.to;
        const pcm = run.ab ? cutBuf(run.ab, from, to) : (await cutAudio(run.u, from, to, dac)).pcm;
        parts.push({ at: tcur, pcm });
        for (const z of run.items) {
          const start = tcur + (z.from - from), dur = z.to - z.from;
          const wt = z.wt ? z.wt.map(([i, ms]) => [i, tcur + (ms / 1000 - from)]) : null;
          segs.push({ k: segs.length, s: z.s, a: z.a, start, dur, wt });
        }
        tcur += (to - from) + GAPR;
      }
    } finally { dac.close().catch(() => {}); }
    }
    tcur -= GAPR;
    const SR = 44100, hold = 1.6, END = tcur + hold, all = new Float32Array(dry ? 1 : Math.ceil(END * SR));
    for (const p of parts) all.set(p.pcm.subarray(0, Math.max(0, Math.min(p.pcm.length, all.length - Math.floor(p.at * SR)))), Math.floor(p.at * SR));
    // غلاف الصوت لموجة التلاوة (٣٠ قيمة في الثانية)
    const env = new Float32Array(Math.ceil(END * 30)); let envMax = 1e-6;
    if (!dry) for (let i = 0; i < env.length; i++) { const a = Math.floor(i * SR / 30), b = Math.min(all.length, a + Math.floor(SR / 30)); let e = 0; for (let j = a; j < b; j += 4) e += all[j] * all[j]; env[i] = Math.sqrt(e / Math.max(1, (b - a) / 4)); envMax = Math.max(envMax, env[i]); }
    for (let i = 0; i < env.length; i++) env[i] /= envMax;

    // ٢) النصوص: كلمات كل آية (نسخي أو خط المصحف) وتوقيت كل كلمة
    const qpcPages = new Set();
    for (const g of segs) {
      st(`جارٍ تجهيز النص… ${AR(g.k + 1)} من ${AR(segs.length)}`);
      let toks;
      if (mush && window.qpcAyahGlyphs) {
        const gl = await window.qpcAyahGlyphs(g.s, g.a);
        toks = gl.map(([c, p, e]) => { qpcPages.add(p); return { t: c, fam: 'QPC' + p, num: !!e }; });
      } else {
        const { plain } = await getAyah(g.s, g.a);
        toks = plain.replace(/\s+([ۖ-ۜ])/g, ' $1').split(/[ \t\n]+/).filter(Boolean).map((t) => ({ t }));
        toks.push({ t: '۝' + AR(g.a), num: true });
      }
      const words = toks.filter((t) => !t.num), n = words.length;
      let c = 0; words.forEach((w, i) => { w.wi = i + 1; w.c = mush ? i : c; c += mush ? 1 : w.t.length; });
      g.total = Math.max(1, c); g.toks = toks; g.n = n;
      // توقيت الكلمات من Quran.com إن توفر؛ وإلا تقدير بنسبة طول الكلمة من مدة الآية
      const est = (w) => g.start + (w.c / g.total) * Math.max(0.5, g.dur - 0.3);
      const m = g.wt ? g.wt.length : 0;
      toks.forEach((tk) => { if (tk.num) return; if (m) { const j = m === n ? tk.wi - 1 : Math.round(((tk.wi - 1) / Math.max(1, n - 1)) * (m - 1)); tk.at = g.wt[Math.min(m - 1, j)][1]; } else tk.at = est(tk); });
      const last = words[n - 1]; toks.forEach((tk) => { if (tk.num) tk.at = last ? last.at : g.start; });
      toks.forEach((tk) => { tk.k = g.k; });
      g.sub = '';
      if (subK !== 'none' && !dry) { try { g.sub = stripH((await tafsirForAyah(subK === 'en' ? 'qe:english_saheeh' : 'qe:arabic_mokhtasar', g.s, g.a)).t); } catch {} }
      g.page = mode === 'mushaf' ? await window.qpcAyahPage(g.s, g.a).catch(() => 0) : 0;
    }
    if (qpcPages.size) { st('جارٍ تحميل خط المصحف…'); await Promise.all([...qpcPages].map((p) => window.qpcPageFont(p).catch(() => {}))); }
    if (subK !== 'none' && !segs.some((g) => g.sub)) st('تعذّر تحميل التفسير أو الترجمة، سيُنشأ الفيديو بدونها…');
    const reciter = recName(ed) || (VERSE_RECITERS.find((z) => z[0] === ed) || [0, ''])[1];
    // «تلقائي»: لقطات متتابعة داخل الآية تتبع معناها (مع تعديلات المستخدم على السيناريو)، وإلا مشهد ثابت لكل آية

    // ٣) هندسة الشاشة
    const G = {};
    if (bottom) {
      G.y0 = H * (land ? 0.5 : 0.58); G.y1 = H * 0.9; G.title = G.y0 + 38 * u;
      G.top = G.y0 + 72 * u; G.subH = subK !== 'none' ? H * (land ? 0.11 : 0.09) : 0;
      G.bot = G.y1 - 18 * u - G.subH; G.fsMax = 50 * u; G.fsOk = 36 * u; G.fsSplit = 32 * u; G.fsMin = 22 * u;
    } else if (clean) {
      G.orn = 0; G.title = H * (land ? 0.06 : 0.065); G.top = H * (land ? 0.11 : 0.095); G.subH = 0;
      G.bot = H * (land ? 0.4 : 0.31); G.fsMax = 58 * u; G.fsOk = 44 * u; G.fsSplit = 36 * u; G.fsMin = 24 * u;
    } else if (vOpt.pos === 'top' && mode === 'text' && !scroll) {
      // النص في أعلى الشاشة حتى تبقى الرسوم المتحركة ظاهرة تحته
      G.orn = 0; G.title = H * (land ? 0.07 : 0.055); G.top = H * (land ? 0.13 : 0.1); G.subH = 0;
      G.bot = H * (land ? 0.42 : 0.36); G.fsMax = 48 * u; G.fsOk = 38 * u; G.fsSplit = 32 * u; G.fsMin = 22 * u;
    } else {
      G.orn = land ? 0 : H * 0.117; G.title = land ? H * 0.1 : H * 0.18;
      G.top = land ? H * 0.16 : H * 0.225; G.subH = subK !== 'none' ? H * (land ? 0.15 : 0.13) : 0;
      G.bot = H * (vOpt.wave && vOpt.wave !== 'none' ? 0.78 : 0.8) - G.subH; G.fsMax = 64 * u; G.fsOk = 50 * u; G.fsSplit = 40 * u; G.fsMin = 26 * u;
    }
    // رفع النص أو خفضه بنسبة من ارتفاع الشاشة
    if (!bottom && mode === 'text') { const oy = H * (+vOpt.ty || 0) / 100; ['title', 'top', 'bot'].forEach((k) => { G[k] += oy; }); if (G.orn) G.orn += oy; }
    const LHK = 1.9 * Math.max(0.8, Math.min(1.4, (+vOpt.lhs || 100) / 100)); // المسافة بين الأسطر
    const fz = Math.max(0.6, Math.min(1.6, (+vOpt.fz || 100) / 100));
    ['fsMax', 'fsOk', 'fsSplit', 'fsMin'].forEach((k) => { G[k] *= fz; });
    const maxW = W - (bottom ? 150 : CR && CR !== 'kiswa' ? 200 : 120) * u, cx = W / 2;
    const appearT = (tk) => tk.at;

    // ٤) التخطيط: سطور من «رموز» (كلمات وأرقام آيات)؛ رقم الآية لا يُفصل عن آخر كلمة
    function layoutToks(toks, fs) {
      x.direction = 'rtl'; x.font = FONT(fs);
      const sp = x.measureText(' ').width * (mush ? 0.9 : 1), lines = []; let cur = [], w = 0;
      toks.forEach((tk, ti) => {
        x.font = fontOf(tk, fs); const ww = x.measureText(tk.t).width;
        const nx = toks[ti + 1]; let tail = 0; // رقم الآية يلتصق بآخر كلمة، فيُحسب عرضه معها
        if (nx && nx.num) { x.font = fontOf(nx, fs); tail = sp + x.measureText(nx.t).width; }
        if (cur.length && !tk.num && w + sp + ww + tail > maxW) { lines.push({ ws: cur, w }); cur = []; w = 0; }
        w += (cur.length ? sp : 0) + ww; cur.push({ tk, w: ww });
      });
      if (cur.length) lines.push({ ws: cur, w });
      return { lines, sp };
    }
    function layoutTok(toks, fs, w) { // مثل layoutToks بعرض مخصّص (للقوالب)
      x.direction = 'rtl'; x.font = FONT(fs);
      const sp = x.measureText(' ').width * (mush ? 0.9 : 1), lines = []; let cur = [], lw = 0;
      toks.forEach((tk, ti) => {
        x.font = fontOf(tk, fs); const ww = x.measureText(tk.t).width, nx = toks[ti + 1]; let tail = 0;
        if (nx && nx.num) { x.font = fontOf(nx, fs); tail = sp + x.measureText(nx.t).width; }
        if (cur.length && !tk.num && lw + sp + ww + tail > w) { lines.push({ ws: cur, w: lw }); cur = []; lw = 0; }
        lw += (cur.length ? sp : 0) + ww; cur.push({ tk, w: ww });
      });
      if (cur.length) lines.push({ ws: cur, w: lw });
      return { lines, sp };
    }
    const fl = list[0], ll = list[list.length - 1];
    const hookText = INTRO ? ((vOpt.hook || '').trim() || window.QTpl.suggestHook(list, window.QScenes, segs.map((g) => ({ s: g.s, text: g.toks.map((t) => t.t).join(' ') })))) : '';
    const hookSub = `سورة ${sName(fl[0])} · ${list.length > 1 && fl[0] === ll[0] ? 'الآيات ' + AR(fl[1]) + '–' + AR(ll[1]) : 'الآية ' + AR(fl[1])}`;
    const TPL = window.QTpl ? window.QTpl.make({ x, W, H, u, land, segs, mode: tplMode || 'sent', pal: vOpt.pal, occ: vOpt.occ !== false, fontOf, AR, sName, reciter, intro: INTRO, hook: hookText, hookSub, END, layoutTok }) : null;
    const toksOf = (gs) => gs.flatMap((g) => g.toks);
    function fit(gs) {
      const tk = toksOf(gs); let fs = G.fsMax, L = layoutToks(tk, fs);
      while (L.lines.length * fs * LHK > G.bot - G.top && fs > G.fsMin) { fs -= 2 * u; L = layoutToks(tk, fs); }
      return { fs, L };
    }
    const place = (lines, fs, sp, top) => {
      const lh = fs * LHK, pos = [];
      lines.forEach((ln, li) => { let xr = cx + ln.w / 2; ln.ws.forEach((wd) => { pos.push({ tk: wd.tk, x: xr, w: wd.w, y: top + li * lh, li }); xr -= wd.w + sp; }); });
      return pos;
    };
    const screens = [];
    let roll = null; // وضع الشريط المتحرك
    if (mode === 'text' && scroll) {
      const fs = Math.max(G.fsMin, G.fsOk * 0.95), L = layoutToks(toksOf(segs), fs), lh = fs * LHK;
      const pos = place(L.lines, fs, L.sp, 0);
      const lineAt = L.lines.map((_, li) => { const ps = pos.filter((p) => p.li === li); return { t0: Math.min(...ps.map((p) => p.tk.at)), t1: Math.max(...ps.map((p) => p.tk.at)) }; });
      roll = { fs, lh, pos, lineAt, n: L.lines.length };
      screens.push({ gs: segs, fs, pos, start: segs[0].start });
    } else if (mode === 'text') {
      let cur = [];
      const close = () => { if (cur.length) screens.push({ gs: cur }); cur = []; };
      for (const g of segs) {
        if (cur.length && (vOpt.grp === 'one' || cur[0].s !== g.s || cur.length >= 8 || fit([...cur, g]).fs < G.fsOk)) close();
        cur.push(g);
      }
      close();
      const groups = screens.splice(0);
      const mk = (gs, lines, fs, sp, start) => {
        const lh = fs * LHK, top = (G.top + G.bot) / 2 - (lines.length * lh) / 2 + lh / 2;
        screens.push({ gs, fs, pos: place(lines, fs, sp, top), nl: lines.length, start });
      };
      for (const { gs } of groups) {
        const { fs, L } = fit(gs);
        if (gs.length === 1 && fs < G.fsSplit) {
          const g = gs[0], f2 = G.fsSplit, L2 = layoutToks(toksOf(gs), f2);
          const per0 = Math.max(1, Math.floor((G.bot - G.top) / (f2 * LHK))), n = Math.ceil(L2.lines.length / per0), per = Math.ceil(L2.lines.length / n);
          for (let i = 0; i < L2.lines.length; i += per) { const part = L2.lines.slice(i, i + per); mk(gs, part, f2, L2.sp, i ? part[0].ws[0].tk.at - 0.25 : g.start); }
        } else mk(gs, L.lines, fs, L.sp, gs[0].start);
      }
    } else {
      st('جارٍ تحميل صفحات المصحف…');
      const qhdImg = new Image(); qhdImg.src = 'qhd.svg'; await qhdImg.decode().catch(() => {});
      await window.qpcFont('QSUR', 'sura_names.woff2').catch(() => {}); await window.qpcPageFont(1).catch(() => {});
      const inList = new Set(segs.map((g) => g.s + ':' + g.a));
      let cardH = Math.min(land ? H * 0.84 : H * 0.74, (land ? H * 0.8 : H * 0.66) * fz), cardW = Math.min(W - 50 * u, cardH * 0.64); cardH = cardW / 0.64;
      const card = { x: cx - cardW / 2, y: land ? (H * 0.9 - cardH) / 2 + H * 0.02 : Math.min(H * 0.17, H * 0.84 - cardH), w: cardW, h: cardH };
      for (const g of segs) {
        if (!g.page) throw new Error('نص المصحف غير متوفر');
        if (!screens.length || screens[screens.length - 1].page !== g.page) screens.push({ page: g.page, gs: [] });
        screens[screens.length - 1].gs.push(g); screens[screens.length - 1].start = screens[screens.length - 1].gs[0].start;
      }
      for (const sc of screens) {
        const p = sc.page;
        let d; try { [d] = await Promise.all([window.qpcPageData(p), window.qpcPageFont(p)]); } catch { throw new Error('تعذّر تحميل خط صفحة المصحف، تأكد من الاتصال بالإنترنت أو نزّل الصفحات'); }
        const rows = window.qpcLayout(p, d), padX = cardW * 0.07, headH = cardH * 0.075, footH = cardH * 0.065;
        const inW = cardW - padX * 2, lh = (cardH - headH - footH) / (p <= 2 ? 8 : 15) * (p <= 2 ? 0.62 : 1);
        const fam = `QPC${p}`;
        let mx = 1; x.font = `100px ${fam}`;
        rows.forEach((r) => { if (r.t === 'w') r.ww = r.w.map((w) => x.measureText(w[0]).width); if (r.ww) mx = Math.max(mx, r.ww.reduce((m, n) => m + n, 0)); });
        const fs = Math.min(lh / 1.5, (inW * 100) / mx * 0.985);
        const y0 = card.y + headH + (cardH - headH - footH - lh * rows.length) / 2 + lh / 2;
        sc.items = []; sc.fs = fs; sc.fam = fam; sc.card = card; sc.lh = lh;
        sc.name = C.surahs[(sc.gs[0].s) - 1].name; sc.juz = typeof juzOf === 'function' ? juzOf(p) : 0;
        rows.forEach((r, i) => {
          const y = y0 + i * lh;
          if (r.t === 'w') {
            const ws = r.ww.map((w) => (w * fs) / 100), tot = ws.reduce((m, n) => m + n, 0);
            const center = p <= 2 || r.w.length < 2, gap = center ? fs * 0.12 : (inW - tot) / (r.w.length - 1);
            let xr = center ? cx + (tot + gap * (r.w.length - 1)) / 2 : card.x + cardW - padX;
            r.w.forEach(([c, s, a], j) => { sc.items.push({ t: 'w', c, x: xr, w: ws[j], y, key: s + ':' + a, in: inList.has(s + ':' + a) }); xr -= ws[j] + gap; });
          } else if (r.t === 'hd') sc.items.push({ t: 'hd', s: r.s, y });
          else if (r.t === 'bas') sc.items.push({ t: 'bas', y });
        });
        sc.qhd = qhdImg;
      }
    }
    const segOf = (sc, t) => { let g = sc.gs[0]; for (const z of sc.gs) if (t >= z.start - 0.05) g = z; return g; };

    // ٥) طبقات النص: تُرسم الحروف قناعاً ثم تُلوَّن (لون، أو ذهبي متدرّج مع لمعة)، مع إطار اختياري
    const Lc = document.createElement('canvas'); Lc.width = W; Lc.height = H; const lx = Lc.getContext('2d');
    const Oc = document.createElement('canvas'); Oc.width = W; Oc.height = H; const ox = Oc.getContext('2d');
    const NUMC = { auto: th.ac, same: null, gold: '#e6c66e', green: '#8fdcb4', white: '#fff8e6' };
    const lumHex = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return 0.8; const n = parseInt(m[1], 16); return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255; };
    const outC = lumHex(th.fg) > 0.5 ? 'rgba(0,0,0,.85)' : 'rgba(255,255,255,.9)';
    function layer(items, fs, paint, t) {
      items = items.filter((it) => it.a > 0); if (!items.length) return;
      // نعمل في شريط النص فقط (لا الشاشة كلها) لتسريع الرسم
      let y0 = 1e9, y1 = -1e9; for (const it of items) { const yy = it.y + (it.dy || 0); y0 = Math.min(y0, yy - fs * 1.3); y1 = Math.max(y1, yy + fs * 1.3); }
      const by = Math.max(0, Math.floor(y0 - 8 * u)), bh = Math.min(H, Math.ceil(y1 + 8 * u)) - by; if (bh <= 0) return;
      lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, by, W, bh);
      lx.globalCompositeOperation = 'source-over'; lx.textAlign = 'right'; lx.textBaseline = 'middle'; lx.direction = 'rtl'; lx.fillStyle = '#000';
      for (const it of items) {
        lx.globalAlpha = it.a; lx.font = fontOf(it.tk, fs); const tx = it.txt != null ? it.txt : it.tk.t, yy = it.y + (it.dy || 0);
        if (it.sc && it.sc !== 1) { const wc = it.x - (it.w || 0) / 2; lx.save(); lx.translate(wc, yy); lx.scale(it.sc, it.sc); lx.fillText(tx, (it.w || 0) / 2, 0); lx.restore(); }
        else if (it.wipe != null && it.wipe < 1) { const ww = (it.w || fs * 2) + fs * 0.3; lx.save(); lx.beginPath(); lx.rect(it.x + fs * 0.15 - ww * it.wipe, yy - fs * 1.4, ww * it.wipe, fs * 2.8); lx.clip(); lx.fillText(tx, it.x, yy); lx.restore(); }
        else lx.fillText(tx, it.x, yy);
      }
      lx.globalAlpha = 1;
      if (vOpt.outline) {
        ox.setTransform(1, 0, 0, 1, 0, 0); ox.clearRect(0, by, W, bh); ox.globalCompositeOperation = 'source-over'; ox.drawImage(Lc, 0, by, W, bh, 0, by, W, bh);
        ox.globalCompositeOperation = 'source-in'; ox.fillStyle = outC; ox.fillRect(0, by, W, bh); ox.globalCompositeOperation = 'source-over';
        const r = Math.max(1.5, 2.2 * u), sv = x.shadowBlur; x.shadowBlur = 0;
        for (let k = 0; k < 8; k++) { const an = (k * Math.PI) / 4; x.drawImage(Oc, 0, by, W, bh, Math.cos(an) * r, by + Math.sin(an) * r, W, bh); }
        x.shadowBlur = sv;
      }
      lx.globalCompositeOperation = 'source-in';
      if (paint === 'gold') {
        const g = lx.createLinearGradient(0, y0, 0, y1); GOLD.forEach((c, i) => g.addColorStop(i / (GOLD.length - 1), c));
        lx.fillStyle = g; lx.fillRect(0, by, W, bh);
        // لمعة تتحرك ببطء فوق الحروف الذهبية
        lx.globalCompositeOperation = 'source-atop';
        const p = ((t * 0.18) % 1.8) - 0.4, gx = p * W, sh = lx.createLinearGradient(gx - 160 * u, 0, gx + 160 * u, H * 0.25);
        sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,252,235,.55)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
        lx.fillStyle = sh; lx.fillRect(0, by, W, bh);
      } else if (paint === 'thread') {
        // خيط ذهبي: لون مطفأ + غرز مائلة متناوبة + لمعة خفيفة جداً تمرّ
        const g = lx.createLinearGradient(0, y0, 0, y1); ['#a8812f', '#e6c677', '#c9a24b', '#8f6a24'].forEach((c, i) => g.addColorStop(i / 3, c));
        lx.fillStyle = g; lx.fillRect(0, by, W, bh);
        lx.globalCompositeOperation = 'source-atop'; lx.fillStyle = craftTex().stitch; lx.fillRect(0, by, W, bh);
        const p = ((t * 0.12) % 1.8) - 0.4, gx = p * W, sh = lx.createLinearGradient(gx - 120 * u, 0, gx + 120 * u, H * 0.2);
        sh.addColorStop(0, 'rgba(255,248,220,0)'); sh.addColorStop(0.5, 'rgba(255,248,220,.28)'); sh.addColorStop(1, 'rgba(255,248,220,0)'); lx.fillStyle = sh; lx.fillRect(0, by, W, bh);
      } else if (paint === 'ink') {
        lx.fillStyle = th.fg; lx.fillRect(0, by, W, bh);
        lx.globalCompositeOperation = 'source-atop'; lx.fillStyle = craftTex().inkp; lx.fillRect(0, by, W, bh);
      } else { lx.fillStyle = paint; lx.fillRect(0, by, W, bh); }
      lx.globalCompositeOperation = 'source-over';
      x.drawImage(Lc, 0, by, W, bh, 0, by, W, bh);
    }
    const textPaint = CR === 'kiswa' ? 'thread' : CR ? 'ink' : vOpt.gold ? 'gold' : th.fg, hiPaint = CR === 'kiswa' ? '#fff0c0' : CR ? th.ac : vOpt.gold ? '#fff6d2' : th.ac;
    const numPaint = (NUMC[vOpt.numc] === null ? textPaint : NUMC[vOpt.numc] || th.ac);
    // يرسم كلمات الشاشة: items {tk,x,y,a,dy,hi}
    function drawToks(items, fs, t) {
      const norm = items.filter((i) => !i.tk.num && !i.hi), hi = items.filter((i) => !i.tk.num && i.hi), nums = items.filter((i) => i.tk.num);
      layer(norm, fs, textPaint, t); layer(hi, fs, hiPaint, t);
      if (mush) { // علامة الآية بخط المصحف ملوّنة بطبيعتها (إطار وأرقام)، فتُرسم كما هي
        x.save(); x.textAlign = 'right'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillStyle = numPaint === 'gold' ? '#e6c66e' : numPaint;
        const ba = x.globalAlpha; for (const it of nums) { if (it.a <= 0) continue; x.globalAlpha = ba * it.a; x.font = fontOf(it.tk, fs); x.fillText(it.tk.t, it.x, it.y + (it.dy || 0)); } x.restore();
      } else layer(nums, fs, numPaint, t);
    }
    function textBox(items, fs) {
      if (!vOpt.box || vOpt.box === 'none') return;
      const vis = items.filter((i) => i.a > 0.02); if (!vis.length) return;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const i of vis) { x0 = Math.min(x0, i.x - i.w); x1 = Math.max(x1, i.x); y0 = Math.min(y0, i.y - fs * 0.95); y1 = Math.max(y1, i.y + fs * 0.95); }
      const pd = 22 * u, sv = x.shadowBlur, op = Math.max(0.1, Math.min(0.9, (+vOpt.boxo || 45) / 100)); x.shadowBlur = 0;
      if (vOpt.box === 'band') { x.fillStyle = `rgba(0,0,0,${op})`; x.fillRect(0, y0 - pd * 0.6, W, y1 - y0 + pd * 1.2); x.shadowBlur = sv; return; }
      x.fillStyle = vOpt.box === 'light' ? `rgba(255,250,238,${op})` : vOpt.box === 'glass' ? `rgba(255,255,255,${op * 0.4})` : `rgba(0,0,0,${op})`;
      x.beginPath(); x.roundRect(x0 - pd, y0 - pd * 0.4, x1 - x0 + pd * 2, y1 - y0 + pd * 0.8, 18 * u); x.fill();
      if (vOpt.box === 'glass') { x.strokeStyle = `rgba(255,255,255,${Math.min(0.8, op + 0.2)})`; x.lineWidth = 1.5 * u; x.stroke(); }
      x.shadowBlur = sv;
    }

    // ٦) الرسم
    function wrapText(t, fs, w, ltr) {
      x.font = `${fs}px Plex, sans-serif`; x.direction = ltr ? 'ltr' : 'rtl';
      const out = []; let line = '';
      for (const wd of t.split(' ')) { const tt = line ? line + ' ' + wd : wd; if (line && x.measureText(tt).width > w) { out.push(line); line = wd; } else line = tt; }
      if (line) out.push(line); return out;
    }
    const subCache = new Map();
    function subLayout(g) {
      if (subCache.has(g.k)) return subCache.get(g.k);
      const ltr = subK === 'en'; let fs = 28 * u, ls;
      for (;;) { ls = wrapText(g.sub, fs, maxW, ltr); if (ls.length * fs * 1.45 <= G.subH - 8 * u || fs <= 19 * u) break; fs -= 1 * u; }
      const maxL = Math.max(1, Math.floor((G.subH - 8 * u) / (fs * 1.45)));
      if (ls.length > maxL) { ls = ls.slice(0, maxL); ls[maxL - 1] = ls[maxL - 1].replace(/\s+\S*$/, '') + ' …'; }
      const r = { ls, fs, ltr }; subCache.set(g.k, r); return r;
    }
    function drawSub(sc, t) {
      const g = segOf(sc, t); if (!g.sub) return;
      const { ls, fs, ltr } = subLayout(g), a = clamp((t - g.start + 0.1) / 0.4);
      const y0 = G.bot + 10 * u + fs * 0.75;
      x.save(); x.globalAlpha *= a * 0.85; x.font = `${fs}px Plex, sans-serif`; x.direction = ltr ? 'ltr' : 'rtl'; x.textAlign = 'center'; x.fillStyle = th.fg;
      ls.forEach((l, i) => x.fillText(l, cx, y0 + i * fs * 1.45)); x.restore();
    }
    const titleOf = (sc, t) => {
      const f = sc.gs[0], l = sc.gs[sc.gs.length - 1];
      if (mode === 'mushaf' || scroll) { const g = segOf(sc, t); return `سورة ${sName(g.s)} — الآية ${AR(g.a)}`; }
      return f === l ? `سورة ${sName(f.s)} — الآية ${AR(f.a)}` : f.s === l.s ? `سورة ${sName(f.s)} — الآيات ${AR(f.a)}–${AR(l.a)}` : `${sName(f.s)} ${AR(f.a)} — ${sName(l.s)} ${AR(l.a)}`;
    };
    function drawHeader(sc, t) {
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
      if (clean) {
        const g = sc.gs.length === 1 ? sc.gs[0] : segOf(sc, t), f = sc.gs[0], l = sc.gs[sc.gs.length - 1];
        const tt = f === l || mode === 'mushaf' ? `سورة ${sName(g.s)} · الآية ${AR(g.a)}` : `سورة ${sName(f.s)} · الآيات ${AR(f.a)}–${AR(l.a)}`;
        x.save(); x.globalAlpha *= 0.8; x.fillStyle = th.fg; x.font = `${24 * u}px Plex, sans-serif`; x.fillText(tt, cx, G.title); x.globalAlpha = 0.9; x.fillStyle = th.ac; x.fillRect(cx - 28 * u, G.title + 22 * u, 56 * u, 2 * u); x.restore();
        return;
      }
      if (!bottom) {
        if (G.orn) { x.fillStyle = th.bd; x.font = `${54 * u}px AmiriQ, serif`; x.fillText('۞', cx, G.orn); }
        x.fillStyle = th.ac; x.font = `${40 * u}px AmiriQ, serif`; x.fillText(titleOf(sc, t), cx, G.title);
      } else { x.fillStyle = th.ac; x.font = `${30 * u}px AmiriQ, serif`; x.fillText(titleOf(sc, t) + '، بصوت ' + reciter, cx, G.title); }
    }
    function drawTextScreen(sc, t) {
      drawHeader(sc, t);
      const scIn = clamp((t - sc.start + 0.2) / 0.5), fs = sc.fs;
      let curLine = -1;
      if (fx === 'line') for (const p of sc.pos) if (t >= appearT(p.tk) - 0.15) curLine = Math.max(curLine, p.li);
      const items = [];
      for (const p of sc.pos) {
        const at = appearT(p.tk), sg = segs[p.tk.k];
        let a = 0, dy = 0, hi = false;
        if (fx === 'karaoke') { const k = clamp((t - at) / 0.2); a = scIn * (0.38 + 0.62 * k); hi = k > 0.5; }
        else if (fx === 'whole') { const k = clamp((t - sg.start + 0.2) / 0.5); a = k; dy = (1 - k) * 18 * u; }
        else if (fx === 'line') { if (p.li <= curLine) { const first = sc.pos.find((z) => z.li === p.li), k = clamp((t - appearT(first.tk) + 0.15) / 0.4); a = k * (p.li === curLine ? 1 : 0.55); dy = (1 - k) * 16 * u; } }
        else {
          const wa = CR && !['type', 'none'].includes(vOpt.wa) ? 'sew' : vOpt.wa || 'rise';
          if (wa === 'sew' && !p.tk.num) { const k2 = clamp((t - at) / Math.max(0.3, Math.min(0.8, p.tk.t.length * 0.07))); if (k2 > 0) items.push({ tk: p.tk, x: p.x, y: p.y, w: p.w, a: 1, dy: 0, hi, wipe: k2 }); continue; }
          const D = wa === 'type' ? Math.max(0.25, Math.min(0.7, p.tk.t.length * 0.06)) : wa === 'none' ? 0.01 : 0.35, k = clamp((t - at) / D);
          if (wa === 'type' && !p.tk.num) { if (k > 0) { const n = Math.max(1, Math.ceil([...p.tk.t].length * k)); items.push({ tk: p.tk, x: p.x, y: p.y, w: p.w, a: 1, dy: 0, hi, txt: k >= 1 ? null : [...p.tk.t].slice(0, n).join('') }); } continue; }
          a = k; dy = wa === 'rise' ? (1 - k) * 14 * u : wa === 'drop' ? -(1 - ease(k)) * 22 * u : 0;
          if (wa === 'zoom') { items.push({ tk: p.tk, x: p.x, y: p.y, w: p.w, a: k, dy: 0, hi, sc: 0.55 + 0.45 * ease(k) + Math.sin(k * Math.PI) * 0.08 }); continue; }
        }
        items.push({ tk: p.tk, x: p.x, y: p.y, w: p.w, a, dy, hi });
      }
      textBox(items, fs); drawToks(items, fs, t);
      if (G.subH) drawSub(sc, t);
    }
    // الشريط المتحرك: يصعد النص متصلاً، والسطر الجاري ثابت قرب أعلى منطقة النص
    function drawRoll(sc, t) {
      drawHeader(sc, t);
      const R = roll, focus = G.top + (G.bot - G.top) * 0.32;
      let li = 0; for (let i = 0; i < R.n; i++) if (t >= R.lineAt[i].t0 - 0.2) li = i;
      const L = R.lineAt[li], nx = R.lineAt[li + 1], span = nx ? Math.max(0.3, nx.t0 - L.t0) : Math.max(0.3, L.t1 - L.t0 + 0.6);
      const off = focus - (li + clamp((t - L.t0) / span)) * R.lh;
      const items = [];
      for (const p of R.pos) {
        const y = p.y + off; if (y < G.top - R.lh || y > G.bot + R.lh) continue;
        const edge = Math.min(clamp((y - (G.top - R.lh * 0.2)) / (R.lh * 1.1)), clamp((G.bot + R.lh * 0.2 - y) / (R.lh * 1.1)));
        const done = t >= appearT(p.tk) - 0.05;
        items.push({ tk: p.tk, x: p.x, y, w: p.w, a: edge * (done ? 1 : 0.42), hi: done && fx === 'scroll' && vOpt.rollHi !== false && Math.abs(appearT(p.tk) - t) < 0.6 });
      }
      x.save(); x.beginPath(); x.rect(0, G.top - R.lh * 0.6, W, G.bot - G.top + R.lh * 1.2); x.clip();
      textBox(items.filter((i) => i.y > G.top - R.lh * 0.4 && i.y < G.bot + R.lh * 0.4), R.fs); drawToks(items, R.fs, t);
      x.restore();
    }
    function drawPageScreen(sc, t) {
      const { card: cd, fs, fam, lh } = sc, g = segOf(sc, t), cur = g.s + ':' + g.a;
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
      if (!land) { x.fillStyle = th.ac; x.font = `${40 * u}px AmiriQ, serif`; x.fillText(titleOf(sc, t), cx, Math.min(H * 0.11, cd.y - 34 * u)); }
      else if (W > H * 1.2) { const rx = (cd.x + cd.w + W - 40 * u) / 2; x.fillStyle = th.ac; x.font = `${34 * u}px AmiriQ, serif`; x.fillText('سورة ' + sName(g.s), rx, H * 0.44); x.fillText('الآية ' + AR(g.a), rx, H * 0.53); }
      x.save(); if (useM) { x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 24 * u; }
      x.fillStyle = '#fbf6e9'; x.beginPath(); x.roundRect(cd.x, cd.y, cd.w, cd.h, 14 * u); x.fill(); x.restore();
      x.strokeStyle = th.bd; x.lineWidth = 3 * u; x.beginPath(); x.roundRect(cd.x + 8 * u, cd.y + 8 * u, cd.w - 16 * u, cd.h - 16 * u, 10 * u); x.stroke();
      x.fillStyle = '#6b5a2e'; x.font = `${Math.max(16, cd.h * 0.024)}px Plex, sans-serif`;
      x.textAlign = 'right'; x.fillText('سورة ' + sc.name, cd.x + cd.w - cd.w * 0.08, cd.y + cd.h * 0.045);
      x.textAlign = 'left'; if (sc.juz) x.fillText('الجزء ' + AR(sc.juz), cd.x + cd.w * 0.08, cd.y + cd.h * 0.045);
      x.textAlign = 'center'; x.fillText(AR(sc.page), cx, cd.y + cd.h - cd.h * 0.035);
      x.fillStyle = rgba(/^#[0-9a-f]{6}$/i.test(th.bd) ? th.bd : '#d9b25a', 0.32);
      for (const it of sc.items) if (it.t === 'w' && it.key === cur && t >= sc.start - 0.05) { x.beginPath(); x.roundRect(it.x - it.w - 2 * u, it.y - lh * 0.44, it.w + 4 * u, lh * 0.88, 6 * u); x.fill(); }
      x.textAlign = 'right'; x.fillStyle = '#1b1b1b';
      const base = x.globalAlpha;
      for (const it of sc.items) {
        if (it.t === 'w') { x.font = `${fs}px ${fam}`; x.globalAlpha = base * (it.in ? 1 : 0.35); x.fillText(it.c, it.x, it.y); }
        else if (it.t === 'hd') {
          x.globalAlpha = base; const hw = cd.w * 0.84, hh = lh * 0.8;
          if (sc.qhd && sc.qhd.naturalWidth) x.drawImage(sc.qhd, cx - hw / 2, it.y - hh / 2, hw, hh);
          x.font = `${fs * 1.15}px QSUR`; const a1 = String.fromCharCode(0xE000), a2 = String.fromCharCode(parseInt('E' + String(it.s).padStart(3, '0'), 16));
          const w1 = x.measureText(a1).width, w2 = x.measureText(a2).width, gp = fs * 0.3, r0 = cx + (w1 + w2 + gp) / 2;
          x.fillText(a1, r0, it.y); x.fillText(a2, r0 - w1 - gp, it.y);
        } else if (it.t === 'bas') {
          x.globalAlpha = base; x.font = `${fs}px QPC1`; const gl = ['ﱁ', 'ﱂ', 'ﱃ', 'ﱄ'], ws = gl.map((c) => x.measureText(c).width), gp = fs * 0.25;
          let xr = cx + (ws.reduce((m, n) => m + n, 0) + gp * 3) / 2; gl.forEach((c, j) => { x.fillText(c, xr, it.y); xr -= ws[j] + gp; });
        }
      }
      x.globalAlpha = base; x.textAlign = 'center';
    }
    const drawScreen = (sc, t) => (mode === 'mushaf' ? drawPageScreen(sc, t) : scroll ? drawRoll(sc, t) : drawTextScreen(sc, t));
    function withTf(fn, p, dir) {
      x.save();
      if (bottom) { x.beginPath(); x.roundRect(44 * u, G.y0, W - 88 * u, G.y1 - G.y0, 22 * u); x.clip(); }
      const e = ease(p);
      if (trK === 'fade') x.globalAlpha = dir > 0 ? e : 1 - e;
      else if (trK === 'slide') { x.globalAlpha = dir > 0 ? e : 1 - e; x.translate(dir > 0 ? -(1 - e) * W * 0.3 : e * W * 0.3, 0); }
      else if (trK === 'rise') { x.globalAlpha = dir > 0 ? e : 1 - e; x.translate(0, dir > 0 ? (1 - e) * 60 * u : -e * 60 * u); }
      else if (trK === 'blur') { x.globalAlpha = dir > 0 ? e : 1 - e; const b = (dir > 0 ? 1 - e : e) * 10 * u; if (b > 0.3) x.filter = `blur(${b.toFixed(1)}px)`; }
      else if (trK === 'zoom') { const s = dir > 0 ? 0.9 + 0.1 * e : 1 + 0.08 * e; x.globalAlpha = dir > 0 ? e : 1 - e; x.translate(cx, H / 2); x.scale(s, s); x.translate(-cx, -H / 2); }
      fn(); x.restore();
    }
    // موجة التلاوة
    const envAt = (t) => { const i = Math.max(0, Math.min(env.length - 1, Math.round(t * 30))); return env[i] || 0; };
    function drawWave(t) {
      if (!vOpt.wave || vOpt.wave === 'none') return;
      const y = bottom ? G.y0 - 34 * u : land ? H * 0.845 : H * 0.83, ww = W * (land ? 0.42 : 0.56), hmax = 24 * u;
      x.save(); x.shadowBlur = 0; x.fillStyle = th.ac; x.strokeStyle = th.ac; x.globalAlpha = 0.85;
      if (vOpt.wave === 'bars') {
        const n = 31, bw = ww / n;
        for (let i = 0; i < n; i++) { const d = Math.abs(i - (n - 1) / 2), v = envAt(t - d * 0.035) * (1 - d / n * 0.6), h = Math.max(2 * u, v * hmax); x.beginPath(); x.roundRect(cx - ww / 2 + i * bw + bw * 0.25, y - h / 2, bw * 0.5, h, bw * 0.25); x.fill(); }
      } else {
        x.lineWidth = 2.5 * u; x.beginPath();
        for (let i = 0; i <= 80; i++) { const fx2 = i / 80, xx = cx - ww / 2 + fx2 * ww, d = Math.abs(fx2 - 0.5) * 2, v = envAt(t - d * 0.4) * Math.sin(fx2 * Math.PI) ; const yy = y + Math.sin(fx2 * 18 + t * 9) * v * hmax * 0.6; i ? x.lineTo(xx, yy) : x.moveTo(xx, yy); }
        x.stroke();
      }
      x.restore();
    }
    const TRD = 0.45, barY = H - (land ? 44 : 80) * u;

    // الإطار المختار
    function diamond(px, py, r) { x.beginPath(); x.moveTo(px, py - r); x.lineTo(px + r, py); x.lineTo(px, py + r); x.lineTo(px - r, py); x.closePath(); x.fill(); }
    function ornLine(y, half) {
      x.lineWidth = 1.5 * u; x.beginPath(); x.moveTo(cx - half, y); x.lineTo(cx - 14 * u, y); x.moveTo(cx + 14 * u, y); x.lineTo(cx + half, y); x.stroke();
      diamond(cx, y, 7 * u); diamond(cx - half, y, 3.5 * u); diamond(cx + half, y, 3.5 * u);
    }
    const txY0 = bottom ? G.y0 : Math.max(40 * u, G.title - 46 * u), txY1 = bottom ? G.y1 : G.bot + G.subH + 22 * u;
    /* ===== المظاهر اليدوية: الكسوة المطرّزة، والمخطوطة الملفوفة، والرسالة المختومة ===== */
    let CT = null;
    function craftTex() {
      if (CT) return CT; CT = {};
      // غرز الخيط: خطوط مائلة متناوبة الإضاءة
      const sc = Math.max(4, Math.round(6 * u)), sp = document.createElement('canvas'); sp.width = sp.height = sc; const sx = sp.getContext('2d');
      sx.fillStyle = 'rgba(255,245,210,.35)'; sx.fillRect(0, 0, sc, sc); sx.strokeStyle = 'rgba(60,40,10,.55)'; sx.lineWidth = Math.max(1, sc * 0.22);
      sx.beginPath(); sx.moveTo(-1, sc + 1); sx.lineTo(sc + 1, -1); sx.stroke(); sx.strokeStyle = 'rgba(255,250,225,.5)'; sx.lineWidth = Math.max(0.6, sc * 0.1); sx.beginPath(); sx.moveTo(-1, sc * 0.55); sx.lineTo(sc * 0.55, -1); sx.stroke();
      CT.stitch = x.createPattern(sp, 'repeat');
      // تفاوت الحبر
      const ip = document.createElement('canvas'); ip.width = ip.height = 96; const ix = ip.getContext('2d'), id = ix.createImageData(96, 96);
      for (let i = 0; i < id.data.length; i += 4) { const v = Math.random(); id.data[i] = 90; id.data[i + 1] = 60; id.data[i + 2] = 30; id.data[i + 3] = v < 0.5 ? 0 : Math.round((v - 0.5) * 120); }
      ix.putImageData(id, 0, 0); CT.inkp = x.createPattern(ip, 'repeat');
      if (CR === 'kiswa') {
        // قماش أسود منسوج: نسيج قطري خفيف وحبيبات
        const c = document.createElement('canvas'); c.width = W; c.height = H; const cx2 = c.getContext('2d'), d = cx2.createImageData(W, H), D = d.data, k = Math.max(2, Math.round(3 * u));
        for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) { const i = (yy * W + xx) * 4, tw = ((xx + yy) % (k * 2) < k ? 5 : -3) + ((xx % k === 0) ? -4 : 0), n = (Math.random() - 0.5) * 10, v = 13 + tw + n; D[i] = v + 1; D[i + 1] = v; D[i + 2] = v - 1; D[i + 3] = 255; }
        cx2.putImageData(d, 0, 0); const vg = cx2.createRadialGradient(W / 2, H * 0.45, H * 0.2, W / 2, H / 2, H * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); cx2.fillStyle = vg; cx2.fillRect(0, 0, W, H);
        CT.bg = c;
      } else {
        // رقّ/ورق: لون دافئ، ألياف، حواف أغمق
        const P = paperRect(), pw = Math.ceil(P.x1 - P.x0), ph = Math.ceil(P.y1 - P.y0), c = document.createElement('canvas'); c.width = pw; c.height = ph; const px = c.getContext('2d');
        px.fillStyle = CR === 'scroll' ? '#ead8b0' : '#f1e6cc'; px.fillRect(0, 0, pw, ph);
        const d = px.getImageData(0, 0, pw, ph), D = d.data;
        for (let i = 0; i < D.length; i += 4) { const n = (Math.random() - 0.5) * 16; D[i] += n; D[i + 1] += n; D[i + 2] += n * 0.8; }
        px.putImageData(d, 0, 0);
        px.globalAlpha = 0.07; px.strokeStyle = '#6b4a20'; px.lineWidth = 1; for (let i = 0; i < pw * ph / 2500; i++) { const a = Math.random() * 6.28, l = 6 + Math.random() * 22, x0 = Math.random() * pw, y0 = Math.random() * ph; px.beginPath(); px.moveTo(x0, y0); px.quadraticCurveTo(x0 + Math.cos(a + 0.5) * l / 2, y0 + Math.sin(a + 0.5) * l / 2, x0 + Math.cos(a) * l, y0 + Math.sin(a) * l); px.stroke(); }
        px.globalAlpha = 0.12; px.fillStyle = '#8a5a20'; for (let i = 0; i < 5; i++) { const r = (30 + Math.random() * 80) * u, x0 = Math.random() * pw, y0 = Math.random() * ph, g = px.createRadialGradient(x0, y0, 0, x0, y0, r); g.addColorStop(0, 'rgba(138,90,32,.6)'); g.addColorStop(1, 'rgba(138,90,32,0)'); px.fillStyle = g; px.fillRect(x0 - r, y0 - r, r * 2, r * 2); }
        px.globalAlpha = 1; const eg = px.createRadialGradient(pw / 2, ph / 2, Math.min(pw, ph) * 0.35, pw / 2, ph / 2, Math.max(pw, ph) * 0.62); eg.addColorStop(0, 'rgba(90,55,20,0)'); eg.addColorStop(1, 'rgba(90,55,20,.38)'); px.fillStyle = eg; px.fillRect(0, 0, pw, ph);
        CT.paper = c;
        const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const bx = c2.getContext('2d'), gr = bx.createLinearGradient(0, 0, 0, H); th.g.forEach((cc, i) => gr.addColorStop(i / (th.g.length - 1), cc)); bx.fillStyle = gr; bx.fillRect(0, 0, W, H);
        const d2 = bx.getImageData(0, 0, W, H), E = d2.data; for (let i = 0; i < E.length; i += 4) { const n = (Math.random() - 0.5) * 9; E[i] += n; E[i + 1] += n; E[i + 2] += n; } bx.putImageData(d2, 0, 0);
        CT.bg = c2;
      }
      return CT;
    }
    function paperRect() { return land ? { x0: W * 0.2, x1: W * 0.8, y0: H * 0.07, y1: H * 0.86 } : { x0: W * 0.065, x1: W * 0.935, y0: H * 0.085, y1: H * 0.905 }; }
    function craftBg(t) {
      const T = craftTex();
      if (CR === 'kiswa') { x.drawImage(T.bg, 0, 0); return; }
      if (useM && vMedia) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); drawCover(x, vMedia, W, H, vOpt.blur); x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, 0, W, H); } else x.drawImage(T.bg, 0, 0);
      if (t >= CRI) drawPaperOpen();
    }
    const tilt = () => (CR === 'letter' ? -0.008 : 0);
    function paperShadow(fn) { x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 30 * u; x.shadowOffsetY = 12 * u; fn(); x.restore(); }
    function rod(xa, xb, y, r) {
      const g = x.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, '#2a170b'); g.addColorStop(0.45, '#7a4b25'); g.addColorStop(0.6, '#8f5a2e'); g.addColorStop(1, '#1f1108');
      x.fillStyle = g; x.beginPath(); x.roundRect(xa, y - r, xb - xa, r * 2, r); x.fill();
      for (const ex of [xa, xb]) { const kg = x.createRadialGradient(ex - r * 0.3, y - r * 0.3, 0, ex, y, r * 1.6); kg.addColorStop(0, '#b07a42'); kg.addColorStop(1, '#2a170b'); x.fillStyle = kg; x.beginPath(); x.ellipse(ex, y, r * 1.05, r * 1.5, 0, 0, 7); x.fill(); }
    }
    function scrollRoll(xa, xb, y, r) { // لفافة الرقّ نفسها
      const g = x.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, '#9c7b4a'); g.addColorStop(0.35, '#f0dfb8'); g.addColorStop(0.6, '#e2cb9a'); g.addColorStop(1, '#6e5230');
      x.fillStyle = g; x.beginPath(); x.roundRect(xa, y - r, xb - xa, r * 2, r * 0.35); x.fill();
      x.strokeStyle = 'rgba(90,60,25,.35)'; x.lineWidth = 1 * u; for (const k of [0.3, 0.62]) { x.beginPath(); x.moveTo(xa, y - r + r * 2 * k); x.lineTo(xb, y - r + r * 2 * k); x.stroke(); }
      for (const ex of [xa, xb]) { x.fillStyle = '#c9ad7a'; x.beginPath(); x.ellipse(ex, y, r * 0.3, r, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(90,60,25,.5)'; for (let q = 1; q <= 3; q++) { x.beginPath(); x.ellipse(ex, y, r * 0.3 * q / 3.4, r * q / 3.4, 0, 0, 7); x.stroke(); } }
    }
    function drawPaperOpen() {
      const P = paperRect(), T = craftTex();
      x.save(); x.translate(cx, H / 2); x.rotate(tilt()); x.translate(-cx, -H / 2);
      paperShadow(() => { x.fillStyle = '#e8d6ae'; x.fillRect(P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0); });
      x.drawImage(T.paper, P.x0, P.y0);
      if (CR === 'scroll') { const r = 13 * u; rod(P.x0 - 22 * u, P.x1 + 22 * u, P.y0, r); rod(P.x0 - 22 * u, P.x1 + 22 * u, P.y1, r); }
      else { // آثار الطيّ وبقايا الختم
        const h3 = (P.y1 - P.y0) / 3;
        for (const k of [1, 2]) { const yy = P.y0 + h3 * k, g = x.createLinearGradient(0, yy - 6 * u, 0, yy + 6 * u); g.addColorStop(0, 'rgba(80,50,20,0)'); g.addColorStop(0.5, 'rgba(80,50,20,.16)'); g.addColorStop(0.55, 'rgba(255,250,235,.35)'); g.addColorStop(1, 'rgba(255,250,235,0)'); x.fillStyle = g; x.fillRect(P.x0, yy - 6 * u, P.x1 - P.x0, 12 * u); }
        x.fillStyle = 'rgba(140,25,20,.55)'; const sy = P.y0 + h3 * 2 + 8 * u; for (const [dx, dy, r] of [[-6, 4, 5], [5, 7, 3.5], [1, 12, 2.5]]) { x.beginPath(); x.arc(cx + dx * u, sy + dy * u, r * u, 0, 7); x.fill(); }
      }
      x.restore();
    }
    function waxSeal(px, py, r, crack, open) {
      x.save(); x.translate(px, py);
      const half = (sgn) => { x.save(); x.translate(sgn * open * r * 1.2, open * open * r * 6); x.rotate(sgn * open * 0.9); x.beginPath(); x.moveTo(0, -r * 1.1); for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + sgn * (i / 12) * Math.PI, rr = r * (1 + Math.sin(i * 2.3) * 0.06); x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.lineTo(0, r * 1.1); for (let i = 0; i < 6; i++) x.lineTo(sgn * (i % 2 ? 2 : -1) * u, r * 1.1 - i * r * 0.37); x.closePath();
        const g = x.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r * 1.2); g.addColorStop(0, '#c8372b'); g.addColorStop(1, '#6e0f0b'); x.fillStyle = g; x.globalAlpha = 1 - open * 0.9; x.fill();
        x.strokeStyle = 'rgba(60,5,5,.6)'; x.lineWidth = 1.5 * u; x.beginPath(); x.arc(0, 0, r * 0.62, 0, 7); x.stroke(); x.restore(); };
      half(-1); half(1);
      if (!open) { x.fillStyle = 'rgba(70,8,6,.75)'; x.font = `${r * 0.8}px AmiriQ, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = 'rgba(60,5,5,.55)'; x.lineWidth = 1.2 * u; for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; x.beginPath(); x.moveTo(Math.cos(an) * r * 0.18, Math.sin(an) * r * 0.18); x.lineTo(Math.cos(an) * r * 0.5, Math.sin(an) * r * 0.5); x.stroke(); } }
      if (crack > 0 && !open) { x.strokeStyle = 'rgba(30,0,0,.9)'; x.lineWidth = 1.6 * u; x.beginPath(); x.moveTo(0, -r * 1.1); for (let i = 1; i <= 6; i++) { const yy = -r * 1.1 + (r * 2.2 * i / 6) * crack; x.lineTo((i % 2 ? 2.5 : -2) * u, yy); } x.stroke(); }
      x.restore();
    }
    function craftIntro(t) {
      const P = paperRect(), T = craftTex(), pw = P.x1 - P.x0, ph = P.y1 - P.y0;
      if (CR === 'scroll') {
        const r0 = 13 * u, a = ease(clamp(t / 0.6)), cord = clamp((t - 0.6) / 0.45), un = ease(clamp((t - 1.05) / 1.6));
        const edge = P.y0 + ph * un, R = (26 - 10 * un) * u;
        x.save(); x.globalAlpha = a; x.translate(0, (1 - a) * -60 * u);
        if (un > 0) { x.save(); x.beginPath(); x.rect(P.x0 - 40 * u, P.y0, pw + 80 * u, edge - P.y0); x.clip(); paperShadow(() => { x.fillStyle = '#e8d6ae'; x.fillRect(P.x0, P.y0, pw, ph); }); x.drawImage(T.paper, P.x0, P.y0); x.restore(); }
        rod(P.x0 - 22 * u, P.x1 + 22 * u, P.y0, r0);
        x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 18 * u; x.shadowOffsetY = 8 * u; scrollRoll(P.x0 - 4 * u, P.x1 + 4 * u, edge + R * 0.6, R); x.restore();
        rod(P.x0 - 22 * u, P.x1 + 22 * u, edge + R * 0.6, r0 * (un > 0.98 ? 1 : 0.0001) + 0.001);
        if (cord < 1) { // الخيط الجلدي ينحلّ ويسقط
          x.save(); x.globalAlpha = a * (1 - cord); x.translate(cx, edge + R * 0.6 + cord * cord * 140 * u); x.rotate(cord * 0.6);
          x.strokeStyle = '#5a2a12'; x.lineWidth = 4 * u; x.beginPath(); x.ellipse(0, 0, 10 * u, R * 1.05, 0, 0, 7); x.stroke();
          x.beginPath(); x.moveTo(0, R); x.quadraticCurveTo(14 * u, R + 30 * u, 6 * u, R + 55 * u); x.moveTo(0, R); x.quadraticCurveTo(-12 * u, R + 28 * u, -8 * u, R + 50 * u); x.stroke(); x.restore();
        }
        x.restore(); return;
      }
      // الرسالة: تظهر مطويّة، ينكسر الختم، وتنفتح الطيّات
      const h3 = ph / 3, a = ease(clamp(t / 0.55)), crack = clamp((t - 0.55) / 0.3), brk = ease(clamp((t - 0.85) / 0.45)), f1 = ease(clamp((t - 1.2) / 0.7)), f2 = ease(clamp((t - 1.85) / 0.7));
      x.save(); x.translate(cx, H / 2); x.rotate(tilt()); x.scale(0.94 + 0.06 * a, 0.94 + 0.06 * a); x.translate(-cx, -H / 2); x.globalAlpha = a;
      const mid = P.y0 + h3; // اللوح الأوسط ثابت
      const panel = (sy, hh, srcY, back) => { if (hh <= 0.5) return; if (back) { const g = x.createLinearGradient(0, sy, 0, sy + hh); g.addColorStop(0, '#d9c59a'); g.addColorStop(1, '#ead9b4'); x.fillStyle = g; x.fillRect(P.x0, sy, pw, hh); } else x.drawImage(T.paper, 0, srcY, pw, h3, P.x0, sy, pw, hh); };
      paperShadow(() => { x.fillStyle = '#e8d6ae'; const top = f1 > 0.5 ? mid - h3 * Math.sin((f1 - 0.5) * Math.PI) : mid, bot = f2 > 0.5 ? mid + h3 + h3 * Math.sin((f2 - 0.5) * Math.PI) : mid + h3; x.fillRect(P.x0, top, pw, bot - top); });
      panel(mid, h3, h3, false);
      // الطيّة السفلى (تحت العليا): مطويّة فوق الوسط ثم تنزل
      { const c = Math.cos(f2 * Math.PI); if (c > 0) panel(mid + h3 - h3 * c, h3 * c, 0, true); else panel(mid + h3, -h3 * c, h3 * 2, false); }
      // الطيّة العليا: فوق كل شيء ثم ترتفع
      { const c = Math.cos(f1 * Math.PI); if (c > 0) panel(mid, h3 * c, 0, true); else panel(mid + h3 * c, -h3 * c, 0, false); }
      x.restore();
      if (f1 < 0.5) waxSeal(cx, mid + h3 * Math.cos(f1 * Math.PI) - 2 * u, 30 * u, crack, brk);
      else if (brk < 1) waxSeal(cx, mid + h3 - 2 * u, 30 * u, 1, brk);
    }
    function kiswaBorder() { // حزام مطرّز: خطّان من الغرز حول الشاشة
      x.save(); x.strokeStyle = '#c9a24b'; x.globalAlpha = 0.8; x.lineWidth = 2.2 * u; x.setLineDash([7 * u, 4 * u]);
      for (const m of [30 * u, 42 * u]) { x.strokeRect(m, m, W - 2 * m, H - 2 * m); x.lineWidth = 1.2 * u; }
      x.setLineDash([]); x.fillStyle = '#c9a24b'; for (const [px, py] of [[36, 36], [W / u - 36, 36], [36, H / u - 36], [W / u - 36, H / u - 36]]) { x.beginPath(); x.moveTo(px * u, py * u - 8 * u); x.lineTo(px * u + 8 * u, py * u); x.lineTo(px * u, py * u + 8 * u); x.lineTo(px * u - 8 * u, py * u); x.closePath(); x.fill(); }
      x.restore();
    }
    function drawFrameDeco() {
      x.save(); x.globalAlpha = 1; x.shadowBlur = 0; x.strokeStyle = th.bd; x.fillStyle = th.bd;
      const m = 28 * u;
      if (FR === 'classic') {
        x.lineWidth = 3 * u; x.strokeRect(m, m, W - 2 * m, H - 2 * m); x.globalAlpha = 0.5; x.lineWidth = 1 * u; x.strokeRect(40 * u, 40 * u, W - 80 * u, H - 80 * u);
      } else if (FR === 'corners') {
        const L = 110 * u, k = 22 * u;
        [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([px, py, sx, sy]) => {
          x.lineWidth = 3 * u; x.beginPath(); x.moveTo(px, py + sy * L); x.lineTo(px, py); x.lineTo(px + sx * L, py); x.stroke();
          x.lineWidth = 1.2 * u; x.beginPath(); x.moveTo(px + sx * k, py + sy * (L * 0.7)); x.lineTo(px + sx * k, py + sy * k); x.lineTo(px + sx * (L * 0.7), py + sy * k); x.stroke();
          x.beginPath(); x.moveTo(px + sx * 12 * u, py + sy * 40 * u); x.lineTo(px + sx * 40 * u, py + sy * 12 * u); x.stroke();
          diamond(px + sx * k * 2.2, py + sy * k * 2.2, 7 * u);
        });
      } else if (FR === 'arch') {
        const l = 44 * u, r = W - 44 * u, b = H - 34 * u, sh = land ? H * 0.1 : Math.min((r - l) * 0.62, H * 0.2), top = (land ? 14 : 34) * u;
        const path = (d) => { x.beginPath(); x.moveTo(l + d, b - d); x.lineTo(l + d, top + sh + d * 0.5); x.quadraticCurveTo(l + d, top + d * 1.6, cx, top + d); x.quadraticCurveTo(r - d, top + d * 1.6, r - d, top + sh + d * 0.5); x.lineTo(r - d, b - d); x.stroke(); };
        x.lineWidth = 3.5 * u; path(0); x.globalAlpha = 0.55; x.lineWidth = 1.2 * u; path(12 * u); x.globalAlpha = 1;
        diamond(cx, top - 1 * u, 9 * u); x.lineWidth = 3.5 * u; x.beginPath(); x.moveTo(l - 10 * u, b); x.lineTo(r + 10 * u, b); x.stroke();
      } else if (FR === 'mushaf') {
        const bw = 22 * u, o = 18 * u;
        x.fillStyle = th.bd; x.fillRect(o, o, W - 2 * o, H - 2 * o);
        x.fillStyle = 'rgba(0,0,0,.18)'; for (let k = o + 6 * u; k < W - o; k += 18 * u) { x.beginPath(); x.arc(k + 4 * u, o + bw / 2, 4 * u, 0, 7); x.arc(k + 4 * u, H - o - bw / 2, 4 * u, 0, 7); x.fill(); }
        for (let k = o + 6 * u; k < H - o; k += 18 * u) { x.beginPath(); x.arc(o + bw / 2, k + 4 * u, 4 * u, 0, 7); x.arc(W - o - bw / 2, k + 4 * u, 4 * u, 0, 7); x.fill(); }
        const ix = o + bw, iy = o + bw;
        x.fillStyle = useM ? 'rgba(248,241,222,.9)' : '#f8f1de'; x.fillRect(ix, iy, W - 2 * ix, H - 2 * iy);
        x.strokeStyle = '#14533f'; x.lineWidth = 2 * u; x.strokeRect(ix + 8 * u, iy + 8 * u, W - 2 * ix - 16 * u, H - 2 * iy - 16 * u);
      } else if (FR === 'minimal') {
        if (!bottom && !clean) { ornLine(G.title + 34 * u, Math.min(W * 0.28, 200 * u)); ornLine(txY1 - 8 * u, Math.min(W * 0.28, 200 * u)); }
      } else if (FR === 'glass') {
        if (!bottom) {
          const gx = 40 * u, dark = lumHex(th.fg) < 0.4;
          x.fillStyle = dark ? 'rgba(255,255,255,.42)' : 'rgba(255,255,255,.12)'; x.beginPath(); x.roundRect(gx, txY0, W - 2 * gx, txY1 - txY0, 34 * u); x.fill();
          x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 1.5 * u; x.stroke();
        }
      } else if (FR === 'cinema') {
        const bh = H * (land ? 0.06 : 0.07); x.fillStyle = '#060606'; x.fillRect(0, 0, W, bh); x.fillRect(0, H - bh, W, bh);
        x.globalAlpha = 0.8; x.fillStyle = th.bd; x.fillRect(W * 0.3, bh - 2 * u, W * 0.4, 2 * u); x.fillRect(W * 0.3, H - bh, W * 0.4, 2 * u);
      }
      x.restore();
    }
    // خلفية كل آية: تبدأ مع الآية وتنتقل بنعومة، والآية بلا خلفية تبقى على ما قبلها؛ وقبل أول خلفية: الخلفية العامة
    const ayIdx = []; { let last = -1; AYB.forEach((b, i) => { if (b) last = i; ayIdx.push(last); }); }
    const ayAt = (t) => { let k = 0; for (let i = 0; i < segs.length; i++) if (t >= segs[i].start - 0.35) k = i; return k; };
    const bgOfSeg = (k) => (ayIdx[k] >= 0 ? AYB[ayIdx[k]] : null);
    const AYX = 0.7;
    function paintBg(b) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); const el = b ? b.el : gM; if (el) { drawCover(x, el, W, H, vOpt.blur); drawDim(x, W, H); } else { const gr = x.createLinearGradient(0, 0, 0, H); (VTH[vOpt.th] || VTH.green).g.forEach((c, i, A) => gr.addColorStop(i / (A.length - 1), c)); x.fillStyle = gr; x.fillRect(0, 0, W, H); } }
    function drawAyBg(t) {
      const k = ayAt(t), cur = bgOfSeg(k), pv = k > 0 ? bgOfSeg(k - 1) : cur, p = cur !== pv ? clamp((t - (segs[k].start - 0.35)) / AYX) : 1;
      if (p < 1) { paintBg(pv); x.save(); x.globalAlpha = ease(p); paintBg(cur); x.restore(); } else paintBg(cur);
    }
    // مقاطع الخلفيات: يُضبط وقت المقطع الجاري (للإنشاء إطاراً إطاراً)
    const ayVids = [...new Set(AYB.filter((b) => b && b.kind === 'video').map((b) => b.el))];
    async function syncMedia(t) {
      if (!hasAy) return; const k = ayAt(t), b = bgOfSeg(k), pb = k > 0 ? bgOfSeg(k - 1) : null;
      for (const z of [b, pb]) if (z && z.kind === 'video') { let i0 = AYB.indexOf(z); await seekVideo(z.el, Math.max(0, t - segs[i0].start + 0.35)); }
    }
    function frame(t) {
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.shadowBlur = 0; x.shadowColor = 'transparent';
      if (tplMode) { TPL.frame(t); return; }
      if (CR) { craftBg(t); if (t < CRI) { craftIntro(t); x.globalAlpha = 1; x.shadowBlur = 0; x.fillStyle = th.bd; x.fillRect(80 * u, barY, (W - 160 * u) * Math.min(1, t / END), 4 * u); return; } }
      else if (hasAy) drawAyBg(t);
      else if (useM) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); drawCover(x, vMedia, W, H, vOpt.blur); drawDim(x, W, H); }
      if (useM && clean && !CR) { const gg = x.createLinearGradient(0, 0, 0, G.bot + 90 * u); gg.addColorStop(0, 'rgba(8,6,16,.55)'); gg.addColorStop(0.7, 'rgba(8,6,16,.25)'); gg.addColorStop(1, 'rgba(8,6,16,0)'); x.fillStyle = gg; x.fillRect(0, 0, W, G.bot + 90 * u); }
      if (!useM && !CR) {
        const gr = x.createLinearGradient(0, 0, 0, H); th.g.forEach((c, i) => gr.addColorStop(i / (th.g.length - 1), c));
        x.fillStyle = gr; x.fillRect(0, 0, W, H);
        drawPattern(x, W, H, th, pat, t);
      }
      if (!CR) drawFrameDeco(); else if (CR === 'kiswa') kiswaBorder();
      if (bottom) {
        const dark = lumHex(th.fg) < 0.4;
        x.fillStyle = dark ? 'rgba(255,255,255,.62)' : 'rgba(0,0,0,.5)'; x.beginPath(); x.roundRect(44 * u, G.y0, W - 88 * u, G.y1 - G.y0, 22 * u); x.fill();
      }
      if (shd) { x.shadowColor = shC || th.sh; x.shadowBlur = shN * u; }
      // العنوان الافتتاحي بألوان القالب الحالي، ثم يبدأ النص
      if (INTRO && t < INTRO) { TPL.drawHookCard(t, { gold: th.ac, on: th.fg, muted: th.fg }, hookSub); x.shadowBlur = 0; const pr0 = Math.min(1, t / END); x.globalAlpha = 1; x.fillStyle = th.bd; x.fillRect(80 * u, barY, (W - 160 * u) * pr0, 4 * u); return; }
      let i = 0; for (let k = 0; k < screens.length; k++) if (t >= screens[k].start - 0.05) i = k;
      const p = (t - screens[i].start + 0.05) / TRD;
      if (i > 0 && p < 1 && trK !== 'none') { withTf(() => drawScreen(screens[i - 1], t), p, -1); withTf(() => drawScreen(screens[i], t), p, 1); }
      else drawScreen(screens[i], t);
      x.globalAlpha = 1; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
      drawWave(t);
      x.fillStyle = th.ac;
      if (bottom) { x.font = `${22 * u}px Plex, sans-serif`; x.globalAlpha = 0.85; x.fillText('القرآن الكريم', cx, H * 0.945); }
      else if (land) { x.font = `${24 * u}px Plex, sans-serif`; x.fillText('بصوت ' + reciter + '  —  القرآن الكريم', cx, H * (CR && CR !== 'kiswa' ? 0.82 : 0.9)); }
      else { const fo = CR && CR !== 'kiswa' ? 0.035 : 0; x.font = `${28 * u}px Plex, sans-serif`; x.fillText('بصوت ' + reciter, cx, H * (0.867 - fo)); x.globalAlpha = 0.85; x.fillText('القرآن الكريم', cx, H * (0.906 - fo)); }
      // توقيعك في الزاوية
      drawBrand();
      x.globalAlpha = 1; x.shadowBlur = 0; x.shadowColor = 'transparent';
      const pr = Math.min(1, t / END); x.fillStyle = th.bd; x.fillRect(80 * u, barY, (W - 160 * u) * pr, 4 * u);
    }
    // الهوية: الشعار واسم الصفحة في الزاوية التي اختارها المستخدم
    let brandRect = null;
    function drawBrand() {
      brandRect = null; if (!brandOn || (!vBrand.name && !logoImg)) return;
      const k = Math.max(0.6, Math.min(1.8, (vBrand.size || 100) / 100)), ls = 64 * u * k, fs = 22 * u * k, m = 56 * u, cr = vBrand.corner || 'bl';
      const top = cr[0] === 't', side = cr === 'free' ? 'f' : cr[1]; // l / r / c / f (مكان حر بالسحب)
      const y = cr === 'free' ? (vBrand.fy || 0.9) * H : top ? m + ls / 2 + (FR === 'cinema' ? H * 0.07 : 0) : barY - 26 * u - ls / 2;
      x.save(); x.globalAlpha = 0.92; x.font = `600 ${fs}px Plex, sans-serif`; x.textBaseline = 'middle';
      const nm = vBrand.name || '', tw = nm ? x.measureText(nm).width : 0, gap = logoImg && nm ? 10 * u : 0, lw = logoImg ? ls * (logoImg.naturalWidth / Math.max(1, logoImg.naturalHeight)) : 0, tot = lw + gap + tw;
      let x0 = side === 'l' ? m : side === 'r' ? W - m - tot : side === 'f' ? (vBrand.fx || 0.5) * W - tot / 2 : cx - tot / 2;
      brandRect = { x0, y0: y - ls / 2 - 8 * u, x1: x0 + tot, y1: y + ls / 2 + 8 * u };
      if (logoImg) { x.shadowBlur = 0; x.drawImage(logoImg, x0, y - ls / 2, lw, ls); x0 += lw + gap; }
      if (nm) { x.fillStyle = th.fg; x.direction = /[\u0600-\u06FF]/.test(nm) ? 'rtl' : 'ltr'; x.textAlign = x.direction === 'rtl' ? 'right' : 'left'; x.fillText(nm, x.direction === 'rtl' ? x0 + tw : x0, y); }
      x.restore(); x.textAlign = 'center'; x.direction = 'rtl';
    }
    // لحظة الغلاف: حين تكتمل الشاشة الأولى
    // الغلاف: منتصف العنوان الافتتاحي إن وُجد، وإلا حين تكتمل الشاشة الأولى
    const coverT = INTRO ? INTRO * 0.55 : tplMode ? Math.min(END - 0.3, segs[0].start + Math.min(3, segs[0].dur)) : Math.max(0.5, Math.min(END - 0.3, (screens[1] ? screens[1].start : segs[0].start + segs[0].dur) - 0.35));
    const f = list[0], l = list[list.length - 1];
    const name = `${list.length > 1 ? 'آيات' : 'آية'}-${sName(f[0])}-${f[1]}${list.length > 1 ? '-' + (l[0] === f[0] ? '' : sName(l[0]) + '-') + l[1] : ''}`;
    const job = { W, H, land, END, SR, all, frame, cv, mv, coverT, name, tpl: TPL, segs, sync: hasAy ? syncMedia : null, vids: ayVids, brandRect: () => brandRect, textBand: mode === 'text' && !tplMode && !bottom ? [Math.max(0, G.title - 50 * u), txY1] : null,
      prevT: INTRO ? INTRO + 0.6 : tplMode ? coverT : Math.max(0.5, Math.min(END - 0.3, (screens[1] ? screens[1].start : segs[0].start + segs[0].dur + 0.4) - 0.2)) };
    if (dry) return job;
    vJob = job;
    vJobKey = key;
    return vJob;
  }

  // صوت الوظيفة إلى AudioBuffer لتشغيله
  function jobBuffer(ac, job) { const b = ac.createBuffer(1, job.all.length, job.SR); b.getChannelData(0).set(job.all); return b; }
  const prevClass = (job) => 'vid-prev' + (job.land ? (job.W === job.H ? ' sq' : ' land') : '');
  const vidSt = (t) => { $('#vidSt').textContent = t; };
  function vidBusyUi(on) { vBusy = on; $('#vidGo').disabled = on; $('#vidPrev').disabled = on && !vPrevStop; }

  /* معاينة بالزمن الحقيقي دون إنشاء ملف */
  async function previewVideo() {
    if (vPrevStop) { vPrevStop(); return; }
    if (vBusy) return; vidBusyUi(true);
    let ac = null, stopped = false;
    try {
      const job = await prepareJob(vidSt);
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const src = ac.createBufferSource(); src.buffer = jobBuffer(ac, job); src.connect(ac.destination);
      $('#vidOut').innerHTML = ''; job.cv.className = prevClass(job); $('#vidOut').appendChild(job.cv);
      if (job.mv) { job.mv.currentTime = 0; await job.mv.play().catch(() => {}); } for (const v of job.vids || []) { v.currentTime = 0; v.play().catch(() => {}); }
      const t0 = ac.currentTime + 0.1; src.start(t0);
      $('#vidPrevL').textContent = 'إيقاف المعاينة'; vidSt('معاينة… يمكنك إيقافها في أي وقت');
      $('#vidPrev').disabled = false;
      await new Promise((res) => {
        vPrevStop = () => { stopped = true; res(); };
        const loop = () => { if (stopped) return; const t = ac.currentTime - t0; job.frame(Math.max(0, t)); if (t < job.END) requestAnimationFrame(loop); else res(); };
        requestAnimationFrame(loop);
      });
      vidSt(stopped ? 'أُوقفت المعاينة. اضغط «إنشاء الفيديو» لصنع الملف.' : 'انتهت المعاينة. اضغط «إنشاء الفيديو» لصنع الملف.');
    } catch (e) { vidSt('تعذّرت المعاينة: ' + ((e && e.message) || e)); }
    finally { vPrevStop = null; $('#vidPrevL').textContent = 'معاينة'; if (vJob && vJob.mv) vJob.mv.pause(); if (vJob) for (const v of vJob.vids || []) v.pause(); if (ac) ac.close().catch(() => {}); vidBusyUi(false); }
  }

  /* إنشاء سريع: كل إطار يُرسم ويُرمَّز مباشرة (أسرع من مدة الفيديو)، والناتج MP4 كامل بمدته الصحيحة */
  const fastOk = () => !!(window.VideoEncoder && window.AudioEncoder && window.VideoFrame && window.AudioData && window.Mp4Muxer);
  async function pickCodecs(W, H) {
    const lvl = W * H > 1.2e6 ? '28' : '1F', vc = ['avc1.6400' + lvl, 'avc1.4D00' + lvl, 'avc1.4200' + lvl, 'avc1.640028', 'avc1.42E01F'];
    let video = null, vmux = 'avc';
    for (const codec of vc) { try { const c = { codec, width: W, height: H, bitrate: vBitrate(W, H), framerate: 30, avc: { format: 'avc' } }; if ((await VideoEncoder.isConfigSupported(c)).supported) { video = c; break; } } catch {} }
    if (!video && window.__vtest) { const c = { codec: 'vp09.00.10.08', width: W, height: H, bitrate: vBitrate(W, H), framerate: 30 }; if ((await VideoEncoder.isConfigSupported(c)).supported) { video = c; vmux = 'vp9'; } } // للاختبار فقط
    let audio = null;
    for (const [codec, mux, sr] of [['mp4a.40.2', 'aac', 44100], ['opus', 'opus', 48000]]) { try { const c = { codec, sampleRate: sr, numberOfChannels: 1, bitrate: 96000 }; if ((await AudioEncoder.isConfigSupported(c)).supported) { audio = { cfg: c, mux }; break; } } catch {} }
    return video && audio ? { video, audio, vmux } : null;
  }
  async function resample(pcm, from, to) {
    if (from === to) return pcm;
    const oc = new OfflineAudioContext(1, Math.ceil(pcm.length * to / from), to), b = oc.createBuffer(1, pcm.length, from); b.getChannelData(0).set(pcm);
    const s = oc.createBufferSource(); s.buffer = b; s.connect(oc.destination); s.start(); return (await oc.startRendering()).getChannelData(0);
  }
  async function seekVideo(v, t) {
    if (!v || !v.duration) return;
    const tt = v.duration > 0 ? t % v.duration : 0; if (Math.abs(v.currentTime - tt) < 0.02) return;
    await new Promise((res) => { const done = () => { v.removeEventListener('seeked', done); res(); }; v.addEventListener('seeked', done); v.currentTime = tt; setTimeout(done, 400); });
  }
  async function encodeFast(job, cod) {
    const { W, H, END } = job, FPS = 30, N = Math.ceil(END * FPS);
    const muxer = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: cod.vmux || 'avc', width: W, height: H, frameRate: FPS }, audio: { codec: cod.audio.mux, sampleRate: cod.audio.cfg.sampleRate, numberOfChannels: 1 }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
    let err = null;
    const venc = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: (e) => { err = e; } });
    venc.configure(cod.video);
    $('#vidOut').innerHTML = ''; job.cv.className = prevClass(job); $('#vidOut').appendChild(job.cv);
    if (job.mv) job.mv.pause();
    for (let i = 0; i < N; i++) {
      if (err) throw err;
      const t = i / FPS;
      if (job.mv) await seekVideo(job.mv, t);
      if (job.sync) await job.sync(t);
      job.frame(t);
      const vf = new VideoFrame(job.cv, { timestamp: Math.round((i * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
      venc.encode(vf, { keyFrame: i % 60 === 0 }); vf.close();
      while (venc.encodeQueueSize > 6) await new Promise((r) => setTimeout(r, 4));
      if (i % 15 === 0) { vidSt(`جارٍ إنشاء الفيديو… ${AR(Math.round((i / N) * 100))}٪`); await new Promise((r) => setTimeout(r, 0)); }
    }
    await venc.flush(); venc.close();
    vidSt('جارٍ إضافة الصوت…');
    const sr = cod.audio.cfg.sampleRate, pcm = await resample(job.all, job.SR, sr);
    const aenc = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: (e) => { err = e; } });
    aenc.configure(cod.audio.cfg);
    const step = sr; // ثانية في كل دفعة
    for (let i = 0; i < pcm.length; i += step) {
      const part = pcm.slice(i, Math.min(pcm.length, i + step));
      const ad = new AudioData({ format: 'f32-planar', sampleRate: sr, numberOfFrames: part.length, numberOfChannels: 1, timestamp: Math.round((i * 1e6) / sr), data: part });
      aenc.encode(ad); ad.close();
      if (err) throw err;
    }
    await aenc.flush(); aenc.close();
    if (err) throw err;
    muxer.finalize();
    return new Blob([muxer.target.buffer], { type: 'video/mp4' });
  }
  /* إنشاء عادي بالزمن الحقيقي (للأجهزة التي لا تدعم الترميز السريع) */
  async function encodeRealtime(job) {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    try {
      $('#vidOut').innerHTML = ''; job.cv.className = prevClass(job); $('#vidOut').appendChild(job.cv);
      const vstream = job.cv.captureStream(30), dest = ac.createMediaStreamDestination();
      const src = ac.createBufferSource(); src.buffer = jobBuffer(ac, job); src.connect(dest);
      const stream = new MediaStream([...vstream.getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
      const mime = types.find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
      if (!mime) throw new Error('هذا الجهاز لا يدعم إنشاء الفيديو');
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: vBitrate(job.W, job.H), audioBitsPerSecond: 128000 });
      const chunks = []; rec.ondataavailable = (ev) => { if (ev.data.size) chunks.push(ev.data); };
      const done = new Promise((res) => (rec.onstop = res));
      rec.start(500);
      if (job.mv) { job.mv.currentTime = 0; await job.mv.play().catch(() => {}); } for (const v of job.vids || []) { v.currentTime = 0; v.play().catch(() => {}); }
      const t0 = ac.currentTime + 0.15; src.start(t0);
      vidSt('جارٍ إنشاء الفيديو… أبقِ الشاشة مفتوحة');
      await new Promise((res) => { const loop = () => { const t = ac.currentTime - t0; job.frame(Math.max(0, t)); if (t < job.END) requestAnimationFrame(loop); else res(); }; requestAnimationFrame(loop); });
      rec.stop(); await done; if (job.mv) job.mv.pause();
      return new Blob(chunks, { type: mime.split(';')[0] });
    } finally { ac.close().catch(() => {}); }
  }
  async function makeVideo() {
    if (vBusy || vPrevStop) return; vidBusyUi(true);
    $('#vidSave').classList.add('hidden'); $('#vidShare').classList.add('hidden'); $('#vidCover').classList.add('hidden');
    try {
      const job = await prepareJob(vidSt);
      const mb = (vBitrate(job.W, job.H) + 96000) * job.END / 8 / 1e6;
      vidSt(`حجم الفيديو المتوقع نحو ${AR(Math.max(0.1, Math.round(mb * 10) / 10))} ميغابايت…`);
      const cod = fastOk() ? await pickCodecs(job.W, job.H) : null;
      vBlob = cod ? await encodeFast(job, cod) : await encodeRealtime(job);
      const ext = vBlob.type.includes('mp4') ? 'mp4' : 'webm';
      vName = `${job.name}.${ext}`;
      $('#vidOut').innerHTML = `<video class="${prevClass(job)}" src="${URL.createObjectURL(vBlob)}" controls playsinline></video>`;
      $('#vidSave').classList.remove('hidden'); $('#vidCover').classList.remove('hidden'); if (window.IS_NATIVE) $('#vidShare').classList.remove('hidden');
      vidSt(`اكتمل الفيديو (${AR(Math.round(vBlob.size / 1e5) / 10)} ميغابايت، ${AR(Math.round(job.END))} ثانية).${ext === 'mp4' ? '' : ' صيغته WebM؛ بعض التطبيقات قد لا تقبله.'}`);
    } catch (e) { vidSt('تعذّر إنشاء الفيديو: ' + ((e && e.message) || e)); }
    finally { vidBusyUi(false); }
  }
  /* صورة الغلاف: لحظة اكتمال الشاشة الأولى */
  async function saveCover() {
    if (vBusy) return;
    try {
      const job = await prepareJob(vidSt);
      if (job.mv) await seekVideo(job.mv, job.coverT);
      if (job.sync) await job.sync(job.coverT);
      job.frame(job.coverT);
      const blob = await new Promise((r) => job.cv.toBlob(r, 'image/jpeg', 0.92));
      const b64 = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.readAsDataURL(blob); });
      const o = { name: `غلاف-${job.name}.jpg`, data: b64, mime: 'image/jpeg' };
      const r = window.IS_NATIVE && window.api.saveVideo ? await window.api.saveVideo(o) : await window.api.saveFile(o);
      if (r && r.ok) toast(window.IS_NATIVE ? `حُفظت صورة الغلاف في المعرض: ${r.where || 'Pictures/القرآن الكريم'} ✓` : 'حُفظت صورة الغلاف');
      else if (r && r.error) toast('تعذّر حفظ الصورة: ' + r.error);
    } catch (e) { toast('تعذّر صنع صورة الغلاف: ' + ((e && e.message) || e)); }
  }
  $('#vidGo').onclick = makeVideo;
  $('#vidClose').onclick = () => { if (vPrevStop) vPrevStop(); if (!vBusy) { $('#vidOverlay').classList.add('hidden'); if (vMedia && vMediaKind === 'video') vMedia.pause(); } };
  const vPick = (box, attr, key) => $(box).addEventListener('click', (e) => { const b = e.target.closest(`[${attr}]`); if (!b || vBusy) return; vOpt[key] = b.getAttribute(attr); store.set('vidOpts', vOpt); $$(`${box} button`).forEach((x) => x.classList.toggle('on', x === b)); });
  const vSet = (k, v) => { if (vBusy) return; vOpt[k] = v; store.set('vidOpts', vOpt); mediaUi(); };
  /* مكتبة خلفيات: صور حرة الاستعمال (ملك عام أو CC0) من ويكيميديا كومنز */
  $('#vidSrc').addEventListener('click', (e) => {
    const b = e.target.closest('[data-vs]'); if (!b || vBusy) return;
    const k = b.dataset.vs;
    if (k === 'theme') { vSet('src', k); return; }
    if (vMedia && vMediaKind === k) { vSet('src', k); return; }
    const inp = $(k === 'image' ? '#vidImgIn' : '#vidVidIn'); inp.value = ''; inp.click();
  });
  $('#vidMChange').onclick = () => { if (vBusy) return; const inp = $(vMediaKind === 'video' ? '#vidVidIn' : '#vidImgIn'); inp.value = ''; inp.click(); };
  $('#vidImgIn').onchange = (e) => { const f = e.target.files[0]; if (f) loadMedia(f, 'image'); };
  $('#vidVidIn').onchange = (e) => { const f = e.target.files[0]; if (f) loadMedia(f, 'video'); };
  $('#vidDim').oninput = (e) => { vOpt.dim = +e.target.value; $('#vidDimV').textContent = AR(vOpt.dim); mediaPreview(); };
  $('#vidDim').onchange = () => store.set('vidOpts', vOpt);
  $('#vidFz').oninput = (e) => { vOpt.fz = +e.target.value; $('#vidFzV').textContent = AR(vOpt.fz); };
  $('#vidFz').onchange = () => store.set('vidOpts', vOpt);
  $('#vidDc').addEventListener('click', (e) => { const b = e.target.closest('[data-dc]'); if (b) vSet('dc', b.dataset.dc); });
  $('#vidTc').addEventListener('click', (e) => { const b = e.target.closest('[data-tc]'); if (b) vSet('tc', b.dataset.tc); });
  $('#vidGrad').onchange = (e) => vSet('grad', e.target.checked);
  $('#vidShadow').onchange = (e) => vSet('shadow', e.target.checked);
  $('#vidBlur').onchange = (e) => vSet('blur', e.target.checked);
  $('#vidCraft').addEventListener('click', (e) => {
    const b = e.target.closest('[data-vcr]'); if (!b || vBusy) return; const v = b.dataset.vcr; vOpt.craft = v;
    if (v !== 'none') { if (vOpt.mode !== 'auto' && vOpt.mode !== 'text') vOpt.mode = 'auto'; if (TPLM.includes(vDirMode)) vDirMode = 'text'; vOpt.fx = 'word'; vOpt.wa = 'sew'; vOpt.box = 'none'; vOpt.pos = 'center'; }
    store.set('vidOpts', vOpt); dirHintKey = ''; vOptsUi(); tplUi(); liveSoon(0);
  });
  vPick('#vidTheme', 'data-vt', 'th'); vPick('#vidPat', 'data-vp', 'pat'); vPick('#vidFx', 'data-vf', 'fx');
  vPick('#vidFont', 'data-vfn', 'font'); vPick('#vidBox', 'data-vbx', 'box'); vPick('#vidFrame', 'data-vfr', 'frame'); vPick('#vidPal', 'data-vpl', 'pal'); vPick('#vidNum', 'data-vnm', 'numc'); vPick('#vidWave', 'data-vwv', 'wave'); vPick('#vidQ', 'data-vq', 'q');
  $('#vidGold').onchange = (e) => { vOpt.gold = e.target.checked; store.set('vidOpts', vOpt); };
  $('#vidOutline').onchange = (e) => { vOpt.outline = e.target.checked; store.set('vidOpts', vOpt); };
  $('#vidSig').onchange = (e) => { vBrand.name = e.target.value.trim().slice(0, 40); saveBrand(); };
  vPick('#vidWa', 'data-vwa', 'wa');
  $('#vidFx').addEventListener('click', () => setTimeout(textCtlUi, 0)); $('#vidBox').addEventListener('click', () => setTimeout(textCtlUi, 0));
  $('#vidTcol').oninput = (e) => { vOpt.tcol = e.target.value; store.set('vidOpts', vOpt); textCtlUi(); };
  $('#vidTcolX').onclick = () => { vOpt.tcol = ''; store.set('vidOpts', vOpt); textCtlUi(); };
  $('#vidShs').oninput = (e) => { vOpt.shs = +e.target.value; textCtlUi(); }; $('#vidShs').onchange = () => store.set('vidOpts', vOpt);
  $('#vidShc').oninput = (e) => { vOpt.shc = e.target.value; if (vOpt.shs < 0) vOpt.shs = 14; store.set('vidOpts', vOpt); textCtlUi(); };
  $('#vidBoxo').oninput = (e) => { vOpt.boxo = +e.target.value; textCtlUi(); }; $('#vidBoxo').onchange = () => store.set('vidOpts', vOpt);
  $('#vidTy').oninput = (e) => { vOpt.ty = +e.target.value; textCtlUi(); }; $('#vidTy').onchange = () => store.set('vidOpts', vOpt);
  $('#vidLh').oninput = (e) => { vOpt.lhs = +e.target.value; textCtlUi(); }; $('#vidLh').onchange = () => store.set('vidOpts', vOpt);
  $('#vidBrandOn').onchange = (e) => { vOpt.brandOn = e.target.checked; store.set('vidOpts', vOpt); brandUi(); };
  $('#vidLogoBtn').onclick = () => { const i = $('#vidLogoIn'); i.value = ''; i.click(); };
  $('#vidLogoIn').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { // يُصغَّر الشعار إلى ٢٥٦ بكسل ويُحفظ مع الهوية (مع الحفاظ على الشفافية)
      const im = await decodeImageFile(f), w = im.width || im.naturalWidth, h = im.height || im.naturalHeight, k = Math.min(1, 256 / Math.max(w, h));
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      vBrand.logo = c.toDataURL('image/png'); saveBrand(); brandUi();
    } catch (er) { toast('تعذّر فتح الشعار: ' + ((er && er.message) || '')); }
  };
  $('#vidLogoX').onclick = () => { vBrand.logo = ''; saveBrand(); brandUi(); };
  $('#vidBrCol').onchange = (e) => { vBrand.col = e.target.checked; saveBrand(); };
  $('#vidBrFg').oninput = (e) => { vBrand.fg = e.target.value; vBrand.col = true; saveBrand(); $('#vidBrCol').checked = true; };
  $('#vidBrAc').oninput = (e) => { vBrand.ac = e.target.value; vBrand.col = true; saveBrand(); $('#vidBrCol').checked = true; };
  $('#vidBrPos').addEventListener('click', (e) => { const b = e.target.closest('[data-vbp]'); if (!b) return; vBrand.corner = b.dataset.vbp; saveBrand(); brandUi(); });
  $('#vidBrSz').oninput = (e) => { vBrand.size = +e.target.value; $('#vidBrSzV').textContent = AR(vBrand.size); }; $('#vidBrSz').onchange = saveBrand;
  $('#vidPrev').onclick = previewVideo;
  /* ===== المعاينة الحيّة: صورة صغيرة تتغيّر فوراً مع كل خيار، ويمكن سحب النص أو الشعار عليها ===== */
  let liveTok = 0, liveTimer = 0, liveJob = null, liveBusy = false, liveAgain = false;
  // تصغير المعاينة الحيّة حتى لا تحجب الخيارات (يُحفظ الاختيار)
  const liveMinOn = () => !!store.get('vidLiveMin', false);
  function liveMinApply() { const v = document.querySelector('.vlive'), b = $('#vidLiveMin'); if (!v || !b) return; const on = liveMinOn(); v.classList.toggle('min', on); b.textContent = on ? '▾ إظهار المعاينة' : '▴ تصغير المعاينة'; }
  document.addEventListener('click', (e) => { if (!e.target.closest('#vidLiveMin')) return; store.set('vidLiveMin', !liveMinOn()); liveMinApply(); if (!liveMinOn()) liveSoon(0); });
  setTimeout(liveMinApply, 0);
  function liveSoon(ms) { clearTimeout(liveTimer); liveTimer = setTimeout(livePrev, ms == null ? 180 : ms); }
  async function livePrev() {
    const cv = $('#vidLive'); if (!cv || $('#vidOverlay').classList.contains('hidden') || !vList.length || liveMinOn()) return;
    if (vPrevStop || vBusy) return; if (liveBusy) { liveAgain = true; return; }
    liveBusy = true; const tok = ++liveTok;
    try {
      const job = await prepareJob(() => {}, true); if (tok !== liveTok) return;
      liveJob = job; liveDraw();
      $('#vidLiveSt').textContent = job.textBand || job.brandRect() ? 'اسحب النص أو الشعار لتحريكه' : '';
    } catch (e) { $('#vidLiveSt').textContent = 'تعذّرت المعاينة: ' + ((e && e.message) || ''); }
    finally { liveBusy = false; if (liveAgain) { liveAgain = false; liveSoon(0); } }
  }
  function liveDraw() {
    const job = liveJob, cv = $('#vidLive'); if (!job || !cv) return;
    const Hd = 230, Wd = Math.round(Hd * job.W / job.H), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(Wd * dpr)) { cv.width = Math.round(Wd * dpr); cv.height = Math.round(Hd * dpr); cv.style.width = Wd + 'px'; cv.style.height = Hd + 'px'; }
    job.frame(job.prevT); const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(job.cv, 0, 0, cv.width, cv.height);
  }
  // السحب: الشعار يتحرك بحرية، والنص يرتفع وينخفض
  let drag = null;
  const livePt = (e) => { const r = $('#vidLive').getBoundingClientRect(), job = liveJob; return [(e.clientX - r.left) / r.width * job.W, (e.clientY - r.top) / r.height * job.H]; };
  $('#vidLive').addEventListener('pointerdown', (e) => {
    if (!liveJob || vBusy) return; const [px, py] = livePt(e), br = liveJob.brandRect(), tb = liveJob.textBand;
    if (br && px >= br.x0 - 20 && px <= br.x1 + 20 && py >= br.y0 - 20 && py <= br.y1 + 20) drag = { k: 'brand', dx: (br.x0 + br.x1) / 2 - px, dy: (br.y0 + br.y1) / 2 - py };
    else if (tb && py >= tb[0] && py <= tb[1]) drag = { k: 'text', y0: py, ty0: +vOpt.ty || 0 };
    else return;
    e.preventDefault(); $('#vidLive').setPointerCapture(e.pointerId); $('#vidLive').classList.add('drag');
  });
  $('#vidLive').addEventListener('pointermove', (e) => {
    if (!drag || !liveJob) return; const [px, py] = livePt(e);
    if (drag.k === 'brand') { vBrand.corner = 'free'; vBrand.fx = Math.max(0.05, Math.min(0.95, (px + drag.dx) / liveJob.W)); vBrand.fy = Math.max(0.04, Math.min(0.97, (py + drag.dy) / liveJob.H)); liveDraw(); }
    else { vOpt.ty = Math.max(-35, Math.min(35, Math.round(drag.ty0 + (py - drag.y0) / liveJob.H * 100))); textCtlUi(); liveSoon(30); }
  });
  const dragEnd = () => { if (!drag) return; if (drag.k === 'brand') { saveBrand(); brandUi(); } else store.set('vidOpts', vOpt); drag = null; $('#vidLive').classList.remove('drag'); liveSoon(0); };
  $('#vidLive').addEventListener('pointerup', dragEnd); $('#vidLive').addEventListener('pointercancel', dragEnd);
  // أي تغيير في النافذة يحدّث المعاينة
  ['click', 'input', 'change'].forEach((ev) => $('#vidOverlay').addEventListener(ev, (e) => { if (e.target.closest('#vidLive,#vidPrev,#vidGo,#vidSave,#vidShare,#vidCover,#vidClose')) return; liveSoon(); }));
  /* ===== «فاجئني»: تصميم جديد متناسق في كل ضغطة ===== */
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  $('#vidRand').onclick = () => {
    if (vBusy) return;
    if (vOpt.mode !== 'mushaf') vOpt.mode = 'text';
    Object.assign(vOpt, {
      craft: 'none', font: pick(['naskh', 'scheh', 'noto', 'lateef']), fx: pick(['word', 'word', 'word', 'line', 'whole']), wa: pick(['rise', 'fade', 'zoom', 'drop', 'type']),
      tr: pick(['fade', 'slide', 'rise', 'zoom', 'blur']), pos: pick(['top', 'center', 'center']), frame: pick(['classic', 'corners', 'arch', 'minimal', 'glass', 'cinema']),
      box: pick(['none', 'none', 'band', 'dark', 'glass']), boxo: pick([30, 40, 50, 60]), ty: pick([-8, -4, 0, 0, 4]), lhs: pick([100, 105, 115, 125]),
      shs: pick([0, 8, 14, 20]), shc: '#000000', gold: Math.random() < 0.25, outline: false, tcol: '',
      th: pick(Object.keys(VTH)), pat: pick(Object.keys(VPAT)), numc: pick(['auto', 'auto', 'gold', 'same']), fz: pick([95, 100, 105, 110]),
    });
    store.set('vidOpts', vOpt); vOptsUi(); mediaUi(); tplUi(); liveSoon(0);
    toast('تصميم جديد ✨ اضغط مرة أخرى لغيره');
  };
  /* ===== «صمّم بنفسك»: اقتراحات من معنى الآية، والتطوير بالإعجاب، والوصف بجملة ===== */
  // «جينات» التصميم: كل تصميم مجموعة اختيارات من خيارات المحرك نفسها
  const GENE = {
    th: Object.keys(VTH), pat: Object.keys(VPAT), font: ['naskh', 'scheh', 'noto', 'lateef'], fx: ['word', 'word', 'line', 'whole', 'karaoke'],
    wa: ['rise', 'fade', 'zoom', 'drop', 'type'], tr: ['fade', 'slide', 'rise', 'zoom', 'blur'], pos: ['center', 'center', 'top', 'bottom'],
    frame: Object.keys(VFRAME), box: ['none', 'none', 'band', 'dark', 'light', 'glass'], boxo: [30, 40, 50, 60], shs: [0, 8, 14, 20],
    gold: [false, false, true], fz: [90, 100, 110, 120], lhs: [100, 110, 125], numc: ['auto', 'gold', 'same', 'white'],
  };
  const GK = Object.keys(GENE);
  const genesOf = (o) => { const g = {}; GK.forEach((k) => { g[k] = o[k]; }); return g; };
  const randGenes = () => { const g = {}; GK.forEach((k) => { g[k] = pick(GENE[k]); }); return fixGenes(g); };
  // تناسق: الصندوق الفاتح مع خلفية فاتحة لا يُقرأ، والأسفل يحتاج لوحة
  function fixGenes(g) {
    const light = ['sand', 'paper', 'sky'].includes(g.th);
    if (light && g.box === 'light') g.box = 'none';
    if (light && g.shs > 8) g.shs = 0;
    if (g.pos === 'bottom' && g.box === 'none') g.box = 'band';
    if (g.fx === 'karaoke' && g.wa === 'type') g.wa = 'fade';
    return g;
  }
  const mutate = (g, r) => fixGenes(Object.fromEntries(GK.map((k) => [k, Math.random() < r ? pick(GENE[k]) : g[k]])));
  const cross = (a, b) => fixGenes(Object.fromEntries(GK.map((k) => [k, Math.random() < 0.5 ? a[k] : b[k]])));
  // تصاميم تناسب موضوع الآيات (الموضوع من محلل المعاني نفسه)
  const TOPIC = {
    calm: [{ th: 'green', pat: 'lattice', frame: 'arch', font: 'naskh', wa: 'rise' }, { th: 'paper', pat: 'none', frame: 'corners', font: 'scheh', box: 'none' }],
    mercy: [{ th: 'dawn', pat: 'stars', frame: 'arch', font: 'scheh', wa: 'fade', fx: 'word' }, { th: 'rose', pat: 'none', frame: 'glass', font: 'naskh', wa: 'fade' }],
    dua: [{ th: 'dawn', pat: 'sky', frame: 'arch', font: 'scheh', wa: 'fade', fx: 'word', pos: 'center' }, { th: 'night', pat: 'stars', frame: 'minimal', font: 'naskh', wa: 'rise', gold: true }],
    water: [{ th: 'ocean', pat: 'none', frame: 'glass', box: 'glass', font: 'noto', wa: 'rise' }, { th: 'forest', pat: 'arches', frame: 'corners', font: 'naskh', wa: 'fade' }],
    green: [{ th: 'forest', pat: 'lattice', frame: 'corners', font: 'naskh', wa: 'rise' }, { th: 'green', pat: 'arches', frame: 'arch', font: 'scheh', wa: 'fade' }],
    light: [{ th: 'dawn', pat: 'sky', frame: 'minimal', font: 'scheh', wa: 'zoom', gold: true }, { th: 'sunset', pat: 'none', frame: 'glass', font: 'naskh', wa: 'fade' }],
    night: [{ th: 'night', pat: 'sky', frame: 'minimal', font: 'naskh', wa: 'fade', gold: true }, { th: 'royal', pat: 'stars', frame: 'arch', font: 'scheh', wa: 'rise' }],
    awe: [{ th: 'gold', pat: 'none', frame: 'cinema', box: 'band', font: 'naskh', fx: 'line', wa: 'zoom', tr: 'zoom' }, { th: 'night', pat: 'none', frame: 'cinema', font: 'noto', fx: 'word', wa: 'drop', shs: 20 }],
    land: [{ th: 'sand', pat: 'arches', frame: 'mushaf', font: 'naskh', wa: 'rise' }, { th: 'sunset', pat: 'none', frame: 'cinema', font: 'scheh', wa: 'fade' }],
    holy: [{ th: 'gold', pat: 'lattice', frame: 'mushaf', font: 'naskh', wa: 'fade', gold: true }, { th: 'green', pat: 'stars', frame: 'arch', font: 'scheh', wa: 'rise' }],
    story: [{ th: 'night', pat: 'none', frame: 'cinema', box: 'dark', font: 'noto', fx: 'line', tr: 'slide' }, { th: 'sand', pat: 'none', frame: 'cinema', box: 'band', pos: 'bottom', font: 'naskh', fx: 'word' }],
  };
  const SC2T = { calm: 'calm', rain: 'water', sea: 'water', revive: 'green', garden: 'green', valley: 'green', light: 'light', dawn: 'light', sun: 'light', night: 'night', cosmos: 'night', mountains: 'land', desert: 'land', tur: 'land', storm: 'awe', hereafter: 'awe', kaaba: 'holy', aqsa: 'holy', yusuf: 'story', kahf: 'story', fil: 'story' };
  const TNAME = { calm: 'السكينة', mercy: 'الرحمة', dua: 'الدعاء', water: 'الماء', green: 'الإحياء والجنات', light: 'النور', night: 'الليل والسماء', awe: 'الإنذار والآخرة', land: 'الأرض والجبال', holy: 'البيت الحرام والمساجد', story: 'القصص' };
  async function ayahTopics() {
    const ay = []; for (const [s, a] of vList.slice(0, 12)) { const { plain } = await getAyah(s, a); ay.push({ text: plain, s }); }
    const all = window.QScenes ? window.QScenes.norm(ay.map((x) => x.text).join(' ')) : '';
    const out = [];
    if (/ربنا|دعوه|ادعو|دعان|دعاكم|استغفر|توبوا/.test(all)) out.push('dua');
    if (/رحم|غفور|رءوف|رووف|تواب|ودود/.test(all)) out.push('mercy');
    if (window.QScenes) for (const r of window.QScenes.rank(ay)) { if (r.v <= 0) break; const t = SC2T[r.id]; if (t && !out.includes(t)) out.push(t); }
    if (!out.length) out.push('calm'); if (out.length < 2) out.push(out[0] === 'calm' ? 'night' : 'calm');
    return out;
  }
  let vsTab = null, vsEvo = [], vsLike = new Set(), vsGen = 1, vsSug = [], vsTok = 0;
  // رسم مصغّر لتصميم: يُبنى الفيديو تجريبياً بلا صوت بهذه الاختيارات ثم تُلتقط لقطة
  async function thumbOf(g) {
    const saved = vOpt, sm = vDirMode;
    vOpt = Object.assign({}, vOpt, g, { craft: 'none', mode: 'text', src: vOpt.src === 'image' || vOpt.src === 'video' ? vOpt.src : 'theme' }); vDirMode = 'text';
    try {
      const job = await prepareJob(() => {}, true); job.frame(job.prevT);
      const c = document.createElement('canvas'), h = 200, w = Math.round(h * job.W / job.H); c.width = w; c.height = h; c.getContext('2d').drawImage(job.cv, 0, 0, w, h);
      return c.toDataURL('image/jpeg', 0.8);
    } finally { vOpt = saved; vDirMode = sm; }
  }
  function applyGenes(g, msg) {
    if (vBusy) return; Object.assign(vOpt, g, { craft: 'none' }); if (vOpt.mode !== 'mushaf') vOpt.mode = 'text'; vDirMode = null;
    if (vOpt.src !== 'image' && vOpt.src !== 'video') vOpt.src = 'theme';
    store.set('vidOpts', vOpt); vOptsUi(); mediaUi(); tplUi(); liveSoon(0); if (msg) toast(msg);
  }
  const thumbBtn = (i, url, extra) => `<button type="button" class="vs-th${extra || ''}" data-vsi="${i}">${url ? `<img src="${url}" alt="">` : '<i class="vs-sp"></i>'}</button>`;
  async function fillThumbs(list, tok) { for (let i = 0; i < list.length; i++) { if (tok !== vsTok) return; let u = ''; try { u = await thumbOf(list[i].g || list[i]); } catch { } const b = document.querySelector(`#vsBody [data-vsi="${i}"]`); if (b && tok === vsTok) b.innerHTML = u ? `<img src="${u}" alt="">` : '⚠️'; } }
  async function vsRender() {
    const box = $('#vsBody'); document.querySelectorAll('[data-vst]').forEach((b) => b.classList.toggle('on', b.dataset.vst === vsTab));
    box.classList.toggle('hidden', !vsTab); if (!vsTab) return;
    const tok = ++vsTok;
    if (!vList.length) { box.innerHTML = '<p class="muted">اختر الآيات أولاً.</p>'; return; }
    if (vsTab === 'sug') {
      box.innerHTML = '<p class="muted">يقرأ البرنامج معنى الآيات…</p>';
      const tops = await ayahTopics(); if (tok !== vsTok) return;
      const base = genesOf(vOpt); vsSug = [];
      tops.slice(0, 2).forEach((t, k) => TOPIC[t].forEach((p, j) => { if (vsSug.length < 3 && (k === 0 || j === 0)) vsSug.push({ t, g: fixGenes(Object.assign(mutate(Object.assign({}, base, { box: 'none', shs: 8, fx: 'word', pos: 'center', fz: 100, lhs: 110, gold: false, numc: 'auto', tr: 'fade' }), 0.15), p)) }); }));
      box.innerHTML = `<p class="vs-note">الآيات عن <b>${tops.slice(0, 2).map((t) => TNAME[t]).join('</b> و<b>')}</b>، فهذه تصاميم تناسبها. اضغط على أحدها لتطبيقه.</p><div class="vs-grid">${vsSug.map((x, i) => `<div class="vs-cell">${thumbBtn(i)}<small>${TNAME[x.t]}</small></div>`).join('')}</div><button type="button" class="vchip" data-vsmore="1">↻ اقتراحات أخرى</button>`;
      fillThumbs(vsSug, tok);
    } else if (vsTab === 'evo') {
      if (!vsEvo.length) { vsEvo = [genesOf(vOpt)]; while (vsEvo.length < 6) vsEvo.push(randGenes()); vsGen = 1; vsLike = new Set(); }
      box.innerHTML = `<p class="vs-note">الجيل <b>${AR(vsGen)}</b>: اضغط على ما يعجبك (واحد أو أكثر) فيُعلَّم بـ❤، ثم اضغط «طوّر» فتظهر تصاميم قريبة منه وممزوجة بينه. وزر «طبّق» يستعمل التصميم في الفيديو.</p>
        <div class="vs-grid six">${vsEvo.map((g, i) => `<div class="vs-cell">${thumbBtn(i, '', vsLike.has(i) ? ' liked' : '')}<span class="vs-acts"><button type="button" data-vslike="${i}" class="${vsLike.has(i) ? 'on' : ''}">${vsLike.has(i) ? '❤' : '♡'}</button><button type="button" data-vsuse="${i}">طبّق</button></span></div>`).join('')}</div>
        <div class="vchips"><button type="button" class="vchip on" data-vsevo="1">🧬 طوّر</button><button type="button" class="vchip" data-vsreset="1">ابدأ من جديد</button></div>`;
      fillThumbs(vsEvo, tok);
    } else if (vsTab === 'sen') {
      const sel = (k, M, lab) => `<select data-vsk="${k}" aria-label="${lab}">${Object.entries(M).map(([v, n]) => `<option value="${v}"${String(vOpt[k]) === String(v) ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
      const TH = Object.fromEntries(Object.entries(VTH).map(([k, t]) => [k, t.n])), FZ = { 90: 'صغير', 100: 'متوسط', 110: 'كبير', 120: 'كبير جداً' };
      const BX = { none: 'بلا خلفية للنص', band: 'شريط عرضي', dark: 'صندوق داكن', light: 'صندوق فاتح', glass: 'صندوق زجاجي' }, PS = { top: 'أعلى الشاشة', center: 'وسط الشاشة', bottom: 'أسفل الشاشة' };
      const FX = { word: 'كلمةً كلمة', line: 'سطراً سطراً', karaoke: 'ملوَّناً مع التلاوة', whole: 'آيةً كاملة', scroll: 'شريطاً متحركاً' }, WA = Object.assign({}, VWA);
      if (!FZ[vOpt.fz]) FZ[vOpt.fz] = AR(vOpt.fz) + '٪';
      box.innerHTML = `<p class="vs-sen">خلفية ${sel('th', TH, 'لون الخلفية')} بزخرفة ${sel('pat', VPAT, 'الزخرفة')}،
        والنص بخط ${sel('font', VFONT, 'الخط')} وحجم ${sel('fz', FZ, 'الحجم')}${vOpt.gold ? ' ذهبي' : ''}،
        يظهر ${sel('fx', FX, 'طريقة الظهور')} ${vOpt.fx === 'word' ? 'بحركة ' + sel('wa', WA, 'حركة الكلمة') : ''} في ${sel('pos', PS, 'الموضع')}،
        داخل ${sel('frame', VFRAME, 'الإطار')} مع ${sel('box', BX, 'خلفية النص')}،
        وبين الشاشات ${sel('tr', VTR, 'الانتقال')}.</p>
        <label class="vs-chk"><input type="checkbox" data-vsgold="1"${vOpt.gold ? ' checked' : ''}> نص ذهبي</label>`;
    }
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-vst]'); if (t) { vsTab = vsTab === t.dataset.vst ? null : t.dataset.vst; vsRender(); return; }
    if (!e.target.closest('#vsBody')) return;
    if (e.target.closest('[data-vsmore]')) { vsRender(); return; }
    const lk = e.target.closest('[data-vslike]'); if (lk) { const i = +lk.dataset.vslike; vsLike.has(i) ? vsLike.delete(i) : vsLike.add(i); lk.classList.toggle('on', vsLike.has(i)); lk.textContent = vsLike.has(i) ? '❤' : '♡'; lk.closest('.vs-cell').querySelector('.vs-th').classList.toggle('liked', vsLike.has(i)); return; }
    const us = e.target.closest('[data-vsuse]'); if (us) { applyGenes(vsEvo[+us.dataset.vsuse], 'طُبّق التصميم ✨'); return; }
    if (e.target.closest('[data-vsreset]')) { vsEvo = []; vsRender(); return; }
    if (e.target.closest('[data-vsevo]')) {
      const par = [...vsLike].map((i) => vsEvo[i]);
      if (!par.length) { toast('ضع ❤ على تصميم واحد على الأقل'); return; }
      const nx = par.slice(0, 2).map((g) => mutate(g, 0.12)); // يبقى أفضلها تقريباً
      while (nx.length < 6) nx.push(par.length > 1 && Math.random() < 0.6 ? mutate(cross(pick(par), pick(par)), 0.15) : mutate(pick(par), 0.3));
      vsEvo = nx; vsLike = new Set(); vsGen++; vsRender(); return;
    }
    const th = e.target.closest('[data-vsi]'); if (th) { const i = +th.dataset.vsi; if (vsTab === 'sug' && vsSug[i]) applyGenes(vsSug[i].g, `طُبّق تصميم «${TNAME[vsSug[i].t]}»`); else if (vsTab === 'evo' && vsEvo[i]) { const b = th.parentNode.querySelector('[data-vslike]'); if (b) b.click(); } }
  });
  document.addEventListener('change', (e) => {
    const s = e.target.closest('#vsBody [data-vsk]'); if (s) { const k = s.dataset.vsk, v = s.value; vOpt[k] = typeof GENE[k][0] === 'number' ? +v : v; applyGenes(fixGenes(genesOf(vOpt))); if (k === 'fx' || k === 'box' || k === 'pos') vsRender(); return; }
    const g = e.target.closest('#vsBody [data-vsgold]'); if (g) { vOpt.gold = g.checked; applyGenes(genesOf(vOpt)); vsRender(); }
  });
  // الجملة تبقى مطابقة لأي تغيير من الأزرار الأخرى
  $('#vidOverlay').addEventListener('click', (e) => { if (vsTab === 'sen' && !e.target.closest('#vsBody,[data-vst]') && e.target.closest('.vchip,.vsw')) setTimeout(vsRender, 0); });
  /* ===== إعادة كل إعدادات الفيديو إلى الافتراضي (ضغطتان للتأكيد) ===== */
  let rstT = 0;
  $('#vidReset').onclick = () => {
    if (vBusy) return; const b = $('#vidReset');
    if (!b.classList.contains('arm')) { b.classList.add('arm'); b.textContent = 'اضغط مرة أخرى للتأكيد'; clearTimeout(rstT); rstT = setTimeout(() => { b.classList.remove('arm'); b.textContent = '↺ الإعدادات الافتراضية'; }, 3500); return; }
    clearTimeout(rstT); b.classList.remove('arm'); b.textContent = '↺ الإعدادات الافتراضية';
    const keepSig = vOpt.sig;
    vOpt = Object.assign({}, VDEF, { mode: 'auto', pal: 'auto', dir1: true, sig: keepSig });
    store.set('vidOpts', vOpt);
    // الهوية: يبقى الاسم والشعار، وتعود ألوانها وموضعها وحجمها
    Object.assign(vBrand, { col: false, fg: '#fff8e6', ac: '#f1d98b', corner: 'bl', size: 100 }); delete vBrand.fx; delete vBrand.fy; saveBrand();
    clearMedia(); vDirMode = null; vShotOv = {}; dirHintKey = '';
    vsTab = null; vsEvo = []; vsLike = new Set(); vsGen = 1;
    store.set('vidLiveMin', false); liveMinApply();
    const r = $('#vidRec'), d = recDefault(); if (r && d && [...r.options].some((o) => o.value === d)) r.value = d;
    vOptsUi(); mediaUi(); tplUi(); vsRender(); liveSoon(0);
    toast('أُعيدت إعدادات الفيديو إلى الافتراضي (بقي اسمك وشعارك)');
  };
  $('#vidCover').onclick = saveCover;
  vPick('#vidMode', 'data-vm', 'mode'); vPick('#vidPos', 'data-vpo', 'pos'); vPick('#vidGrp', 'data-vg', 'grp'); vPick('#vidSub', 'data-vsb', 'sub'); vPick('#vidTr', 'data-vtr', 'tr'); vPick('#vidAr', 'data-var', 'ar');
  // القوالب لها خلفيتها وألوانها؛ تُخفى خيارات النص والإطار والخلفية وتظهر أنماط الألوان
  // ما سيختاره المخرج للآيات الحالية، يُعرض تحت «طريقة العرض»
  let dirHintKey = '';
  async function dirHint() {
    const k = JSON.stringify([vList, vDirMode, vShotOv, vOpt.src, !!vMedia, vOpt.craft]); if (k === dirHintKey) return; dirHintKey = k;
    const el = $('#vidTplHint'); el.textContent = 'المخرج يقرأ الآيات…';
    try { const d = await directFor(vList); if (dirHintKey !== k) return; el.textContent = vOpt.craft && vOpt.craft !== 'none' && (!vDirMode || TPLM.includes(vDirMode)) ? `طريقة العرض: نص الآيات بمظهر «${VCRAFT[vOpt.craft]}»` : (vOpt.src === 'image' || vOpt.src === 'video') && vMedia && (!vDirMode || TPLM.includes(vDirMode)) ? 'طريقة العرض: نص الآيات فوق الخلفية التي اخترتها من جهازك' : vDirMode ? `طريقة العرض: ${window.QTpl.MODE_NAME[vDirMode]} (اخترتها بنفسك)` : `اختار المخرج: ${window.QTpl.MODE_NAME[d.mode]} — ${d.why}`; } catch { el.textContent = ''; }
  }
  function tplUi() {
    const tpl = TPLM.includes(vOpt.mode), auto = vOpt.mode === 'auto';
    // التلقائي: المخرج يختار الخلفية والإطار؛ تبقى خيارات النص وشدة حركة المشهد والألوان
    $('#vidTextBox').classList.toggle('hidden', vOpt.mode !== 'text' && !auto);
    $('#vidPalBox').classList.toggle('hidden', !tpl && !auto);
    $('#vidFrame').closest('.vid-sec').classList.toggle('hidden', tpl);
    $('#vidSrc').closest('.vid-sec').classList.toggle('hidden', tpl);
    ['#vidTr', '#vidWave', '#vidFz'].forEach((q) => $(q).closest('.vid-sec').classList.toggle('hidden', tpl));
    if (tpl) ['#vidThemeBox', '#vidMediaBox'].forEach((s) => $(s).classList.add('hidden'));
    if (auto) dirHint();
    if (!auto) $('#vidTplHint').textContent = {
      sent: 'تُقسَّم الآية إلى جمل حسب علامات الوقف، ويظهر رقم الجملة كبيراً والجملة الجارية في بطاقة.',
      evo: 'رمز من ذرات يتحوّل مع الكلمات المفتاحية (مثل نطفة، علقة، مضغة)، مع شريط المراحل ومعنى الكلمة.',
      list: 'كل عنصر تعدّده الآية بطاقةٌ مرقّمة تظهر لحظة نطقه (مثل مصارف الزكاة). وإن لم يكن فيها تعداد فكل جملة بطاقة.',
      circle: 'أسماء الله الحسنى الواردة في الآيات حول نجمة مثمّنة، والاسم الجاري في الوسط مع معناه.',
      cols: 'حوار الفاتحة (قال العبد / قال الله)، أو مقارنة بين فريقين تذكرهما الآيات كالمؤمنين والكافرين.',
      qa: 'للآيات التي فيها سؤال (يسألونك، هل، أفلا…): يظهر السؤال كبيراً ثم الجواب في بطاقة.',
    }[vOpt.mode] || '';
    $('#vidOcc').checked = vOpt.occ !== false;
    const oc = window.QTpl && window.QTpl.occasion(); $('#vidOccNow').textContent = oc ? (oc === 'ramadan' ? 'نحن في رمضان الآن: سيُستخدم التصميم الرمضاني.' : 'نحن في أيام العيد الآن: سيُستخدم تصميم العيد.') : '';
    $('#vidHookOn').checked = !!vOpt.hookOn; $('#vidHook').value = vOpt.hook || ''; $('#vidHookRow').classList.toggle('hidden', !vOpt.hookOn);
  }
  $('#vidMode').addEventListener('click', () => setTimeout(() => { tplUi(); if (vOpt.mode === 'text' || vOpt.mode === 'mushaf' || vOpt.mode === 'auto') mediaUi(); }, 0));
  $('#vidOcc').onchange = (e) => { vOpt.occ = e.target.checked; store.set('vidOpts', vOpt); };
  $('#vidHookOn').onchange = (e) => { vOpt.hookOn = e.target.checked; store.set('vidOpts', vOpt); tplUi(); };
  $('#vidHook').oninput = (e) => { vOpt.hook = e.target.value.slice(0, 60); vOpt.hookAuto = false; store.set('vidOpts', vOpt); };
  $('#vidHookSug').onclick = async () => {
    const texts = []; try { for (const [s, a] of vList.slice(0, 12)) texts.push({ s, text: (await getAyah(s, a)).plain }); } catch {}
    vOpt.hook = window.QTpl.suggestHook(vList, window.QScenes, texts); store.set('vidOpts', vOpt); $('#vidHook').value = vOpt.hook;
  };
  const vidB64 = () => new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.readAsDataURL(vBlob); });
  if (window.IS_NATIVE) $('#vidSaveL').textContent = 'حفظ في الهاتف';
  // حفظ: في الهاتف إلى المعرض (Movies/القرآن الكريم)، وفي الحاسوب نافذة اختيار مكان الحفظ
  $('#vidSave').onclick = async () => {
    if (!vBlob) return;
    const btn = $('#vidSave'); btn.disabled = true;
    try {
      const o = { name: vName, data: await vidB64(), mime: vBlob.type };
      const r = window.IS_NATIVE && window.api.saveVideo ? await window.api.saveVideo(o) : await window.api.saveFile(o);
      if (r && r.ok) toast(window.IS_NATIVE ? `حُفظ الفيديو في المعرض: ${r.where || 'Movies/القرآن الكريم'} ✓` : 'حُفظ الفيديو');
      else if (r && /old/.test(r.error || '')) toast('الحفظ المباشر يحتاج أندرويد ١٠ أو أحدث؛ استعمل «مشاركة» ثم اختر الحفظ');
      else if (r && r.error) toast('تعذّر حفظ الفيديو: ' + r.error);
    } finally { btn.disabled = false; }
  };
  // مشاركة إلى التطبيقات الأخرى (الهاتف)
  $('#vidShare').onclick = async () => {
    if (!vBlob) return;
    const r = await window.api.saveFile({ name: vName, data: await vidB64(), mime: vBlob.type });
    if (r && r.error && !/cancel/i.test(r.error)) toast('تعذّرت المشاركة: ' + r.error);
  };

  /* ================= العروض ================= */
  document.addEventListener('viewshown', (e) => {
    if (e.detail === 'mood') renderMood();
    if (e.detail === 'garden') renderGarden();
    if (e.detail === 'thread') renderThread();
  });
})();
