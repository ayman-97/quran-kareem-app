'use strict';
(function () {
  const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const todayS = () => ymd(new Date());
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
  const INTERVALS = [1, 3, 7, 14, 30, 60, 120];
  let hifz = store.get('hifz', {});
  const saveHifz = () => { store.set('hifz', hifz); updateBadge(); };
  /* سلسلة الأيام: كل يوم فيه حفظ أو مراجعة أو اختبار */
  function act() { const t = todayS(), L = store.get('hifzAct', []); if (L[L.length - 1] !== t) { L.push(t); store.set('hifzAct', L.slice(-400)); } }
  function streak() {
    const L = new Set(store.get('hifzAct', [])); let n = 0; const d = new Date();
    if (!L.has(ymd(d))) d.setDate(d.getDate() - 1); // لم يبدأ اليوم بعد: تبقى السلسلة حتى آخره
    while (L.has(ymd(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  /* الشهادات: عند اكتمال حفظ سورة أو جزء */
  const surahDone = (n) => { const z = C.surahs[n - 1]; for (let p = z.start; p <= z.end; p++) if (!hifz[p]) return false; return true; };
  const juzDone = (j) => { const [a, b] = juzStartEnd(j); for (let p = a; p <= b; p++) if (!hifz[p]) return false; return true; };
  function checkCerts(silent) {
    const got = store.get('hifzCerts', []), has = (k, n) => got.some((c) => c.k === k && c.n === n), neu = [];
    for (let n = 1; n <= 114; n++) if (!has('s', n) && surahDone(n)) neu.push({ k: 's', n, d: todayS() });
    for (let j = 1; j <= 30; j++) if (!has('j', j) && juzDone(j)) neu.push({ k: 'j', n: j, d: todayS() });
    if (!neu.length) return;
    store.set('hifzCerts', got.concat(neu));
    if (!silent) { const big = neu.find((c) => c.k === 'j') || neu[neu.length - 1]; showCert(big); }
  }
  function certCanvas(c, name) {
    const W = 1400, Hh = 990, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; const x = cv.getContext('2d');
    const g = x.createLinearGradient(0, 0, W, Hh); g.addColorStop(0, '#fbf5e6'); g.addColorStop(1, '#f1e4c4'); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
    x.strokeStyle = '#b8892c'; x.lineWidth = 10; x.strokeRect(40, 40, W - 80, Hh - 80); x.lineWidth = 2; x.strokeRect(62, 62, W - 124, Hh - 124);
    for (const [cx, cy] of [[62, 62], [W - 62, 62], [62, Hh - 62], [W - 62, Hh - 62]]) { x.save(); x.translate(cx, cy); x.rotate(Math.PI / 4); x.fillStyle = '#b8892c'; x.fillRect(-16, -16, 32, 32); x.fillStyle = '#14533f'; x.fillRect(-8, -8, 16, 16); x.restore(); }
    x.textAlign = 'center'; x.direction = 'rtl'; x.fillStyle = '#14533f';
    x.font = '700 78px AmiriQ, serif'; x.fillText('شهادة إتمام حفظ', W / 2, 200);
    x.fillStyle = '#7a5a12'; x.font = '34px AmiriQ, serif'; x.fillText('بفضل الله وتوفيقه', W / 2, 270);
    x.fillStyle = '#1b1b1b'; x.font = '700 72px AmiriQ, serif'; x.fillText(name || 'حافظ كتاب الله', W / 2, 390);
    x.font = '44px AmiriQ, serif'; x.fillStyle = '#333'; x.fillText('أتمّ حفظ', W / 2, 470);
    x.fillStyle = '#14533f'; x.font = '700 92px AmiriQ, serif'; x.fillText(c.k === 's' ? `سورة ${C.surahs[c.n - 1].name}` : `الجزء ${AR(c.n)}`, W / 2, 590);
    x.fillStyle = '#7a5a12'; x.font = '40px AmiriQ, serif'; x.fillText('﴿ وَلَقَدْ يَسَّرْنَا ٱلْقُرْءَانَ لِلذِّكْرِ فَهَلْ مِن مُّدَّكِرٍ ﴾', W / 2, 700);
    x.font = '24px AmiriQ, serif'; x.fillText('[القمر: ١٧]', W / 2, 740);
    let hij = ''; try { hij = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(parseD(c.d)); } catch {}
    const gre = parseD(c.d).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
    x.fillStyle = '#333'; x.font = '30px AmiriQ, serif'; x.fillText(`${hij}${hij ? '  —  ' : ''}${gre}`, W / 2, 830);
    x.fillStyle = '#9a8a6a'; x.font = '22px Plex, sans-serif'; x.fillText('تطبيق القرآن الكريم', W / 2, 900);
    return cv;
  }
  const parseD = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  async function showCert(c) {
    await document.fonts.load('40px AmiriQ').catch(() => {});
    let ov = $('#hzCert'); if (!ov) { ov = document.createElement('div'); ov.id = 'hzCert'; ov.className = 'hz-cert-ov'; document.body.appendChild(ov); }
    const nm = store.get('hifzName', '');
    ov.innerHTML = `<div class="hz-cert-box"><h3>🎉 مبارك! أتممت حفظ ${c.k === 's' ? 'سورة ' + C.surahs[c.n - 1].name : 'الجزء ' + AR(c.n)}</h3>
      <input id="hzCertName" placeholder="اكتب اسمك ليظهر في الشهادة" value="${String(nm).replace(/"/g, '&quot;')}" maxlength="40"><div id="hzCertImg"></div>
      <div class="hz-row" style="justify-content:center"><button class="primary" id="hzCertSave">حفظ الشهادة صورة</button><button id="hzCertX">إغلاق</button></div></div>`;
    const draw = () => { const cv = certCanvas(c, $('#hzCertName').value.trim()); cv.style.width = '100%'; cv.style.borderRadius = '10px'; $('#hzCertImg').innerHTML = ''; $('#hzCertImg').appendChild(cv); return cv; };
    let cv = draw();
    $('#hzCertName').oninput = () => { store.set('hifzName', $('#hzCertName').value.trim()); cv = draw(); };
    $('#hzCertX').onclick = () => ov.remove();
    $('#hzCertSave').onclick = async () => { const nmf = c.k === 's' ? `شهادة-سورة-${C.surahs[c.n - 1].name}.png` : `شهادة-الجزء-${c.n}.png`; const r = await window.api.saveFile({ name: nmf, data: cv.toDataURL('image/png').split(',')[1], mime: 'image/png' }).catch(() => null); if (r && r.ok) toast('حُفظت الشهادة'); };
  }
  /* قوة الحفظ لكل صفحة (١ ضعيف … ٥ متين): من التقييمات والفاصل وأخطاء الاختبارات */
  function strength(p) {
    const v = hifz[p]; if (!v) return 0;
    let k = v.s === 'w' ? 1 : v.iv < 3 ? 2 : v.iv < 14 ? 3 : v.iv < 45 ? 4 : 5;
    if ((v.e || 2.5) < 1.9 && k > 1) k--;
    const wk = store.get('hifzWeak', {})[p] || 0; if (wk >= 2 && k > 1) k--;
    return k;
  }
  const surahOfPage = (p) => (pageSurahs[p] || []).map((n) => C.surahs[n - 1].name).join(' و ');
  const juzStartEnd = (j) => [JUZ[j - 1], j < 30 ? JUZ[j] - 1 : 604];

  function dueList() {
    const t = todayS();
    return Object.entries(hifz).filter(([, v]) => v.next <= t).map(([p, v]) => ({ p: +p, ...v }))
      .sort((a, b) => (a.s === 'w' ? 0 : 1) - (b.s === 'w' ? 0 : 1) || a.p - b.p);
  }
  function updateBadge() {
    let n = dueList().length; try { const P = window.HZPlan && window.HZPlan.today(); if (P) n += P.pages.length; } catch {}
    const b = $('#dueBadge'); b.textContent = AR(n); b.classList.toggle('hidden', !n);
    const memo = Object.values(hifz).length;
    $('#hifzMapMeta').textContent = `${AR(memo)} صفحة محفوظة من ٦٠٤`;
    $('#hifzRevMeta').textContent = n ? `${AR(n)} صفحة تنتظر المراجعة` : 'لا توجد مراجعة اليوم';
  }
  function setState(p, st) {
    if (!st) { delete hifz[p]; return; }
    const cur = hifz[p];
    if (st === 'm') { if (!cur || cur.s !== 'm') hifz[p] = { s: 'm', iv: 1, next: addDays(1), n: cur ? cur.n || 0 : 0, e: cur && cur.e || 2.5, d: cur && cur.d || todayS() }; }
    else if (st === 'w') hifz[p] = { s: 'w', iv: 1, next: todayS(), n: cur ? cur.n || 0 : 0, e: cur && cur.e || 2.5, d: cur && cur.d || todayS() };
  }
  window.hifzTag = (pages) => {
    const tags = pages.filter((p) => hifz[p]).map((p) => hifz[p].s === 'w' ? `⚠ ص ${AR(p)} تحتاج مراجعة` : `🧠 ص ${AR(p)} محفوظة`);
    return tags.length ? `<span class="htag">${tags.join(' · ')}</span>` : '';
  };

  /* ---------- hifz view ---------- */
  let hifzCur = 'map', paint = 'm', dragging = false, mapMode = store.get('hifzMapMode', 'state');
  $('#hifzMenu').onclick = (e) => { const it = e.target.closest('.item'); if (it) openHifz(it.dataset.k); };
  function openHifz(k) {
    hifzCur = k;
    $$('#hifzMenu .item').forEach((i) => i.classList.toggle('on', i.dataset.k === k));
    if (window.HZX && window.HZX[k]) { window.HZX[k](); return; }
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
        const sk = mapMode === 'str' && v ? ' str' + strength(p) : '';
        cells += `<div class="hc ${mapMode === 'str' ? (v ? 'sv' : '') : cls}${sk}${p === page ? ' cur' : ''}" data-p="${p}" title="الصفحة ${p} — ${surahOfPage(p)}${v && mapMode === 'str' ? ' — القوة ' + strength(p) + ' من ٥' : ''}">${AR(p)}</div>`;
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
      <div class="hz-row"><span class="sub">عرض الخريطة:</span><button class="vchip${mapMode === 'state' ? ' on' : ''}" data-mm="state">الحالة</button><button class="vchip${mapMode === 'str' ? ' on' : ''}" data-mm="str">قوة الحفظ</button>
        <span class="hz-streak">🔥 ${AR(streak())} ${streak() === 1 ? 'يوم' : 'أيام'} متتالية</span></div>
      ${mapMode === 'str' ? '<div class="legend"><span><i class="str1"></i>ضعيف</span><span><i class="str2"></i>يحتاج تثبيتاً</span><span><i class="str3"></i>متوسط</span><span><i class="str4"></i>جيد</span><span><i class="str5"></i>متين</span></div><p class="stats-note">القوة من تقييماتك في المراجعة، والمدة التي ثبتت فيها الصفحة، وأخطائك في «اختبر نفسك».</p>' : ''}
      ${(() => { const L = store.get('hifzCerts', []); return L.length ? `<div class="hz-certs"><b>🏅 شهاداتي:</b> ${L.map((c, i) => `<button class="hz-chip" data-cert="${i}">${c.k === 's' ? 'سورة ' + C.surahs[c.n - 1].name : 'الجزء ' + AR(c.n)}</button>`).join('')}</div>` : ''; })()}
      <div class="legend${mapMode === 'str' ? ' hidden' : ''}"><span><i style="background:var(--line)"></i>غير محفوظة</span><span><i style="background:#3aa37f"></i>محفوظة</span><span><i style="background:#1d6b52"></i>متقنة</span><span><i style="background:#e0b341"></i>تحتاج مراجعة</span></div>
      <div class="hmap">${rows}</div>`;
    const bulk = (a, b) => { for (let p = a; p <= b; p++) setState(p, 'm'); saveHifz(); checkCerts(true); renderMap(); toast('تم التعليم كمحفوظ'); };
    $$('#hifzBody [data-mm]').forEach((b) => { b.onclick = () => { mapMode = b.dataset.mm; store.set('hifzMapMode', mapMode); renderMap(); }; });
    $$('#hifzBody [data-cert]').forEach((b) => { b.onclick = () => showCert(store.get('hifzCerts', [])[+b.dataset.cert]); });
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
  document.addEventListener('mouseup', () => { if (dragging) { dragging = false; saveHifz(); checkCerts(true); if (hifzCur === 'map') renderMap(); } });

  /* ورد اليوم على طريقة الحفّاظ: الجديد (من خطتك) + القريب (آخر ما حفظت) + البعيد (ما حان موعده) */
  const RECENT_N = 20;
  function recentPages() {
    return Object.entries(hifz).filter(([, v]) => v.d).sort((a, b) => (b[1].d > a[1].d ? 1 : b[1].d < a[1].d ? -1 : b[0] - a[0])).slice(0, RECENT_N).map(([p]) => +p).sort((a, b) => a - b);
  }
  function renderReview() {
    const recent = recentPages(), recSet = new Set(recent), dueAll = dueList(), due = dueAll.filter((v) => !recSet.has(v.p) || v.s === 'w');
    const plan = window.HZPlan ? window.HZPlan.today() : null, newP = plan ? plan.pages : [];
    const doneR = store.get('hifzRecentDone', {}), dR = doneR.d === todayS() ? new Set(doneR.p || []) : new Set();
    const up = [];
    for (let i = 1; i <= 7; i++) { const d = addDays(i); up.push([i, Object.values(hifz).filter((v) => v.next === d).length]); }
    const busy = store.get('hifzBusy', {}).d === todayS(), recentV = busy ? recent.slice(-5) : recent;
    const total = newP.length + recentV.filter((p) => !dR.has(p)).length + due.length;
    $('#hifzHead').innerHTML = `<h2>ورد اليوم <span class="hz-streak">🔥 ${AR(streak())}</span></h2><span class="sub">${total ? 'ثلاثة أقسام كما يفعل الحفّاظ: الجديد، ثم القريب، ثم البعيد' : 'لا شيء في ورد اليوم'}</span>
      ${busy ? '<div class="hz-busy">😮‍💨 يوم مشغول: خففنا ورد اليوم إلى الضروري، وانتقل الباقي إلى الأيام القادمة. <button id="hzUnbusy">تراجع</button></div>' : '<button id="hzBusy" class="vchip">😮‍💨 يوم مشغول</button>'}`;
    if ($('#hzBusy')) $('#hzBusy').onclick = busyDay; if ($('#hzUnbusy')) $('#hzUnbusy').onclick = unBusy;
    const DAYN = ['غداً', 'بعد يومين'];
    const pg = (p) => `<b>سورة ${surahOfPage(p)}</b> <span class="muted">ص ${AR(p)}</span>`;
    $('#hifzBody').innerHTML = `
      <div class="hz-part"><h3>١. الجديد <small>${plan ? (plan.rest ? 'يوم راحة في خطتك' : `من خطتك: ${AR(newP.length)} ${newP.length === 1 ? 'صفحة' : 'صفحات'}`) : 'لا توجد خطة حفظ'}</small></h3>
        ${newP.length ? newP.map((p) => `<div class="rev new" data-p="${p}"><div class="ti">${pg(p)}</div><button data-act="sess">🎧 جلسة حفظ</button><button data-act="open">📖 افتح</button><button class="ok" data-act="mem">✓ حفظتها</button></div>`).join('') : plan ? '' : '<button class="primary" data-act="mkplan">ضع خطة حفظ</button>'}</div>
      <div class="hz-part"><h3>٢. القريب <small>${busy ? `اليوم: آخر ${AR(recentV.length)} صفحات فقط` : `آخر ${AR(recent.length)} صفحة حفظتها: تُقرأ كل يوم حتى تثبت`}</small></h3>
        ${recentV.length ? `<div class="hz-chips">${recentV.map((p) => `<button class="hz-chip${dR.has(p) ? ' done' : ''}" data-rp="${p}" title="${surahOfPage(p)}">${dR.has(p) ? '✓ ' : ''}ص ${AR(p)}</button>`).join('')}</div><p class="stats-note">اضغط على الصفحة بعد قراءتها من حفظك.</p>` : '<div class="empty">لم تحفظ صفحات بعد.</div>'}</div>
      <div class="hz-part"><h3>٣. البعيد <small>${due.length ? `${AR(due.length)} صفحة حان موعد مراجعتها` : 'لا شيء اليوم'}</small></h3>
        <div class="upcoming">${up.map(([i, n]) => `<span><b>${AR(n)}</b>${DAYN[i - 1] || 'بعد ' + AR(i) + ' أيام'}</span>`).join('')}</div>
        ${due.map((v) => `<div class="rev${v.s === 'w' ? ' w' : ''}" data-p="${v.p}"><div class="ti">${pg(v.p)}
          <div>${v.s === 'w' ? 'أخطأت فيها سابقاً' : 'الفاصل الحالي ' + AR(v.iv) + ' يوم'} · رُوجعت ${AR(v.n || 0)} مرة</div></div>
          <button data-act="open">📖 افتح</button><button class="ok" data-act="easy">سهلة</button><button class="mid" data-act="hes">فيها تردد</button><button class="bad" data-act="bad">أخطأت</button></div>`).join('')
          || `<div class="empty">${Object.keys(hifz).length ? 'أحسنت، لا مراجعة بعيدة اليوم.' : 'لوّن الصفحات التي تحفظها في «خريطة الحفظ» لتظهر هنا في موعدها.'}</div>`}
        <p class="stats-note">بعد مراجعة الصفحة قيّمها: «سهلة» تتباعد مراجعتها كثيراً، و«فيها تردد» تتباعد قليلاً، و«أخطأت» تعود غداً. هكذا يتكيّف الجدول مع حفظك أنت.</p></div>`;
  }
  $('#hifzBody').addEventListener('click', (e) => {
    const rp = e.target.closest('[data-rp]');
    if (rp && hifzCur === 'review') { act(); const o = store.get('hifzRecentDone', {}), t = todayS(), L = new Set(o.d === t ? o.p : []), p = +rp.dataset.rp; L.has(p) ? L.delete(p) : L.add(p); store.set('hifzRecentDone', { d: t, p: [...L] }); renderReview(); return; }
    const b = e.target.closest('[data-act]'); if (!b || hifzCur !== 'review') return;
    if (b.dataset.act === 'mkplan') { openHifz('plan'); return; }
    const p = +b.closest('.rev').dataset.p, v = hifz[p];
    if (b.dataset.act === 'open') { setPage(p); showView('mushaf'); return; }
    if (b.dataset.act === 'sess') { if (window.HZX && window.HZX.sessionPages) window.HZX.sessionPages([p]); return; }
    if (b.dataset.act === 'mem') { setState(p, 'm'); saveHifz(); act(); checkCerts(); toast('أُضيفت إلى محفوظك، وستظهر في «القريب»'); renderReview(); return; }
    // التقييم: سهلة / فيها تردد / أخطأت (يتكيّف الفاصل مع سهولة الصفحة عليك)
    const ef = Math.max(1.3, Math.min(3, v.e || 2.5)), iv0 = Math.max(1, v.iv || 1);
    let iv, ne, s0 = 'm';
    if (b.dataset.act === 'easy') { iv = v.s === 'w' ? 2 : Math.max(iv0 + 1, Math.round(iv0 * ef)); ne = ef + 0.12; }
    else if (b.dataset.act === 'hes') { iv = Math.max(1, Math.round(iv0 * 1.25)); ne = ef - 0.15; }
    else { iv = 1; ne = ef - 0.25; s0 = 'w'; }
    iv = Math.min(180, iv);
    hifz[p] = { s: s0, iv, next: addDays(iv), n: (v.n || 0) + 1, e: Math.max(1.3, Math.min(3, ne)), d: v.d };
    toast(s0 === 'w' ? 'ستعود هذه الصفحة للمراجعة غداً' : iv === 1 ? 'المراجعة التالية غداً' : `المراجعة التالية بعد ${AR(iv)} ${iv <= 10 ? 'أيام' : 'يوماً'}`);
    saveHifz(); act(); renderReview();
  });
  // يوم مشغول: يبقى الضروري (ما أخطأت فيه وأشد ثلاث صفحات تأخراً)، ويُؤجَّل باقي البعيد إلى الغد، ولا حفظ جديد اليوم
  function busyDay() {
    const recSet = new Set(recentPages()), due = dueList().filter((v) => !recSet.has(v.p) && v.s !== 'w').sort((a, b) => (a.next > b.next ? 1 : -1));
    const keep = new Set(due.slice(0, 3).map((v) => v.p)), moved = {};
    for (const v of due) if (!keep.has(v.p)) { moved[v.p] = hifz[v.p].next; hifz[v.p].next = addDays(1); }
    store.set('hifzBusy', { d: todayS(), moved }); saveHifz(); renderReview(); toast('خففنا ورد اليوم، وستجد الباقي غداً');
  }
  function unBusy() {
    const b = store.get('hifzBusy', {}); for (const [p, nx] of Object.entries(b.moved || {})) if (hifz[p]) hifz[p].next = nx;
    store.set('hifzBusy', {}); saveHifz(); renderReview();
  }
  window.HZ = { act, checkCerts, showCert, busy: () => store.get('hifzBusy', {}).d === todayS(), get: () => hifz, save: saveHifz, setState, todayS, addDays, surahOfPage, open: (k) => { showView('hifz'); openHifz(k); }, reload: () => { hifz = store.get('hifz', {}); updateBadge(); } };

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
