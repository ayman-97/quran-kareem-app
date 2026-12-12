'use strict';
(function () {
  const ICN = { sabah: 'sunrise', masaa: 'sunset', nawm: 'moon-star', salah: 'landmark' };
  const CATS = [...Object.keys(ADHKAR).map((k) => ({ key: k, name: ADHKAR[k].name, icon: ic(ICN[k] || 'sparkles'), sub: AR(ADHKAR[k].items.length) + ' ذكراً' })),
    { key: 'tasbeeh', name: 'السبحة الإلكترونية', icon: ic('circle-dot'), sub: 'عدّاد للتسبيح' }];
  const dayKey2 = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  let prog = store.get('adhkarProg', {});
  if (prog.date !== dayKey2()) prog = { date: dayKey2() };
  let fontSize = store.get('adhkarFont', 24);
  let cur = null;

  function defaultCat() {
    const h = new Date().getHours();
    if (h >= 3 && h < 12) return 'sabah';
    if (h >= 15 && h < 21) return 'masaa';
    if (h >= 21 || h < 3) return 'nawm';
    return 'salah';
  }
  function saveProg() { store.set('adhkarProg', prog); }
  function remaining(cat, i) { const r = prog[cat] && prog[cat][i]; return r === undefined ? ADHKAR[cat].items[i].n : r; }

  function renderCats() {
    $('#adhkarCats').innerHTML = CATS.map((c) => `<div class="item${c.key === cur ? ' on' : ''}" data-k="${c.key}"><div class="num">${c.icon}</div><div><div class="name">${c.name}</div><div class="meta">${c.sub}</div></div></div>`).join('');
  }
  $('#adhkarCats').onclick = (e) => { const it = e.target.closest('.item'); if (it) openCat(it.dataset.k); };

  /* ---------- الأذكار مسموعة: تسجيلات «حصن المسلم» (hisnmuslim.com) لكل ذكر ---------- */
  const DK_AUD = {
    sabah: [75, 76, 76, 76, 77, 78, 79, 82, 84, 83, 86, 87, 88, 94, 92, 91, 96, 98],
    masaa: [75, 76, 76, 76, 77, 78, 79, 82, 84, 83, 86, 87, 88, 97, 92, 91, 98],
    nawm: [99, 100, 101, 102, 104, 105, 106, 106, 106, 111],
    salah: [66, 66, 67, 69, 69, 69, 72, 71, 70, 70, 70]
  };
  const dkUrl = (id) => `https://www.hisnmuslim.com/audio/ar/${id}.mp3`;
  let dkAu = null, dkQ = null;
  function dkStop() {
    try { if (dkAu) { dkAu.onended = dkAu.onerror = null; dkAu.pause(); } } catch {}
    dkAu = null; dkQ = null; $$('#adhkarBody .dk.dk-play').forEach((c) => c.classList.remove('dk-play'));
    const b = $('#dkPlayAll'); if (b) b.innerHTML = `${ic('play')} استماع للكل`;
  }
  // يشغّل الأذكار متتابعة بدءاً من الذكر i (الأذكار التي تشترك في تسجيل واحد تُشغَّل مرة واحدة)
  function dkPlayFrom(k, i, single) {
    dkStop();
    const ids = DK_AUD[k]; if (!ids) return;
    const steps = []; for (let j = i; j < ids.length; j++) { if (steps.length && steps[steps.length - 1].id === ids[j]) steps[steps.length - 1].idx.push(j); else steps.push({ id: ids[j], idx: [j] }); if (single && steps.length > 1) { steps.pop(); break; } }
    dkQ = { k, steps, n: 0 };
    const b = $('#dkPlayAll'); if (b && !single) b.innerHTML = `${ic('pause')} إيقاف`;
    const next = () => {
      if (!dkQ || cur !== k) return dkStop();
      const st = dkQ.steps[dkQ.n++]; if (!st) return dkStop();
      $$('#adhkarBody .dk.dk-play').forEach((c) => c.classList.remove('dk-play'));
      const cards = st.idx.map((j) => $(`#adhkarBody .dk[data-i="${j}"]`)).filter(Boolean);
      cards.forEach((c) => c.classList.add('dk-play')); if (cards[0]) cards[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
      dkAu = new Audio(dkUrl(st.id));
      dkAu.onended = next;
      dkAu.onerror = () => { toast('تعذّر تشغيل التسجيل، تأكد من الاتصال بالإنترنت'); dkStop(); };
      dkAu.play().catch(() => { toast('تعذّر تشغيل التسجيل'); dkStop(); });
    };
    next();
  }
  window.stopAdhkarAudio = dkStop;
  function openCat(k) {
    dkStop();
    cur = k; renderCats();
    if (k === 'tasbeeh') return renderTasbeeh();
    if (prog.date !== dayKey2()) prog = { date: dayKey2() };
    const cat = ADHKAR[k];
    const total = cat.items.length;
    const done = cat.items.filter((_, i) => remaining(k, i) === 0).length;
    $('#adhkarHead').innerHTML = `<h2>${cat.name}</h2><span class="sub">${cat.when}</span>
      <div class="dk-bar"><div class="lbl" style="font-size:13px;color:var(--muted)">أنجزت ${AR(done)} من ${AR(total)}</div><div class="bar"><i style="width:${done / total * 100}%"></i></div></div>
      <div class="dk-actions">${DK_AUD[k] ? `<button id="dkPlayAll" class="primary">${ic('play')} استماع للكل</button>` : ''}<button id="dkSmall" title="تصغير الخط">أ−</button><button id="dkBig" title="تكبير الخط">أ+</button><button id="dkReset">↺ إعادة</button></div>`;
    $('#adhkarBody').style.setProperty('--dsize', fontSize + 'px');
    $('#adhkarBody').innerHTML = cat.items.map((it, i) => {
      const r = remaining(k, i);
      return `<div class="dk${r === 0 ? ' done' : ''}" data-i="${i}">${it.note ? `<div class="nt">${it.note}</div>` : ''}<div class="tx">${it.t}</div>
        <div class="cnt"><b>${r === 0 ? '✓' : AR(r)}</b><small>${r === 0 ? 'تمّ' : 'من ' + AR(it.n)}</small></div>${DK_AUD[k] ? `<button class="dk-au" data-au="${i}" title="استماع لهذا الذكر" aria-label="استماع لهذا الذكر">${ic('volume-2')}</button>` : ''}</div>`;
    }).join('') + '<p class="tsb-hint" style="text-align:center">اضغط على الذكر بعد كل مرة تقوله فيها لينقص العداد.</p>';
    $('#dkSmall').onclick = () => setFont(fontSize - 2);
    $('#dkBig').onclick = () => setFont(fontSize + 2);
    $('#dkReset').onclick = () => { delete prog[k]; saveProg(); openCat(k); };
    if ($('#dkPlayAll')) $('#dkPlayAll').onclick = () => { if (dkQ && dkQ.steps.length > 1) dkStop(); else dkPlayFrom(k, 0); };
  }
  window.setAdhkarFont = (v) => setFont(v);
  function setFont(v) { fontSize = Math.max(16, Math.min(40, v)); store.set('adhkarFont', fontSize); $('#adhkarBody').style.setProperty('--dsize', fontSize + 'px'); }
  window.getAdhkarFont = () => fontSize;

  $('#adhkarBody').addEventListener('click', (e) => {
    if (!cur || cur === 'tasbeeh') return;
    const au = e.target.closest('[data-au]'); if (au) { e.stopPropagation(); const i = +au.dataset.au; if (dkAu && au.closest('.dk').classList.contains('dk-play')) dkStop(); else dkPlayFrom(cur, i, true); return; }
    const card = e.target.closest('.dk'); if (!card) return;
    const i = +card.dataset.i, k = cur;
    let r = remaining(k, i);
    if (r === 0) return;
    r -= 1;
    prog[k] = prog[k] || {}; prog[k][i] = r; saveProg();
    card.querySelector('.cnt b').textContent = r === 0 ? '✓' : AR(r);
    card.querySelector('.cnt small').textContent = r === 0 ? 'تمّ' : 'من ' + AR(ADHKAR[k].items[i].n);
    card.classList.remove('pulse'); void card.offsetWidth; card.classList.add('pulse');
    if (r === 0) {
      card.classList.add('done');
      const items = ADHKAR[k].items;
      const done = items.filter((_, j) => remaining(k, j) === 0).length;
      $('#adhkarHead .bar i').style.width = (done / items.length * 100) + '%';
      $('#adhkarHead .lbl').textContent = `أنجزت ${AR(done)} من ${AR(items.length)}`;
      if (done === items.length) { toast(`أتممت ${ADHKAR[k].name}، تقبّل الله منك`); beep(660, 0.25); if (!prog[k + '_c']) { prog[k + '_c'] = 1; saveProg(); store.set('adhkarDone', store.get('adhkarDone', 0) + 1); { const D = store.get('adhkarDays', {}), dk = dayKey(new Date()); D[dk] = D[dk] || {}; D[dk][k] = 1; store.set('adhkarDays', D); } if (window.checkBadges) setTimeout(() => checkBadges(false), 1500); } }
      else {
        const next = [...$$('#adhkarBody .dk')].find((c) => !c.classList.contains('done'));
        if (next) setTimeout(() => next.scrollIntoView({ behavior: 'smooth', block: 'center' }), 250);
      }
    }
  });

  /* ---------- electronic tasbeeh ---------- */
  let ts = Object.assign({ phrase: 0, target: 33, count: 0, date: '', today: {}, total: {} }, store.get('tasbeeh', {}));
  function tsSave() { store.set('tasbeeh', ts); }
  function tsDay() { if (ts.date !== dayKey2()) { ts.date = dayKey2(); ts.today = {}; } }
  function phraseText() { return ts.phrase === 'custom' ? (ts.custom || 'ذكر خاص') : TASBEEH_PHRASES[ts.phrase]; }
  function renderTasbeeh() {
    tsDay();
    $('#adhkarHead').innerHTML = `<h2>السبحة الإلكترونية</h2><span class="sub">اضغط الدائرة أو مفتاح المسافة للعدّ</span>`;
    const opts = TASBEEH_PHRASES.map((p, i) => `<option value="${i}"${ts.phrase === i ? ' selected' : ''}>${p}</option>`).join('') + `<option value="custom"${ts.phrase === 'custom' ? ' selected' : ''}>ذكر آخر…</option>`;
    const tOpts = [[33, '٣٣'], [34, '٣٤'], [100, '١٠٠'], [1000, '١٠٠٠'], [0, 'بلا حد']].map(([v, t]) => `<option value="${v}"${ts.target === v ? ' selected' : ''}>${t}</option>`).join('');
    const todayAll = Object.values(ts.today).reduce((a, b) => a + b, 0);
    const stats = Object.entries(ts.today).map(([p, n]) => `<span class="chip">${p}: ${AR(n)}</span>`).join('');
    $('#adhkarBody').innerHTML = `<div class="tsb">
      <div class="tsb-ctrl"><select id="tsPhrase">${opts}</select><input id="tsCustom" class="search ${ts.phrase === 'custom' ? '' : 'hidden'}" style="margin:0;width:260px" placeholder="اكتب الذكر" value="${(ts.custom || '').replace(/"/g, '&quot;')}">
        <label class="pg">العدد المطلوب <select id="tsTarget">${tOpts}</select></label></div>
      <div class="tsb-phrase" id="tsPhraseTxt">${phraseText()}</div>
      <div class="tsb-btn" id="tsBtn"><b id="tsCount">${AR(ts.count)}</b><span id="tsOf">${ts.target ? 'من ' + AR(ts.target) : ''}</span></div>
      <div class="tsb-ctrl"><button id="tsReset">↺ تصفير العداد</button><button id="tsUndo">− تراجع واحد</button></div>
      <div class="tsb-hint">مجموع تسبيحك اليوم: <b id="tsToday">${AR(todayAll)}</b></div>
      <div class="tsb-stats">${stats}</div></div>`;
    $('#tsPhrase').onchange = (e) => { ts.phrase = e.target.value === 'custom' ? 'custom' : +e.target.value; ts.count = 0; tsSave(); renderTasbeeh(); };
    $('#tsCustom').oninput = (e) => { ts.custom = e.target.value; tsSave(); $('#tsPhraseTxt').textContent = phraseText(); };
    $('#tsTarget').onchange = (e) => { ts.target = +e.target.value; ts.count = 0; tsSave(); renderTasbeeh(); };
    $('#tsBtn').onclick = tsHit;
    $('#tsReset').onclick = () => { ts.count = 0; tsSave(); renderTasbeeh(); };
    $('#tsUndo').onclick = () => { if (ts.count > 0) { ts.count--; const p = phraseText(); ts.today[p] = Math.max(0, (ts.today[p] || 1) - 1); tsSave(); renderTasbeeh(); } };
  }
  function tsHit() {
    tsDay();
    ts.count++;
    const p = phraseText();
    ts.today[p] = (ts.today[p] || 0) + 1;
    { const D = store.get('tasDays', {}), dk = dayKey(new Date()); D[dk] = (D[dk] || 0) + 1; store.set('tasDays', D); }
    ts.total[p] = (ts.total[p] || 0) + 1;
    tsSave();
    $('#tsCount').textContent = AR(ts.count);
    $('#tsToday').textContent = AR(Object.values(ts.today).reduce((a, b) => a + b, 0));
    const btn = $('#tsBtn');
    if (ts.target && ts.count % ts.target === 0) {
      btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit');
      beep(880, 0.18); toast(`أتممت ${AR(ts.target)} — ${p}`);
    } else beep(440, 0.03, 0.04);
  }
  document.addEventListener('keydown', (e) => {
    if (cur !== 'tasbeeh' || !$('#view-adhkar').classList.contains('active')) return;
    if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); tsHit(); }
  }, true);

  let actx = null;
  function beep(freq, dur, vol = 0.12) {
    try {
      actx = actx || new AudioContext();
      const o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = freq; g.gain.value = vol;
      o.connect(g); g.connect(actx.destination);
      o.start(); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur); o.stop(actx.currentTime + dur + 0.02);
    } catch {}
  }

  const tabBtn = document.querySelector('#tabs button[data-view="adhkar"]');
  tabBtn.addEventListener('click', () => { if (!cur) openCat(defaultCat()); else if (cur !== 'tasbeeh') openCat(cur); });
  if (store.get('view', '') === 'adhkar') openCat(defaultCat());
  document.addEventListener('viewshown', (e) => { if (e.detail !== 'adhkar') dkStop(); if (e.detail === 'adhkar' && !cur) openCat(defaultCat()); });
})();
