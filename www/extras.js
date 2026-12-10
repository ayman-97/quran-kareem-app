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
    playQueue([{ url: verseUrl(ed, s, a), abs: true, verse: true, s, a, page: pageOf(s, a), title: `سورة ${sName(s)} — الآية ${AR(a)}`, sub: r[1] }]);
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
    ['thanks', 'الشكر والفرح', '#2f8a6b', 'لئن شكرتم لأزيدنكم', [[14, 7], [10, 58], [16, 18], [93, 11], [27, 40]], ['رب أوزعني أن أشكر نعمتك التي أنعمت علي وعلى والدي وأن أعمل صالحاً ترضاه', 'النمل ١٩']]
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
        <div class="md-f"><span class="md-ref">${ref(s, a, b)}</span><div class="md-btns"><button data-act="play">${ic('play')} استماع</button><button data-act="tf">${ic('book-open-text')} التفسير</button><button data-act="go">${ic('book-open')} المصحف</button></div></div><div class="md-tf hidden"></div></div>`).join('')}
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
      for (let i = a; i <= last; i++) q.push({ url: verseUrl(ed, s, i), abs: true, verse: true, s, a: i, page: pageOf(s, i), title: `سورة ${sName(s)} — الآية ${AR(i)}`, sub: r[1] });
      playQueue(q);
    }
    if (b.dataset.act === 'go') goAyah(s, a);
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
  const VFX = { word: 'كلمة كلمة', karaoke: 'تلوين مع التلاوة', whole: 'الآية كاملة' };
  let vOpt = Object.assign({ th: 'green', pat: 'lattice', fx: 'word', src: 'theme', dim: 35, dc: 'black', tc: 'auto', grad: true, shadow: true, blur: false }, store.get('vidOpts', {}));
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
    const med = vOpt.src !== 'theme' && vMedia;
    $$('#vidSrc button').forEach((b) => b.classList.toggle('on', b.dataset.vs === (med ? vOpt.src : 'theme')));
    $('#vidThemeBox').classList.toggle('hidden', !!med); $('#vidMediaBox').classList.toggle('hidden', !med);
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
      vMediaKind = kind; vMediaUrl = url; vOpt.src = kind; store.set('vidOpts', vOpt);
      st(kind === 'video' ? 'اختير الفيديو. يُكتم صوته في الفيديو النهائي، ويُكرَّر إن كان أقصر من التلاوة.' : 'اختيرت الصورة. اضبط التعتيم ولون النص حتى يتضح النص.');
    } catch (e) { URL.revokeObjectURL(url); vOpt.src = 'theme'; st('تعذّر فتح الملف: ' + ((e && e.message) || 'صيغة غير مدعومة')); }
    mediaUi();
  }
  function vOptsUi() {
    const chip = (k, v, cur, attr) => `<button type="button" class="vchip${k === cur ? ' on' : ''}" ${attr}="${k}">${v}</button>`;
    $('#vidTheme').innerHTML = Object.entries(VTH).map(([k, t]) => `<button type="button" class="vsw${k === vOpt.th ? ' on' : ''}" data-vt="${k}" title="${t.n}"><i style="background:linear-gradient(160deg,${t.g.join(',')});color:${t.fg};border-color:${t.bd}">ب</i><span>${t.n}</span></button>`).join('');
    $('#vidPat').innerHTML = Object.entries(VPAT).map(([k, v]) => chip(k, v, vOpt.pat, 'data-vp')).join('');
    $('#vidFx').innerHTML = Object.entries(VFX).map(([k, v]) => chip(k, v, vOpt.fx, 'data-vf')).join('');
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
  // list: قائمة [سورة، آية] اختيارية (من التحديد بالسحب)
  function openVideo(s, a, list) {
    vList = Array.isArray(list) && list.length ? list.slice(0, MAXV) : [[s, a]];
    $('#vidOverlay').classList.remove('hidden');
    const multi = Array.isArray(list) && list.length > 1;
    const toSel = $('#vidTo');
    if (multi) { toSel.parentElement.classList.add('hidden'); }
    else {
      const n = nAyat(s), hi = Math.min(n, a + MAXV - 1);
      toSel.innerHTML = Array.from({ length: hi - a + 1 }, (_, i) => `<option value="${a + i}">${AR(a + i)}</option>`).join('');
      toSel.parentElement.classList.toggle('hidden', hi === a);
      toSel.onchange = () => { const to = +toSel.value; vList = []; for (let k = a; k <= to; k++) vList.push([s, k]); $('#vidTitle').textContent = vidTitle(); };
    }
    $('#vidTitle').textContent = vidTitle();
    vOptsUi(); mediaUi();
    $('#vidRec').innerHTML = VERSE_RECITERS.map(([id, n]) => `<option value="${id}"${id === verseEd() ? ' selected' : ''}>${n}</option>`).join('');
    $('#vidOut').innerHTML = ''; $('#vidSave').classList.add('hidden');
    $('#vidSt').textContent = (multi ? `${AR(vList.length)} آيات محددة. ` : '') + 'اختر القارئ والنمط ثم اضغط «إنشاء الفيديو». يستغرق الإنشاء مدة التلاوة.' + (Array.isArray(list) && list.length > MAXV ? ` (يُكتفى بأول ${AR(MAXV)} آية)` : '');
    vBlob = null;
  }
  window.openAyahVideo = openVideo;
  function b64ToBuf(b64) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
  async function makeVideo() {
    if (vBusy) return; vBusy = true;
    const useM = vOpt.src !== 'theme' && vMedia, mv = useM && vMediaKind === 'video' ? vMedia : null;
    const list = vList.slice(), ed = $('#vidRec').value, th = useM ? mediaColors() : (VTH[vOpt.th] || VTH.green), pat = useM ? 'none' : vOpt.pat, fx = vOpt.fx;
    const shd = useM && vOpt.shadow;
    const st = (t) => { $('#vidSt').textContent = t; };
    $('#vidGo').disabled = true; $('#vidSave').classList.add('hidden');
    let ac = null;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const W = 720, H = 1280, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const x = cv.getContext('2d');
      await document.fonts.load('40px AmiriQ').catch(() => {});
      // تجهيز كل آية: نصها وتلاوتها وتخطيط أسطرها
      const GAP = 0.35, segs = []; let tcur = 0.4;
      for (let i = 0; i < list.length; i++) {
        const [s, a] = list[i];
        st(list.length > 1 ? `جارٍ تجهيز الآية ${AR(i + 1)} من ${AR(list.length)}…` : 'جارٍ تجهيز نص الآية والتلاوة…');
        const { plain } = await getAyah(s, a);
        const r = await window.api.fetchBin(verseUrl(ed, s, a));
        if (!r.ok) throw new Error('تعذّر تنزيل التلاوة، تأكد من الاتصال بالإنترنت');
        const buf = await ac.decodeAudioData(b64ToBuf(r.data));
        const words = plain.replace(/\s+([\u06D6-\u06DC])/g, '\u00a0$1').split(/[ \t\n]+/).filter(Boolean);
        let fs = 64; const maxW = W - 120;
        const layout = () => {
          x.font = `${fs}px AmiriQ, "Noto Naskh Arabic", serif`; x.direction = 'rtl';
          const sp = x.measureText(' ').width, lines = []; let cur = [], w = 0;
          for (const wd of words) { const ww = x.measureText(wd).width; if (cur.length && w + sp + ww > maxW) { lines.push({ ws: cur, w }); cur = []; w = 0; } w += (cur.length ? sp : 0) + ww; cur.push({ t: wd, w: ww }); }
          if (cur.length) lines.push({ ws: cur, w });
          return { lines, sp };
        };
        let L = layout();
        while (L.lines.length * fs * 1.9 > H - 520 && fs > 26) { fs -= 4; L = layout(); }
        const lh = fs * 1.9, top = (H - L.lines.length * lh) / 2 + lh / 2;
        const pos = []; let ci = 0;
        L.lines.forEach((ln, li) => { let xr = W / 2 + ln.w / 2; ln.ws.forEach((wd) => { pos.push({ t: wd.t, x: xr, y: top + li * lh, c: ci }); ci += wd.t.length; xr -= wd.w + L.sp; }); });
        segs.push({ s, a, buf, fs, pos, total: ci || 1, start: tcur, dur: buf.duration });
        tcur += buf.duration + (i < list.length - 1 ? GAP : 0);
      }
      const hold = 1.6, END = tcur + hold;
      // دمج التلاوات في مقطع صوتي واحد
      const sr = ac.sampleRate, ch = Math.max(...segs.map((g) => g.buf.numberOfChannels));
      const all = ac.createBuffer(ch, Math.ceil(END * sr), sr);
      for (const g of segs) for (let c = 0; c < ch; c++) all.getChannelData(c).set(g.buf.getChannelData(Math.min(c, g.buf.numberOfChannels - 1)), Math.floor(g.start * sr));
      const reciter = (VERSE_RECITERS.find((z) => z[0] === ed) || VERSE_RECITERS[0])[1];
      const segAt = (t) => { let k = 0; for (let i = 0; i < segs.length; i++) if (t >= segs[i].start - 0.2) k = i; return segs[k]; };
      function frame(t) {
        const g = segAt(t);
        if (useM) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); drawCover(x, vMedia, W, H, vOpt.blur); drawDim(x, W, H); }
        else {
          const gr = x.createLinearGradient(0, 0, 0, H); th.g.forEach((c, i) => gr.addColorStop(i / (th.g.length - 1), c));
          x.fillStyle = gr; x.fillRect(0, 0, W, H);
          drawPattern(x, W, H, th, pat, t);
        }
        x.globalAlpha = 1; x.strokeStyle = th.bd; x.lineWidth = 3; x.strokeRect(28, 28, W - 56, H - 56); x.globalAlpha = 0.5; x.lineWidth = 1; x.strokeRect(40, 40, W - 80, H - 80); x.globalAlpha = 1;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        if (shd) { x.shadowColor = th.sh; x.shadowBlur = 14; }
        x.fillStyle = th.bd; x.font = '54px AmiriQ, serif'; x.fillText('۞', W / 2, 150);
        x.fillStyle = th.ac; x.font = '40px AmiriQ, serif'; x.fillText(`سورة ${sName(g.s)} — الآية ${AR(g.a)}`, W / 2, 230);
        // ظهور الكلمات مع التلاوة، واختفاء الآية بهدوء قبل التالية
        const isLast = g === segs[segs.length - 1];
        const fadeOut = isLast ? 1 : Math.max(0, Math.min(1, (g.start + g.dur + GAP - t) / 0.3));
        const appear = (p) => g.start + (p.c / g.total) * Math.max(0.5, g.dur - 0.3);
        x.font = `${g.fs}px AmiriQ, "Noto Naskh Arabic", serif`; x.textAlign = 'right';
        const segIn = Math.max(0, Math.min(1, (t - g.start + 0.2) / 0.5));
        for (const p of g.pos) {
          if (fx === 'karaoke') {
            // الآية ظاهرة كلها خافتة، وتتلوّن الكلمة حين تُتلى
            const k = Math.max(0, Math.min(1, (t - appear(p)) / 0.25));
            x.globalAlpha = segIn * fadeOut; x.fillStyle = th.fg; x.globalAlpha *= 0.38 + 0.62 * k;
            x.fillStyle = k > 0.5 ? th.ac : th.fg; x.fillText(p.t, p.x, p.y);
          } else if (fx === 'whole') {
            x.globalAlpha = segIn * fadeOut; x.fillStyle = th.fg; x.fillText(p.t, p.x, p.y + (1 - segIn) * 18);
          } else {
            const k = Math.max(0, Math.min(1, (t - appear(p)) / 0.35)); if (!k) continue;
            x.globalAlpha = k * fadeOut; x.fillStyle = th.fg; x.fillText(p.t, p.x, p.y + (1 - k) * 14);
          }
        }
        x.globalAlpha = 1; x.textAlign = 'center';
        x.fillStyle = th.ac; x.font = '28px Plex, sans-serif'; x.fillText('بصوت ' + reciter, W / 2, H - 170);
        x.globalAlpha = 0.85; x.fillText('القرآن الكريم', W / 2, H - 120); x.globalAlpha = 1;
        x.shadowBlur = 0; x.shadowColor = 'transparent';
        const pr = Math.min(1, t / END); x.fillStyle = th.bd; x.fillRect(80, H - 80, (W - 160) * pr, 4);
      }
      frame(0);
      $('#vidOut').innerHTML = ''; $('#vidOut').appendChild(cv); cv.className = 'vid-prev';
      const vstream = cv.captureStream(30), dest = ac.createMediaStreamDestination();
      const src = ac.createBufferSource(); src.buffer = all; src.connect(dest);
      const stream = new MediaStream([...vstream.getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
      const mime = types.find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
      if (!mime) throw new Error('هذا الجهاز لا يدعم إنشاء الفيديو');
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2500000, audioBitsPerSecond: 128000 });
      const chunks = []; rec.ondataavailable = (ev) => { if (ev.data.size) chunks.push(ev.data); };
      const done = new Promise((res) => (rec.onstop = res));
      rec.start(500);
      if (mv) { mv.currentTime = 0; await mv.play().catch(() => {}); }
      const t0 = ac.currentTime + 0.15; src.start(t0);
      st('جارٍ إنشاء الفيديو… أبقِ الشاشة مفتوحة');
      await new Promise((res) => {
        const loop = () => { const t = ac.currentTime - t0; frame(Math.max(0, t)); if (t < END) requestAnimationFrame(loop); else res(); };
        requestAnimationFrame(loop);
      });
      rec.stop(); await done; if (mv) mv.pause();
      vBlob = new Blob(chunks, { type: mime.split(';')[0] });
      const f = list[0], l = list[list.length - 1];
      vName = `${list.length > 1 ? 'آيات' : 'آية'}-${sName(f[0])}-${f[1]}${list.length > 1 ? '-' + (l[0] === f[0] ? '' : sName(l[0]) + '-') + l[1] : ''}.${mime.includes('mp4') ? 'mp4' : 'webm'}`;
      const url = URL.createObjectURL(vBlob);
      $('#vidOut').innerHTML = `<video class="vid-prev" src="${url}" controls playsinline></video>`;
      $('#vidSave').classList.remove('hidden');
      st(`اكتمل الفيديو (${AR(Math.round(vBlob.size / 1e5) / 10)} ميغابايت).${mime.includes('mp4') ? '' : ' صيغته WebM؛ بعض التطبيقات قد لا تقبله.'}`);
    } catch (e) { st('تعذّر إنشاء الفيديو: ' + ((e && e.message) || e)); }
    finally { vBusy = false; $('#vidGo').disabled = false; if (mv) mv.pause(); if (ac) ac.close().catch(() => {}); }
  }
  $('#vidGo').onclick = makeVideo;
  $('#vidClose').onclick = () => { if (!vBusy) { $('#vidOverlay').classList.add('hidden'); if (vMedia && vMediaKind === 'video') vMedia.pause(); } };
  const vPick = (box, attr, key) => $(box).addEventListener('click', (e) => { const b = e.target.closest(`[${attr}]`); if (!b || vBusy) return; vOpt[key] = b.getAttribute(attr); store.set('vidOpts', vOpt); $$(`${box} button`).forEach((x) => x.classList.toggle('on', x === b)); });
  const vSet = (k, v) => { if (vBusy) return; vOpt[k] = v; store.set('vidOpts', vOpt); mediaUi(); };
  $('#vidSrc').addEventListener('click', (e) => {
    const b = e.target.closest('[data-vs]'); if (!b || vBusy) return;
    const k = b.dataset.vs;
    if (k === 'theme') { vSet('src', 'theme'); return; }
    if (vMedia && vMediaKind === k) { vSet('src', k); return; }
    const inp = $(k === 'image' ? '#vidImgIn' : '#vidVidIn'); inp.value = ''; inp.click();
  });
  $('#vidMChange').onclick = () => { if (vBusy) return; const inp = $(vMediaKind === 'video' ? '#vidVidIn' : '#vidImgIn'); inp.value = ''; inp.click(); };
  $('#vidImgIn').onchange = (e) => { const f = e.target.files[0]; if (f) loadMedia(f, 'image'); };
  $('#vidVidIn').onchange = (e) => { const f = e.target.files[0]; if (f) loadMedia(f, 'video'); };
  $('#vidDim').oninput = (e) => { vOpt.dim = +e.target.value; $('#vidDimV').textContent = AR(vOpt.dim); mediaPreview(); };
  $('#vidDim').onchange = () => store.set('vidOpts', vOpt);
  $('#vidDc').addEventListener('click', (e) => { const b = e.target.closest('[data-dc]'); if (b) vSet('dc', b.dataset.dc); });
  $('#vidTc').addEventListener('click', (e) => { const b = e.target.closest('[data-tc]'); if (b) vSet('tc', b.dataset.tc); });
  $('#vidGrad').onchange = (e) => vSet('grad', e.target.checked);
  $('#vidShadow').onchange = (e) => vSet('shadow', e.target.checked);
  $('#vidBlur').onchange = (e) => vSet('blur', e.target.checked);
  vPick('#vidTheme', 'data-vt', 'th'); vPick('#vidPat', 'data-vp', 'pat'); vPick('#vidFx', 'data-vf', 'fx');
  $('#vidSave').onclick = async () => {
    if (!vBlob) return;
    const b64 = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.readAsDataURL(vBlob); });
    const r = await window.api.saveFile({ name: vName, data: b64, mime: vBlob.type });
    if (r && r.ok && r.path) toast('حُفظ الفيديو');
  };

  /* ================= العروض ================= */
  document.addEventListener('viewshown', (e) => {
    if (e.detail === 'mood') renderMood();
    if (e.detail === 'garden') renderGarden();
    if (e.detail === 'thread') renderThread();
  });
})();
