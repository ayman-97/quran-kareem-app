'use strict';
/* وضع رمضان: الإمساك والإفطار، خطة الختمة، تتبع الصيام، العشر الأواخر */
(function () {
  const A = () => window.prayerAPI;
  const RD = () => store.get('ramadan', {});
  const saveRD = (d) => store.set('ramadan', d);
  let R = Object.assign({ imsak: 10, adj: 0, khatmas: 1, suhoor: 0, qiyam: 'off', qiyamAt: '03:00', iftarAlert: 1 }, store.get('ramadanCfg', {}));
  const saveCfg = () => store.set('ramadanCfg', R);

  /* ---------- التاريخ الهجري ---------- */
  function hijri(ms) {
    const tz = A() ? A().P.tz : 'Asia/Baghdad';
    try {
      const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date(ms + (R.adj || 0) * 864e5));
      const g = (t) => parseInt((parts.find((p) => p.type === t) || {}).value, 10);
      return { y: g('year'), m: g('month'), d: g('day') };
    } catch { return { y: 0, m: 0, d: 0 }; }
  }
  // حالة اليوم: هل نحن في رمضان؟ وأي يوم وأي ليلة؟
  function state() {
    const now = Date.now(), h = hijri(now), t = A().today(0);
    const afterMaghrib = now >= t.ts.maghrib, beforeFajr = now < t.ts.fajr;
    const inR = h.m === 9;
    let night = null;
    if (inR && beforeFajr) night = h.d;
    if (afterMaghrib) { const hn = hijri(now + 864e5); if (hn.m === 9) night = hn.d; }
    let daysTo = 0;
    if (!inR) { for (let i = 1; i < 400; i++) { const x = hijri(now + i * 864e5); if (x.m === 9 && x.d === 1) { daysTo = i; break; } } }
    const ry = inR ? h.y : (h.m > 9 ? h.y + 1 : h.y);
    return { h, inR, day: inR ? h.d : 0, night, daysTo, ry, t, afterMaghrib, beforeFajr };
  }
  const yearData = (ry) => { const d = RD(); d[ry] = d[ry] || { fast: {}, plan: {}, nights: {} }; return d; };

  /* ---------- الخطة ---------- */
  function planDay(day) {
    const n = 604 * R.khatmas, per = n / 30;
    const a = Math.round((day - 1) * per) + 1, b = Math.round(day * per);
    const pg = (x) => ((x - 1) % 604) + 1;
    return [a, b, pg(a), pg(b), Math.ceil(a / 604)];
  }

  const DEEDS = [
    ['qiyam', 'moon-star', 'قيام الليل', 'صلاة التراويح أو التهجّد ولو ركعتين'],
    ['quran', 'book-open', 'قراءة القرآن', 'جزء أو ما تيسّر بتدبّر'],
    ['dua', 'hand-heart', 'الدعاء', '«اللهم إنك عفوّ تحب العفو فاعفُ عني»'],
    ['istighfar', 'circle-dot', 'الاستغفار والذكر', 'مئة استغفار وتسبيح وتهليل'],
    ['sadaqa', 'gift', 'الصدقة', 'ولو بالقليل، فهي في هذه الليالي مضاعفة'],
    ['family', 'users', 'إيقاظ الأهل', 'كان النبي ﷺ يوقظ أهله في العشر']
  ];
  const DUAS = [
    ['دعاء الإفطار', 'ذهبَ الظمأُ، وابتلّتِ العروقُ، وثبتَ الأجرُ إن شاء الله', 'رواه أبو داود'],
    ['دعاء ليلة القدر', 'اللهمّ إنك عفوٌّ تحبّ العفوَ فاعفُ عنّي', 'رواه الترمذي'],
    ['عند رؤية الهلال', 'اللهمّ أهِلَّه علينا باليُمنِ والإيمان، والسلامةِ والإسلام، ربّي وربّك الله', 'رواه الترمذي'],
    ['للصائم إذا شُتم', 'إنّي صائم، إنّي صائم', 'متفق عليه'],
    ['من الدعاء الجامع', 'ربّنا آتنا في الدنيا حسنةً وفي الآخرة حسنةً وقِنا عذابَ النار', 'البقرة ٢٠١']
  ];

  /* ---------- العرض ---------- */
  function render() {
    if (!A()) { $('#ramadanRoot').innerHTML = '<p>جارٍ التحميل…</p>'; return; }
    const st = state(), api = A(), d = yearData(st.ry)[st.ry];
    const imsakTs = st.t.ts.fajr - R.imsak * 60000;
    const monthName = (h) => { try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { timeZone: api.P.tz, day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(Date.now() + (R.adj || 0) * 864e5)); } catch { return ''; } };
    const fasted = Object.keys(d.fast).length, planned = Object.keys(d.plan).length;
    const nightsDone = Object.values(d.nights).filter((x) => x && x.qiyam).length;
    let hero;
    if (st.inR) {
      hero = `<div class="rm-k">رمضان ${AR(st.ry)} هـ</div><div class="rm-day">اليوم ${AR(st.day)} من رمضان</div>
        <div class="rm-cd-l" id="rmCdL"></div><div class="rm-cd" id="rmCd"></div>`;
    } else {
      hero = `<div class="rm-k">${monthName()}</div><div class="rm-day">بقي ${AR(st.daysTo)} يوماً على رمضان</div>
        <div class="rm-cd-l">بلّغنا الله وإياك رمضان. يمكنك من الآن تجهيز خطة الختمة وضبط التنبيهات.</div>`;
    }
    $('#ramadanRoot').innerHTML = `
      <div class="rm-hero"><div class="rm-lantern">${ic('lamp')}</div><div class="rm-main">${hero}</div>
        <div class="rm-times">
          <div><span>الإمساك</span><b>${api.fmt(st.t.hours.fajr - R.imsak / 60)}</b></div>
          <div><span>الفجر</span><b>${api.fmt(st.t.hours.fajr)}</b></div>
          <div class="ift"><span>الإفطار (المغرب)</span><b>${api.fmt(st.t.hours.maghrib)}</b></div>
          <div class="sm">${api.P.city} · مدة الصيام ${api.dur(st.t.ts.maghrib - imsakTs)}</div>
        </div></div>

      <div class="rm-grid">
        <div class="pr-card rm-fast">
          <h3>${ic('calendar')} أيام الصيام <small>${AR(fasted)} من ٣٠</small></h3>
          <div class="rm-days">${Array.from({ length: 30 }, (_, i) => { const n = i + 1, can = st.inR && n <= st.day; return `<button class="${d.fast[n] ? 'on' : ''} ${st.inR && n === st.day ? 'td' : ''}" data-fast="${n}" ${can ? '' : 'disabled'}>${AR(n)}</button>`; }).join('')}</div>
          <p class="hint">${st.inR ? 'اضغط على اليوم لتعليمه صياماً.' : 'يُفتح تعليم الأيام مع دخول رمضان.'}</p>
        </div>
        <div class="pr-card rm-duas">
          <h3>${ic('hand-heart')} أدعية رمضان</h3>
          ${DUAS.map(([t, x, src]) => `<div class="rm-dua"><div class="t">${t}</div><div class="x">${x}</div><div class="s">${src}</div></div>`).join('')}
        </div>
      </div>

      <div class="pr-card rm-plan">
        <h3>${ic('book-open')} خطة الختمة في رمضان <small>${AR(planned)} من ٣٠ يوماً</small>
          <div class="seg" id="rmKh">${[1, 2, 3].map((k) => `<button data-v="${k}" class="${R.khatmas === k ? 'on' : ''}">${k === 1 ? 'ختمة واحدة' : k === 2 ? 'ختمتان' : 'ثلاث ختمات'}</button>`).join('')}</div></h3>
        <div class="rm-plan-s">كل يوم <b>${AR(Math.round(604 * R.khatmas / 30))}</b> صفحة تقريباً — أي <b>${AR(Math.ceil(604 * R.khatmas / 30 / 5))}</b> صفحات بعد كل صلاة.</div>
        <div class="rm-plan-g">${Array.from({ length: 30 }, (_, i) => { const n = i + 1, [, , pa, pb, k] = planDay(n); return `<div class="rp ${d.plan[n] ? 'on' : ''} ${st.inR && n === st.day ? 'td' : ''}">
            <button class="rp-c" data-plan="${n}" title="تم">${ic('check')}</button>
            <div class="rp-t"><div class="rp-d">اليوم ${AR(n)}${R.khatmas > 1 ? ` <i>· الختمة ${AR(k)}</i>` : ''}</div><div class="rp-p">الصفحات ${AR(pa)} – ${AR(pb)}</div></div>
            <button class="rp-go" data-go="${pa}">${ic('arrow-left')}</button></div>`; }).join('')}</div>
      </div>

      <div class="pr-card rm-ten">
        <h3>${ic('moon-star')} العشر الأواخر <small>قمت ${AR(nightsDone)} من ١٠ ليالٍ</small></h3>
        <p class="rm-ten-i">«كان رسول الله ﷺ إذا دخل العشر شدّ مئزره، وأحيا ليله، وأيقظ أهله» — متفق عليه. وليلة القدر خير من ألف شهر، وتُلتمس في الليالي الوترية.
          ${st.night && st.night >= 21 ? `<b class="now">الليلة هي الليلة ${AR(st.night)}${st.night % 2 ? ' — ليلة وترية' : ''}</b>` : ''}</p>
        <div class="rm-nights">${Array.from({ length: 10 }, (_, i) => { const n = 21 + i, x = d.nights[n] || {}, c = DEEDS.filter((q) => x[q[0]]).length; return `<button class="nt ${n % 2 ? 'odd' : ''} ${st.night === n ? 'now' : ''} ${sel === n ? 'sel' : ''}" data-night="${n}">
          <span class="nt-n">${AR(n)}</span><span class="nt-l">${n % 2 ? 'وترية' : 'ليلة'}</span><span class="nt-c">${AR(c)}/${AR(DEEDS.length)}</span></button>`; }).join('')}</div>
        <div class="rm-deeds" id="rmDeeds"></div>
      </div>

      <div class="pr-card">
        <h3>${ic('bell')} تنبيهات رمضان</h3>
        <div class="pr-row"><span>الإمساك قبل الفجر بـ</span><select id="rmImsak">${[0, 5, 10, 15, 20].map((v) => `<option value="${v}" ${R.imsak === v ? 'selected' : ''}>${v ? AR(v) + ' دقائق' : 'عند الفجر'}</option>`).join('')}</select></div>
        <div class="pr-row"><span>تنبيه السحور قبل الإمساك</span><select id="rmSuhoor">${[0, 30, 45, 60, 90].map((v) => `<option value="${v}" ${R.suhoor === v ? 'selected' : ''}>${v ? AR(v) + ' دقيقة' : 'بدون'}</option>`).join('')}</select></div>
        <div class="pr-row"><span>تنبيه الإفطار مع دعائه</span><div class="seg" id="rmIft"><button data-v="1" class="${R.iftarAlert ? 'on' : ''}">مفعّل</button><button data-v="0" class="${!R.iftarAlert ? 'on' : ''}">متوقف</button></div></div>
        <div class="pr-row"><span>تذكير قيام الليل</span><div class="seg" id="rmQ"><button data-v="off" class="${R.qiyam === 'off' ? 'on' : ''}">بدون</button><button data-v="third" class="${R.qiyam === 'third' ? 'on' : ''}">الثلث الأخير (${api.fmt(lastThird().h)})</button><button data-v="time" class="${R.qiyam === 'time' ? 'on' : ''}">وقت أختاره</button></div></div>
        <div class="pr-row ${R.qiyam === 'time' ? '' : 'hidden'}" id="rmQtRow"><span>وقت التذكير</span><input type="time" id="rmQt" value="${R.qiyamAt}"></div>
        <div class="pr-row"><span>تعديل التاريخ الهجري (إن اختلفت رؤية الهلال في بلدك)</span><div class="seg" id="rmAdj">${[-1, 0, 1].map((v) => `<button data-v="${v}" class="${R.adj === v ? 'on' : ''}">${v === 0 ? 'كما هو' : v > 0 ? 'يوم زيادة' : 'يوم نقصان'}</button>`).join('')}</div></div>
        <p class="hint">تنبيهات رمضان تعمل خلال شهر رمضان فقط، وما دام البرنامج مفتوحاً. تذكير القيام يعمل كل ليلة من رمضان.</p>
      </div>`;
    drawDeeds(); live();
  }
  let sel = null;
  function drawDeeds() {
    const st = state(), d = yearData(st.ry)[st.ry];
    const n = sel || (st.night && st.night >= 21 ? st.night : 21);
    const x = d.nights[n] || {};
    $('#rmDeeds').innerHTML = `<div class="dd-h">أعمال الليلة ${AR(n)} ${n % 2 ? '<span class="odd">وترية</span>' : ''}<small>تبدأ بعد مغرب يوم ${AR(n - 1)} رمضان</small></div>
      <div class="dd-g">${DEEDS.map(([k, icn, t, s]) => `<button class="dd ${x[k] ? 'on' : ''}" data-deed="${k}" data-n="${n}"><span class="dd-i">${ic(x[k] ? 'check' : icn)}</span><span><b>${t}</b><small>${s}</small></span></button>`).join('')}</div>`;
  }
  function lastThird() {
    const t = A().today(0), t2 = A().today(1);
    const ms = t.ts.maghrib + (t2.ts.fajr - t.ts.maghrib) * 2 / 3;
    const night = t2.hours.fajr + 24 - t.hours.maghrib;
    return { ts: ms, h: t.hours.maghrib + night * 2 / 3 };
  }
  function live() {
    const el = $('#rmCd'); if (!el) return;
    const st = state(), imsakTs = st.t.ts.fajr - R.imsak * 60000, now = Date.now();
    if (now < imsakTs) { $('#rmCdL').textContent = 'بقي على الإمساك'; el.textContent = A().dur(imsakTs - now, true); }
    else if (now < st.t.ts.maghrib) { $('#rmCdL').textContent = 'بقي على الإفطار'; el.textContent = A().dur(st.t.ts.maghrib - now, true); }
    else { const t2 = A().today(1), im2 = t2.ts.fajr - R.imsak * 60000; $('#rmCdL').textContent = 'تقبّل الله صيامك — بقي على إمساك الغد'; el.textContent = A().dur(im2 - now, true); }
  }

  /* ---------- التنبيهات ---------- */
  const fired = new Set();
  function tick() {
    if (!A()) return;
    if (window.IS_MOBILE) { if ($('#view-ramadan').classList.contains('active')) live(); return; }
    const st = state(), now = Date.now(), key = A().dayKey();
    const fire = (k, ts, title, body, sound) => {
      if (now >= ts && now - ts < 120000 && !fired.has(key + k)) {
        fired.add(key + k); A().notify(title, body); toast(title); if (sound) A().chime();
        return true;
      }
      return false;
    };
    if (st.inR) {
      const imsakTs = st.t.ts.fajr - R.imsak * 60000;
      if (R.suhoor) fire('suhoor', imsakTs - R.suhoor * 60000, `بقي ${AR(R.suhoor)} دقيقة على الإمساك`, 'تسحّروا فإن في السحور بركة', true);
      if (R.imsak) fire('imsak', imsakTs, 'حان وقت الإمساك', `الفجر بعد ${AR(R.imsak)} دقائق`, true);
      if (R.iftarAlert) fire('iftar', st.t.ts.maghrib + 3000, 'حان وقت الإفطار، تقبّل الله صيامك', 'ذهب الظمأ، وابتلّت العروق، وثبت الأجر إن شاء الله', false);
    }
    if (st.night) {
      let qts = null;
      if (R.qiyam === 'third') qts = lastThird().ts;
      if (R.qiyam === 'time') {
        const [hh, mm] = (R.qiyamAt || '03:00').split(':').map(Number);
        const t = A().today(0), base = t.ts.fajr - t.hours.fajr * 3600e3; // منتصف ليل اليوم بتوقيت المدينة
        qts = base + (hh + mm / 60) * 3600e3;
      }
      if (qts) fire('qiyam' + Math.round(qts / 6e4), qts, 'تذكير بقيام الليل', st.night >= 21 ? `الليلة ${AR(st.night)} من العشر الأواخر` : 'ينزل ربنا إلى السماء الدنيا حين يبقى ثلث الليل الآخر', true);
    }
    if ($('#view-ramadan').classList.contains('active')) live();
  }

  /* ---------- الأحداث ---------- */
  $('#ramadanRoot').addEventListener('click', (e) => {
    const st = state(), all = yearData(st.ry), d = all[st.ry];
    const t = (sel_, fn) => { const b = e.target.closest(sel_); if (b) { fn(b); return true; } return false; };
    if (t('[data-fast]', (b) => { const n = b.dataset.fast; if (d.fast[n]) delete d.fast[n]; else d.fast[n] = Date.now(); saveRD(all); keep(render); })) return;
    if (t('[data-plan]', (b) => { const n = b.dataset.plan; if (d.plan[n]) delete d.plan[n]; else d.plan[n] = Date.now(); saveRD(all); keep(render); if (Object.keys(d.plan).length === 30) toast('أتممت خطة ختمة رمضان، تقبّل الله منك'); })) return;
    if (t('[data-go]', (b) => { setPage(+b.dataset.go); showView('mushaf'); })) return;
    if (t('[data-night]', (b) => { sel = +b.dataset.night; keep(render); })) return;
    if (t('[data-deed]', (b) => { const n = b.dataset.n, k = b.dataset.deed; d.nights[n] = d.nights[n] || {}; if (d.nights[n][k]) delete d.nights[n][k]; else d.nights[n][k] = 1; saveRD(all); sel = +n; keep(render); })) return;
    const seg = e.target.closest('.seg [data-v]');
    if (seg) {
      const id = seg.parentElement.id, v = seg.dataset.v;
      if (id === 'rmKh') R.khatmas = +v;
      if (id === 'rmIft') R.iftarAlert = +v;
      if (id === 'rmQ') R.qiyam = v;
      if (id === 'rmAdj') R.adj = +v;
      saveCfg(); keep(render);
    }
  });
  $('#ramadanRoot').addEventListener('change', (e) => {
    if (e.target.id === 'rmImsak') R.imsak = +e.target.value;
    if (e.target.id === 'rmSuhoor') R.suhoor = +e.target.value;
    if (e.target.id === 'rmQt') R.qiyamAt = e.target.value;
    saveCfg(); keep(render);
  });
  const keep = (fn) => { const v = $('#view-ramadan'), y = v.scrollTop; fn(); v.scrollTop = y; };
  document.addEventListener('viewshown', (e) => { if (e.detail === 'ramadan') render(); });
  setInterval(tick, 1000);

  window.ramadanInfo = () => { if (!A()) return null; const st = state(); return { inR: st.inR, day: st.day, daysTo: st.daysTo, iftar: A().fmt(st.t.hours.maghrib), left: Date.now() < st.t.ts.maghrib ? A().dur(st.t.ts.maghrib - Date.now()) : '' }; };
  window.ramadanStats = () => {
    const all = RD(); let fast = 0, plan = 0, ten = 0, odd = 0, full30 = 0;
    for (const y in all) {
      const d = all[y]; const f = Object.keys(d.fast || {}).length; fast += f; if (f >= 29) full30++;
      if (Object.keys(d.plan || {}).length >= 30) plan++;
      let t = 0, o = 0; for (let n = 21; n <= 30; n++) if (d.nights && d.nights[n] && d.nights[n].qiyam) { t++; if (n % 2) o++; }
      ten = Math.max(ten, t); odd = Math.max(odd, o);
    }
    return { fast, plan, ten, odd, full30 };
  };
})();
