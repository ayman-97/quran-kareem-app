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
  let sx = 0, sy = 0, st = 0;
  const stage = $('#pageStage');
  stage.addEventListener('touchstart', (e) => { if (e.touches.length !== 1) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    const sel = window.getSelection && String(window.getSelection());
    if (sel || Date.now() - st > 700 || Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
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
      if (document.fullscreenElement || body.classList.contains('focus')) { $('#focusBtn') && $('#focusBtn').click(); return; }
      const cur = body.dataset.view || 'home';
      if (cur !== 'home') { showView('home'); return; }
      App.minimizeApp();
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
      await channels();
      const pend = await LN.getPending();
      if (pend.notifications.length) await LN.cancel({ notifications: pend.notifications.map((n) => ({ id: n.id })) });
      const Pc = api.P, now = Date.now(), list = [];
      const snd = Pc.sound === 'file' ? 'adhan' : Pc.sound === 'none' ? 'silent' : 'remind';
      const R = Object.assign({ imsak: 10, adj: 0, suhoor: 0, qiyam: 'off', qiyamAt: '03:00', iftarAlert: 1 }, store.get('ramadanCfg', {}));
      const mAt = store.get('muhasabaAt', '');
      const add = (id, ts, title, bodyT, ch, extra) => { if (ts > now + 5000) list.push({ id, title, body: bodyT, channelId: ch, schedule: { at: new Date(ts), allowWhileIdle: true }, smallIcon: 'ic_stat_notify', extra: extra || {} }); };
      for (let i = 0; i < 7; i++) {
        const t = api.today(i), base = t.ts.fajr - t.hours.fajr * 3600e3, D = i * 100 + 1000;
        PR.forEach((k, j) => {
          if (!Pc.alert[k]) return;
          const lbl = api.label(k) === 'الجمعة' && i === 0 ? 'الجمعة' : NAMES[k];
          add(D + j, t.ts[k], `حان الآن وقت صلاة ${lbl}`, k === 'fajr' ? 'الصلاة خير من النوم' : `حسب توقيت ${Pc.city}`, snd, { view: 'prayer' });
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
      else if (LN.checkExactNotificationSetting) { const x = await LN.checkExactNotificationSetting(); if (x.exact_alarm !== 'granted') msg = `<div class="m-perm">${ic('clock')}<span>ليصل الأذان في وقته بالضبط، فعّل «المنبّهات والتذكيرات» لهذا التطبيق.</span><button class="primary" id="permExact">تفعيل</button></div>`; }
    } catch {}
    box.innerHTML = msg;
    if ($('#permAsk')) $('#permAsk').onclick = async () => { await LN.requestPermissions(); exactNotice(); schedule(); };
    if ($('#permExact')) $('#permExact').onclick = async () => { await LN.changeExactNotificationSetting(); setTimeout(exactNotice, 1500); };
  }
  document.addEventListener('viewshown', (e) => { if (e.detail === 'prayer') setTimeout(exactNotice, 300); });
  if (native && LN) {
    LN.addListener('localNotificationActionPerformed', (a) => { const v = a.notification && a.notification.extra && a.notification.extra.view; if (v) showView(v); });
    // أول تشغيل: طلب إذن التنبيهات
    setTimeout(async () => {
      try { const p = await LN.checkPermissions(); if (p.display === 'prompt' || p.display === 'prompt-with-rationale') await LN.requestPermissions(); } catch {}
      schedule();
    }, 2500);
  }
  // إعادة الجدولة عند تغيير الإعدادات ذات الصلة
  const origSet = store.set;
  store.set = function (k, v) { origSet.call(store, k, v); if (k === 'prayer' || k === 'ramadanCfg' || k === 'muhasabaAt') schedule(); };
  // وكل يوم عند منتصف الليل تقريباً (ما دام التطبيق مفتوحاً)
  setInterval(schedule, 6 * 3600e3);
})();
