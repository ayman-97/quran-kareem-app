'use strict';
/* الحفظ والمراجعة (٢): خطة الحفظ، جلسة الحفظ بالتكرار المتسلسل والإخفاء التدريجي، واختبر نفسك */
(function () {
  if (!window.HZ) return;
  const H = window.HZ, esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const juzSE = (j) => [JUZ[j - 1], j < 30 ? JUZ[j] - 1 : 604];
  const pageAyat = (p) => { const out = []; for (const z of C.surahs) { if (p < z.start || p > z.end) continue; z.pages.forEach((q, i) => { if (q === p) out.push([z.n, i + 1]); }); } return out; };
  const plain = async (s, a) => { try { return (await window.QT.plain(s, a)) || ''; } catch { return ''; } };
  const words = (t) => String(t).split(/\s+/).filter((w) => w && !/^[\u06D6-\u06ED۝]+$/.test(w));
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const head = (h, sub) => { $('#hifzHead').innerHTML = `<h2>${h}</h2>${sub ? `<span class="sub">${sub}</span>` : ''}`; };
  const body = (h) => { $('#hifzBody').innerHTML = h; };

  /* ================= خطة الحفظ ================= */
  const getPlan = () => store.get('hifzPlan', null);
  function studyDays(from, to, days) { let n = 0; const d = new Date(from); while (d <= to) { if (days.includes(d.getDay())) n++; d.setDate(d.getDate() + 1); } return n; }
  function planState(P) {
    const hz = H.get(), t = H.todayS(), today = parse(t), rest = P.pages.filter((p) => !hz[p]), doneToday = P.pages.filter((p) => hz[p] && hz[p].d === t).length;
    let quota;
    if (P.per) quota = P.per;
    else { const n = studyDays(today, parse(P.end), P.days) || 1; quota = Math.ceil((rest.length + doneToday) / n); }
    const isDay = P.days.includes(today.getDay());
    const todayPages = isDay ? rest.slice(0, Math.max(0, quota - doneToday)) : [];
    // تاريخ الانتهاء المتوقع بالمعدل الحالي
    let left = rest.length - todayPages.length, d = new Date(today), fin = left <= 0 && !todayPages.length ? today : null;
    while (left > 0 && (d.setDate(d.getDate() + 1), true)) { if (P.days.includes(d.getDay())) left -= quota; if (left <= 0) fin = new Date(d); if (d - today > 3e10) break; }
    if (!fin) fin = todayPages.length ? today : d;
    return { rest, quota, isDay, todayPages, fin, done: P.pages.length - rest.length };
  }
  window.HZPlan = {
    today() { const P = getPlan(); if (!P) return null; const S = planState(P); if (H.busy && H.busy()) return { pages: [], rest: false, busy: true }; return { pages: S.todayPages, rest: !S.isDay && S.rest.length > 0 }; },
  };
  let planDraft = null;
  function scopePages(D) {
    let pages = [];
    if (D.kind === 'surah') {
      let a = Math.min(D.a, D.b), b = Math.max(D.a, D.b), L = []; for (let n = a; n <= b; n++) L.push(n); if (D.dir === 'back') L.reverse();
      for (const n of L) { const z = C.surahs[n - 1]; for (let p = z.start; p <= z.end; p++) pages.push(p); }
    } else if (D.kind === 'juz') {
      let a = Math.min(D.a, D.b), b = Math.max(D.a, D.b), L = []; for (let j = a; j <= b; j++) L.push(j); if (D.dir === 'back') L.reverse();
      for (const j of L) { const [x, y] = juzSE(j); for (let p = x; p <= y; p++) pages.push(p); }
    } else { let a = Math.min(D.a, D.b), b = Math.max(D.a, D.b); for (let p = a; p <= b; p++) pages.push(p); if (D.dir === 'back') pages.reverse(); }
    return [...new Set(pages)];
  }
  function renderPlan() {
    const P = getPlan();
    if (P && !planDraft) {
      const S = planState(P), pct = Math.round(S.done / P.pages.length * 100), hz = H.get();
      head('خطتي في الحفظ', esc(P.title));
      const cal = []; let rest = S.rest.slice(S.todayPages.length), d = parse(H.todayS());
      for (let i = 1; i <= 14 && rest.length; i++) { d.setDate(d.getDate() + 1); if (!P.days.includes(d.getDay())) { cal.push([new Date(d), null]); continue; } cal.push([new Date(d), rest.slice(0, S.quota)]); rest = rest.slice(S.quota); }
      body(`<div class="hstats">
          <div class="box"><div class="v">${AR(S.done)} / ${AR(P.pages.length)}</div><div class="k">صفحة أتممتها</div></div>
          <div class="box"><div class="v">${AR(pct)}٪</div><div class="k">من الخطة</div></div>
          <div class="box"><div class="v">${AR(S.quota)}</div><div class="k">${S.quota === 1 ? 'صفحة' : 'صفحات'} في اليوم</div></div>
          <div class="box"><div class="v">${S.fin.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' })}</div><div class="k">الانتهاء المتوقع</div></div></div>
        <div class="hz-prog"><i style="width:${pct}%"></i></div>
        ${P.end ? `<p class="stats-note">هدفك: الانتهاء في ${parse(P.end).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })}. إن تأخرت يومًا يُعاد توزيع الباقي على الأيام المتبقية تلقائياً.</p>` : ''}
        <div class="hz-part"><h3>اليوم ${S.isDay ? '' : '<small>يوم راحة</small>'}</h3>
          ${S.todayPages.map((p) => `<div class="rev new" data-p="${p}"><div class="ti"><b>سورة ${H.surahOfPage(p)}</b> <span class="muted">ص ${AR(p)}</span></div><button data-pa="sess">🎧 جلسة حفظ</button><button class="ok" data-pa="mem">✓ حفظتها</button></div>`).join('') || `<div class="empty">${S.rest.length ? (S.isDay ? 'أتممت ورد اليوم، أحسنت.' : 'لا حفظ جديد اليوم.') : 'أتممت الخطة كاملة، بارك الله فيك.'}</div>`}</div>
        <div class="hz-part"><h3>الأيام القادمة</h3><div class="hz-cal">${cal.map(([dd, L]) => `<div class="${L ? '' : 'off'}"><b>${WD[dd.getDay()]}</b><span>${dd.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })}</span><em>${L ? L.map((p) => 'ص ' + AR(p)).join('، ') : 'راحة'}</em></div>`).join('')}</div></div>
        <div class="hz-row"><button data-pa="edit">تعديل الخطة</button><button class="bad" data-pa="del">حذف الخطة</button></div>`);
      return;
    }
    const D = planDraft = planDraft || { kind: 'surah', a: 78, b: 114, dir: 'back', mode: 'date', end: ymd(new Date(Date.now() + 90 * 864e5)), per: 1, days: [0, 1, 2, 3, 4, 6] };
    head('خطة حفظ جديدة', 'اختر ما تريد حفظه وموعد الانتهاء، ويحسب التطبيق ورد كل يوم');
    const sO = (v) => C.surahs.map((z) => `<option value="${z.n}"${z.n === v ? ' selected' : ''}>${AR(z.n)}. ${z.name}</option>`).join('');
    const jO = (v) => JUZ.map((_, i) => `<option value="${i + 1}"${i + 1 === v ? ' selected' : ''}>الجزء ${AR(i + 1)}</option>`).join('');
    const sel = D.kind === 'surah' ? [sO(D.a), sO(D.b)] : D.kind === 'juz' ? [jO(D.a), jO(D.b)] : null;
    const pages = scopePages(D), hz = H.get(), left = pages.filter((p) => !hz[p]).length;
    let est = '';
    if (D.mode === 'date') { const n = studyDays(parse(H.todayS()), parse(D.end), D.days); est = n ? `≈ ${AR(Math.ceil(left / n))} ${Math.ceil(left / n) === 1 ? 'صفحة' : 'صفحات'} في كل يوم حفظ (${AR(n)} يوماً)` : 'اختر تاريخاً بعد اليوم'; }
    else { const n = Math.ceil(left / D.per), w = D.days.length || 1; est = `≈ ${AR(Math.ceil(n / w * 7))} يوماً`; }
    body(`<div class="hz-form">
      <div><b>ماذا تحفظ؟</b><div class="vchips">${[['surah', 'سور'], ['juz', 'أجزاء'], ['page', 'صفحات']].map(([k, v]) => `<button class="vchip${D.kind === k ? ' on' : ''}" data-pk="${k}">${v}</button>`).join('')}</div>
        <div class="hz-row">من ${sel ? `<select id="pA">${sel[0]}</select>` : `<input type="number" id="pA" min="1" max="604" value="${D.a}">`} إلى ${sel ? `<select id="pB">${sel[1]}</select>` : `<input type="number" id="pB" min="1" max="604" value="${D.b}">`}</div>
        <div class="vchips">${[['fwd', 'من البداية'], ['back', 'من النهاية (كما يُحفظ جزء عمّ)']].map(([k, v]) => `<button class="vchip${D.dir === k ? ' on' : ''}" data-pd="${k}">${v}</button>`).join('')}</div>
        <p class="stats-note">${AR(pages.length)} صفحة، حفظت منها ${AR(pages.length - left)}، ويبقى ${AR(left)}.</p></div>
      <div><b>أيام الحفظ في الأسبوع</b><div class="vchips">${[6, 0, 1, 2, 3, 4, 5].map((d) => `<button class="vchip${D.days.includes(d) ? ' on' : ''}" data-pw="${d}">${WD[d]}</button>`).join('')}</div></div>
      <div><b>الهدف</b><div class="vchips">${[['date', 'أنتهي في تاريخ'], ['per', 'عدد صفحات في اليوم']].map(([k, v]) => `<button class="vchip${D.mode === k ? ' on' : ''}" data-pm="${k}">${v}</button>`).join('')}</div>
        <div class="hz-row">${D.mode === 'date' ? `<input type="date" id="pEnd" value="${D.end}" min="${H.addDays(1)}">` : `<select id="pPer">${[1, 2, 3, 4, 5, 10].map((n) => `<option value="${n}"${n === D.per ? ' selected' : ''}>${AR(n)} ${n === 1 ? 'صفحة' : n <= 10 ? 'صفحات' : 'صفحة'}</option>`).join('')}</select>`}</div>
        <p class="stats-note">${est}</p></div>
      <div class="hz-row"><button class="primary" id="pSave">احفظ الخطة</button>${getPlan() ? '<button id="pCancel">رجوع</button>' : ''}</div></div>`);
  }
  $('#hifzBody').addEventListener('click', (e) => {
    if (cur !== 'plan') return;
    const D = planDraft, b = e.target.closest('button'); if (!b) return;
    if (b.dataset.pa) {
      const P = getPlan();
      if (b.dataset.pa === 'edit') { planDraft = Object.assign({}, P.draft || {}); renderPlan(); }
      else if (b.dataset.pa === 'del') { if (confirm('حذف خطة الحفظ؟ (لا يُحذف شيء من محفوظك)')) { store.set('hifzPlan', null); planDraft = null; renderPlan(); } }
      else { const p = +b.closest('[data-p]').dataset.p; if (b.dataset.pa === 'sess') sessionPages([p]); else { H.setState(p, 'm'); H.save(); H.act(); H.checkCerts(); toast('أحسنت، أُضيفت إلى محفوظك'); renderPlan(); } }
      return;
    }
    if (!D) return;
    if (b.dataset.pk) { D.kind = b.dataset.pk; [D.a, D.b] = D.kind === 'surah' ? [78, 114] : D.kind === 'juz' ? [30, 30] : [582, 604]; }
    else if (b.dataset.pd) D.dir = b.dataset.pd;
    else if (b.dataset.pm) D.mode = b.dataset.pm;
    else if (b.dataset.pw) { const d = +b.dataset.pw; D.days = D.days.includes(d) ? D.days.filter((x) => x !== d) : D.days.concat(d); if (!D.days.length) D.days = [d]; }
    else if (b.id === 'pCancel') { planDraft = null; }
    else if (b.id === 'pSave') {
      const pages = scopePages(D); if (!pages.length) return;
      const nm = D.kind === 'surah' ? (D.a === D.b ? `سورة ${C.surahs[D.a - 1].name}` : `من سورة ${C.surahs[Math.min(D.a, D.b) - 1].name} إلى سورة ${C.surahs[Math.max(D.a, D.b) - 1].name}`) : D.kind === 'juz' ? (D.a === D.b ? `الجزء ${AR(D.a)}` : `الأجزاء ${AR(Math.min(D.a, D.b))}–${AR(Math.max(D.a, D.b))}`) : `الصفحات ${AR(Math.min(D.a, D.b))}–${AR(Math.max(D.a, D.b))}`;
      store.set('hifzPlan', { title: nm, pages, days: D.days.slice().sort(), end: D.mode === 'date' ? D.end : null, per: D.mode === 'per' ? D.per : null, created: H.todayS(), draft: Object.assign({}, D) });
      planDraft = null; toast('حُفظت الخطة، وستجد ورد كل يوم في «ورد اليوم»'); H.reload();
    }
    renderPlan();
  });
  $('#hifzBody').addEventListener('change', (e) => {
    if (cur !== 'plan' || !planDraft) return; const D = planDraft;
    if (e.target.id === 'pA') D.a = +e.target.value; else if (e.target.id === 'pB') D.b = +e.target.value;
    else if (e.target.id === 'pEnd') D.end = e.target.value; else if (e.target.id === 'pPer') D.per = +e.target.value; else return;
    renderPlan();
  });

  /* ================= جلسة الحفظ ================= */
  // التكرار المتسلسل: الآية الأولى × ن، الثانية × ن، ثم الأولى والثانية معاً × م، الثالثة × ن، ثم ١–٣ × م … والإخفاء يزيد مع كل تكرار
  const SS = store.get('hifzSess', { rep: 5, chain: 3, hide: true, rec: '' });
  let sess = null;
  const offs = (() => { let o = null; return (s, a) => { if (!o) { o = [0]; for (let i = 0; i < 114; i++) o.push(o[i] + C.surahs[i].pages.length); } return o[s - 1] + a; }; })();
  const recs = () => (window.VIDEO_RECITERS || []).filter((r) => r[0]);
  function sessDefaults() { const R = recs(); if (!SS.rec || !R.some((r) => r[0] === SS.rec)) SS.rec = (R.find((r) => r[0] === store.get('verseEd', 'ar.alafasy')) || R[0] || [''])[0]; }
  function buildSteps(n) {
    const st = [];
    for (let k = 0; k < n; k++) { st.push({ a: k, b: k, reps: SS.rep }); if (SS.chain && k > 0) st.push({ a: 0, b: k, reps: SS.chain }); }
    return st;
  }
  let sessSel = null;
  function sessionPages(pages) {
    const L = []; for (const p of pages) for (const z of pageAyat(p)) L.push(z);
    const s = L[0][0]; const same = L.filter((z) => z[0] === s);
    sessSel = { s, a1: same[0][1], a2: same[same.length - 1][1] };
    H.open('session');
  }
  async function renderSession() {
    sessDefaults(); stopSess();
    head('جلسة حفظ', 'تكرار متسلسل بصوت القارئ، والكلمات تختفي تدريجياً حتى تقرأ من حفظك');
    if (!sessSel) { const P = window.HZPlan.today(); if (P && P.pages.length) { sessionPagesSilent(P.pages.slice(0, 1)); } else { const pg = typeof page !== 'undefined' ? page : 1; const z = pageAyat(pg); sessSel = { s: z[0][0], a1: z[0][1], a2: z.filter((y) => y[0] === z[0][0]).pop()[1] }; } }
    const S = sessSel, n = C.surahs[S.s - 1].pages.length, aO = (v) => Array.from({ length: n }, (_, i) => `<option value="${i + 1}"${i + 1 === v ? ' selected' : ''}>${AR(i + 1)}</option>`).join('');
    body(`<div class="hz-form hz-sess-set">
      <div class="hz-row"><select id="ssS">${C.surahs.map((z) => `<option value="${z.n}"${z.n === S.s ? ' selected' : ''}>${AR(z.n)}. ${z.name}</option>`).join('')}</select>
        من الآية <select id="ssA1">${aO(S.a1)}</select> إلى <select id="ssA2">${aO(S.a2)}</select></div>
      <div class="hz-row">القارئ <select id="ssRec">${recs().map(([id, nm]) => `<option value="${id}"${id === SS.rec ? ' selected' : ''}>${nm}</option>`).join('')}</select></div>
      <div class="hz-row">تكرار كل آية <select id="ssRep">${[1, 3, 5, 7, 10, 15, 20].map((v) => `<option${v === SS.rep ? ' selected' : ''} value="${v}">${AR(v)} مرات</option>`).join('')}</select>
        ثم الربط <select id="ssChain">${[0, 1, 2, 3, 5].map((v) => `<option${v === SS.chain ? ' selected' : ''} value="${v}">${v ? AR(v) + ' مرات' : 'بلا ربط'}</option>`).join('')}</select></div>
      <label class="hz-row"><input type="checkbox" id="ssHide"${SS.hide ? ' checked' : ''}> إخفاء تدريجي: تختفي كلمات أكثر في كل تكرار</label></div>
      <div class="hz-sess" id="ssBox"><div class="hz-ss-st" id="ssSt">اضغط «ابدأ»</div><div class="hz-ss-txt" id="ssTxt"></div>
        <div class="hz-row hz-ss-ctl"><button id="ssPrev">⏮</button><button class="primary" id="ssPlay">▶ ابدأ</button><button id="ssNext">⏭</button><button id="ssShow">👁 أظهر الكل</button><button id="ssFocus" class="hz-nofocus">🎯 وضع التركيز</button><button id="ssFocusX" class="hz-onfocus">✕ خروج</button></div>
        <div class="hz-row"><button class="ok" id="ssDone">✓ حفظت هذه الآيات</button></div></div>`);
    await loadTexts();
  }
  function sessionPagesSilent(pages) { const L = []; for (const p of pages) for (const z of pageAyat(p)) L.push(z); const same = L.filter((z) => z[0] === L[0][0]); sessSel = { s: L[0][0], a1: same[0][1], a2: same[same.length - 1][1] }; }
  async function loadTexts() {
    const S = sessSel, T = [];
    for (let a = S.a1; a <= S.a2; a++) T.push({ a, w: words(await plain(S.s, a)) });
    // ترتيب ثابت لإخفاء الكلمات (عشوائي لكنه لا يتغير داخل الجلسة)
    for (const t of T) t.ord = shuffle(t.w.map((_, i) => i));
    sess = { T, steps: buildSteps(T.length), si: 0, rep: 0, k: 0, playing: false, show: false, audio: sess && sess.audio || new Audio() };
    drawSess();
  }
  function hideFrac() {
    if (!SS.hide || sess.show) return 0;
    const st = sess.steps[sess.si]; if (!st) return 0;
    return Math.min(0.92, st.reps > 1 ? sess.rep / (st.reps - 1) * 0.92 : 0);
  }
  function drawSess() {
    if (!sess || !$('#ssTxt')) return;
    const st = sess.steps[sess.si], f = hideFrac();
    $('#ssTxt').innerHTML = sess.T.map((t, i) => {
      const inStep = st && i >= st.a && i <= st.b, cur = st && i === st.a + sess.k, hideN = inStep ? Math.round(t.w.length * f) : 0, hid = new Set(t.ord.slice(0, hideN));
      return `<span class="hz-ay${inStep ? ' in' : ''}${cur && sess.playing ? ' cur' : ''}">${t.w.map((w, j) => hid.has(j) ? `<span class="hz-hid">${esc(w)}</span>` : esc(w)).join(' ')} <span class="ayn">﴿${AR(t.a)}﴾</span></span>`;
    }).join(' ');
    $('#ssSt').textContent = st ? `${st.a === st.b ? `الآية ${AR(sess.T[st.a].a)}` : `ربط الآيات ${AR(sess.T[st.a].a)}–${AR(sess.T[st.b].a)}`} · التكرار ${AR(sess.rep + 1)} من ${AR(st.reps)} · الخطوة ${AR(sess.si + 1)} من ${AR(sess.steps.length)}` : 'انتهت الجلسة، أحسنت ✨ جرّب الآن قراءتها مع الإخفاء الكامل';
    $('#ssPlay').textContent = sess.playing ? '⏸ إيقاف مؤقت' : st ? '▶ ' + (sess.si || sess.rep || sess.k ? 'تابع' : 'ابدأ') : '↺ أعد الجلسة';
  }
  function playCur() {
    const st = sess.steps[sess.si]; if (!st) { sess.playing = false; drawSess(); return; }
    const a = sess.T[st.a + sess.k].a, url = window.verseAudioUrl(SS.rec, sessSel.s, a, offs(sessSel.s, a));
    const au = sess.audio; au.onended = advance; au.onerror = () => { sess.playing = false; drawSess(); toast('تعذّر تشغيل التلاوة، تأكد من الاتصال بالإنترنت'); };
    au.src = url; au.play().catch(() => {}); drawSess();
  }
  function advance() {
    if (!sess || !sess.playing) return;
    const st = sess.steps[sess.si];
    if (st.a + sess.k < st.b) sess.k++;
    else { sess.k = 0; sess.rep++; if (sess.rep >= st.reps) { sess.rep = 0; sess.si++; } }
    setTimeout(() => { if (sess && sess.playing) playCur(); }, 450);
    drawSess();
  }
  function stopSess() { if (sess && sess.audio) { sess.audio.pause(); sess.audio.onended = null; } if (sess) sess.playing = false; }
  $('#hifzBody').addEventListener('click', (e) => {
    if (cur !== 'session' || !sess) return; const b = e.target.closest('button,.hz-hid'); if (!b) return;
    if (b.classList.contains('hz-hid')) { b.classList.add('peek'); setTimeout(() => b.classList.remove('peek'), 1500); return; }
    if (b.id === 'ssFocus' || b.id === 'ssFocusX') { const on = b.id === 'ssFocus'; $('#ssBox').classList.toggle('focus', on); try { if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch {} return; }
    if (b.id === 'ssPlay') { if (!sess.steps[sess.si]) { sess.si = 0; sess.rep = 0; sess.k = 0; } sess.playing = !sess.playing; if (sess.playing) { H.act(); playCur(); } else { sess.audio.pause(); drawSess(); } }
    else if (b.id === 'ssNext' || b.id === 'ssPrev') { sess.si = Math.max(0, Math.min(sess.steps.length - 1, sess.si + (b.id === 'ssNext' ? 1 : -1))); sess.rep = 0; sess.k = 0; if (sess.playing) playCur(); else drawSess(); }
    else if (b.id === 'ssShow') { sess.show = !sess.show; b.textContent = sess.show ? '🙈 أعد الإخفاء' : '👁 أظهر الكل'; drawSess(); }
    else if (b.id === 'ssDone') {
      const S = sessSel, z = C.surahs[S.s - 1], pg = new Set(); for (let a = S.a1; a <= S.a2; a++) pg.add(z.pages[a - 1]);
      // تُعلَّم الصفحة محفوظة إذا اكتملت آياتها ضمن ما حفظت
      let n = 0; for (const p of pg) { const all = pageAyat(p).every(([s1, a1]) => s1 === S.s && a1 >= S.a1 && a1 <= S.a2) || pageAyat(p).filter(([s1]) => s1 === S.s).every(([, a1]) => a1 >= S.a1 && a1 <= S.a2); if (all) { H.setState(p, 'm'); n++; } }
      H.save(); H.act(); H.checkCerts(); toast(n ? `أحسنت! أُضيفت ${AR(n)} ${n === 1 ? 'صفحة' : 'صفحات'} إلى محفوظك` : 'أحسنت! أكمل بقية آيات الصفحة لتُعلَّم محفوظة');
    }
  });
  $('#hifzBody').addEventListener('change', async (e) => {
    if (cur !== 'session') return; const id = e.target.id, v = e.target.value;
    if (id === 'ssS') { stopSess(); const n = C.surahs[+v - 1].pages.length; sessSel = { s: +v, a1: 1, a2: Math.min(n, 5) }; renderSession(); return; }
    if (id === 'ssA1' || id === 'ssA2') { stopSess(); sessSel[id === 'ssA1' ? 'a1' : 'a2'] = +v; if (sessSel.a2 < sessSel.a1) [sessSel.a1, sessSel.a2] = [sessSel.a2, sessSel.a1]; renderSession(); return; }
    if (id === 'ssRec') SS.rec = v; else if (id === 'ssRep') SS.rep = +v; else if (id === 'ssChain') SS.chain = +v; else if (id === 'ssHide') SS.hide = e.target.checked; else return;
    store.set('hifzSess', SS);
    if (id === 'ssRep' || id === 'ssChain') { stopSess(); sess.steps = buildSteps(sess.T.length); sess.si = 0; sess.rep = 0; sess.k = 0; }
    drawSess();
  });

  /* ================= اختبر نفسك ================= */
  let quiz = null;
  async function renderQuiz() {
    stopSess(); head('اختبر نفسك', 'أسئلة من محفوظك فقط: الآية التالية، والسورة، وإكمال الآية، وبداية الصفحة');
    const hz = H.get(), pages = Object.keys(hz).map(Number).sort((a, b) => a - b);
    if (!pages.length) { body('<div class="empty">علّم الصفحات التي تحفظها في «خريطة الحفظ» أولاً، ثم عُد إلى هنا لتختبر نفسك.</div>'); return; }
    body('<div class="empty">جارٍ تجهيز الأسئلة…</div>');
    const pool = []; for (const p of pages) for (const z of pageAyat(p)) pool.push(z);
    const txt = new Map(), T = async (s, a) => { const k = s + ':' + a; if (!txt.has(k)) txt.set(k, words(await plain(s, a))); return txt.get(k); };
    const cut = (w, n) => w.slice(0, n).join(' ') + (w.length > n ? ' …' : '');
    const Q = [], types = shuffle(['next', 'surah', 'complete', 'page', 'next', 'complete', 'surah', 'next', 'page', 'complete']);
    const other = (k, f) => { const o = []; for (let tries = 0; tries < 60 && o.length < 3; tries++) { const z = pool[Math.floor(Math.random() * pool.length)]; const v = f(z); if (v && v !== k && !o.includes(v)) o.push(v); } return o; };
    for (const ty of types) {
      try {
        if (ty === 'next') {
          const c = shuffle(pool.filter(([s, a]) => a < C.surahs[s - 1].pages.length)).slice(0, 1)[0]; if (!c) continue;
          const nx = [c[0], c[1] + 1], good = cut(await T(...nx), 7), opts = [];
          for (const z of shuffle(pool.slice()).slice(0, 12)) { const v = cut(await T(...z), 7); if (v !== good && !opts.includes(v)) opts.push(v); if (opts.length === 3) break; }
          Q.push({ q: 'ما الآية التالية؟', ref: c, txt: (await T(...c)).join(' '), good, opts: shuffle([good, ...opts]), pg: C.surahs[nx[0] - 1].pages[nx[1] - 1] });
        } else if (ty === 'surah') {
          const c = pool[Math.floor(Math.random() * pool.length)], good = 'سورة ' + C.surahs[c[0] - 1].name;
          let o = other(good, ([s]) => 'سورة ' + C.surahs[s - 1].name); while (o.length < 3) { const r = 'سورة ' + C.surahs[Math.floor(Math.random() * 114)].name; if (r !== good && !o.includes(r)) o.push(r); }
          Q.push({ q: 'في أي سورة هذه الآية؟', txt: (await T(...c)).join(' '), good, opts: shuffle([good, ...o]), pg: C.surahs[c[0] - 1].pages[c[1] - 1] });
        } else if (ty === 'complete') {
          const c = shuffle(pool.slice()).find(() => true); const w = await T(...c); if (w.length < 6) continue;
          const h = Math.ceil(w.length / 2), good = cut(w.slice(h), 8), opts = [];
          for (const z of shuffle(pool.slice()).slice(0, 15)) { const w2 = await T(...z); if (w2.length < 6) continue; const v = cut(w2.slice(Math.ceil(w2.length / 2)), 8); if (v !== good && !opts.includes(v)) opts.push(v); if (opts.length === 3) break; }
          if (opts.length < 2) continue;
          Q.push({ q: 'أكمل الآية:', txt: w.slice(0, h).join(' ') + ' …', good, opts: shuffle([good, ...opts]), pg: C.surahs[c[0] - 1].pages[c[1] - 1] });
        } else {
          const p = pages[Math.floor(Math.random() * pages.length)], f = pageAyat(p)[0], good = cut(await T(...f), 6), opts = [];
          for (const p2 of shuffle(pages.filter((x) => x !== p)).slice(0, 6)) { const v = cut(await T(...pageAyat(p2)[0]), 6); if (v !== good && !opts.includes(v)) opts.push(v); if (opts.length === 3) break; }
          if (opts.length < 2) continue;
          Q.push({ q: `بماذا تبدأ الصفحة ${AR(p)}؟`, txt: `سورة ${H.surahOfPage(p)}`, good, opts: shuffle([good, ...opts]), pg: p });
        }
      } catch {}
    }
    quiz = { Q: Q.slice(0, 10), i: 0, ok: 0, wrong: new Set(), ans: null };
    drawQuiz();
  }
  function drawQuiz() {
    const z = quiz.Q[quiz.i];
    if (!z) {
      const pct = Math.round(quiz.ok / Math.max(1, quiz.Q.length) * 100), wr = [...quiz.wrong];
      body(`<div class="hz-qz-end"><div class="v">${AR(quiz.ok)} / ${AR(quiz.Q.length)}</div><div>${pct >= 90 ? 'ممتاز، حفظك متين ✨' : pct >= 60 ? 'جيد، وبعض المواضع تحتاج مراجعة' : 'يحتاج حفظك إلى مراجعة أكثر'}</div>
        ${wr.length ? `<p>أخطأت في مواضع من الصفحات: ${wr.map((p) => AR(p)).join('، ')}</p><button class="primary" id="qzAdd">أضفها إلى مراجعة الغد</button>` : ''}
        <div class="hz-row"><button id="qzAgain">اختبار جديد</button></div></div>`);
      return;
    }
    body(`<div class="hz-qz"><div class="hz-qz-n">السؤال ${AR(quiz.i + 1)} من ${AR(quiz.Q.length)} · صحيح ${AR(quiz.ok)}</div>
      <div class="hz-qz-q">${esc(z.q)}</div><div class="hz-qz-t">${esc(z.txt)}</div>
      <div class="hz-qz-o">${z.opts.map((o, k) => `<button data-qo="${k}" class="${quiz.ans == null ? '' : o === z.good ? 'ok' : k === quiz.ans ? 'bad' : ''}">${esc(o)}</button>`).join('')}</div>
      ${quiz.ans != null ? `<div class="hz-row"><button class="primary" id="qzNext">${quiz.i + 1 < quiz.Q.length ? 'التالي' : 'النتيجة'}</button></div>` : ''}</div>`);
  }
  $('#hifzBody').addEventListener('click', (e) => {
    if (cur !== 'quiz' || !quiz) return; const b = e.target.closest('button'); if (!b) return;
    const z = quiz.Q[quiz.i];
    if (b.dataset.qo != null && quiz.ans == null) { quiz.ans = +b.dataset.qo; const wk = store.get('hifzWeak', {}); if (z.opts[quiz.ans] === z.good) { quiz.ok++; if (wk[z.pg]) wk[z.pg]--; } else { quiz.wrong.add(z.pg); wk[z.pg] = (wk[z.pg] || 0) + 1; } store.set('hifzWeak', wk); if (quiz.i === 0) H.act(); drawQuiz(); }
    else if (b.id === 'qzNext') { quiz.i++; quiz.ans = null; drawQuiz(); }
    else if (b.id === 'qzAgain') renderQuiz();
    else if (b.id === 'qzAdd') { const hz = H.get(); for (const p of quiz.wrong) if (hz[p]) { hz[p].s = 'w'; hz[p].iv = 1; hz[p].next = H.addDays(1); } H.save(); toast('ستظهر هذه الصفحات في مراجعة الغد'); b.disabled = true; }
  });

  /* ================= ربط القائمة ================= */
  let cur = '';
  const wrap = (k, f) => () => { cur = k; if (k !== 'session') stopSess(); return f(); };
  window.HZX = { plan: wrap('plan', renderPlan), session: wrap('session', renderSession), quiz: wrap('quiz', renderQuiz), sessionPages };
  // مغادرة القسم توقف التلاوة
  const _sv = window.showView; if (typeof _sv === 'function') window.showView = function (v) { if (v !== 'hifz') stopSess(); return _sv.apply(this, arguments); };
  $('#hifzMenu').addEventListener('click', (e) => { const it = e.target.closest('.item'); if (it && !window.HZX[it.dataset.k]) { cur = it.dataset.k; stopSess(); } }, true);
})();
