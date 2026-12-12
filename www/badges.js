'use strict';
(function () {
  const G = [
    ['القراءة والختم', 'book-open', [
      ['first', 'book-open', 'أول خطوة', 'اقرأ أول صفحة ضمن وردك', (s) => [s.pages, 1]],
      ['goal1', 'target', 'ورد مكتمل', 'أتمم وردك اليومي ليوم واحد', (s) => [s.goalDays, 1]],
      ['streak3', 'calendar', 'ثلاثة أيام متتالية', 'أتمم الورد ثلاثة أيام متتالية', (s) => [s.best, 3]],
      ['streak7', 'calendar', 'أسبوع من المداومة', 'أتمم الورد سبعة أيام متتالية', (s) => [s.best, 7]],
      ['streak30', 'calendar', 'شهر من المداومة', 'أتمم الورد ثلاثين يوماً متتالية', (s) => [s.best, 30]],
      ['streak100', 'flame', 'مئة يوم من المداومة', 'أتمم الورد مئة يوم متتالية', (s) => [s.best, 100]],
      ['goal50', 'target', 'خمسون ورداً', 'أتمم وردك اليومي خمسين يوماً', (s) => [s.goalDays, 50]],
      ['p100', 'book-marked', 'مئة صفحة', 'اقرأ مئة صفحة ضمن وردك', (s) => [s.pages, 100]],
      ['p302', 'book-marked', 'نصف المصحف', 'اقرأ ٣٠٢ صفحة ضمن وردك', (s) => [s.pages, 302]],
      ['p1000', 'book-marked', 'ألف صفحة', 'اقرأ ألف صفحة ضمن وردك', (s) => [s.pages, 1000]],
      ['khatma1', 'star', 'الختمة الأولى', 'أتمم ختمة كاملة للمصحف', (s) => [s.khatmas, 1]],
      ['khatma3', 'sparkles', 'ثلاث ختمات', 'أتمم ثلاث ختمات', (s) => [s.khatmas, 3]],
      ['khatma10', 'trophy', 'عشر ختمات', 'أتمم عشر ختمات', (s) => [s.khatmas, 10]]
    ]],
    ['الحفظ والمراجعة', 'brain', [
      ['hifz1', 'brain', 'بداية الحفظ', 'علّم أول صفحة محفوظة في خريطة الحفظ', (s) => [s.hifz, 1]],
      ['surah', 'check', 'سورة كاملة', 'احفظ سورة كاملة', (s) => [s.fullSurahs, 1]],
      ['surah10', 'check', 'عشر سور', 'احفظ عشر سور كاملة', (s) => [s.fullSurahs, 10]],
      ['amma', 'moon-star', 'جزء عمّ', 'احفظ جزء عمّ كاملاً', (s) => [s.amma, 23]],
      ['juz', 'layers', 'جزء كامل', 'احفظ جزءاً كاملاً', (s) => [s.fullJuz, 1]],
      ['juz5', 'layers', 'خمسة أجزاء', 'احفظ خمسة أجزاء كاملة', (s) => [s.fullJuz, 5]],
      ['hifz100', 'brain', 'مئة صفحة محفوظة', 'احفظ مئة صفحة', (s) => [s.hifz, 100]],
      ['hifz302', 'brain', 'نصف القرآن حفظاً', 'احفظ ٣٠٢ صفحة', (s) => [s.hifz, 302]],
      ['hafiz', 'award', 'حافظ القرآن', 'احفظ المصحف كاملاً', (s) => [s.hifz, 604]],
      ['review50', 'refresh-cw', 'المراجِع المثابر', 'راجع محفوظك خمسين مرة', (s) => [s.reviews, 50]],
      ['review500', 'refresh-cw', 'خمسمئة مراجعة', 'راجع محفوظك خمسمئة مرة', (s) => [s.reviews, 500]]
    ]],
    ['الصلاة', 'clock', [
      ['pray1', 'clock', 'يوم كامل', 'علّم الصلوات الخمس في يوم واحد', (s) => [s.prayFull, 1]],
      ['pray7', 'clock', 'أسبوع على الصلاة', 'الصلوات الخمس سبعة أيام متتالية', (s) => [s.prayBest, 7]],
      ['pray40', 'flame', 'أربعون يوماً', 'الصلوات الخمس أربعين يوماً متتالية', (s) => [s.prayBest, 40]],
      ['fajr10', 'sunrise', 'أهل الفجر', 'صلِّ الفجر عشرة أيام', (s) => [s.fajr, 10]],
      ['fajr40', 'sunrise', 'المحافظ على الفجر', 'صلِّ الفجر أربعين يوماً', (s) => [s.fajr, 40]],
      ['ontime7', 'alarm-clock', 'أحبّ الأعمال', 'الصلوات الخمس في أول وقتها سبعة أيام متتالية', (s) => [s.onTimeBest, 7]],
      ['ontime100', 'alarm-clock', 'على وقتها', 'مئة صلاة في أول وقتها', (s) => [s.onTime, 100]],
      ['pray500', 'mosque', 'خمسمئة صلاة', 'علّم خمسمئة صلاة في سجلك', (s) => [s.prayers, 500]],
      ['sunnah1', 'moon-star', 'بيت في الجنة', 'صلِّ الرواتب الاثنتي عشرة في يوم', (s) => [s.snFull, 1]],
      ['sunnah7', 'moon-star', 'أسبوع من الرواتب', 'الرواتب كاملة سبعة أيام متتالية', (s) => [s.snBest, 7]],
      ['duha10', 'sunrise', 'من الأوّابين', 'صلِّ الضحى عشرة أيام', (s) => [s.duha, 10]],
      ['witr30', 'moon-star', 'المحافظ على الوتر', 'أوتر ثلاثين ليلة', (s) => [s.witr, 30]]
    ]],
    ['رمضان', 'lamp', [
      ['fast1', 'utensils', 'أول يوم صيام', 'علّم أول يوم صمته في رمضان', (s) => [s.fast, 1]],
      ['fast29', 'lamp', 'صائم رمضان', 'صُم شهر رمضان كاملاً', (s) => [s.full30, 1]],
      ['rkhatma', 'book-open', 'ختمة رمضان', 'أتمم خطة الختمة في رمضان', (s) => [s.rplan, 1]],
      ['odd5', 'moon-star', 'ملتمس ليلة القدر', 'قم الليالي الوترية الخمس من العشر الأواخر', (s) => [s.odd, 5]],
      ['ten10', 'sparkles', 'محيي العشر', 'قم الليالي العشر الأواخر كلها', (s) => [s.ten, 10]]
    ]],
    ['الذكر والاستماع', 'circle-dot', [
      ['adhkar1', 'sunrise', 'الذاكر', 'أتمم مجموعة أذكار كاملة', (s) => [s.adhkar, 1]],
      ['adhkar30', 'sunset', 'والذاكرين الله كثيراً', 'أتمم ثلاثين مجموعة أذكار', (s) => [s.adhkar, 30]],
      ['adhkar100', 'sunset', 'مئة مجموعة أذكار', 'أتمم مئة مجموعة أذكار', (s) => [s.adhkar, 100]],
      ['tasbeeh1k', 'circle-dot', 'ألف تسبيحة', 'سبّح ألف مرة في السبحة الإلكترونية', (s) => [s.tasbeeh, 1000]],
      ['tasbeeh10k', 'circle-dot', 'عشرة آلاف تسبيحة', 'سبّح عشرة آلاف مرة', (s) => [s.tasbeeh, 10000]],
      ['tasbeeh100k', 'circle-dot', 'مئة ألف تسبيحة', 'سبّح مئة ألف مرة', (s) => [s.tasbeeh, 100000]],
      ['listen60', 'headphones', 'ساعة استماع', 'استمع إلى التلاوة ساعة كاملة', (s) => [s.listen, 60]],
      ['listen600', 'headphones', 'عشر ساعات استماع', 'استمع إلى التلاوة عشر ساعات', (s) => [s.listen, 600]],
      ['listen3000', 'headphones', 'خمسون ساعة استماع', 'استمع إلى التلاوة خمسين ساعة', (s) => [s.listen, 3000]]
    ]],
    ['التحديات والمحاسبة', 'target', [
      ['ch1', 'trophy', 'أول تحدٍّ', 'أتمم تحدياً أسبوعياً واحداً', (s) => [s.chDone, 1]],
      ['ch5', 'trophy', 'خمسة تحديات', 'أتمم خمسة تحديات أسبوعية', (s) => [s.chDone, 5]],
      ['chAll', 'award', 'متعدد المواهب', 'أتمم عشرة أنواع مختلفة من التحديات', (s) => [s.chKinds, 10]],
      ['mh7', 'notebook-pen', 'المحاسِب لنفسه', 'حاسب نفسك سبعة أيام متتالية', (s) => [s.mBest, 7]],
      ['mh30', 'notebook-pen', 'شهر من المحاسبة', 'حاسب نفسك ثلاثين يوماً', (s) => [s.mDays, 30]]
    ]],
    ['العلم والتدبّر', 'scroll-text', [
      ['notes5', 'notebook-pen', 'المتدبّر', 'اكتب خمس ملاحظات على صفحات المصحف', (s) => [s.notes, 5]],
      ['notes25', 'notebook-pen', 'دفتر التدبّر', 'اكتب خمساً وعشرين ملاحظة', (s) => [s.notes, 25]],
      ['seerah10', 'scroll-text', 'قارئ السيرة', 'اقرأ عشرة فصول من السيرة النبوية', (s) => [s.seerah, 10]],
      ['seerahAll', 'scroll-text', 'السيرة كاملة', 'اقرأ فصول السيرة النبوية كلها', (s) => [s.seerah, s.seerahN]],
      ['garden10', 'sprout', 'البستاني', 'ازرع عشر أشجار كبيرة في حديقتك', (s) => [s.trees, 10]],
      ['garden30', 'sprout', 'الحديقة المزهرة', 'ازرع ثلاثين شجرة مزهرة', (s) => [s.flowers, 30]],
      ['mf1', 'heart', 'من ربك؟', 'أتمم المرحلة الأولى من «اعرف ربك»', (s) => [s.mfStage1, 1]],
      ['mfAll', 'heart', 'عرفتُ ربي', 'أتمم دروس «اعرف ربك» كلها', (s) => [s.mfDone, s.mfTotal]],
      ['mfAct10', 'sun', 'العلم والعمل', 'طبّق عشرة أعمال من «اعرف ربك»', (s) => [s.mfActs, 10]],
      ['collector', 'trophy', 'جامع الأوسمة', 'احصل على عشرين وساماً', (s) => [s.earned, 20]]
    ]]
  ];
  const B = G.flatMap((g) => g[2]);
  function prayStats() {
    const L = store.get('prayLog', {}), days = Object.keys(L).sort();
    let best = 0, run = 0, prev = null, full = 0, fajr = 0, prayers = 0, onTime = 0, oBest = 0, oRun = 0, oPrev = null;
    for (const d of days) {
      const n = Object.keys(L[d]).length; prayers += n; if (L[d].fajr) fajr++;
      const o = Object.values(L[d]).filter((v) => v === 'o').length; onTime += o;
      if (o === 5) { oRun = oPrev && (new Date(d) - new Date(oPrev)) / 864e5 === 1 && oRun > 0 ? oRun + 1 : 1; oBest = Math.max(oBest, oRun); oPrev = d; } else { oRun = 0; oPrev = d; }
      if (n < 5) { run = 0; prev = d; continue; }
      full++;
      run = prev && (new Date(d) - new Date(prev)) / 864e5 === 1 && run > 0 ? run + 1 : 1;
      best = Math.max(best, run); prev = d;
    }
    return { prayFull: full, prayBest: best, fajr, prayers, onTime, onTimeBest: oBest };
  }
  window.prayStatsAll = prayStats;
  function stats() {
    const h = wird.history || {};
    const days = Object.keys(h).sort();
    let best = 0, run = 0, prev = null;
    for (const d of days) {
      if ((h[d] || 0) < wird.daily) { run = 0; prev = d; continue; }
      const pd = prev ? new Date(prev) : null, cd = new Date(d);
      run = pd && (cd - pd) / 864e5 === 1 && run > 0 ? run + 1 : 1;
      best = Math.max(best, run); prev = d;
    }
    const hz = store.get('hifz', {});
    const has = (a, b) => { for (let p = a; p <= b; p++) if (!hz[p]) return false; return true; };
    let amma = 0; for (let p = 582; p <= 604; p++) if (hz[p]) amma++;
    const ts = store.get('tasbeeh', {});
    return {
      pages: Object.values(h).reduce((a, b) => a + b, 0), goalDays: Object.values(h).filter((v) => v >= wird.daily).length, best, khatmas: wird.khatmas || 0,
      hifz: Object.keys(hz).length, fullSurahs: C.surahs.filter((s) => has(s.start, s.end)).length, amma,
      fullJuz: JUZ.filter((st, i) => has(st, i < 29 ? JUZ[i + 1] - 1 : 604)).length,
      reviews: Object.values(hz).reduce((a, v) => a + (v.n || 0), 0), adhkar: store.get('adhkarDone', 0),
      tasbeeh: Object.values(ts.total || {}).reduce((a, b) => a + b, 0), listen: Math.floor(store.get('listenSec', 0) / 60), notes: Object.keys(store.get('notes', {})).length,
      ...prayStats(), ...(window.ramadanStats ? (({ fast, plan, ten, odd, full30 }) => ({ fast, rplan: plan, ten, odd, full30 }))(ramadanStats()) : { fast: 0, rplan: 0, ten: 0, odd: 0, full30: 0 }),
      ...(window.sunnahStats ? sunnahStats() : { snFull: 0, snBest: 0, duha: 0, witr: 0 }),
      ...(window.growthStats ? growthStats() : { chDone: 0, chKinds: 0, mDays: 0, mBest: 0 }),
      ...(window.gardenStats ? gardenStats() : { trees: 0, flowers: 0 }),
      ...(window.maarifaStats ? maarifaStats() : { mfDone: 0, mfStage1: 0, mfActs: 0, mfTotal: 15 }),
      seerah: Object.keys(store.get('seerahRead', {})).length, seerahN: window.seerahCount ? seerahCount()[1] : 32,
      earned: Object.keys(store.get('badgesEarned', {})).filter((k) => k !== 'collector').length
    };
  }
  window.checkBadges = function (silent) {
    if (typeof C === 'undefined' || !C || !C.ok) return;
    const st = stats(), got = store.get('badgesEarned', {});
    const fresh = [];
    for (const [id, , title, , fn] of B) { const [v, t] = fn(st); if (v >= t && !got[id]) { got[id] = Date.now(); fresh.push(title); } }
    if (fresh.length) {
      store.set('badgesEarned', got);
      if (!silent) fresh.forEach((t, i) => setTimeout(() => celebrate(t), i * 2600));
    }
  };
  function celebrate(title) {
    const el = document.createElement('div');
    el.className = 'badge-pop';
    el.innerHTML = `<div class="medal big">${ic('star')}</div><div><div class="bp-k">وسام جديد</div><div class="bp-t">${title}</div></div>`;
    document.body.appendChild(el);
    el.onclick = () => { showView('badges'); el.remove(); };
    setTimeout(() => el.classList.add('out'), 3800); setTimeout(() => el.remove(), 4400);
  }
  window.badgeSummary = () => { const got = store.get('badgesEarned', {}); return [B.filter((b) => got[b[0]]).length, B.length]; };
  window.renderBadges = function () {
    window.checkBadges(true);
    const st = stats(), got = store.get('badgesEarned', {});
    const n = B.filter((b) => got[b[0]]).length;
    const fmtD = (t) => new Intl.DateTimeFormat('ar-IQ', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(t));
    $('#badgesRoot').innerHTML = `
      <div class="bd-head"><div class="medal big">${ic('star')}</div><div><h1>أوسمتي وإنجازاتي</h1><div class="sub">حصلت على ${AR(n)} من ${AR(B.length)} وساماً</div>
        <div class="bar" style="max-width:420px"><i style="width:${n / B.length * 100}%"></i></div></div></div>
      ${G.map(([gt, gi, list]) => `<div class="bd-group"><h2>${ic(gi)} ${gt} <small>${AR(list.filter((b) => got[b[0]]).length)} من ${AR(list.length)}</small></h2>
      <div class="bd-grid">${list.map(([id, icon, title, desc, fn]) => {
        const [v, t] = fn(st), ok = !!got[id];
        return `<div class="bd${ok ? ' ok' : ''}"><div class="medal">${ic(icon)}</div><div class="bd-t">${title}</div><div class="bd-d">${desc}</div>
          ${ok ? `<div class="bd-date">${ic('check')} ${fmtD(got[id])}</div>` : `<div class="bar"><i style="width:${Math.min(100, v / t * 100)}%"></i></div><div class="bd-p">${AR(Math.min(v, t))} من ${AR(t)}</div>`}</div>`;
      }).join('')}</div></div>`).join('')}`;
  };
  document.addEventListener('viewshown', (e) => { if (e.detail === 'badges') renderBadges(); });
  // periodic check (silent the first time, so old progress does not flood the screen)
  const waitC = setInterval(() => { if (typeof C !== 'undefined' && C && C.ok) { clearInterval(waitC); checkBadges(!store.get('badgesInit', false)); store.set('badgesInit', true); setInterval(() => checkBadges(false), 15000); } }, 300);
})();
