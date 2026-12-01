'use strict';
(function () {
  const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const todayS = () => ymd(new Date());
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
  const INTERVALS = [1, 3, 7, 14, 30, 60, 120];
  let hifz = store.get('hifz', {});
  const saveHifz = () => { store.set('hifz', hifz); updateBadge(); };
  const surahOfPage = (p) => (pageSurahs[p] || []).map((n) => C.surahs[n - 1].name).join(' و ');
  const juzStartEnd = (j) => [JUZ[j - 1], j < 30 ? JUZ[j] - 1 : 604];

  function dueList() {
    const t = todayS();
    return Object.entries(hifz).filter(([, v]) => v.next <= t).map(([p, v]) => ({ p: +p, ...v }))
      .sort((a, b) => (a.s === 'w' ? 0 : 1) - (b.s === 'w' ? 0 : 1) || a.p - b.p);
  }
  function updateBadge() {
    const n = dueList().length;
    const b = $('#dueBadge'); b.textContent = AR(n); b.classList.toggle('hidden', !n);
    const memo = Object.values(hifz).length;
    $('#hifzMapMeta').textContent = `${AR(memo)} صفحة محفوظة من ٦٠٤`;
    $('#hifzRevMeta').textContent = n ? `${AR(n)} صفحة تنتظر المراجعة` : 'لا توجد مراجعة اليوم';
  }
  function setState(p, st) {
    if (!st) { delete hifz[p]; return; }
    const cur = hifz[p];
    if (st === 'm') { if (!cur || cur.s !== 'm') hifz[p] = { s: 'm', iv: 1, next: addDays(1), n: cur ? cur.n || 0 : 0 }; }
    else if (st === 'w') hifz[p] = { s: 'w', iv: 1, next: todayS(), n: cur ? cur.n || 0 : 0 };
  }
  window.hifzTag = (pages) => {
    const tags = pages.filter((p) => hifz[p]).map((p) => hifz[p].s === 'w' ? `⚠ ص ${AR(p)} تحتاج مراجعة` : `🧠 ص ${AR(p)} محفوظة`);
    return tags.length ? `<span class="htag">${tags.join(' · ')}</span>` : '';
  };

  /* ---------- hifz view ---------- */
  let hifzCur = 'map', paint = 'm', dragging = false;
  $('#hifzMenu').onclick = (e) => { const it = e.target.closest('.item'); if (it) openHifz(it.dataset.k); };
  function openHifz(k) {
    hifzCur = k;
    $$('#hifzMenu .item').forEach((i) => i.classList.toggle('on', i.dataset.k === k));
    k === 'map' ? renderMap() : renderReview();
  }
  function renderMap() {
    const vals = Object.values(hifz);
    const m = vals.filter((v) => v.s === 'm').length, w = vals.filter((v) => v.s === 'w').length;
    const strong = vals.filter((v) => v.s === 'm' && v.iv >= 14).length;
    const juzFull = JUZ.filter((_, i) => { const [a, b] = juzStartEnd(i + 1); for (let p = a; p <= b; p++) if (!hifz[p]) return false; return true; }).length;
    $('#hifzHead').innerHTML = `<h2>خريطة الحفظ</h2><span class="sub">لوّن الصفحات التي حفظتها؛ يمكنك السحب بالفأرة لتلوين عدة صفحات</span>
      <div class="paint"><span class="sub">عند الضغط:</span>
        <button data-paint="m">✅ محفوظة</button><button data-paint="w">⚠ تحتاج مراجعة</button><button data-paint="x">⬜ إزالة</button><button data-paint="o">📖 فتح الصفحة</button></div>`;
    $$('#hifzHead [data-paint]').forEach((b) => { b.classList.toggle('on', b.dataset.paint === paint); b.onclick = () => { paint = b.dataset.paint; renderMap(); }; });
    const sOpts = C.surahs.map((s) => `<option value="${s.n}">${AR(s.n)}. ${s.name}</option>`).join('');
    const jOpts = JUZ.map((_, i) => `<option value="${i + 1}">الجزء ${AR(i + 1)}</option>`).join('');
    let rows = '';
    for (let j = 1; j <= 30; j++) {
      const [a, b] = juzStartEnd(j);
      let cells = '';
      for (let p = a; p <= b; p++) {
        const v = hifz[p];
        const cls = v ? v.s + (v.s === 'm' && v.iv >= 14 ? ' strong' : '') : '';
        cells += `<div class="hc ${cls}${p === page ? ' cur' : ''}" data-p="${p}" title="الصفحة ${p} — ${surahOfPage(p)}">${AR(p)}</div>`;
      }
      rows += `<div class="hrow"><div class="jl">الجزء ${AR(j)}</div><div class="hcells">${cells}</div></div>`;
    }
    $('#hifzBody').innerHTML = `
      <div class="hstats">
        <div class="box"><div class="v">${AR(m + w)}</div><div class="k">صفحة محفوظة</div></div>
        <div class="box"><div class="v">${AR(Math.round((m + w) / 604 * 100))}٪</div><div class="k">من المصحف</div></div>
        <div class="box"><div class="v">${AR(juzFull)}</div><div class="k">جزء مكتمل</div></div>
        <div class="box"><div class="v">${AR(strong)}</div><div class="k">صفحة متقنة (مراجعة ثابتة)</div></div>
        <div class="box"><div class="v">${AR(w)}</div><div class="k">صفحة تحتاج مراجعة</div></div></div>
      <div class="bulk">تعليم دفعة واحدة:
        <select id="bkSurah">${sOpts}</select><button id="bkSurahBtn">✅ السورة محفوظة</button>
        <select id="bkJuz">${jOpts}</select><button id="bkJuzBtn">✅ الجزء محفوظ</button></div>
      <div class="legend"><span><i style="background:var(--line)"></i>غير محفوظة</span><span><i style="background:#3aa37f"></i>محفوظة</span><span><i style="background:#1d6b52"></i>متقنة</span><span><i style="background:#e0b341"></i>تحتاج مراجعة</span></div>
      <div class="hmap">${rows}</div>`;
    const bulk = (a, b) => { for (let p = a; p <= b; p++) setState(p, 'm'); saveHifz(); renderMap(); toast('تم التعليم كمحفوظ'); };
    $('#bkSurahBtn').onclick = () => { const s = C.surahs[$('#bkSurah').value - 1]; bulk(s.start, s.end); };
    $('#bkJuzBtn').onclick = () => { const [a, b] = juzStartEnd(+$('#bkJuz').value); bulk(a, b); };
  }
  function paintCell(cell) {
    const p = +cell.dataset.p;
    if (paint === 'o') { setPage(p); showView('mushaf'); return; }
    setState(p, paint === 'x' ? null : paint);
    const v = hifz[p];
    cell.className = 'hc ' + (v ? v.s + (v.s === 'm' && v.iv >= 14 ? ' strong' : '') : '') + (p === page ? ' cur' : '');
  }
  $('#hifzBody').addEventListener('mousedown', (e) => { const c = e.target.closest('.hc'); if (!c) return; e.preventDefault(); dragging = paint !== 'o'; paintCell(c); });
  $('#hifzBody').addEventListener('mouseover', (e) => { if (!dragging) return; const c = e.target.closest('.hc'); if (c) paintCell(c); });
  document.addEventListener('mouseup', () => { if (dragging) { dragging = false; saveHifz(); if (hifzCur === 'map') renderMap(); } });

  function renderReview() {
    const due = dueList();
    const up = [];
    for (let i = 1; i <= 7; i++) { const d = addDays(i); up.push([i, Object.values(hifz).filter((v) => v.next === d).length]); }
    $('#hifzHead').innerHTML = `<h2>مراجعة اليوم</h2><span class="sub">${due.length ? `${AR(due.length)} صفحة حان وقت مراجعتها` : 'لا توجد صفحات للمراجعة اليوم'}</span>
      ${due.length ? '<button class="primary" id="revFirst">📖 ابدأ المراجعة في المصحف</button>' : ''}`;
    if ($('#revFirst')) $('#revFirst').onclick = () => { setPage(due[0].p); showView('mushaf'); };
    const DAYN = ['غداً', 'بعد يومين'];
    $('#hifzBody').innerHTML = `
      <div class="lbl" style="color:var(--muted);font-size:13px">المراجعات القادمة:</div>
      <div class="upcoming">${up.map(([i, n]) => `<span><b>${AR(n)}</b>${DAYN[i - 1] || 'بعد ' + AR(i) + ' أيام'}</span>`).join('')}</div>
      ${due.map((v) => `<div class="rev${v.s === 'w' ? ' w' : ''}" data-p="${v.p}"><div class="ti"><b>سورة ${surahOfPage(v.p)}</b>
        <div>الصفحة ${AR(v.p)} · ${v.s === 'w' ? 'أخطأت فيها سابقاً' : 'الفاصل الحالي ' + AR(v.iv) + ' يوم'} · رُوجعت ${AR(v.n || 0)} مرة</div></div>
        <button data-act="open">📖 افتح</button><button class="ok" data-act="ok">✓ أتقنتها</button><button class="bad" data-act="bad">✗ أخطأت</button></div>`).join('')
        || `<div class="empty">${Object.keys(hifz).length ? 'أحسنت، أنهيت مراجعة اليوم.' : 'لم تعلّم أي صفحة محفوظة بعد.<br>افتح «خريطة الحفظ» ولوّن الصفحات التي تحفظها، وسيرتب البرنامج مراجعتها لك.'}</div>`}
      <p class="stats-note">كلما أتقنت الصفحة طالت المدة قبل مراجعتها التالية (يوم، ٣ أيام، أسبوع، أسبوعان، شهر، شهران، ٤ أشهر). وإذا أخطأت فيها تعود للمراجعة غداً.</p>`;
  }
  $('#hifzBody').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const p = +b.closest('.rev').dataset.p, v = hifz[p];
    if (b.dataset.act === 'open') { setPage(p); showView('mushaf'); return; }
    if (b.dataset.act === 'ok') {
      const i = INTERVALS.indexOf(v.iv);
      const iv = v.s === 'w' ? 1 : INTERVALS[Math.min(INTERVALS.length - 1, (i < 0 ? 0 : i + 1))];
      hifz[p] = { s: 'm', iv, next: addDays(iv), n: (v.n || 0) + 1 };
      toast(iv === 1 ? 'المراجعة التالية غداً' : `المراجعة التالية بعد ${AR(iv)} ${iv <= 10 ? 'أيام' : 'يوماً'}`);
    } else {
      hifz[p] = { s: 'w', iv: 1, next: addDays(1), n: (v.n || 0) + 1 };
      toast('ستعود هذه الصفحة للمراجعة غداً');
    }
    saveHifz(); renderReview();
  });

  /* ---------- surah info card ---------- */
  function openSurahCard(n) {
    const s = C.surahs[n - 1];
    const j1 = juzOf(s.start), j2 = juzOf(s.end);
    const memo = (() => { let c = 0; for (let p = s.start; p <= s.end; p++) if (hifz[p]) c++; return c; })();
    $('#surahCard').innerHTML = `
      <div class="sc-head"><div class="sc-num">${AR(n)}</div><h2 style="margin:0">سورة ${s.name}</h2></div>
      <div class="sc-grid">
        <div class="box"><div class="v">${MADANI.has(n) ? 'مدنية' : 'مكية'}</div><div class="k">نزولها</div></div>
        <div class="box"><div class="v">${AR(s.pages.length)}</div><div class="k">عدد آياتها</div></div>
        <div class="box"><div class="v">${AR(s.end - s.start + 1)}</div><div class="k">عدد صفحاتها</div></div>
        <div class="box"><div class="v">${AR(s.start)}${s.end !== s.start ? '–' + AR(s.end) : ''}</div><div class="k">الصفحات</div></div>
        <div class="box"><div class="v">${j1 === j2 ? AR(j1) : AR(j1) + '–' + AR(j2)}</div><div class="k">${j1 === j2 ? 'الجزء' : 'الأجزاء'}</div></div>
        <div class="box"><div class="v">${AR(memo)} / ${AR(s.end - s.start + 1)}</div><div class="k">صفحات حفظتها منها</div></div>
      </div>
      <div class="sc-row">
        <button class="primary" data-sc="go">📖 الانتقال إلى السورة</button>
        <button data-sc="listen">▶ استماع</button>
        ${window.IS_MOBILE ? '' : '<button data-sc="nuzul">📜 أسباب النزول</button>'}
        <button data-sc="close">إغلاق</button>
      </div>`;
    $('#surahCard').onclick = (e) => {
      const b = e.target.closest('[data-sc]'); if (!b) return;
      const a = b.dataset.sc;
      if (a === 'go') { setPage(s.start); showView('mushaf'); }
      if (a === 'listen') {
        const r = C.audio.reciters[0];
        if (r) playQueue(reciterQueue(r, s.start, s.end).map((x) => ({ ...x, surah: s.n })));
        else toast('لا توجد تلاوة على جهازك');
      }
      if (a === 'nuzul' && !window.IS_MOBILE) window.api.openWindow(`Docs/nzoole/${n}.htm`, 'أسباب النزول — سورة ' + s.name);
      $('#surahOverlay').classList.add('hidden');
    };
    $('#surahOverlay').classList.remove('hidden');
  }
  $('#surahOverlay').addEventListener('click', (e) => { if (e.target.id === 'surahOverlay') e.target.classList.add('hidden'); });
  $('#pageInfo').addEventListener('click', (e) => { const t = e.target.closest('[data-sinfo]'); if (t) openSurahCard(+t.dataset.sinfo); });
  $('#tInfo').addEventListener('click', (e) => { const t = e.target.closest('[data-sinfo]'); if (t) openSurahCard(+t.dataset.sinfo); });
  $('#surahInfoBtn').onclick = () => openSurahCard((pageSurahs[page] || [1])[0]);
  $('#surahList').addEventListener('contextmenu', (e) => { const it = e.target.closest('.item'); if (it) { e.preventDefault(); openSurahCard(+it.dataset.s); } });

  /* ---------- indexes ---------- */
  const textCache = {};
  async function suraText(n) {
    if (textCache[n]) return textCache[n];
    const r = await window.api.suraText(n);
    if (!r.ok) throw new Error(r.error);
    textCache[n] = r.ayat; return r.ayat;
  }
  const ref = (s, a, b) => `سورة ${C.surahs[s - 1].name}: ${a === b ? 'الآية ' + AR(a) : 'الآيات ' + AR(a) + '–' + AR(b)}`;
  const pageOf = (s, a) => C.surahs[s - 1].pages[a - 1] || C.surahs[s - 1].start;
  let idxCur = null;
  $('#idxMenu').onclick = (e) => { const it = e.target.closest('.item'); if (it) openIdx(it.dataset.k); };
  function openIdx(k) {
    idxCur = k;
    $$('#idxMenu .item').forEach((i) => i.classList.toggle('on', i.dataset.k === k));
    if (k === 'duas') renderDuas(); else if (k === 'stories') renderStories(); else renderAsma();
  }
  function goBtn(s, a) { return `<button data-go="${pageOf(s, a)}">📖 الصفحة ${AR(pageOf(s, a))}</button>`; }
  $('#idxBody').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) { setPage(+b.dataset.go); showView('mushaf'); } });

  async function renderDuas() {
    $('#idxHead').innerHTML = `<h2>الأدعية القرآنية</h2><span class="sub">${AR(DUAS.length)} دعاءً من كتاب الله</span>`;
    $('#idxBody').innerHTML = DUAS.map(([s, a, b, t], i) => `<div class="dua"><h3>${t}</h3><div class="ref">${ref(s, a, b)} ${goBtn(s, a)}</div>
      <div class="ay load" id="dua${i}">جارٍ تحميل نص الآيات…</div></div>`).join('');
    let failed = false;
    for (let i = 0; i < DUAS.length; i++) {
      const [s, a, b] = DUAS[i];
      const el = $('#dua' + i);
      if (idxCur !== 'duas' || !el) return;
      try {
        const ay = await suraText(s);
        el.classList.remove('load');
        el.innerHTML = ay.filter((x) => x.aya >= a && x.aya <= b).map((x) => `${x.text} <span class="an">﴿${AR(x.aya)}﴾</span>`).join(' ');
      } catch { failed = true; el.textContent = 'يحتاج عرض نص الآيات إلى الإنترنت أول مرة، ثم يُحفظ على جهازك. يمكنك فتح الصفحة في المصحف.'; }
    }
    if (failed) toast('بعض النصوص لم تُحمَّل — تحقق من الاتصال');
  }
  function renderStories() {
    $('#idxHead').innerHTML = `<h2>قصص الأنبياء في القرآن</h2><span class="sub">المواضع الرئيسة لكل قصة — اضغط على الموضع للانتقال إليه</span>`;
    $('#idxBody').innerHTML = STORIES.map(([name, refs]) => `<div class="story"><h3>${name}</h3><div class="chips">${refs.map(([s, a, b]) =>
      `<span class="chip" data-go="${pageOf(s, a)}">${ref(s, a, b)} · ص ${AR(pageOf(s, a))}</span>`).join('')}</div></div>`).join('');
  }
  function renderAsma() {
    $('#idxHead').innerHTML = `<h2>الأسماء الحسنى</h2><input class="search" id="asmaQ" placeholder="ابحث عن اسم…" style="margin:0;max-width:280px"><span class="sub">على الرواية المشهورة عند الترمذي، والمعاني مختصرة</span>`;
    const strip = (t) => t.replace(/[ً-ٰٟ]/g, '').replace(/[أإآ]/g, 'ا');
    const draw = () => {
      const q = strip($('#asmaQ').value.trim());
      $('#idxBody').innerHTML = '<div class="asma">' + ASMA.map(([n, m], i) => ({ n, m, i })).filter((x) => !q || strip(x.n).includes(q) || strip(x.m).includes(q))
        .map((x) => `<div class="asm"><div class="no">${AR(x.i + 1)}</div><div class="nm">${x.n}</div><div class="mn">${x.m}</div></div>`).join('') + '</div>';
    };
    $('#asmaQ').oninput = draw; draw();
  }

  window.hifzDueCount = () => dueList().length;
  window.hifzCount = () => Object.keys(hifz).length;
  window.openHifzPanel = (k) => { showView('hifz'); openHifz(k); };
  window.openIdxPanel = (k) => { showView('indexes'); openIdx(k); };
  /* ---------- tabs ---------- */
  document.querySelector('#tabs button[data-view="hifz"]').addEventListener('click', () => openHifz(hifzCur));
  document.addEventListener('viewshown', (e) => { if (e.detail === 'hifz') openHifz(hifzCur); if (e.detail === 'indexes' && !idxCur) openIdx('duas'); });
  document.querySelector('#tabs button[data-view="indexes"]').addEventListener('click', () => { if (!idxCur) openIdx('duas'); });
  const waitC = setInterval(() => {
    if (typeof C !== 'undefined' && C && C.ok) {
      clearInterval(waitC); updateBadge();
      const v = store.get('view', '');
      if (v === 'hifz') openHifz('map');
      if (v === 'indexes') openIdx('duas');
      setPage(page, true);
    }
  }, 200);
})();
