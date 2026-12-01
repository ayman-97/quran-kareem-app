'use strict';
/* تحديات الأسبوع ومحاسبة النفس */
(function () {
  const CH = [
    ['mulk', 'moon-star', 'سورة الملك كل ليلة', 'اقرأ سورة الملك قبل النوم سبع ليالٍ', { page: 562 }],
    ['morning', 'sunrise', 'أذكار الصباح', 'أتمم أذكار الصباح سبعة أيام', { view: 'adhkar' }],
    ['evening', 'sunset', 'أذكار المساء', 'أتمم أذكار المساء سبعة أيام', { view: 'adhkar' }],
    ['istighfar', 'circle-dot', 'مئة استغفار', 'قل «أستغفر الله» مئة مرة كل يوم', { view: 'adhkar' }],
    ['salawat', 'hand-heart', 'الصلاة على النبي ﷺ', 'صلِّ على النبي ﷺ مئة مرة كل يوم', { view: 'adhkar' }],
    ['baqarah', 'book-open', 'سورة البقرة في أسبوع', 'نحو سبع صفحات يومياً من البقرة', { page: 2 }],
    ['wird', 'target', 'الورد كاملاً', 'أتمم وردك اليومي سبعة أيام', { view: 'mushaf' }],
    ['ayah', 'brain', 'آية جديدة كل يوم', 'احفظ آية واحدة جديدة كل يوم', { view: 'hifz' }],
    ['duha', 'sunrise', 'صلاة الضحى', 'صلِّ الضحى كل يوم ولو ركعتين', { view: 'prayer' }],
    ['witr', 'moon-star', 'الوتر', 'لا تترك الوتر سبع ليالٍ', { view: 'prayer' }],
    ['sadaqa', 'gift', 'صدقة كل يوم', 'تصدّق كل يوم ولو بالقليل', null],
    ['parents', 'users', 'بر الوالدين', 'خدمة أو اتصال أو هدية لوالديك كل يوم', null],
    ['tongue', 'shield', 'حفظ اللسان', 'يوم بلا غيبة ولا كذب ولا كلام جارح', null],
    ['early', 'clock', 'الصلاة في أول وقتها', 'الصلوات الخمس في أول وقتها', { view: 'prayer' }]
  ];
  const QS = [
    ['salah', 'clock', 'صلّيت الصلوات الخمس في وقتها'],
    ['quran', 'book-open', 'قرأت شيئاً من القرآن'],
    ['adhkar', 'sunrise', 'قلت أذكار الصباح والمساء'],
    ['parents', 'users', 'بررت والديّ أو وصلت رحمي'],
    ['tongue', 'shield', 'حفظت لساني من الغيبة والكذب'],
    ['eyes', 'eye', 'غضضت بصري عمّا لا يحل'],
    ['ihsan', 'gift', 'تصدّقت أو أحسنت إلى أحد'],
    ['dua', 'hand-heart', 'دعوت لغيري بظهر الغيب'],
    ['tawba', 'refresh-cw', 'استغفرت وتبت من تقصير اليوم']
  ];
  const A = () => window.prayerAPI;
  const dk = (shift) => (A() ? A().dayKey(shift) : new Date(Date.now() + (shift || 0) * 864e5).toISOString().slice(0, 10));
  const diffDays = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
  let mDay = 0; // 0 اليوم، -1 أمس

  /* ---------- التحديات ---------- */
  const getCh = () => store.get('challenges', { active: {}, done: [] });
  const setCh = (c) => store.set('challenges', c);
  function chState(id, a) {
    const t = dk(), idx = diffDays(a.start, t); // 0..6
    let missed = false;
    for (let i = 0; i < Math.min(idx, 7); i++) if (!a.days[i]) missed = true;
    return { idx, missed };
  }

  /* ---------- المحاسبة ---------- */
  const getM = () => store.get('muhasaba', {});
  const score = (x) => QS.filter((q) => x && x[q[0]]).length;

  function render() {
    const c = getCh(), act = Object.keys(c.active), M = getM();
    const today = dk(), key = dk(mDay), cur = M[key] || {};
    // آخر ١٤ يوماً
    const days = new Intl.DateTimeFormat('ar', { weekday: 'short' });
    let bars = '';
    for (let i = 13; i >= 0; i--) {
      const k = dk(-i), sc = score(M[k]);
      bars += `<div class="gm-bar" title="${AR(sc)} من ${AR(QS.length)}"><i style="height:${M[k] ? Math.max(6, sc / QS.length * 100) : 0}%" class="${sc >= 7 ? 'hi' : sc >= 4 ? 'md' : 'lo'}"></i><span>${i === 0 ? 'اليوم' : i % 2 === 0 ? days.format(new Date(Date.now() - i * 864e5)) : ''}</span></div>`;
    }
    // نقاط القوة والضعف خلال ١٤ يوماً
    const cnt = {}; let logged = 0;
    for (let i = 0; i < 14; i++) { const x = M[dk(-i)]; if (!x) continue; logged++; QS.forEach((q) => { if (x[q[0]]) cnt[q[0]] = (cnt[q[0]] || 0) + 1; }); }
    let weak = '', strong = '';
    if (logged >= 3) {
      const sorted = QS.map((q) => [q, cnt[q[0]] || 0]).sort((a, b) => a[1] - b[1]);
      weak = sorted[0][0][2]; strong = sorted[sorted.length - 1][0][2];
    }
    let run = 0; for (let i = 0; i < 500; i++) { if (M[dk(-i)]) run++; else if (i > 0) break; }

    $('#growthRoot').innerHTML = `
      <div class="gr-head"><h2>${ic('target')} تحدياتي ومحاسبة النفس</h2>
        <span class="sub">«حاسبوا أنفسكم قبل أن تُحاسَبوا» — أثر عن عمر بن الخطاب رضي الله عنه</span></div>

      <div class="pr-card gm">
        <h3>${ic('notebook-pen')} محاسبة النفس
          <div class="seg" id="gmDay"><button data-v="0" class="${mDay === 0 ? 'on' : ''}">اليوم</button><button data-v="-1" class="${mDay === -1 ? 'on' : ''}">أمس</button></div></h3>
        <div class="gm-wrap">
          <div class="gm-qs">${QS.map(([k, icn, t]) => `<button class="gm-q ${cur[k] ? 'on' : ''}" data-q="${k}"><span class="dd-i">${ic(cur[k] ? 'check' : icn)}</span><b>${t}</b></button>`).join('')}
            <textarea id="gmNote" placeholder="ملاحظة لنفسك عن هذا اليوم: ما الذي أحسنت فيه؟ وما الذي تريد إصلاحه غداً؟">${cur.note ? cur.note.replace(/</g, '&lt;') : ''}</textarea>
          </div>
          <div class="gm-side">
            <div class="gm-score"><b>${AR(score(cur))}</b><span>من ${AR(QS.length)} ${mDay ? 'أمس' : 'اليوم'}</span></div>
            <div class="gm-chart">${bars}</div>
            <div class="gm-info">
              <div>${ic('flame')} أيام متتالية من المحاسبة: <b>${AR(run)}</b></div>
              ${strong ? `<div class="ok">${ic('check')} أحسن ما تحافظ عليه: <b>${strong}</b></div><div class="warn">${ic('target')} يحتاج إلى عناية: <b>${weak}</b></div>` : '<div class="muted">بعد ثلاثة أيام من المحاسبة تظهر لك نقاط قوتك وما يحتاج إلى عناية.</div>'}
            </div>
            <div class="pr-row"><span>تذكير المحاسبة كل ليلة</span><input type="time" id="gmRemind" value="${store.get('muhasabaAt', '')}"></div>
            <p class="hint">اترك الوقت فارغاً لإيقاف التذكير. المحاسبة خاصة بك وتبقى على جهازك.</p>
          </div>
        </div>
      </div>

      <div class="pr-card gc">
        <h3>${ic('trophy')} تحديات الأسبوع <small>أتممت ${AR(c.done.length)} تحدياً</small></h3>
        ${act.length ? `<div class="gc-act">${act.map((id) => {
          const def = CH.find((x) => x[0] === id); if (!def) return '';
          const a = c.active[id], st = chState(id, a), n = a.days.filter(Boolean).length;
          return `<div class="gca ${st.missed ? 'missed' : ''}">
            <div class="gca-h"><span class="dd-i">${ic(def[1])}</span><div><b>${def[2]}</b><small>${def[3]}</small></div>
              <div class="gca-btns">${def[4] ? `<button data-cgo="${id}">${ic('arrow-left')} ابدأ</button>` : ''}<button class="ghost" data-cstop="${id}" title="إلغاء التحدي">${ic('x')}</button></div></div>
            <div class="gca-days">${Array.from({ length: 7 }, (_, i) => `<button class="${a.days[i] ? 'on' : ''} ${i === st.idx ? 'td' : ''}" data-cday="${id}:${i}" ${i > st.idx ? 'disabled' : ''}><small>اليوم</small>${AR(i + 1)}</button>`).join('')}</div>
            <div class="gca-f">${st.missed ? `فاتك يوم، لا بأس — <button class="link" data-crestart="${id}">ابدأ من جديد</button> أو أكمل ما بقي.` : `${AR(n)} من ٧ أيام`}</div>
          </div>`;
        }).join('')}</div>` : '<p class="muted">لم تبدأ تحدياً بعد. اختر تحدياً أو اثنين أو ثلاثة من القائمة، ومدة كل تحدٍّ سبعة أيام.</p>'}
        <div class="gc-list">${CH.map(([id, icn, t, d]) => {
          const times = c.done.filter((x) => x.id === id).length;
          return `<div class="gcl ${c.active[id] ? 'act' : ''}"><span class="dd-i">${ic(icn)}</span><div><b>${t}</b><small>${d}</small>${times ? `<em>${ic('award')} أتممته ${AR(times)} ${times === 1 ? 'مرة' : 'مرات'}</em>` : ''}</div>
            ${c.active[id] ? '<span class="tag">جارٍ</span>' : `<button data-cstart="${id}" ${act.length >= 3 ? 'disabled title="ثلاثة تحديات في وقت واحد كحد أقصى"' : ''}>ابدأ</button>`}</div>`;
        }).join('')}</div>
      </div>`;
  }

  const keep = (fn) => { const v = $('#view-growth'), y = v.scrollTop; fn(); v.scrollTop = y; };
  $('#growthRoot').addEventListener('click', (e) => {
    const c = getCh();
    const on = (sel, fn) => { const b = e.target.closest(sel); if (b) { fn(b); return true; } return false; };
    if (on('#gmDay [data-v]', (b) => { mDay = +b.dataset.v; keep(render); })) return;
    if (on('[data-q]', (b) => { const M = getM(), k = dk(mDay); M[k] = M[k] || {}; const q = b.dataset.q; if (M[k][q]) delete M[k][q]; else M[k][q] = 1; store.set('muhasaba', M); keep(render); })) return;
    if (on('[data-cstart]', (b) => { const id = b.dataset.cstart; c.active[id] = { start: dk(), days: [] }; setCh(c); keep(render); toast('بدأ التحدي، أعانك الله'); })) return;
    if (on('[data-cstop]', (b) => { const id = b.dataset.cstop; if (!confirmStop(id)) return; delete c.active[id]; setCh(c); keep(render); })) return;
    if (on('[data-crestart]', (b) => { const id = b.dataset.crestart; c.active[id] = { start: dk(), days: [] }; setCh(c); keep(render); })) return;
    if (on('[data-cday]', (b) => {
      const [id, i] = b.dataset.cday.split(':'); const a = c.active[id]; if (!a) return;
      a.days[+i] = !a.days[+i];
      if (a.days.filter(Boolean).length === 7) {
        c.done.push({ id, end: dk() }); delete c.active[id];
        const def = CH.find((x) => x[0] === id); toast(`أتممت تحدي «${def[2]}»، بارك الله فيك`);
      }
      setCh(c); keep(render);
    })) return;
    if (on('[data-cgo]', (b) => { const def = CH.find((x) => x[0] === b.dataset.cgo); const g = def && def[4]; if (!g) return; if (g.page) { setPage(g.page); showView('mushaf'); } else showView(g.view); })) return;
  });
  let stopAsk = null;
  function confirmStop(id) { if (stopAsk === id) { stopAsk = null; return true; } stopAsk = id; toast('اضغط مرة أخرى لإلغاء التحدي'); setTimeout(() => { stopAsk = null; }, 3000); return false; }
  $('#growthRoot').addEventListener('input', (e) => {
    if (e.target.id === 'gmNote') { const M = getM(), k = dk(mDay); M[k] = M[k] || {}; M[k].note = e.target.value.slice(0, 2000); if (!M[k].note) delete M[k].note; store.set('muhasaba', M); }
  });
  $('#growthRoot').addEventListener('change', (e) => {
    if (e.target.id === 'gmRemind') { store.set('muhasabaAt', e.target.value); toast(e.target.value ? 'سيصلك تذكير المحاسبة كل ليلة' : 'أوقفت تذكير المحاسبة'); }
  });

  // تذكير المحاسبة
  let lastFire = '';
  setInterval(() => {
    const at = store.get('muhasabaAt', ''); if (!at || !A() || window.IS_MOBILE) return;
    const t = A().today(0), base = t.ts.fajr - t.hours.fajr * 3600e3;
    const [hh, mm] = at.split(':').map(Number), ts = base + (hh + mm / 60) * 3600e3, k = dk();
    if (Date.now() >= ts && Date.now() - ts < 120000 && lastFire !== k) {
      lastFire = k; A().notify('حان وقت محاسبة النفس', 'دقيقة واحدة تراجع فيها يومك'); toast('حان وقت محاسبة النفس');
    }
  }, 20000);

  document.addEventListener('viewshown', (e) => { if (e.detail === 'growth') render(); });
  window.growthStats = () => {
    const c = getCh(), M = getM(), keys = Object.keys(M).filter((k) => score(M[k]) > 0 || M[k].note).sort();
    let best = 0, run = 0, prev = null;
    for (const d of keys) { run = prev && diffDays(prev, d) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = d; }
    return { chDone: c.done.length, chKinds: new Set(c.done.map((x) => x.id)).size, mDays: keys.length, mBest: best };
  };
})();
