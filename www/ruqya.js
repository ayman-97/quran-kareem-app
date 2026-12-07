'use strict';
/* الرقية الشرعية حسب الحال: أسئلة في بطاقات، ثم رقية مرتّبة بحسب الإجابات، مع الاستماع والعدّاد */
(function () {
  const { Q, SEC, ORDER, FLAGS } = window.RUQYA;
  const ANS = [['نعم، كثيراً', 2], ['أحياناً', 1], ['لا', 0]];
  let saved = store.get('ruqya', null);   // { who, ans:[], at }
  let mode = saved ? 'result' : 'intro', idx = 0, draft = null, counts = {};
  const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const sName = (s) => C.surahs[s - 1].name;
  const ref = (r) => `سورة ${sName(r[0])}: ${r[1] === r[2] ? AR(r[1]) : AR(r[1]) + '–' + AR(r[2])}`;
  const root = () => $('#rqRoot');
  const view = () => $('#view-ruqya');

  /* ---------- اختيار الأبواب ---------- */
  function plan(sv) {
    const score = {}; const flags = new Set();
    Q.forEach((q, i) => { const v = sv.ans[i] || 0; q.tags.forEach((t) => { score[t] = (score[t] || 0) + v; }); if (q.flag && v === 2) flags.add(q.flag); });
    const picked = ORDER.filter((k) => (score[k] || 0) >= 2).sort((a, b) => score[b] - score[a]);
    return { picked, flags: [...flags], secs: ['base', 'sihr', ...picked, 'guard'] };
  }

  /* ---------- الصوت ---------- */
  let au = null, queue = [], curEl = null, playAll = false;
  function stop() {
    if (au) { au.onended = null; au.pause(); au = null; }
    queue = []; playAll = false; if (curEl) curEl.classList.remove('playing'); curEl = null;
    const b = $('#rqPlayAll'); if (b) b.innerHTML = `${ic('play')} استمع إلى آيات الرقية كلها`;
  }
  function next() {
    if (!queue.length) { stop(); return; }
    const { s, a, el } = queue.shift();
    if (el !== curEl) { if (curEl) curEl.classList.remove('playing'); curEl = el; if (el) { el.classList.add('playing'); if (playAll) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
    let off = 0; for (let k = 0; k < s - 1; k++) off += C.surahs[k].pages.length;
    au = new Audio(window.verseAudioUrl(store.get('verseEd', 'ar.alafasy'), s, a, off + a));
    au.onended = next; au.onerror = () => { toast('تعذّر تشغيل التلاوة — تحقق من الاتصال'); stop(); };
    au.play().catch(() => stop());
  }
  function pushItem(el, times) {
    const [s, a, b] = el.dataset.ay.split(':').map(Number);
    for (let r = 0; r < times; r++) for (let x = a; x <= b; x++) queue.push({ s, a: x, el });
  }

  /* ---------- الشاشات ---------- */
  function intro() {
    return `<div class="nr-head rq-head"><h2>الرقية الشرعية</h2>
      <p>أجب عن أسئلة قصيرة عن حالك، ثم تظهر لك الرقية من القرآن والسنة الصحيحة مرتّبة بحسب ما وصفته، مع الاستماع إلى الآيات وعدّاد للتكرار.</p></div>
      <div class="rq-note">${ic('shield')}<div><b>قبل أن تبدأ</b>
        <p>هذه الأسئلة لا تشخّص عيناً ولا سحراً ولا مسّاً، ولا يملك أحد الحكم بذلك من أسئلة. هي تساعدك على اختيار الأدعية والآيات الأنسب لما تمرّ به، والرقية نافعة بإذن الله في كل حال.</p>
        <p>إجاباتك تُحفظ على جهازك فقط.</p></div></div>
      <button class="primary rq-start" data-start>${ic('play')} ابدأ الأسئلة</button>`;
  }
  function card() {
    const total = Q.length + 1, n = idx + 1;
    const head = `<div class="nr-bar"><button data-back>${ic('chevron-right')} ${idx ? 'السابق' : 'رجوع'}</button><span>السؤال ${AR(n)} من ${AR(total)}</span></div>
      <div class="nr-prog rq-prog"><i style="width:${(idx / total) * 100}%"></i></div>`;
    if (idx === 0) {
      return head + `<div class="rq-card"><small>البداية</small><h3>لمن الرقية؟</h3>
        <div class="rq-ans"><button data-who="me" class="${draft.who === 'me' ? 'on' : ''}">لنفسي</button><button data-who="other" class="${draft.who === 'other' ? 'on' : ''}">لغيري (طفل أو مريض عندي)</button></div></div>`;
    }
    const q = Q[idx - 1], cur = draft.ans[idx - 1];
    return head + `<div class="rq-card"><small>${q.g}</small><h3>${q.q}</h3>
      <div class="rq-ans">${ANS.map(([t, v]) => `<button data-a="${v}" class="${cur === v ? 'on' : ''}">${t}</button>`).join('')}</div></div>`;
  }
  function itemHtml(it, key, who, secId, shown) {
    if (it.dupOf && shown.includes(it.dupOf)) return `<div class="rq-it rq-dup">${ic('check')} <span>ومن أدعية هذا الباب: «${esc(it.t.replace(/…$/, ''))}…» وقد سبق بتمامه في باب «${SEC[it.dupOf].t}».</span></div>`;
    if (it.onlyOther && who !== 'other') return '';
    const cnt = it.n ? `<button class="rq-cnt${(counts[key] || 0) >= it.n ? ' done on' : ''}" data-cnt="${key}" data-n="${it.n}">${AR(counts[key] || 0)} / ${AR(it.n)}</button>` : '';
    const src = it.src ? `<cite>${it.src}</cite>` : '';
    if (it.ay) {
      return `<div class="rq-it rq-ay" data-ay="${it.ay.join(':')}" data-rep="${it.n || 1}">
        <div class="rq-ay-t" data-tx="${it.ay.join(':')}">${it.part ? esc(it.part) : '…'}</div>
        <div class="rq-ay-f"><span>[${ref(it.ay)}]${it.n ? ` · تُكرّر ${AR(it.n)} مرات` : ''}</span><span class="rq-tools">${cnt}<button class="icon-btn" data-play="${key}" title="استماع">${ic('play')}</button></span></div>${src}</div>`;
    }
    if (it.act) return `<div class="rq-it rq-act">${ic('sparkles')}<div><p>${esc(it.t)}</p>${it.go ? `<button data-go2="${it.go}">افتح الأذكار</button>` : ''}${src}</div></div>`;
    const t = who === 'other' && it.tOther ? it.tOther : it.t;
    return `<div class="rq-it rq-dua"><p class="rq-d">${esc(t)}</p>${it.note ? `<small class="rq-n">${esc(it.note)}</small>` : ''}<div class="rq-ay-f"><span></span><span class="rq-tools">${cnt}</span></div>${src}</div>`;
  }
  function result() {
    const p = plan(saved), who = saved.who;
    const names = p.picked.map((k) => SEC[k].t);
    let html = `<div class="nr-head rq-head"><h2>رقيتك</h2>
      <p>${names.length ? 'الأنسب لما وصفته: ' + names.join('، ') + '. وتُقرأ قبلها آيات أساس الرقية وآيات إبطال السحر.' : 'لم تذكر حالاً بعينه، فهذه الرقية العامة من القرآن والسنة، وهي نافعة بإذن الله في كل حال.'}</p>
      <small>${who === 'other' ? 'الرقية لغيرك: صيغ الأدعية موجّهة إلى المرقيّ.' : 'الرقية لنفسك.'} · آخر فحص: ${new Date(saved.at).toLocaleDateString('ar-IQ')}</small>
      <div class="rq-top"><button class="primary" id="rqPlayAll" data-playall>${ic('play')} استمع إلى آيات الرقية كلها</button><button data-recheck>${ic('refresh-cw')} افحص حالتك من جديد</button></div></div>`;
    p.flags.forEach((f) => { html += `<div class="rq-flag">${ic('info')}<p>${FLAGS[f]}</p></div>`; });
    html += `<details class="rq-how"><summary>${ic('book-open')} كيف تقرأ الرقية؟</summary><ul>
      <li>اقرأ بيقين وحضور قلب، فالشفاء من الله، والرقية سبب.</li>
      <li>انفث (نفخ خفيف مع ريق يسير) في كفيك وامسح بهما جسدك، أو اقرأ على موضع الألم، كما كان النبي ﷺ يقرأ على نفسه بالمعوذات وينفث.</li>
      <li>لك أن ترقي نفسك، ولا يُشترط أن يرقيك غيرك.</li>
      <li>من طرق العلاج التي ذكرها الشيخ ابن باز: أن يُقرأ في ماء ثم يُشرب منه ويُغتسل به.</li>
      <li>لا تذهب إلى السحرة والكهّان والعرّافين ولا تصدّقهم.</li></ul></details>`;
    const shown = [];
    p.secs.forEach((id) => {
      const S = SEC[id];
      const items = S.items.map((it, j) => itemHtml(it, id + j, who, id, shown)).filter(Boolean);
      shown.push(id);
      html += `<section class="rq-sec rq-${id}"><div class="rq-sh"><b>${S.t}</b><small>${S.why}</small></div>${S.intro ? `<p class="rq-intro">${S.intro}</p>` : ''}${items.join('')}</section>`;
    });
    html += `<div class="rq-note small">${ic('book-open-text')}<div><p>الآيات من نص المصحف في البرنامج. والأحاديث من الصحيحين والسنن، ويُذكر مع كل حديث من رواه ورقمه وحكمه، وقد طوبق نصها مع مصادرها. وآيات إبطال السحر مما نصّ عليه الشيخ ابن باز رحمه الله. وما أشكل عليك فاسأل عنه عالماً موثوقاً.</p></div></div>`;
    return html;
  }
  async function fill() {
    for (const el of $$('#rqRoot [data-tx]')) {
      if (el.textContent !== '…') continue;
      const [s, a, b] = el.dataset.tx.split(':').map(Number); const parts = [];
      for (let x = a; x <= b; x++) { try { const t = await window.getAyahText(s, x); parts.push(`${esc(t.plain)} <i class="an">${AR(x)}</i>`); } catch { parts.push(`<i>[الآية ${AR(x)}]</i>`); } }
      el.innerHTML = parts.join(' ');
    }
  }
  function render(keepScroll) {
    const r = root(); if (!r) return; const y = view().scrollTop;
    r.innerHTML = mode === 'intro' ? intro() : mode === 'quiz' ? card() : result();
    if (mode === 'result') fill();
    view().scrollTop = keepScroll ? y : 0;
  }
  function finish() {
    saved = { who: draft.who, ans: draft.ans.slice(), at: Date.now() }; store.set('ruqya', saved);
    counts = {}; mode = 'result'; render();
  }

  document.addEventListener('viewshown', (e) => { if (e.detail === 'ruqya') render(); else stop(); });
  $('#rqRoot').addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('[data-start]') || t.closest('[data-recheck]')) { stop(); draft = { who: saved ? saved.who : '', ans: saved ? saved.ans.slice() : [] }; idx = 0; mode = 'quiz'; render(); return; }
    if (t.closest('[data-back]')) { if (idx) { idx--; render(); } else { mode = saved ? 'result' : 'intro'; render(); } return; }
    const w = t.closest('[data-who]'); if (w) { draft.who = w.dataset.who; idx = 1; setTimeout(render, 120); w.classList.add('on'); return; }
    const a = t.closest('[data-a]'); if (a) {
      draft.ans[idx - 1] = +a.dataset.a; a.classList.add('on');
      setTimeout(() => { if (idx < Q.length) { idx++; render(); } else finish(); }, 160); return;
    }
    const c = t.closest('[data-cnt]'); if (c) {
      const k = c.dataset.cnt, n = +c.dataset.n; counts[k] = ((counts[k] || 0) + 1) > n ? 0 : (counts[k] || 0) + 1;
      c.textContent = `${AR(counts[k])} / ${AR(n)}`; c.classList.toggle('done', counts[k] >= n); c.classList.toggle('on', counts[k] >= n);
      if (counts[k] === n && navigator.vibrate) navigator.vibrate(40); return;
    }
    const pl = t.closest('[data-play]'); if (pl) {
      const el = pl.closest('[data-ay]'), same = curEl === el && !playAll; stop(); if (same) return;
      pushItem(el, 1); next(); return;
    }
    if (t.closest('[data-playall]')) {
      if (playAll) { stop(); return; }
      stop(); playAll = true;
      $$('#rqRoot [data-ay]').forEach((el) => pushItem(el, +el.dataset.rep || 1));
      $('#rqPlayAll').innerHTML = `${ic('square')} إيقاف`; next(); return;
    }
    const g = t.closest('[data-go2]'); if (g) { stop(); showView(g.dataset.go2); }
  });
})();
