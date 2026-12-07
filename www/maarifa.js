'use strict';
/* «اعرف ربك»: مراحل متدرجة، لكل درس: الفكرة، الدليل، أسئلة للفهم، تطبيق عملي مع متابعة، ومراجعة متباعدة */
(function () {
  const S = window.MAARIFA || [];
  const ALL = S.flatMap((st, si) => st.lessons.map((L) => ({ ...L, si })));
  const DAY = 864e5;
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  let done = store.get('mfDone', {});      // { id: { at, lv, next } }
  let cur = null, ans = {}, reviewQ = null;
  const save = () => store.set('mfDone', done);
  const sName = (s) => C.surahs[s - 1].name;
  const isDone = (id) => !!done[id];
  const stageDone = (si) => S[si].lessons.every((L) => isDone(L.id));
  const unlocked = (L) => { const i = ALL.findIndex((x) => x.id === L.id); return i === 0 || isDone(ALL[i - 1].id); };
  const dueList = () => ALL.filter((L) => done[L.id] && done[L.id].next && done[L.id].next <= Date.now());
  const STEPS = [3, 10, 30];
  const nDars = (n) => n === 1 ? 'درس واحد' : n === 2 ? 'درسان' : AR(n) + (n <= 10 ? ' دروس' : ' درساً'); // أيام المراجعة المتباعدة
  const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const ref = (r) => `سورة ${sName(r[0])}: ${r[2] ? AR(r[1]) + '–' + AR(r[2]) : AR(r[1])}`;

  /* ---------- الصوت ---------- */
  let au = null, qList = [], qEl = null;
  function stopAu() { if (au) { au.pause(); au = null; } qList = []; if (qEl) qEl.classList.remove('playing'); qEl = null; }
  function playNext() {
    if (!qList.length) { stopAu(); return; }
    const [s, a] = qList.shift();
    let off = 0; for (let k = 0; k < s - 1; k++) off += C.surahs[k].pages.length;
    au = new Audio(window.verseAudioUrl(store.get('verseEd', 'ar.alafasy'), s, a, off + a));
    au.onended = playNext; au.onerror = () => { toast('تعذر تشغيل التلاوة — تحقق من الاتصال'); stopAu(); };
    au.play().catch(() => stopAu());
  }
  function playRange(r, el) {
    const same = qEl === el; stopAu(); if (same) return;
    for (let a = r[1]; a <= (r[2] || r[1]); a++) qList.push([r[0], a]);
    qEl = el; el.classList.add('playing'); playNext();
  }

  /* ---------- المتابعة ---------- */
  function followBox() {
    const a = store.get('mfAct', null);
    if (!a) return '';
    const L = ALL.find((x) => x.id === a.id); if (!L) return '';
    const h = new Date().getHours();
    if (a.date === today() && h < 18) return `<div class="mf-follow pending">${ic('sun')}<div><b>تطبيق اليوم</b><span>${esc(L.act)}</span><small>سنسألك مساءً: هل طبّقتها؟</small></div></div>`;
    return `<div class="mf-follow">${ic('check')}<div><b>هل طبّقت ما التزمت به؟</b><span>${esc(L.act)}</span>
      <div class="mf-fb"><button class="primary" data-act="yes">نعم، الحمد لله</button><button data-act="no">لم أستطع، سأحاول غداً</button></div></div></div>`;
  }

  /* ---------- الصفحة الرئيسية ---------- */
  function home() {
    const n = ALL.filter((L) => isDone(L.id)).length, due = dueList().length;
    return `<div class="nr-head mf-head"><h2>اعرف ربك</h2>
        <p>رحلة من ست مراحل: تعرف فيها من هو ربك، ولماذا خلقك، وكيف تعبده حق عبادته — بالدليل من القرآن والسنة الصحيحة، مع أسئلة تتأكد بها من فهمك، وعمل تطبقه كل يوم.</p>
        <div class="nr-prog"><i style="width:${n / ALL.length * 100}%"></i></div><small>أتممت ${AR(n)} من ${AR(ALL.length)} درساً · طبّقت ${AR(store.get('mfActs', 0))} عملاً</small></div>
      ${followBox()}
      ${due ? `<button class="mf-rev" data-review>${ic('refresh-cw')}<span><b>مراجعة اليوم</b><small>${nDars(due)} حان وقت ${due === 1 ? 'مراجعته ليثبت' : 'مراجعتها لتثبت'} في قلبك</small></span>${ic('chevron-left')}</button>` : ''}
      ${S.map((st, si) => {
        const open = si === 0 || stageDone(si - 1), c = st.lessons.filter((L) => isDone(L.id)).length;
        return `<div class="mf-stage${open ? '' : ' locked'}${c === st.lessons.length ? ' ok' : ''}">
          <div class="mf-st-h"><span class="nr-n">${AR(si + 1)}</span><div><b>${st.t}</b><small>${st.sub}</small></div><em>${open ? AR(c) + '/' + AR(st.lessons.length) : ic('lock') + ' تُفتح بعد إتمام المرحلة السابقة'}</em></div>
          ${open ? `<div class="nr-list">${st.lessons.map((L) => { const u = unlocked(L), d = isDone(L.id);
            return `<button class="nr-it${d ? ' ok' : ''}" ${u ? `data-l="${L.id}"` : 'disabled'}><span class="mf-dot">${d ? ic('check') : u ? ic('book-open') : ic('lock')}</span><span class="nr-t"><b>${L.t}</b></span>${u ? ic('chevron-left') : ''}</button>`; }).join('')}</div>` : ''}
        </div>`; }).join('')}
      <div class="mf-note">${ic('book-open-text')}<div><b>عن مصادر هذا القسم</b>
        <p>الآيات تُعرض من نص المصحف في البرنامج. والأحاديث كلها من الصحيحين أو مما صححه الترمذي، وقد طوبق نصها ورقمها مع مصادرها، ويُذكر مع كل حديث من رواه ورقمه. والشرح تلخيص ميسر لما تدل عليه الأدلة، ويُحال في آخر كل مرحلة إلى كتب أهل العلم للاستزادة.</p>
        <p>هذا القسم مدخل للتعلم ولا يغني عن طلب العلم على أهله؛ فإن أشكل عليك شيء فاسأل عالماً موثوقاً.</p></div></div>`;
  }

  /* ---------- صفحة الدرس ---------- */
  function lesson(L) {
    const st = S[L.si], i = ALL.findIndex((x) => x.id === L.id), qs = L.q;
    const allOk = qs.every((_, k) => ans[k] === qs[k].a);
    const a = store.get('mfAct', null);
    return `<div class="nr-bar"><button data-back>${ic('chevron-right')} المراحل</button><span>المرحلة ${AR(L.si + 1)}: ${st.t}</span></div>
      <div class="nr-lesson mf-lesson"><small class="mf-k">الدرس ${AR(i + 1)} من ${AR(ALL.length)}</small><h2>${L.t}</h2>
      <h3 class="nr-sub">${ic('sparkles')} الفكرة</h3>${L.idea.map((p) => `<p class="mf-p">${p}</p>`).join('')}
      ${L.quote ? `<blockquote class="mf-quote">«${L.quote.t}»<cite>${L.quote.src}</cite></blockquote>` : ''}
      ${L.ay && L.ay.length ? `<h3 class="nr-sub">${ic('book-open')} الدليل من القرآن</h3><div class="mf-ayat">${L.ay.map((r) => `<div class="mf-ay"><div class="mf-ay-t" data-tx="${r.join(':')}">…</div><div class="mf-ay-f"><span>[${ref(r)}]</span><button class="icon-btn" data-play="${r.join(':')}" title="استماع">${ic('play')}</button></div></div>`).join('')}</div>` : ''}
      ${L.hd && L.hd.length ? `<h3 class="nr-sub">${ic('scroll-text')} الدليل من السنة</h3>${L.hd.map((h) => `<div class="mf-hd"><p>«${h.t}»</p><cite>${h.src}</cite></div>`).join('')}` : ''}
      <h3 class="nr-sub">${ic('help-circle')} هل فهمت؟</h3>
      ${qs.map((q, k) => `<div class="mf-q" data-q="${k}"><b>${AR(k + 1)}. ${q.q}</b>
        <div class="mf-opts">${q.o.map((o, j) => { const pick = ans[k] === j; const cls = pick ? (j === q.a ? ' right' : ' wrong') : (ans[k] === q.a && j === q.a ? ' right' : '');
          return `<button class="mf-o${cls}" data-o="${k}:${j}" ${ans[k] === q.a ? 'disabled' : ''}>${o}</button>`; }).join('')}</div>
        ${ans[k] != null ? `<div class="mf-why ${ans[k] === q.a ? 'ok' : 'no'}">${ans[k] === q.a ? '✓ أحسنت. ' : '✗ ليست هذه، حاول مرة أخرى. '}${ans[k] === q.a ? q.why : ''}</div>` : ''}</div>`).join('')}
      <h3 class="nr-sub">${ic('sun')} طبّق اليوم</h3>
      <div class="mf-act"><p>${L.act}</p>${a && a.id === L.id ? `<small>${ic('check')} التزمت بها، وسنسألك عنها مساءً</small>` : `<button data-commit="${L.id}">${ic('check')} ألتزم بها اليوم</button>`}</div>
      <details class="mf-src"><summary>${ic('book-marked')} مصادر الدرس</summary><ul>
        ${(L.ay || []).map((r) => `<li>القرآن الكريم، ${ref(r)}</li>`).join('')}
        ${(L.hd || []).map((h) => `<li>${h.src}</li>`).join('')}${L.quote ? `<li>${L.quote.src}</li>` : ''}
        <li><b>للاستزادة:</b> ${st.more.join('، ')}</li></ul></details>
      <div class="nr-foot">${i > 0 ? `<button data-l="${ALL[i - 1].id}">${ic('chevron-right')} السابق</button>` : '<span></span>'}
        <button class="primary" data-done="${L.id}" ${allOk || isDone(L.id) ? '' : 'disabled title="أجب عن الأسئلة أولاً"'}>${ic('check')} ${isDone(L.id) ? 'أتممته' : allOk ? 'أتممت الدرس' : 'أجب عن الأسئلة لإتمام الدرس'}</button>
        ${i < ALL.length - 1 && isDone(L.id) ? `<button data-l="${ALL[i + 1].id}">التالي ${ic('chevron-left')}</button>` : '<span></span>'}</div></div>`;
  }

  /* ---------- المراجعة ---------- */
  function review() {
    const { list, k, ok } = reviewQ;
    if (k >= list.length) {
      return `<div class="nr-bar"><button data-back>${ic('chevron-right')} المراحل</button><span>المراجعة</span></div>
        <div class="nr-lesson mf-done-box"><div class="medal big">${ic('star')}</div><h2>انتهت المراجعة</h2><p>أجبت صحيحاً عن ${AR(ok)} من ${AR(list.length)}. ما أخطأت فيه سيعود إليك بعد ثلاثة أيام.</p><button class="primary" data-back>العودة</button></div>`;
    }
    const it = list[k], L = ALL.find((x) => x.id === it.id), q = L.q[it.qi], pick = reviewQ.pick;
    return `<div class="nr-bar"><button data-back>${ic('chevron-right')} المراحل</button><span>المراجعة ${AR(k + 1)} من ${AR(list.length)}</span></div>
      <div class="nr-lesson"><small class="mf-k">من درس: ${L.t}</small>
      <div class="mf-q"><b>${q.q}</b><div class="mf-opts">${q.o.map((o, j) => `<button class="mf-o${pick != null ? (j === q.a ? ' right' : j === pick ? ' wrong' : '') : ''}" data-ro="${j}" ${pick != null ? 'disabled' : ''}>${o}</button>`).join('')}</div>
      ${pick != null ? `<div class="mf-why ${pick === q.a ? 'ok' : 'no'}">${pick === q.a ? '✓ أحسنت. ' : '✗ الصواب ما ظُلّل بالأخضر. '}${q.why}</div><div class="nr-foot"><span></span><button class="primary" data-rnext>التالي ${ic('chevron-left')}</button></div>` : ''}</div></div>`;
  }
  function startReview() {
    const list = dueList().map((L) => ({ id: L.id, qi: Math.floor(Math.random() * L.q.length) }));
    reviewQ = { list, k: 0, ok: 0, pick: null };
  }

  /* ---------- العرض ---------- */
  function render() {
    const root = $('#mfRoot'); if (!root) return;
    if (reviewQ) root.innerHTML = review();
    else if (cur) { const L = ALL.find((x) => x.id === cur); root.innerHTML = lesson(L); fillAyat(); }
    else root.innerHTML = home();
  }
  async function fillAyat() {
    for (const el of $$('#mfRoot [data-tx]')) {
      const [s, a, b] = el.dataset.tx.split(':').map(Number);
      const parts = [];
      for (let x = a; x <= (b || a); x++) {
        try { const t = await window.getAyahText(s, x); parts.push(`${esc(t.plain)} <i class="an">${AR(x)}</i>`); } catch { parts.push(`<i>[الآية ${AR(x)}]</i>`); }
      }
      el.innerHTML = parts.join(' ');
    }
  }
  const top = () => { const v = $('#view-maarifa'); if (v) v.scrollTop = 0; };
  document.addEventListener('viewshown', (e) => { if (e.detail === 'maarifa') { done = store.get('mfDone', {}); if (reviewQ && reviewQ.k >= reviewQ.list.length) reviewQ = null; render(); } else stopAu(); });
  $('#mfRoot').addEventListener('click', (e) => {
    const t = e.target;
    const pl = t.closest('[data-play]'); if (pl) { playRange(pl.dataset.play.split(':').map(Number), pl.closest('.mf-ay')); return; }
    if (t.closest('[data-back]')) { stopAu(); cur = null; reviewQ = null; render(); top(); return; }
    const o = t.closest('[data-o]'); if (o) { const [k, j] = o.dataset.o.split(':').map(Number); ans[k] = j; const v = $('#view-maarifa'), y = v.scrollTop; render(); v.scrollTop = y; return; }
    const cm = t.closest('[data-commit]'); if (cm) { store.set('mfAct', { id: cm.dataset.commit, date: today() }); toast('بارك الله فيك، سنذكّرك بها مساءً'); render(); return; }
    const ac = t.closest('[data-act]'); if (ac) {
      if (ac.dataset.act === 'yes') { store.set('mfActs', store.get('mfActs', 0) + 1); store.set('mfAct', null); toast('الحمد لله، تقبّل الله منك'); window.checkBadges && checkBadges(); }
      else { const a = store.get('mfAct'); a.date = today(); store.set('mfAct', a); toast('لا بأس، والمهم أن تحاول. سنذكّرك غداً'); }
      render(); return;
    }
    if (t.closest('[data-review]')) { startReview(); render(); top(); return; }
    const ro = t.closest('[data-ro]'); if (ro && reviewQ) {
      const j = +ro.dataset.ro, it = reviewQ.list[reviewQ.k], L = ALL.find((x) => x.id === it.id), d = done[L.id];
      reviewQ.pick = j;
      if (j === L.q[it.qi].a) { reviewQ.ok++; d.lv = (d.lv || 0) + 1; d.next = d.lv < STEPS.length ? Date.now() + STEPS[d.lv] * DAY : 0; }
      else { d.lv = 0; d.next = Date.now() + STEPS[0] * DAY; }
      save(); render(); return;
    }
    if (t.closest('[data-rnext]')) { reviewQ.k++; reviewQ.pick = null; render(); top(); return; }
    const dn = t.closest('[data-done]'); if (dn) {
      const id = dn.dataset.done;
      if (!done[id]) {
        done[id] = { at: Date.now(), lv: 0, next: Date.now() + STEPS[0] * DAY }; save();
        const L = ALL.find((x) => x.id === id);
        toast(stageDone(L.si) ? (L.si < S.length - 1 ? `أتممت المرحلة ${AR(L.si + 1)} — فُتحت المرحلة التالية` : 'أتممت المراحل كلها، ثبّتك الله') : 'أحسنت! أتممت الدرس');
        window.checkBadges && checkBadges();
      }
      const i = ALL.findIndex((x) => x.id === id); cur = i < ALL.length - 1 ? ALL[i + 1].id : null; ans = {}; stopAu(); render(); top(); return;
    }
    const l = t.closest('[data-l]'); if (l) { stopAu(); cur = l.dataset.l; ans = {}; if (isDone(cur)) ALL.find((x) => x.id === cur).q.forEach((q, k) => { ans[k] = q.a; }); render(); top(); }
  });

  window.maarifaStats = () => ({ mfDone: ALL.filter((L) => isDone(L.id)).length, mfStage1: S[0] && stageDone(0) ? 1 : 0, mfActs: store.get('mfActs', 0), mfTotal: ALL.length });
  window.maarifaStrip = () => {
    const due = dueList().length, a = store.get('mfAct', null);
    const askNow = a && (a.date !== today() || new Date().getHours() >= 18);
    if (!due && !askNow) return '';
    const msg = askNow ? 'هل طبّقت ما التزمت به اليوم؟' : `${nDars(due)} حان وقت ${due === 1 ? 'مراجعته' : 'مراجعتها'}`;
    return `<div class="pr-strip mf-strip" data-go="maarifa"><div class="medal">${ic('heart')}</div><div class="bd-s-t"><b>اعرف ربك</b><span>${msg}</span></div><div class="hc-go">${ic('arrow-left')}</div></div>`;
  };
})();
