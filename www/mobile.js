'use strict';
/* طبقة الهاتف: شريط سفلي، درج السور، السحب لتقليب الصفحات، زر الرجوع، تنبيهات مجدولة */
(function () {
  const Cap = window.Capacitor, native = window.IS_NATIVE;
  const P = (n) => (Cap && Cap.Plugins ? Cap.Plugins[n] : null);
  const body = document.body;

  /* ---------- الشريط السفلي ---------- */
  const NAV = [['home', 'house', 'الرئيسية'], ['mushaf', 'book-open', 'المصحف'], ['audio', 'headphones', 'الاستماع'], ['adhkar', 'circle-dot', 'الأذكار'], ['prayer', 'clock', 'المواقيت']];
  const nav = document.createElement('nav');
  nav.className = 'bnav'; nav.id = 'bnav';
  nav.innerHTML = NAV.map(([v, i, t]) => `<button data-view="${v}">${ic(i)}<span>${t}</span></button>`).join('');
  document.body.appendChild(nav);
  nav.onclick = (e) => { const b = e.target.closest('[data-view]'); if (b) { closeDrawer(); showView(b.dataset.view); } };
  document.addEventListener('viewshown', (e) => {
    const v = e.detail;
    $$('#bnav button').forEach((b) => b.classList.toggle('on', b.dataset.view === v));
    body.dataset.view = v;
    closeDrawer();
    const sv = $('#view-' + v); if (sv) sv.scrollTop = 0;
  });

  /* القرّاء: تعبئة قائمة «استماع» بعد تحميل كل الملفات */
  const waitC = setInterval(() => { if (typeof C !== 'undefined' && C && C.ok && window.VERSE_RECITERS) { clearInterval(waitC); fillReciterSel(); } }, 200);

  /* ---------- درج السور في المصحف ---------- */
  const tb = $('#view-mushaf .toolbar .group');
  const dBtn = document.createElement('button');
  dBtn.className = 'ib m-drawer-btn'; dBtn.id = 'drawerBtn'; dBtn.title = 'السور والأجزاء';
  dBtn.innerHTML = ic('list');
  tb.insertBefore(dBtn, tb.firstChild);
  const shade = document.createElement('div'); shade.className = 'm-shade'; document.body.appendChild(shade);
  function openDrawer() { body.classList.add('drawer-open'); const on = $('#surahList .item.on'); if (on) on.scrollIntoView({ block: 'center' }); }
  function closeDrawer() { body.classList.remove('drawer-open'); }
  window.closeDrawer = closeDrawer;
  dBtn.onclick = () => (body.classList.contains('drawer-open') ? closeDrawer() : openDrawer());
  shade.onclick = closeDrawer;
  ['#surahList', '#juzList', '#marksList'].forEach((s) => $(s).addEventListener('click', (e) => { if (e.target.closest('.item,button')) setTimeout(closeDrawer, 120); }));

  /* ---------- السحب لتقليب الصفحات ---------- */
  let sx = 0, sy = 0, st = 0, sl = null;
  const stage = $('#pageStage');
  const qpg = () => { const q = $('#textPages .qpage'); return q && q.scrollWidth > q.clientWidth + 2 ? q : null; };
  stage.addEventListener('touchstart', (e) => { if (e.touches.length !== 1) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); const q = qpg(); sl = q ? q.scrollLeft : null; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    const sel = window.getSelection && String(window.getSelection());
    if (window.aySelecting || sel || Date.now() - st > 700 || Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
    const q = qpg(); if (q && sl !== null && Math.abs(q.scrollLeft - sl) > 4) return;   // كان تحريكاً للصفحة المكبّرة لا تقليباً
    if (dx > 0) stepNext(); else stepPrev();   // المصحف يُقلَّب من اليسار إلى اليمين
  }, { passive: true });

  /* ---------- البحث في الشريط العلوي ---------- */
  const top = $('.topbar'), qIn = $('#qSearch'), qBtn = $('#qSearchBtn');
  qIn.placeholder = 'ابحث في القرآن…';
  const origSearch = qBtn.onclick;
  qBtn.onclick = (e) => {
    if (!top.classList.contains('searching')) { top.classList.add('searching'); qIn.focus(); return; }
    if (!qIn.value.trim()) { top.classList.remove('searching'); qIn.blur(); return; }
    qIn.blur(); origSearch && origSearch(e);
  };
  qIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') qIn.blur(); });
  qIn.addEventListener('blur', () => setTimeout(() => { if (!qIn.value.trim()) top.classList.remove('searching'); }, 150));
  $('#brandHome') && ($('#brandHome').onclick = () => showView('home'));

  /* ---------- زر الرجوع في أندرويد ---------- */
  const App = P('App');
  if (native && App) {
    App.addListener('backButton', () => {
      const ov = $$('.overlay:not(.hidden)').pop();
      if (ov) { ov.classList.add('hidden'); if (ov.id === 'prOverlay' && window.stopAdhan) stopAdhan(); return; }
      if (!$('#ayahMenu')?.classList.contains('hidden') && $('#ayahMenu')) { $('#ayahMenu').classList.add('hidden'); return; }
      if (body.classList.contains('drawer-open')) { closeDrawer(); return; }
      if (top.classList.contains('searching')) { qIn.value = ''; top.classList.remove('searching'); return; }
      if (window.clearAyahSel && $('.sel-bar:not(.hidden)')) { window.clearAyahSel(); return; }
      if (document.fullscreenElement || body.classList.contains('focus')) { $('#focusExit') && $('#focusExit').click(); return; }
      const cur = body.dataset.view || 'home';
      if (cur !== 'home') { showView('home'); return; }
      App.minimizeApp();
    });
    // أيقونة التطبيق بلون البرنامج المختار: تُطبَّق عند الخروج من التطبيق (تغييرها والتطبيق ظاهر قد يغلقه في بعض الهواتف)
    App.addListener('pause', () => {
      const th = store.get('theme', 'green');
      if (PW && PW.setIcon && store.get('iconTheme', 'green') !== th) PW.setIcon({ theme: th }).then((r) => store.set('iconTheme', (r && r.theme) || th)).catch(() => {});
    });
    App.addListener('resume', () => { schedule(); if (window.renderHome && body.dataset.view === 'home') renderHome(); });
  }

  /* ---------- شريط الحالة وشاشة البداية ---------- */
  // إخفاء شريط الإشعارات (شريط الحالة) طوال استعمال التطبيق
  const hideBar = () => { try { const SB = P('StatusBar'); if (native && SB) { SB.setOverlaysWebView({ overlay: false }); SB.hide(); } } catch {} };
  hideBar();
  if (native && App) App.addListener('appStateChange', (s) => { if (s.isActive) setTimeout(hideBar, 200); });
  window.addEventListener('focus', () => setTimeout(hideBar, 200));
  setTimeout(() => { try { P('SplashScreen') && P('SplashScreen').hide(); } catch {} }, 400);

  /* ---------- إبقاء الشاشة مضاءة أثناء القراءة والاستماع ---------- */
  const KA = P('KeepAwake');
  let awake = false;
  function syncAwake() {
    const want = store.get('keepAwake', true) && (body.dataset.view === 'mushaf' || !$('#audio').paused);
    if (!KA || want === awake) return;
    awake = want; (want ? KA.keepAwake() : KA.allowSleep()).catch(() => {});
  }
  document.addEventListener('viewshown', syncAwake);
  $('#audio').addEventListener('play', syncAwake); $('#audio').addEventListener('pause', syncAwake);

  /* ---------- التنبيهات المجدولة (تعمل والتطبيق مغلق) ---------- */
  const LN = P('LocalNotifications');
  // إضافة Power (من التطبيق نفسه): تظهر في Capacitor.Plugins؛ registerPlugin غير موجود في هذا التطبيق لأنه بلا حزمة @capacitor/core
  const PW = native ? (P('Power') || (Cap && Cap.registerPlugin ? Cap.registerPlugin('Power') : null)) : null;
  // نسخة التطبيق: github (التحديث الذاتي) أو play (متجر Google Play: التحديث من المتجر)
  let STORE = '';
  if (PW) PW.status().then((r) => { STORE = r.store || ''; }).catch(() => {});
  window.appStore = () => STORE;
  const NAMES = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
  const PR = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  let chReady = false;
  async function channels() {
    if (chReady || !LN || !LN.createChannel) return;
    chReady = true;
    try {
      await LN.createChannel({ id: 'adhan', name: 'الأذان', description: 'الأذان عند دخول وقت الصلاة', importance: 5, sound: 'adhan.mp3', vibration: true, visibility: 1 });
      await LN.createChannel({ id: 'remind', name: 'التذكيرات', description: 'تذكير الصلاة والسحور والإفطار والقيام', importance: 4, vibration: true, visibility: 1 });
      await LN.createChannel({ id: 'silent', name: 'تنبيهات صامتة', description: 'إشعار بلا صوت', importance: 3, vibration: false, visibility: 1 });
      await LN.createChannel({ id: 'late', name: 'متابعة الصلاة في وقتها', description: 'تذكير بالصلاة إن لم تُسجَّل بعد الإقامة', importance: 4, vibration: true, visibility: 1 });
      if (LN.registerActionTypes) await LN.registerActionTypes({ types: [{ id: 'PRAYED', actions: [{ id: 'prayed', title: 'صلّيت ✓' }] }] });
    } catch (e) { chReady = false; }
  }
  function hijri(ms, adj) {
    try {
      const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: window.prayerAPI.P.tz, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date(ms + (adj || 0) * 864e5));
      const g = (t) => parseInt((parts.find((p) => p.type === t) || {}).value, 10);
      return { y: g('year'), m: g('month'), d: g('day') };
    } catch { return { m: 0, d: 0 }; }
  }
  let schedT = null;
  function schedule() { clearTimeout(schedT); schedT = setTimeout(doSchedule, 800); }
  window.mobileSchedule = schedule;
  async function doSchedule() {
    const api = window.prayerAPI;
    if (!native || !LN || !api) return;
    try {
      const perm = await LN.checkPermissions();
      if (perm.display !== 'granted') return;
      if (window.mobileTakePrayed) await window.mobileTakePrayed(true); // قبل الجدولة حتى لا تعود تذكيرات صلاة سُجّلت من الإشعار
      await channels();
      const pend = await LN.getPending();
      if (pend.notifications.length) await LN.cancel({ notifications: pend.notifications.map((n) => ({ id: n.id })) });
      const Pc = api.P, now = Date.now(), list = [];
      const snd = Pc.sound === 'file' ? 'adhan' : Pc.sound === 'none' ? 'silent' : 'remind';
      const R = Object.assign({ imsak: 10, adj: 0, suhoor: 0, qiyam: 'off', qiyamAt: '03:00', iftarAlert: 1 }, store.get('ramadanCfg', {}));
      const mAt = store.get('muhasabaAt', '');
      const add = (id, ts, title, bodyT, ch, extra, act) => { if (ts > now + 5000) list.push({ id, title, body: bodyT, channelId: ch, schedule: { at: new Date(ts), allowWhileIdle: true }, smallIcon: 'ic_stat_notify', extra: extra || {}, ...(act ? { actionTypeId: act } : {}) }); };
      const TRK = window.prTrack, tc = TRK ? TRK.cfg() : null, LOG = store.get('prayLog', {}), MSG = TRK ? TRK.msgs() : [];
      for (let i = 0; i < 20; i++) {
        const t = api.today(i), base = t.ts.fajr - t.hours.fajr * 3600e3, D = i * 100 + 1000;
        PR.forEach((k, j) => {
          if (!Pc.alert[k]) return;
          const lbl = api.label(k) === 'الجمعة' && i === 0 ? 'الجمعة' : NAMES[k];
          const day = api.dayKey(i), done = (LOG[day] || {})[k];
          const cx = [D + j]; for (let r = 0; r < 12; r++) cx.push(D + 40 + j * 10 + r); // تُلغى كلها عند «صلّيت» من الإشعار
          add(D + j, t.ts[k], `حان الآن وقت صلاة ${lbl}`, k === 'fajr' ? 'الصلاة خير من النوم' : `حسب توقيت ${Pc.city}`, snd, { view: 'prayer', pk: k, day, cx }, tc && tc.on && !done ? 'PRAYED' : null);
          // متابعة التأخير: تذكير متكرر بعد الإقامة حتى «صلّيت» أو الحدّ أو خروج الوقت (لثلاثة أيام، ويُجدَّد عند فتح التطبيق)
          if (tc && tc.on && !done && i < 3) {
            const st = t.ts[k] + TRK.iqOf(tc, k, t.ts[k]) * 60000, end = TRK.trEnd(t, k);
            for (let r = 0; r < tc.max; r++) {
              const ts = st + r * tc.every * 60000; if (ts >= end) break; if (tc.pause && ts < tc.pause) continue;
              add(D + 40 + j * 10 + r, ts, `تذكير: صلاة ${lbl}`, MSG[r % MSG.length](lbl), 'late', { view: 'prayer', pk: k, day, cx }, 'PRAYED');
            }
          }
          if (Pc.before) add(D + 10 + j, t.ts[k] - Pc.before * 60000, `بقي ${AR(Pc.before)} دقيقة على صلاة ${NAMES[k]}`, 'استعد للصلاة', 'remind', { view: 'prayer' });
        });
        const h = hijri(t.ts.dhuhr, R.adj);
        if (h.m === 9) {
          const imsakTs = t.ts.fajr - R.imsak * 60000;
          if (R.suhoor) add(D + 20, imsakTs - R.suhoor * 60000, `بقي ${AR(R.suhoor)} دقيقة على الإمساك`, 'تسحّروا فإن في السحور بركة', 'remind', { view: 'ramadan' });
          if (R.imsak) add(D + 21, imsakTs, 'حان وقت الإمساك', `الفجر بعد ${AR(R.imsak)} دقائق`, 'remind', { view: 'ramadan' });
          if (R.iftarAlert) add(D + 22, t.ts.maghrib + 3000, 'حان وقت الإفطار، تقبّل الله صيامك', 'ذهب الظمأ، وابتلّت العروق، وثبت الأجر إن شاء الله', 'remind', { view: 'ramadan' });
        }
        if (R.qiyam !== 'off') {
          let qts = null, nightDay = null;
          if (R.qiyam === 'third') { const t2 = api.today(i + 1); qts = t.ts.maghrib + (t2.ts.fajr - t.ts.maghrib) * 2 / 3; nightDay = t2.ts.dhuhr; }
          else { const [hh, mm] = (R.qiyamAt || '03:00').split(':').map(Number); qts = base + (hh + mm / 60) * 3600e3; nightDay = hh < 12 ? t.ts.dhuhr : api.today(i + 1).ts.dhuhr; }
          const hn = hijri(nightDay, R.adj);
          if (hn.m === 9) add(D + 23, qts, 'تذكير بقيام الليل', hn.d >= 21 ? `الليلة ${AR(hn.d)} من العشر الأواخر` : 'ينزل ربنا إلى السماء الدنيا حين يبقى ثلث الليل الآخر', 'remind', { view: 'ramadan' });
        }
        if (mAt) { const [hh, mm] = mAt.split(':').map(Number); add(D + 30, base + (hh + mm / 60) * 3600e3, 'حان وقت محاسبة النفس', 'دقيقة واحدة تراجع فيها يومك', 'remind', { view: 'growth' }); }
      }
      if (list.length) await LN.schedule({ notifications: list });
    } catch (e) { console.warn('schedule', e); }
  }
  async function exactNotice() {
    const box = $('#prExact'); if (!box || !LN) return;
    let msg = '';
    try {
      const p = await LN.checkPermissions();
      if (p.display !== 'granted') msg = `<div class="m-perm">${ic('bell-off')}<span>التنبيهات غير مسموح بها لهذا التطبيق.</span><button class="primary" id="permAsk">السماح</button></div>`;
      else if (LN.checkExactNotificationSetting && (await LN.checkExactNotificationSetting()).exact_alarm !== 'granted') msg = `<div class="m-perm">${ic('clock')}<span>ليصل الأذان في وقته بالضبط، فعّل «المنبّهات والتذكيرات» لهذا التطبيق.</span><button class="primary" id="permExact">تفعيل</button></div>`;
      else if (PW && !(await PW.status()).ignoring) msg = STORE === 'play'
        ? `<div class="m-perm">${ic('zap')}<span>نظام توفير البطارية قد يؤخّر الأذان أو يمنعه. افتح الإعدادات، واختر «كل التطبيقات» ثم «القرآن الكريم»، واجعله «غير مقيّد».</span><button class="primary" id="permBat">فتح الإعدادات</button></div>`
        : `<div class="m-perm">${ic('zap')}<span>نظام توفير البطارية قد يؤخّر الأذان أو يمنعه. اسمح للتطبيق بالعمل دون قيود البطارية ليصل الأذان في وقته.</span><button class="primary" id="permBat">السماح</button></div>`;
    } catch {}
    box.innerHTML = msg;
    if ($('#permAsk')) $('#permAsk').onclick = async () => { await LN.requestPermissions(); exactNotice(); schedule(); };
    if ($('#permExact')) $('#permExact').onclick = async () => { await LN.changeExactNotificationSetting(); setTimeout(exactNotice, 1500); };
    if ($('#permBat')) $('#permBat').onclick = async () => { try { await PW.request(); } catch {} setTimeout(() => { exactNotice(); schedule(); }, 2500); };
  }
  document.addEventListener('viewshown', (e) => { if (e.detail === 'prayer') setTimeout(exactNotice, 300); });
  if (native && LN) {
    LN.addListener('localNotificationActionPerformed', (a) => {
      const x = (a.notification && a.notification.extra) || {};
      if (a.actionId === 'prayed' && x.pk && window.markPrayed) {
        const v = window.markPrayed(x.pk, x.day);
        toast(v === 'o' ? 'تقبّل الله منك، صلّيتها في أول وقتها' : 'تقبّل الله منك');
        showView('prayer'); return;
      }
      if (x.view) showView(x.view);
    });
    // عند تسجيل الصلاة: إلغاء ما بقي من تذكيراتها وإزالة إشعاراتها الظاهرة
    window.prTrackHook = async (k, day) => {
      try {
        const api = window.prayerAPI; let i = -1; for (let d = 0; d < 3; d++) if (api.dayKey(d) === day) i = d;
        const j = PR.indexOf(k); if (j < 0) return;
        const ids = []; if (i >= 0) { const D = i * 100 + 1000; ids.push(D + j); for (let r = 0; r < 12; r++) ids.push(D + 40 + j * 10 + r); }
        if (ids.length) { await LN.cancel({ notifications: ids.map((id) => ({ id })) }).catch(() => {}); }
        const del = await LN.getDeliveredNotifications().catch(() => ({ notifications: [] }));
        const mine = (del.notifications || []).filter((n) => n.extra && n.extra.pk === k && n.extra.day === day);
        if (mine.length) await LN.removeDeliveredNotifications({ notifications: mine }).catch(() => {});
      } catch {}
    };
    // «صلّيت» من الإشعار دون فتح التطبيق: تُسجَّل هنا بوقت الضغط عند فتح التطبيق أو العودة إليه
    const PRN = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
    const dbgJ = (m) => { try { const a = (localStorage.getItem('k_prDbg') || '').split('\n').filter(Boolean).slice(-39), d = new Date(), z = (n) => String(n).padStart(2, '0'); a.push(`${z(d.getMonth() + 1)}-${z(d.getDate())} ${d.toTimeString().slice(0, 8)} [J] ${m}`); localStorage.setItem('k_prDbg', a.join('\n')); } catch {} };
    window.prDebug = async () => { let n = {}; try { n = await PW.prayedLog(); } catch (e) { n = { log: 'prayedLog error ' + ((e && e.message) || e) }; } return { native: n.log || '', q: n.q || '', js: localStorage.getItem('k_prDbg') || '', pending: localStorage.getItem('k_prPending') || '[]' }; };
    let taking = null;
    const takePrayed = (noSched) => taking || (taking = takeNow(noSched).finally(() => { taking = null; }));
    const takeNow = async (noSched) => {
      dbgJ('take start' + (noSched ? ' (schedule)' : ''));
      let pend = [];
      try { pend = JSON.parse(localStorage.getItem('k_prPending') || '[]'); } catch {}
      try { const r = await PW.takePrayed(); dbgJ('native items: ' + JSON.stringify(r && r.items)); pend = pend.concat((r && r.items) || []); } catch (e) { dbgJ('takePrayed error: ' + ((e && e.message) || e)); }
      if (pend.length) {
        localStorage.setItem('k_prPending', JSON.stringify(pend)); // تُحفظ أولاً حتى لا تضيع إن تعذّر التسجيل
        const rest = [], done = []; let why = '';
        for (const e of pend) {
          try {
            if (!e || !e.pk) continue;
            if (!window.markPrayed) throw new Error('لم يجهز قسم الصلاة');
            const v = window.markPrayed(e.pk, e.day, e.at); done.push(PRN[e.pk] || e.pk); dbgJ(`marked ${e.pk} ${e.day} → ${v}`);
          } catch (err) { rest.push(e); why = (err && err.message) || String(err); dbgJ('mark error: ' + why); }
        }
        localStorage.setItem('k_prPending', JSON.stringify(rest));
        if (done.length) {
          toast(`سُجّلت صلاة ${[...new Set(done)].join(' و')} ✓`);
          if (window.renderHome && document.body.dataset.view === 'home') renderHome();
          if (!noSched) schedule();
        }
        if (rest.length) { toast('تعذّر تسجيل الصلاة من الإشعار: ' + why); setTimeout(() => takePrayed(), 4000); }
      }
    };
    try { PW.addListener('prayed', () => { dbgJ('live event'); setTimeout(() => takePrayed(), 300); }); } catch (e) { dbgJ('addListener error ' + e); }
    window.mobileTakePrayed = takePrayed;
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { dbgJ('visible'); takePrayed(); } });
    dbgJ('app start');
    setTimeout(takePrayed, 1500);
    // أول تشغيل: طلب إذن التنبيهات
    setTimeout(async () => {
      try { const p = await LN.checkPermissions(); if (p.display === 'prompt' || p.display === 'prompt-with-rationale') await LN.requestPermissions(); } catch {}
      schedule();
    }, 2500);
  }

  /* ---------- ١) القبلة ببوصلة الهاتف ---------- */
  const HP = P('Haptics');
  let compassOn = false, lastHead = null, aligned = false, sawEvent = false;
  function onOrient(e) {
    let h = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
    else if (e.absolute && typeof e.alpha === 'number') h = 360 - e.alpha;
    if (h === null || isNaN(h)) return;
    sawEvent = true;
    const ang = (screen.orientation && screen.orientation.angle) || 0;
    h = (h + ang + 360) % 360;
    lastHead = lastHead === null ? h : lastHead + ((((h - lastHead) % 360) + 540) % 360 - 180) * 0.25;
    const head = (lastHead + 360) % 360;
    const dial = $('#prayerRoot .qb-dial'); if (!dial) return;
    dial.style.transform = `rotate(${-head}deg)`;
    const q = window.prayerAPI.qibla().bearing, diff = ((q - head + 540) % 360) - 180, ok = Math.abs(diff) < 4;
    const box = $('#qbLive');
    if (box) box.innerHTML = ok ? `<b class="ok">${ic('check')} أنت متجه إلى القبلة</b>` : `اتجاهك الآن ${AR(Math.round(head))}° — استدر ${diff > 0 ? 'يميناً' : 'يساراً'} ${AR(Math.round(Math.abs(diff)))}°`;
    $('#prayerRoot .qibla')?.classList.toggle('aligned', ok);
    if (ok && !aligned) { try { HP ? HP.impact({ style: 'HEAVY' }) : navigator.vibrate && navigator.vibrate(80); } catch {} }
    aligned = ok;
  }
  function startCompass() {
    if (compassOn) return; compassOn = true; sawEvent = false; lastHead = null;
    window.addEventListener('deviceorientationabsolute', onOrient, true);
    window.addEventListener('deviceorientation', onOrient, true);
    setTimeout(() => { if (!sawEvent && $('#qbLive')) $('#qbLive').textContent = 'لا توجد بوصلة في هذا الهاتف؛ استعمل الزاوية المكتوبة.'; }, 2500);
  }
  function stopCompass() { compassOn = false; window.removeEventListener('deviceorientationabsolute', onOrient, true); window.removeEventListener('deviceorientation', onOrient, true); }

  /* ---------- ٢) تحديد الموقع تلقائياً ---------- */
  const GEO = P('Geolocation');
  const km = (a, b, c, d) => { const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
  async function locate(silent) {
    if (!native || !GEO) return false;
    try {
      let p = await GEO.checkPermissions();
      if (p.location !== 'granted' && p.coarseLocation !== 'granted') { if (silent) return false; p = await GEO.requestPermissions({ permissions: ['coarseLocation', 'location'] }); if (p.location !== 'granted' && p.coarseLocation !== 'granted') { toast('لم يُسمح بالوصول إلى الموقع'); return false; } }
      const pos = await GEO.getCurrentPosition({ enableHighAccuracy: false, timeout: 20000, maximumAge: 15 * 60000 });
      const lat = +pos.coords.latitude.toFixed(4), lng = +pos.coords.longitude.toFixed(4);
      const api = window.prayerAPI, cur = api.P;
      store.set('locChecked', Date.now());
      if (silent && cur.lat && km(cur.lat, cur.lng, lat, lng) < 15) return false;
      let best = null; for (const c of api.cities) { const d = km(lat, lng, c[1], c[2]); if (!best || d < best.d) best = { c, d }; }
      let tz = 'Asia/Baghdad'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch {}
      const city = best && best.d < 30 ? best.c[0] : best && best.d < 150 ? `موقعي (قرب ${best.c[0]})` : 'موقعي الحالي';
      api.setLocation({ city, lat, lng, tz });
      toast(`ضُبطت المواقيت على ${city}`);
      return true;
    } catch (e) { if (!silent) toast('تعذّر تحديد الموقع، تأكد من تشغيل الموقع في الهاتف'); return false; }
  }
  function locBox() {
    const hero = $('#prayerRoot .pr-hero'); if (!hero || $('#prLocBox')) return;
    const d = document.createElement('div'); d.id = 'prLocBox'; d.className = 'm-loc';
    d.innerHTML = `<button class="primary" id="locNow">${ic('map')} حدّد موقعي تلقائياً</button>
      <label class="m-loc-auto"><input type="checkbox" id="locAuto"${store.get('autoLoc', false) ? ' checked' : ''}> حدّثه وحده إن سافرت</label>`;
    hero.after(d);
    $('#locNow').onclick = async () => { $('#locNow').disabled = true; $('#locNow').innerHTML = `${ic('map')} جارٍ تحديد الموقع…`; await locate(false); setTimeout(() => { const b = $('#locNow'); if (b) { b.disabled = false; b.innerHTML = `${ic('map')} حدّد موقعي تلقائياً`; } }, 300); };
    $('#locAuto').onchange = (e) => { store.set('autoLoc', e.target.checked); if (e.target.checked) locate(false); };
  }
  function qiblaLive() {
    const info = $('#prayerRoot .qb-info'); if (!info || $('#qbLive')) return;
    const d = document.createElement('div'); d.id = 'qbLive'; d.className = 'qb-live'; d.textContent = 'أمسك الهاتف أفقياً وابتعد عن المعادن…';
    info.insertBefore(d, info.firstChild);
  }
  function prayerExtras() { if (!native) return; locBox(); qiblaLive(); startCompass(); }
  document.addEventListener('viewshown', (e) => { if (e.detail === 'prayer') setTimeout(prayerExtras, 60); else stopCompass(); });
  // إعادة إضافة العناصر بعد أي إعادة رسم لصفحة المواقيت
  new MutationObserver(() => { if (body.dataset.view === 'prayer' && native) { locBox(); qiblaLive(); } }).observe($('#prayerRoot'), { childList: true });
  // التحديث التلقائي للموقع عند الفتح (مرة كل ٣ ساعات)
  if (native) setTimeout(() => { if (store.get('autoLoc', false) && Date.now() - store.get('locChecked', 0) > 3 * 3600e3) locate(true).then((ch) => { if (ch) schedule(); }); }, 4000);

  /* ---------- التحديث التلقائي من صفحة الإصدارات في GitHub ---------- */
  const REPO = 'ayman-97/quran-kareem-app';
  const FO = P('FileOpener');
  let curBuild = 0, curVer = '', latest = null, busy = false;
  if (native && App && App.getInfo) App.getInfo().then((i) => { curBuild = parseInt(i.build, 10) || 0; curVer = i.version || ''; }).catch(() => {});
  async function checkUpdate(manual) {
    try {
      const j = await window.mobileGetJson(`https://api.github.com/repos/${REPO}/releases/latest`);
      const num = parseInt(String(j.tag_name || '').split('.').pop(), 10) || 0;
      const asset = (j.assets || []).find((a) => /\.apk$/i.test(a.name));
      store.set('updChecked', Date.now());
      latest = asset && num > curBuild ? { num, ver: String(j.tag_name).replace(/^v/, ''), url: asset.browser_download_url, size: asset.size, notes: j.body || '' } : null;
      updStatus(latest ? `يتوفر إصدار جديد: ${latest.ver}` : 'لديك أحدث إصدار.');
      return latest;
    } catch (e) { if (manual) updStatus('تعذّر الاتصال بالإنترنت للتحقق من التحديثات.'); return null; }
  }
  function updStatus(t) { const el = $('#updSt'); if (el) el.textContent = t; const b = $('#updGo'); if (b) b.classList.toggle('hidden', !latest); if (b && latest) b.innerHTML = `${ic('download')} تحديث إلى ${latest.ver} (${AR(Math.round(latest.size / 1e6))} ميغابايت)`; }
  async function doUpdate() {
    if (!latest || busy || !FS()) return;
    busy = true;
    const bar = $('#updBar'); if (bar) bar.classList.remove('hidden');
    updStatus('جارٍ تنزيل التحديث…');
    let h = null;
    try {
      h = await FS().addListener('progress', (p) => { if (p.contentLength) { const i = $('#updBar i'); if (i) i.style.width = (p.bytes / p.contentLength * 100) + '%'; const d = $('#updDlg i'); if (d) d.style.width = (p.bytes / p.contentLength * 100) + '%'; } });
      const r = await FS().downloadFile({ url: latest.url, path: 'update.apk', directory: 'CACHE', progress: true });
      updStatus('اكتمل التنزيل، جارٍ فتح التثبيت…');
      await FO.open({ filePath: r.path || r.uri, contentType: 'application/vnd.android.package-archive' });
      updStatus('اضغط «تحديث» في نافذة التثبيت. إن طلب الهاتف السماح بالتثبيت من هذا التطبيق فوافق ثم ارجع واضغط «تحديث» مرة أخرى.');
    } catch (e) { updStatus('تعذّر التحديث: ' + ((e && e.message) || e)); }
    finally { busy = false; if (h && h.remove) h.remove(); }
  }
  const FS = () => P('Filesystem');
  function updDialog() {
    if (!latest || $('#updOverlay')) return;
    const o = document.createElement('div');
    o.className = 'overlay'; o.id = 'updOverlay';
    o.innerHTML = `<div class="dialog"><h2>يتوفر إصدار جديد</h2><p>الإصدار ${latest.ver} من تطبيق القرآن الكريم جاهز للتثبيت (${AR(Math.round(latest.size / 1e6))} ميغابايت).</p>
      <div class="upd-bar" id="updDlg"><i></i></div><p class="upd-st" id="updSt2"></p>
      <div class="row"><button class="primary" id="updNow">${ic('download')} تحديث الآن</button><button id="updLater">لاحقاً</button></div></div>`;
    document.body.appendChild(o);
    $('#updLater').onclick = () => o.remove();
    $('#updNow').onclick = async () => { $('#updNow').disabled = true; $('#updSt2').textContent = 'جارٍ التنزيل…'; await doUpdate(); $('#updSt2').textContent = $('#updSt') ? $('#updSt').textContent : 'اضغط «تحديث» في نافذة التثبيت.'; $('#updNow').disabled = false; };
  }
  /* ---------- تحديد عدة آيات بالضغط المستمر ثم السحب ---------- */
  (function ayahSelect() {
    const box = $('#textPages'); if (!box) return;
    let timer = null, sx = 0, sy = 0, on = false, eat = false, startK = null, endK = null, ord = [], startEl = null, moved = false;
    const keyAt = (cx, cy) => { const el = document.elementFromPoint(cx, cy); const ay = el && el.closest && el.closest('#textPages .ay'); return ay ? ay.dataset.s + ':' + ay.dataset.a : null; };
    const order = () => { const o = [], seen = new Set(); $$('#textPages .ay').forEach((e) => { const k = e.dataset.s + ':' + e.dataset.a; if (!seen.has(k)) { seen.add(k); o.push(k); } }); return o; };
    const range = () => { const i = ord.indexOf(startK), j = ord.indexOf(endK); return i < 0 || j < 0 ? [] : ord.slice(Math.min(i, j), Math.max(i, j) + 1); };
    const paint = () => { const set = new Set(range()); $$('#textPages .ay').forEach((e) => e.classList.toggle('sel', set.has(e.dataset.s + ':' + e.dataset.a))); };
    const bar = document.createElement('div'); bar.className = 'sel-bar hidden'; document.body.appendChild(bar);
    const showBar = () => {
      const n = range().length; if (!n) return clear();
      bar.innerHTML = `<span class="sel-n">${n === 1 ? 'آية واحدة' : n === 2 ? 'آيتان' : AR(n) + (n <= 10 ? ' آيات' : ' آية')}</span><button data-sv class="primary">${ic('video')} فيديو</button><button data-sc>${ic('copy')} نسخ</button><button data-sx aria-label="إلغاء التحديد">${ic('x')}</button>`;
      bar.classList.remove('hidden');
    };
    function clear() { startK = endK = null; ord = []; $$('#textPages .ay.sel').forEach((e) => e.classList.remove('sel')); bar.classList.add('hidden'); }
    window.clearAyahSel = clear;
    box.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) { clearTimeout(timer); return; }
      const t = e.touches[0], k = keyAt(t.clientX, t.clientY); if (!k) return;
      startEl = document.elementFromPoint(t.clientX, t.clientY); moved = false;
      sx = t.clientX; sy = t.clientY; clearTimeout(timer);
      timer = setTimeout(() => {
        on = true; window.aySelecting = true; ord = order(); startK = endK = k; paint(); bar.classList.add('hidden');
        body.classList.add('ay-selecting');
        try { const Hp = P('Haptics'); Hp && Hp.impact({ style: 'MEDIUM' }); } catch {}
      }, 420);
    }, { passive: true });
    box.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (!on) { if (Math.hypot(t.clientX - sx, t.clientY - sy) > 10) clearTimeout(timer); return; }
      e.preventDefault();
      const k = keyAt(t.clientX, t.clientY); if (k && k !== endK && ord.includes(k)) { endK = k; moved = true; paint(); }
    }, { passive: false });
    const end = () => {
      clearTimeout(timer); if (!on) return;
      on = false; eat = true; body.classList.remove('ay-selecting');
      setTimeout(() => { eat = false; window.aySelecting = false; }, 450);
      // ضغط مستمر دون سحب: قائمة الآية. ومع السحب إلى آيات أخرى: شريط التحديد
      if (!moved || range().length === 1) { const el = startEl && startEl.closest('.ay'); clear(); if (el && el.isConnected && window.openAyahMenu) window.openAyahMenu(el, sx, sy); }
      else showBar();
    };
    box.addEventListener('touchend', end); box.addEventListener('touchcancel', end);
    box.addEventListener('contextmenu', (e) => e.preventDefault());
    box.addEventListener('click', (e) => {
      if (eat) { e.stopImmediatePropagation(); e.preventDefault(); return; }
      if (!bar.classList.contains('hidden')) { e.stopImmediatePropagation(); e.preventDefault(); clear(); }
    }, true);
    new MutationObserver(() => { if (!on && !bar.classList.contains('hidden') && !$('#textPages .ay.sel')) clear(); }).observe(box, { childList: true });
    bar.addEventListener('click', async (e) => {
      const r = range().map((k) => k.split(':').map(Number)); if (!r.length) return clear();
      if (e.target.closest('[data-sx]')) return clear();
      if (e.target.closest('[data-sv]')) { clear(); window.openAyahVideo(r[0][0], r[0][1], r); return; }
      if (e.target.closest('[data-sc]')) {
        try {
          const parts = []; for (const [s, a] of r) { const x = await window.getAyahText(s, a); parts.push(`${x.plain} ﴿${AR(a)}﴾`); }
          const f = r[0], l = r[r.length - 1], nm = (n) => C.surahs[n - 1].name;
          const txt = parts.join(' ') + `\n[${nm(f[0])} ${AR(f[1])}${r.length > 1 ? (l[0] === f[0] ? '–' + AR(l[1]) : ' – ' + nm(l[0]) + ' ' + AR(l[1])) : ''}]`;
          try { await navigator.clipboard.writeText(txt); } catch { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
          toast('نُسخت الآيات'); clear();
        } catch { toast('تعذّر نسخ الآيات الآن'); }
      }
    });
  })();

  /* ---------- ملء الشاشة: الصفحة وحدها دون أزرار ---------- */
  (function fullPage() {
    const fb = $('#focusBtn'), fx = $('#focusExit'); if (!fb || !fx) return;
    let hideT = null;
    fb.addEventListener('click', () => { setTimeout(() => toast('للخروج: زر الرجوع، أو المس طرف الصفحة'), 400); });
    $('#pageStage').addEventListener('click', (e) => {
      if (!body.classList.contains('focus') || e.target.closest('.ay') || window.aySelecting) return;
      fx.classList.add('peek'); clearTimeout(hideT); hideT = setTimeout(() => fx.classList.remove('peek'), 2500);
    });
  })();

  /* ---------- تنزيل صفحات المصحف (الخطوط والبيانات) للعمل دون إنترنت ---------- */
  let pgBusy = false;
  async function downloadPages(onProg) {
    if (pgBusy || !native || !FS() || !window.qpcFiles) return 1; pgBusy = true;
    const S = window.QPC_REMOTE, files = window.qpcFiles(); let done = 0, fail = 0;
    const exists = async (f) => { try { const r = await FS().stat({ path: `_qpc/${f}`, directory: 'DATA' }); return r.size > 0; } catch { return false; } };
    try { await FS().mkdir({ path: '_qpc', directory: 'DATA', recursive: true }); } catch {}
    const queue = files.slice();
    const worker = async () => {
      while (queue.length) {
        const f = queue.shift();
        if (!(await exists(f))) {
          let ok = false;
          for (const base of S) { try { await FS().downloadFile({ url: base + f, path: `_qpc/${f}`, directory: 'DATA', recursive: true }); ok = await exists(f); if (ok) break; } catch { try { await FS().deleteFile({ path: `_qpc/${f}`, directory: 'DATA' }); } catch {} } }
          if (!ok) fail++;
        }
        done++; onProg(done, files.length, fail);
      }
    };
    await Promise.all([worker(), worker(), worker(), worker(), worker(), worker()]);
    pgBusy = false;
    if (!fail) {
      localStorage.setItem('k_qpcLocal2', 'true'); localStorage.setItem('k_qpcLocal3', 'true');
      // حذف نسخة الخطوط القديمة (p{N}.woff2) بعد تنزيل المصحّحة
      for (let p = 1; p <= 604; p++) FS().deleteFile({ path: `_qpc/p${p}.woff2`, directory: 'DATA' }).catch(() => {});
    }
    return fail;
  }
  // بيانات الصفحات صُحّحت (كانت آيات تسقط عند حدود بعض الصفحات): تُستبدل الملفات المنزّلة وتبقى الخطوط
  if (native && localStorage.getItem('k_qpcLocal2') === 'true' && localStorage.getItem('k_qpcLocal3') !== 'true') {
    (async () => {
      for (let p = 1; p <= 604; p++) await FS().deleteFile({ path: `_qpc/${p}.json`, directory: 'DATA' }).catch(() => {});
      const go = () => downloadPages(() => {}).then((f) => { if (f) setTimeout(go, 60000); });
      if (navigator.onLine === false) window.addEventListener('online', go, { once: true }); else go();
    })();
  }
  document.addEventListener('viewshown', (e) => {
    if (e.detail !== 'settings' || !native) return;
    setTimeout(() => {
      if (STORE === 'play') {
        // نسخة المتجر: التحديثات من Google Play، فيُعرض رقم الإصدار فقط
        const root = $('#view-settings .settings') || $('#view-settings > div'); if (!root || $('#updSec')) return;
        const sec = document.createElement('div'); sec.className = 'set-sec'; sec.id = 'updSec';
        sec.innerHTML = `<h3>${ic('refresh-cw')} الإصدار</h3><div class="set-row"><div class="lb"><b>الإصدار الحالي</b><span>${curVer || '—'} — تصلك التحديثات من متجر Google Play</span></div></div>`;
        const first = root.querySelector('.set-sec'); root.insertBefore(sec, first ? first.nextSibling : null);
        return;
      }
      const row = $('#stMode') && $('#stMode').closest('.set-row'); if (!row || $('#pgDlRow')) return;
      const r = document.createElement('div'); r.className = 'set-row'; r.id = 'pgDlRow'; r.style.display = 'block';
      const local = localStorage.getItem('k_qpcLocal3') === 'true';
      r.innerHTML = `<div class="lb"><b>الصفحة الكاملة دون إنترنت</b><span>${local ? 'نُزّلت صفحات المصحف كلها، وتعمل دون إنترنت.' : 'تُحمَّل كل صفحة من الإنترنت أول مرة تفتحها. نزّلها كلها مرة واحدة (نحو ٥٣ ميغابايت) لتعمل دون إنترنت.'}</span></div>
        <div class="pg-dl"><button id="pgDlBtn"${local ? ' class="hidden"' : ''}>${ic('download')} تنزيل الصفحات</button><div class="upd-bar hidden" id="pgDlBar"><i></i></div><div class="upd-st" id="pgDlSt"></div></div>`;
      row.after(r);
      $('#pgDlBtn').onclick = async () => {
        if (navigator.onLine === false) { $('#pgDlSt').textContent = 'لا يوجد اتصال بالإنترنت. اتصل بالإنترنت ثم اضغط «تنزيل الصفحات»، وبعد اكتمال التنزيل تعمل الصفحات دون إنترنت.'; return; }
        $('#pgDlBtn').disabled = true; $('#pgDlBar').classList.remove('hidden');
        const fail = await downloadPages((d, n, f) => { $('#pgDlBar i').style.width = (d / n * 100) + '%'; $('#pgDlSt').textContent = `جارٍ التنزيل… ${AR(Math.round(d / n * 100))}٪${f ? ` (تعذّر ${AR(f)} ملفاً)` : ''}`; });
        $('#pgDlBtn').disabled = false;
        if (fail) $('#pgDlSt').textContent = `تعذّر تنزيل ${AR(fail)} ملفاً. تحقق من الإنترنت ثم اضغط «تنزيل الصفحات» مرة أخرى لإكمالها.`;
        else { $('#pgDlSt').textContent = 'اكتمل التنزيل، وعرض الصفحة كاملة يعمل الآن دون إنترنت.'; $('#pgDlBtn').classList.add('hidden'); toast('نُزّلت صفحات المصحف'); }
      };
    }, 80);
  });

  // قسم التحديثات في الإعدادات
  // بيانات الصفحات صُحّحت (كانت آيات تسقط عند حدود بعض الصفحات): تُستبدل الملفات المنزّلة وتبقى الخطوط
  if (native && localStorage.getItem('k_qpcLocal2') === 'true' && localStorage.getItem('k_qpcLocal3') !== 'true') {
    (async () => {
      for (let p = 1; p <= 604; p++) await FS().deleteFile({ path: `_qpc/${p}.json`, directory: 'DATA' }).catch(() => {});
      const go = () => downloadPages(() => {}).then((f) => { if (f) setTimeout(go, 60000); });
      if (navigator.onLine === false) window.addEventListener('online', go, { once: true }); else go();
    })();
  }
  document.addEventListener('viewshown', (e) => {
    if (e.detail !== 'settings' || !native) return;
    setTimeout(() => {
      const root = $('#view-settings .settings') || $('#view-settings > div'); if (!root || $('#updSec')) return;
      const sec = document.createElement('div');
      sec.className = 'set-sec'; sec.id = 'updSec';
      sec.innerHTML = `<h3>${ic('refresh-cw')} التحديثات</h3>
        <div class="set-row"><div class="lb"><b>الإصدار الحالي</b><span>${curVer || '—'}</span></div></div>
        <div class="set-row"><div class="lb"><b>التحديث التلقائي</b><span>يتحقق التطبيق من وجود إصدار جديد عند فتحه ويعرض عليك تثبيته</span></div><label class="sw"><input type="checkbox" id="updAuto"${store.get('autoUpdate', true) ? ' checked' : ''}><i></i></label></div>
        <div class="set-row" style="display:block"><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="updCheck">${ic('refresh-cw')} التحقق الآن</button><button class="primary hidden" id="updGo"></button></div>
          <div class="upd-bar hidden" id="updBar"><i></i></div><div class="upd-st" id="updSt">${latest ? 'يتوفر إصدار جديد: ' + latest.ver : ''}</div></div>`;
      const first = root.querySelector('.set-sec');
      root.insertBefore(sec, first ? first.nextSibling : null);
      $('#updAuto').onchange = (ev) => { store.set('autoUpdate', ev.target.checked); toast(ev.target.checked ? 'سيتحقق التطبيق من التحديثات تلقائياً' : 'أوقفت التحديث التلقائي'); };
      $('#updCheck').onclick = async () => { updStatus('جارٍ التحقق…'); await checkUpdate(true); };
      $('#updGo').onclick = doUpdate;
      updStatus($('#updSt').textContent);
    }, 50);
  });
  // التحقق التلقائي عند الفتح (مرة كل ٦ ساعات على الأكثر)
  if (native) setTimeout(async () => {
    if (STORE === 'play' || (PW && (await PW.status().catch(() => ({}))).store === 'play')) return;
    if (!store.get('autoUpdate', true) || Date.now() - store.get('updChecked', 0) < 6 * 3600e3) return;
    if (!curBuild && App && App.getInfo) { try { const i = await App.getInfo(); curBuild = parseInt(i.build, 10) || 0; curVer = i.version; } catch {} }
    if (await checkUpdate(false)) updDialog();
  }, 6000);

  // إعادة الجدولة عند تغيير الإعدادات ذات الصلة
  const origSet = store.set;
  store.set = function (k, v) { origSet.call(store, k, v); if (k === 'prayer' || k === 'ramadanCfg' || k === 'muhasabaAt') schedule(); };
  // وكل يوم عند منتصف الليل تقريباً (ما دام التطبيق مفتوحاً)
  setInterval(schedule, 6 * 3600e3);
})();
