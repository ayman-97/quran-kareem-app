'use strict';
/* مواقيت الصلاة والقبلة — حساب فلكي محلي بلا إنترنت */
(function () {
  const CITIES = [
    ['العراق', [
      ['بغداد', 33.3152, 44.3661], ['تكريت', 34.6071, 43.6782], ['سامراء', 34.1980, 43.8740], ['الموصل', 36.3400, 43.1300],
      ['البصرة', 30.5085, 47.7804], ['أربيل', 36.1900, 44.0100], ['كركوك', 35.4681, 44.3922], ['السليمانية', 35.5613, 45.4374],
      ['دهوك', 36.8670, 42.9880], ['النجف', 31.9960, 44.3140], ['كربلاء', 32.6160, 44.0240], ['الحلة', 32.4800, 44.4200],
      ['الرمادي', 33.4200, 43.3000], ['الفلوجة', 33.3500, 43.7800], ['بعقوبة', 33.7500, 44.6400], ['الكوت', 32.5100, 45.8200],
      ['الديوانية', 31.9900, 44.9300], ['السماوة', 31.3100, 45.2800], ['الناصرية', 31.0500, 46.2600], ['العمارة', 31.8400, 47.1400]
    ].map((c) => [...c, 'Asia/Baghdad'])],
    ['مدن أخرى', [
      ['مكة المكرمة', 21.4225, 39.8262, 'Asia/Riyadh'], ['المدينة المنورة', 24.4686, 39.6142, 'Asia/Riyadh'], ['الرياض', 24.7136, 46.6753, 'Asia/Riyadh'],
      ['الكويت', 29.3759, 47.9774, 'Asia/Kuwait'], ['عمّان', 31.9454, 35.9284, 'Asia/Amman'], ['دمشق', 33.5138, 36.2765, 'Asia/Damascus'],
      ['بيروت', 33.8938, 35.5018, 'Asia/Beirut'], ['القاهرة', 30.0444, 31.2357, 'Africa/Cairo'], ['دبي', 25.2048, 55.2708, 'Asia/Dubai'],
      ['الدوحة', 25.2854, 51.5310, 'Asia/Qatar'], ['المنامة', 26.2285, 50.5860, 'Asia/Bahrain'], ['مسقط', 23.5880, 58.3829, 'Asia/Muscat'],
      ['إسطنبول', 41.0082, 28.9784, 'Europe/Istanbul'], ['طهران', 35.6892, 51.3890, 'Asia/Tehran'], ['لندن', 51.5074, -0.1278, 'Europe/London']
    ]]
  ];
  const METHODS = {
    // ديوان الوقف السني العراقي: فجر ١٨° وعشاء ١٧°، مع دقائق تمكين بعد الزوال (٤٫٥) والعصر (٤) والمغرب (٣)
    // (طابقت جداوله المنشورة لبغداد ضمن دقيقة واحدة)
    iraqSunni: ['ديوان الوقف السني (العراق)', { fajr: 18, isha: 17, off: { dhuhr: 4.5, asr: 4, maghrib: 3, isha: -0.5 } }],
    mwl: ['رابطة العالم الإسلامي', { fajr: 18, isha: 17 }],
    egypt: ['الهيئة المصرية العامة للمساحة', { fajr: 19.5, isha: 17.5 }],
    makkah: ['أم القرى (مكة)', { fajr: 18.5, ishaMin: 90 }],
    karachi: ['جامعة العلوم الإسلامية بكراتشي', { fajr: 18, isha: 18 }],
    isna: ['أمريكا الشمالية (ISNA)', { fajr: 15, isha: 15 }],
    jafari: ['الجعفري (معهد قم)', { fajr: 16, isha: 14, maghrib: 4 }]
  };
  const NAMES = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
  const ORDER = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const KAABA = [21.4225, 39.8262];

  const DEF = { city: 'بغداد', lat: 33.3152, lng: 44.3661, tz: 'Asia/Baghdad', method: 'iraqSunni', asr: 1, h24: false, alert: { fajr: 1, dhuhr: 1, asr: 1, maghrib: 1, isha: 1 }, before: 0, sound: window.IS_MOBILE ? 'file' : 'chime', adj: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 } };
  let P = Object.assign({}, DEF, store.get('prayer', {}));
  P.alert = Object.assign({}, DEF.alert, P.alert); P.adj = Object.assign({}, DEF.adj, P.adj);
  // من كان في العراق على الطريقة الافتراضية القديمة يُنقل مرة واحدة إلى طريقة الوقف السني
  if (!P.migIQ) { if (P.tz === 'Asia/Baghdad' && (!P.method || P.method === 'mwl')) P.method = 'iraqSunni'; P.migIQ = 1; }
  const save = () => store.set('prayer', P);

  /* ---------- الحساب الفلكي ---------- */
  const rad = (d) => d * Math.PI / 180, deg = (r) => r * 180 / Math.PI;
  const sin = (d) => Math.sin(rad(d)), cos = (d) => Math.cos(rad(d)), tan = (d) => Math.tan(rad(d));
  const asin = (x) => deg(Math.asin(x)), acos = (x) => deg(Math.acos(x)), atan2 = (y, x) => deg(Math.atan2(y, x)), acot = (x) => deg(Math.atan(1 / x));
  const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
  function julian(y, m, d) { if (m <= 2) { y -= 1; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; }
  function sunPos(jd) {
    const D = jd - 2451545.0, g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360);
    const L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360), e = 23.439 - 0.00000036 * D;
    const RA = atan2(cos(e) * sin(L), cos(L)) / 15;
    return { decl: asin(sin(e) * sin(L)), eqt: q / 15 - fix(RA, 24) };
  }
  function tzOffset(tz, date) {
    try {
      const f = (z) => new Date(date.toLocaleString('en-US', { timeZone: z }));
      return (f(tz) - f('UTC')) / 36e5;
    } catch { return -date.getTimezoneOffset() / 60; }
  }
  function ymdIn(tz, date) {
    try {
      const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date).split('-').map(Number);
      return p;
    } catch { return [date.getFullYear(), date.getMonth() + 1, date.getDate()]; }
  }
  // يعيد أوقات يوم بتوقيت المدينة (ساعات عشرية) + الطوابع الزمنية المطلقة
  function compute(y, m, d) {
    const lat = P.lat, lng = P.lng, M = METHODS[P.method] ? METHODS[P.method][1] : METHODS.mwl[1];
    const jd = julian(y, m, d) - lng / (15 * 24);
    const mid = (t) => fix(12 - sunPos(jd + t).eqt, 24);
    const angleT = (ang, t, ccw) => {
      const s = sunPos(jd + t), noon = mid(t);
      const T = acos((-sin(ang) - sin(s.decl) * sin(lat)) / (cos(s.decl) * cos(lat))) / 15;
      return noon + (ccw ? -T : T);
    };
    const asrT = (f, t) => { const dcl = sunPos(jd + t).decl; return angleT(-acot(f + tan(Math.abs(lat - dcl))), t); };
    let g = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, maghrib: 18, isha: 18 };
    for (let it = 0; it < 2; it++) {
      const q = {}; for (const k in g) q[k] = g[k] / 24;
      g = {
        fajr: angleT(M.fajr, q.fajr, true), sunrise: angleT(0.833, q.sunrise, true), dhuhr: mid(q.dhuhr),
        asr: asrT(P.asr === 2 ? 2 : 1, q.asr), sunset: angleT(0.833, q.sunset),
        maghrib: M.maghrib ? angleT(M.maghrib, q.maghrib) : angleT(0.833, q.maghrib),
        isha: M.isha ? angleT(M.isha, q.isha) : 0
      };
    }
    if (M.ishaMin) g.isha = g.maghrib + M.ishaMin / 60;
    // خطوط العرض العالية: نسبة من الليل
    const night = 24 - (g.sunset - g.sunrise);
    if (isNaN(g.fajr) || g.sunrise - g.fajr > night * M.fajr / 60) g.fajr = g.sunrise - night * M.fajr / 60;
    if (!M.ishaMin && (isNaN(g.isha) || g.isha - g.sunset > night * M.isha / 60)) g.isha = g.sunset + night * M.isha / 60;
    const off = tzOffset(P.tz, new Date(Date.UTC(y, m - 1, d, 12)));
    const out = { hours: {}, ts: {} };
    for (const k of ORDER) {
      let h = g[k] + off - lng / 15 + ((P.adj[k] || 0) + ((M.off && M.off[k]) || 0)) / 60;
      out.hours[k] = h;
      out.ts[k] = Date.UTC(y, m - 1, d) + Math.round((h - off) * 3600) * 1000;
    }
    return out;
  }
  function today(shift) {
    const base = new Date(Date.now() + (shift || 0) * 864e5);
    const [y, m, d] = ymdIn(P.tz, base);
    return Object.assign(compute(y, m, d), { y, m, d });
  }
  function next() {
    const now = Date.now(), t = today(0);
    for (const k of PRAYERS) if (t.ts[k] > now) return { k, ts: t.ts[k], t };
    const t2 = today(1);
    return { k: 'fajr', ts: t2.ts.fajr, t: t2, tomorrow: true };
  }
  function current() {
    const now = Date.now(), t = today(0);
    let c = null;
    for (const k of ORDER) if (t.ts[k] <= now) c = k;
    return c === 'sunrise' ? null : c;
  }
  const isFriday = () => { try { return new Intl.DateTimeFormat('en-US', { timeZone: P.tz, weekday: 'short' }).format(new Date()) === 'Fri'; } catch { return new Date().getDay() === 5; } };
  const label = (k) => (k === 'dhuhr' && isFriday() ? 'الجمعة' : NAMES[k]);

  function fmt(h) {
    h = fix(h, 24);
    let H = Math.floor(h), Mi = Math.round((h - H) * 60);
    if (Mi === 60) { Mi = 0; H = (H + 1) % 24; }
    if (P.h24) return AR(String(H).padStart(2, '0')) + ':' + AR(String(Mi).padStart(2, '0'));
    const ap = H < 12 ? 'ص' : 'م'; const h12 = H % 12 || 12;
    return AR(h12) + ':' + AR(String(Mi).padStart(2, '0')) + ' ' + ap;
  }
  function dur(ms, withSec) {
    const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
    if (withSec) return AR(String(h)) + ':' + AR(String(m).padStart(2, '0')) + ':' + AR(String(ss).padStart(2, '0'));
    if (h) return `${AR(h)} س ${AR(m)} د`;
    return `${AR(m || 1)} دقيقة`;
  }

  const dayKey = (shift) => { const [y, m, d] = ymdIn(P.tz, new Date(Date.now() + (shift || 0) * 864e5)); return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; };
  const logToday = () => store.get('prayLog', {})[dayKey()] || {};

  /* ---------- متابعة تأخير الصلاة ----------
     بعد الأذان بمدة الإقامة، إن لم يُضغط «صلّيت» يتكرر التذكير كل بضع دقائق حتى حدّ معيّن أو خروج الوقت */
  const TR_DEF = { on: true, iq: { fajr: 25, dhuhr: 20, asr: 20, maghrib: 10, isha: 20 }, every: 5, max: 6, jumOn: false, jum: 45, pause: 0 };
  const trCfg = () => { const c = Object.assign({}, TR_DEF, store.get('prTrack', {})); c.iq = Object.assign({}, TR_DEF.iq, c.iq || {}); return c; };
  const trSave = (c) => { store.set('prTrack', c); if (window.mobileSchedule) window.mobileSchedule(); };
  const isFri = (ts) => { try { return new Intl.DateTimeFormat('en', { timeZone: P.tz, weekday: 'short' }).format(new Date(ts)) === 'Fri'; } catch { return false; } };
  const iqOf = (c, k, ts) => (k === 'dhuhr' && c.jumOn && isFri(ts) ? c.jum : c.iq[k]);
  // نهاية التذكير: خروج الوقت (الشروق للفجر، والصلاة التالية لغيره)
  const trEnd = (t, k) => (k === 'fajr' ? t.ts.sunrise : k === 'isha' ? Infinity : t.ts[PRAYERS[PRAYERS.indexOf(k) + 1]]);
  const dayOff = (day) => { for (let i = -2; i <= 2; i++) if (dayKey(i) === day) return i; return null; };
  const TR_MSG = () => {
    const v = window.QT && window.QT.getSync(4, 103);
    return [
      (n) => `لم تُسجَّل صلاة ${n} بعد. قم فصلِّ، تقبّل الله منك.`,
      () => 'سُئل النبي ﷺ: أيّ العمل أحبّ إلى الله؟ قال: «الصلاة على وقتها» — رواه البخاري (٥٢٧)',
      (n) => `ما زال وقت ${n} قائماً، فبادر إليها قبل أن يضيق.`,
      ...(v ? [() => `﴿${v.t.split('\u06DA').pop().trim()}﴾ [النساء: ١٠٣]`] : []),
      () => 'إن كنت صلّيت فاضغط «صلّيت» ليتوقف التذكير.'
    ];
  };
  function markPrayed(k, day, at) { // at: وقت الضغط على «صلّيت» إن سُجّلت من الإشعار
    const L = store.get('prayLog', {}); day = day || dayKey(); L[day] = L[day] || {};
    if (L[day][k]) return L[day][k];
    let v = 1; const off = dayOff(day);
    if (off !== null) { const t = today(off), c = trCfg(); v = (at || Date.now()) < t.ts[k] + iqOf(c, k, t.ts[k]) * 60000 ? 'o' : 'l'; }
    L[day][k] = v; store.set('prayLog', L);
    if (window.prTrackHook) window.prTrackHook(k, day);
    if ($('#view-prayer').classList.contains('active')) { drawTimes(); drawLog(); }
    window.checkBadges && checkBadges();
    return v;
  }
  function unmarkPrayed(k, day) {
    const L = store.get('prayLog', {}); day = day || dayKey();
    if (L[day]) { delete L[day][k]; store.set('prayLog', L); }
    if (window.mobileSchedule) window.mobileSchedule();
  }
  window.markPrayed = markPrayed;
  window.prTrack = { cfg: trCfg, iqOf, trEnd, msgs: TR_MSG, active: (c) => c.on && !(c.pause && Date.now() < c.pause) };
  function drawLog() {
    const box = $('#prLog'); if (!box) return;
    const L = store.get('prayLog', {}), days = new Intl.DateTimeFormat('ar', { weekday: 'short' });
    let h = '<div class="pl-grid">';
    for (let i = 13; i >= 0; i--) {
      const k = dayKey(-i), n = Object.keys(L[k] || {}).length, o = Object.values(L[k] || {}).filter((v) => v === 'o').length;
      h += `<div class="pl-d ${n === 5 ? 'full' : n ? 'part' : ''}" title="صلّيت ${AR(n)} من ٥، منها ${AR(o)} في أول وقتها"><span>${days.format(new Date(Date.now() - i * 864e5))}</span><b>${AR(n)}</b>${o ? `<i class="pl-o">${AR(o)}${ic('clock')}</i>` : ''}</div>`;
    }
    let wn = 0, wo = 0; for (let i = 0; i < 7; i++) { const d = L[dayKey(-i)] || {}; wn += Object.keys(d).length; wo += Object.values(d).filter((v) => v === 'o').length; }
    let run = 0; for (let i = 0; i < 400; i++) { const n = Object.keys(L[dayKey(-i)] || {}).length; if (n === 5) run++; else if (i > 0 || n) break; }
    box.innerHTML = h + `</div><div class="pl-s">${ic('flame')} أيام متتالية بالصلوات الخمس: <b>${AR(run)}</b></div>` +
      (wn ? `<div class="pl-s">${ic('clock')} هذا الأسبوع: ${AR(wo)} من ${AR(wn)} صلاة في أول وقتها (${AR(Math.round(wo / wn * 100))}٪)</div>` : '');
  }

  const SUNNAH = [
    ['fajr2', 'fajr', 'سنة الفجر', 'ركعتان قبل الفرض', 2],
    ['dhuhr4', 'dhuhr', 'قبل الظهر', 'أربع ركعات', 4],
    ['dhuhr2', 'dhuhr', 'بعد الظهر', 'ركعتان', 2],
    ['maghrib2', 'maghrib', 'بعد المغرب', 'ركعتان', 2],
    ['isha2', 'isha', 'بعد العشاء', 'ركعتان', 2],
    ['duha', 'duha', 'صلاة الضحى', '', 0],
    ['witr', 'isha', 'الوتر', 'من بعد العشاء إلى الفجر', 0]
  ];
  function drawSunnah() {
    const box = $('#snBox'); if (!box) return;
    const t = today(0), L = store.get('sunnahLog', {})[dayKey()] || {};
    const duhaA = t.hours.sunrise + 0.25, duhaB = t.hours.dhuhr - 1 / 6;
    const rak = SUNNAH.reduce((a, x) => a + (L[x[0]] ? x[4] : 0), 0);
    $('#snSum').textContent = `${AR(rak)} من ١٢ ركعة راتبة`;
    box.innerHTML = '<div class="sn-g">' + SUNNAH.map(([k, after, t1, t2]) => {
      const sub = k === 'duha' ? `من ${fmt(duhaA)} إلى ${fmt(duhaB)}` : t2;
      return `<button class="sn ${L[k] ? 'on' : ''}" data-sn="${k}"><span class="sn-i">${ic(L[k] ? 'check' : (k === 'duha' ? 'sunrise' : k === 'witr' ? 'moon-star' : 'circle-dot'))}</span><span><b>${t1}</b><small>${sub}</small></span></button>`;
    }).join('') + '</div>';
    let run = 0; const SL = store.get('sunnahLog', {});
    for (let i = 0; i < 400; i++) { const d = SL[dayKey(-i)] || {}; const full = ['fajr2', 'dhuhr4', 'dhuhr2', 'maghrib2', 'isha2'].every((x) => d[x]); if (full) run++; else if (i > 0) break; }
    box.innerHTML += `<div class="pl-s">${ic('flame')} أيام متتالية بالرواتب الاثنتي عشرة: <b>${AR(run)}</b></div>`;
  }
  window.sunnahStats = () => {
    const SL = store.get('sunnahLog', {}), days = Object.keys(SL).sort();
    let full = 0, best = 0, run = 0, prev = null, duha = 0, witr = 0;
    for (const d of days) {
      const x = SL[d]; if (x.duha) duha++; if (x.witr) witr++;
      const f = ['fajr2', 'dhuhr4', 'dhuhr2', 'maghrib2', 'isha2'].every((k) => x[k]);
      if (!f) { run = 0; prev = d; continue; }
      full++; run = prev && (new Date(d) - new Date(prev)) / 864e5 === 1 && run > 0 ? run + 1 : 1; best = Math.max(best, run); prev = d;
    }
    return { snFull: full, snBest: best, duha, witr };
  };

  /* ---------- القبلة ---------- */
  function qibla() {
    const [la, lo] = KAABA;
    const b = atan2(sin(lo - P.lng), cos(P.lat) * tan(la) - sin(P.lat) * cos(lo - P.lng));
    const dist = 6371 * Math.acos(Math.min(1, sin(P.lat) * sin(la) + cos(P.lat) * cos(la) * cos(lo - P.lng)));
    return { bearing: fix(b, 360), km: Math.round(dist) };
  }

  /* ---------- الصوت والتنبيه ---------- */
  let actx = null, adhanEl = null;
  function chime() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = [[659.25, 0], [783.99, .45], [987.77, .9], [783.99, 1.9], [987.77, 2.35], [1318.5, 2.8]];
      notes.forEach(([f, t]) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, actx.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.25, actx.currentTime + t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t + 1.6);
        o.connect(g); g.connect(actx.destination); o.start(actx.currentTime + t); o.stop(actx.currentTime + t + 1.7);
      });
    } catch {}
  }
  function playSound() {
    stopSound();
    if (P.sound === 'none') return;
    if (P.sound === 'file') {
      adhanEl = new Audio(window.IS_MOBILE ? 'adhan.mp3' : 'kalam://c/__adhan__?' + (P.adhanV || 0));
      adhanEl.volume = 1;
      adhanEl.play().catch(() => chime());
      return;
    }
    chime();
  }
  function stopSound() { if (adhanEl) { adhanEl.pause(); adhanEl = null; } }
  window.stopAdhan = stopSound;

  function notify(title, body) {
    try {
      const n = new Notification(title, { body, silent: true, icon: 'logo.png' });
      n.onclick = () => { if (window.api.showWindow) window.api.showWindow('prayer'); else { window.focus(); showView('prayer'); } };
    } catch {}
  }
  function alertBox(title, body, isAdhan, pk) {
    const o = $('#prOverlay');
    $('#prOvT').textContent = title; $('#prOvB').textContent = body;
    $('#prOvStop').classList.toggle('hidden', !isAdhan || P.sound !== 'file');
    $('#prOvDone').classList.toggle('hidden', !pk); $('#prOvDone').dataset.k = pk || '';
    o.classList.remove('hidden');
  }

  const fired = new Set();
  function tick() {
    const now = Date.now(), t = today(0);
    if (!window.IS_MOBILE) for (const k of PRAYERS) {
      const key = `${t.y}-${t.m}-${t.d}-${k}`;
      if (P.alert[k] && now >= t.ts[k] && now - t.ts[k] < 120000 && !fired.has(key)) {
        fired.add(key);
        const ttl = `حان الآن وقت صلاة ${label(k)}`;
        notify(ttl, `حسب توقيت ${P.city}`);
        alertBox(ttl, k === 'fajr' ? 'الصلاة خير من النوم' : 'أقم الصلاة لذكري', true, trCfg().on ? k : '');
        playSound();
      }
      const bk = key + '-before';
      if (P.alert[k] && P.before && now >= t.ts[k] - P.before * 60000 && now < t.ts[k] - P.before * 60000 + 120000 && !fired.has(bk)) {
        fired.add(bk);
        const ttl = `بقي ${AR(P.before)} دقيقة على صلاة ${label(k)}`;
        notify(ttl, 'استعد للصلاة'); toast(ttl); chime();
      }
    }
    if (!window.IS_MOBILE) {
      const c = trCfg();
      if (c.on && !(c.pause && now < c.pause)) for (const k of PRAYERS) {
        if (!P.alert[k] || logToday()[k]) continue;
        const st = t.ts[k] + iqOf(c, k, t.ts[k]) * 60000; if (now < st || now >= trEnd(t, k)) continue;
        const n = Math.floor((now - st) / (c.every * 60000)); if (n >= c.max) continue;
        const rk = `${t.y}-${t.m}-${t.d}-${k}-r${n}`; if (fired.has(rk)) continue; fired.add(rk);
        const M = TR_MSG(), ttl = `تذكير: صلاة ${label(k)}`, msg = M[n % M.length](label(k));
        notify(ttl, msg); alertBox(ttl, msg, false, k); chime();
      }
    }
    updatePill();
    if ($('#view-prayer').classList.contains('active')) updateLive();
  }

  /* ---------- شريط الأعلى ---------- */
  function updatePill() {
    const el = $('#prPill'); if (!el) return;
    const n = next();
    el.innerHTML = `${ic('clock')}<span><b>${label(n.k)}</b> ${fmt(n.t.hours[n.k])}</span><small>بعد ${dur(n.ts - Date.now())}</small>`;
    if (window.api.trayStatus) window.api.trayStatus(`الصلاة القادمة: ${label(n.k)} ${fmt(n.t.hours[n.k])} — بعد ${dur(n.ts - Date.now())}`);
  }

  /* ---------- الصفحة ---------- */
  function cityOptions() {
    let h = '';
    for (const [g, list] of CITIES) h += `<optgroup label="${g}">` + list.map((c) => `<option value="${c[0]}" ${c[0] === P.city ? 'selected' : ''}>${c[0]}</option>`).join('') + '</optgroup>';
    h += `<option value="@custom" ${P.city === '@custom' || !CITIES.some(([, l]) => l.some((c) => c[0] === P.city)) ? 'selected' : ''}>موقع مخصّص…</option>`;
    return h;
  }
  function render() {
    const q = qibla();
    const custom = !CITIES.some(([, l]) => l.some((c) => c[0] === P.city));
    $('#prayerRoot').innerHTML = `
      <div class="pr-hero">
        <div class="pr-next">
          <div class="k">الصلاة القادمة</div>
          <div class="v" id="prNextName"></div>
          <div class="cd" id="prCount"></div>
          <div class="s" id="prNextAt"></div>
        </div>
        <div class="pr-loc">
          <div class="pr-city">${ic('map')} <select id="prCity">${cityOptions()}</select></div>
          <div class="pr-dates" id="prDates"></div>
        </div>
      </div>
      <div class="pr-custom ${custom ? '' : 'hidden'}" id="prCustom">
        <label>خط العرض <input id="prLat" type="number" step="0.0001" value="${P.lat}"></label>
        <label>خط الطول <input id="prLng" type="number" step="0.0001" value="${P.lng}"></label>
        <label>اسم المكان <input id="prName" value="${custom ? P.city : ''}" placeholder="مثلاً: قريتي"></label>
        <button class="primary" id="prSaveLoc">حفظ الموقع</button>
        <span class="hint">تجد الإحداثيات في خرائط جوجل: اضغط بالزر الأيمن على مكانك.</span>
      </div>
      <div class="pr-times" id="prTimes"></div>

      <div class="pr-grid">
        <div class="pr-card">
          <h3>${ic('bell')} التنبيهات</h3>
          <div class="pr-row"><span>التنبيه قبل الصلاة</span><select id="prBefore">${[0, 5, 10, 15, 20, 30].map((v) => `<option value="${v}" ${P.before === v ? 'selected' : ''}>${v ? AR(v) + ' دقيقة' : 'بدون'}</option>`).join('')}</select></div>
          <div class="pr-row"><span>صوت الأذان</span><div class="seg" id="prSound">
            <button data-v="chime" class="${P.sound === 'chime' ? 'on' : ''}">${window.IS_MOBILE ? 'نغمة الإشعار' : 'نغمة هادئة'}</button>
            <button data-v="file" class="${P.sound === 'file' ? 'on' : ''}">${window.IS_MOBILE ? 'الأذان' : 'ملف أذان'}</button>
            <button data-v="none" class="${P.sound === 'none' ? 'on' : ''}">بلا صوت</button></div></div>
          <div class="pr-row"><span id="prFileName">${window.IS_MOBILE ? 'تجربة صوت التنبيه' : P.adhanName ? 'الملف: ' + P.adhanName : 'لم تختر ملف أذان بعد'}</span><div class="pr-btns">${window.IS_MOBILE ? '' : `<button id="prPick">${ic('music')} اختر ملف أذان</button>`}<button id="prTest">${ic('play')} تجربة</button><button id="prStop">${ic('square')}</button></div></div>
          <p class="hint">${window.IS_MOBILE ? 'تصلك التنبيهات حتى والتطبيق مغلق.' : 'تعمل التنبيهات ما دام البرنامج مفتوحاً (ولو مصغّراً).'} اضغط على الجرس بجانب كل صلاة لإيقاف تنبيهها أو تشغيله.</p>${window.IS_MOBILE ? '<div id="prExact"></div>' : ''}
        </div>
        <div class="pr-card" id="prTrackCard"></div>
        <div class="pr-card qibla">
          <h3>${ic('compass')} اتجاه القبلة</h3>
          <div class="qb-wrap">
            <svg viewBox="0 0 200 200" class="qb-dial">
              <circle cx="100" cy="100" r="92" class="qb-ring"/>
              ${Array.from({ length: 72 }, (_, i) => { const a = i * 5, L = i % 18 === 0 ? 14 : i % 2 === 0 ? 8 : 4; return `<line x1="100" y1="${8}" x2="100" y2="${8 + L}" transform="rotate(${a} 100 100)" class="qb-tick"/>`; }).join('')}
              <text x="100" y="34" class="qb-n">ش</text><text x="170" y="105" class="qb-l">شرق</text><text x="100" y="178" class="qb-l">ج</text><text x="30" y="105" class="qb-l">غرب</text>
              <g transform="rotate(${q.bearing.toFixed(1)} 100 100)">
                <line x1="100" y1="100" x2="100" y2="30" class="qb-arrow"/>
                <path d="M100 22 L108 38 L92 38 Z" class="qb-head"/>
                <rect x="92" y="10" width="16" height="12" rx="2" class="qb-kaaba"/>
              </g>
              <circle cx="100" cy="100" r="5" class="qb-c"/>
            </svg>
            <div class="qb-info">
              <div class="qb-deg">${AR(q.bearing.toFixed(1))}°</div>
              <div>من الشمال باتجاه عقارب الساعة</div>
              <div class="qb-km">المسافة إلى الكعبة: ${AR(q.km.toLocaleString('en'))} كم</div>
              <p class="hint">ضع البوصلة أو بوصلة الهاتف بحيث يشير الشمال إلى الأعلى، ثم توجّه بالزاوية المذكورة.</p>
            </div>
          </div>
        </div>
        <div class="pr-card">
          <h3>${ic('sliders-horizontal')} طريقة الحساب</h3>
          <div class="pr-row"><span>الطريقة</span><select id="prMethod">${Object.entries(METHODS).map(([k, [n]]) => `<option value="${k}" ${P.method === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
          <div class="pr-row"><span>حساب العصر</span><div class="seg" id="prAsr"><button data-v="1" class="${P.asr !== 2 ? 'on' : ''}">الجمهور</button><button data-v="2" class="${P.asr === 2 ? 'on' : ''}">الحنفي</button></div></div>
          <div class="pr-row"><span>نظام الساعة</span><div class="seg" id="prH"><button data-v="12" class="${!P.h24 ? 'on' : ''}">١٢ ساعة</button><button data-v="24" class="${P.h24 ? 'on' : ''}">٢٤ ساعة</button></div></div>
          <div class="pr-adj"><div class="t">تعديل يدوي بالدقائق ليطابق مسجدك:</div>
            ${ORDER.map((k) => `<label>${NAMES[k]}<input type="number" data-adj="${k}" value="${P.adj[k] || 0}" min="-30" max="30"></label>`).join('')}</div>
        </div>
        <div class="pr-card">
          <h3>${ic('check')} سجل صلواتي (آخر أسبوعين)</h3>
          <div id="prLog"></div>
          <p class="hint">علّم كل صلاة تؤديها من بطاقتها في الأعلى بعد دخول وقتها، ويُحسب ذلك في الأوسمة.</p>
        </div>
        <div class="pr-card pr-sunnah">
          <h3>${ic('moon-star')} السنن والنوافل اليوم <small id="snSum"></small></h3>
          <div id="snBox"></div>
          <p class="hint">«من صلّى اثنتي عشرة ركعة في يوم وليلة بُني له بهن بيت في الجنة» — رواه مسلم.</p>
        </div>
        <div class="pr-card">
          <h3>${ic('calendar')} جدول الأسبوع</h3>
          <div id="prWeek"></div>
        </div>
      </div>`;
    drawTimes(); drawWeek(); drawLog(); drawSunnah(); drawTrack(); updateLive(); bind();
  }
  function drawTimes() {
    const t = today(0), n = next(), cur = current();
    $('#prTimes').innerHTML = ORDER.map((k) => `<div class="pt ${k === cur ? 'cur' : ''} ${!n.tomorrow && k === n.k ? 'nxt' : ''} ${k === 'sunrise' ? 'sr' : ''}">
      <div class="pt-n">${label(k)}</div><div class="pt-t">${fmt(t.hours[k])}</div>
      ${k === 'sunrise' ? '<div class="pt-b muted">' + ic('sunrise') + '</div>' : `<button class="pt-b ${P.alert[k] ? 'on' : ''}" data-bell="${k}" title="${P.alert[k] ? 'إيقاف التنبيه' : 'تشغيل التنبيه'}">${ic(P.alert[k] ? 'bell' : 'bell-off')}</button>`}
      ${k !== 'sunrise' && t.ts[k] <= Date.now() ? `<button class="pt-done ${logToday()[k] ? 'on' : ''}" data-done="${k}">${ic('check')} ${logToday()[k] ? 'صلّيتها' : 'هل صلّيت؟'}</button>` : ''}
      ${k === cur ? '<div class="pt-tag">الوقت الحالي</div>' : (!n.tomorrow && k === n.k ? '<div class="pt-tag">القادمة</div>' : '')}</div>`).join('');
  }
  function drawTrack() {
    const box = $('#prTrackCard'); if (!box) return;
    const c = trCfg(), paused = c.pause && Date.now() < c.pause;
    const until = paused ? new Intl.DateTimeFormat('ar', { timeZone: P.tz, weekday: 'long', hour: 'numeric', minute: '2-digit' }).format(new Date(c.pause)) : '';
    box.innerHTML = `<h3>${ic('alarm-clock')} متابعة الصلاة في وقتها</h3>
      <div class="pr-row"><span>تذكير إن لم أضغط «صلّيت»</span><label class="sw"><input type="checkbox" id="trOn" ${c.on ? 'checked' : ''}><i></i></label></div>
      ${c.on ? `${paused ? `<div class="tr-paused">${ic('pause')} التذكير موقوف حتى ${until}<button id="trResume">استئناف الآن</button></div>`
        : `<div class="pr-row"><span>إيقاف مؤقت</span><div class="seg" id="trPause"><button data-v="1">يوم</button><button data-v="3">٣ أيام</button><button data-v="7">أسبوع</button></div></div>`}
      <div class="tr-iq"><div class="t">يبدأ التذكير بعد الأذان بمدة الإقامة (بالدقائق):</div>
        ${PRAYERS.map((k) => `<label>${NAMES[k]}<input type="number" min="0" max="90" data-iq="${k}" value="${c.iq[k]}"></label>`).join('')}</div>
      <div class="pr-row"><span>يتكرر كل</span><select id="trEvery">${[5, 10, 15].map((v) => `<option value="${v}" ${c.every === v ? 'selected' : ''}>${AR(v)} دقائق</option>`).join('')}</select></div>
      <div class="pr-row"><span>أقصى عدد للتذكيرات</span><select id="trMax">${[3, 6, 10].map((v) => `<option value="${v}" ${c.max === v ? 'selected' : ''}>${AR(v)}</option>`).join('')}</select></div>
      <div class="pr-row"><span><label class="chk"><input type="checkbox" id="trJumOn" ${c.jumOn ? 'checked' : ''}> يوم الجمعة: تأخير تذكير الظهر لصلاة الجمعة</label></span>${c.jumOn ? `<select id="trJum">${[30, 45, 60, 75, 90].map((v) => `<option value="${v}" ${c.jum === v ? 'selected' : ''}>${AR(v)} دقيقة</option>`).join('')}</select>` : ''}</div>` : ''}
      <p class="hint">يتوقف التذكير عند الضغط على «صلّيت» من الإشعار أو من بطاقة الصلاة، أو عند بلوغ الحدّ، أو بخروج وقت الصلاة. وتُعدّ الصلاة «في أول وقتها» إذا سجّلتها قبل أن يبدأ التذكير. السجل محفوظ على جهازك فقط.</p>`;
    const set = (f) => { const x = trCfg(); f(x); trSave(x); drawTrack(); };
    $('#trOn').onchange = (e) => set((x) => { x.on = e.target.checked; if (x.on) x.pause = 0; });
    if ($('#trResume')) $('#trResume').onclick = () => set((x) => { x.pause = 0; });
    if ($('#trPause')) $('#trPause').onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) { set((x) => { x.pause = Date.now() + +b.dataset.v * 864e5; }); toast('أوقفت التذكير مؤقتاً'); } };
    $$('#prTrackCard [data-iq]').forEach((inp) => (inp.onchange = () => set((x) => { x.iq[inp.dataset.iq] = Math.max(0, Math.min(90, parseInt(inp.value, 10) || 0)); })));
    if ($('#trEvery')) $('#trEvery').onchange = (e) => set((x) => { x.every = +e.target.value; });
    if ($('#trMax')) $('#trMax').onchange = (e) => set((x) => { x.max = +e.target.value; });
    if ($('#trJumOn')) $('#trJumOn').onchange = (e) => set((x) => { x.jumOn = e.target.checked; });
    if ($('#trJum')) $('#trJum').onchange = (e) => set((x) => { x.jum = +e.target.value; });
    // سجل تشخيص زر «صلّيت» في الإشعار (الهاتف فقط)
    if (window.prDebug) {
      const d = document.createElement('div'); d.className = 'pr-dbg';
      d.innerHTML = '<button id="trDbg" class="ghost">سجل التشخيص</button><pre id="trDbgOut" class="hidden" dir="ltr"></pre>';
      box.appendChild(d);
      $('#trDbg').onclick = async () => {
        const r = await window.prDebug(), out = $('#trDbgOut');
        const lines = (r.native + '\n' + r.js).split('\n').filter(Boolean).sort();
        out.textContent = lines.join('\n') + '\nnative q: ' + r.q + '\npending: ' + r.pending;
        out.classList.remove('hidden');
        try { await navigator.clipboard.writeText(out.textContent); toast('نُسخ السجل'); } catch {}
      };
    }
  }
  function drawWeek() {
    const days = new Intl.DateTimeFormat('ar', { weekday: 'long' });
    let h = `<table class="pr-week"><tr><th>اليوم</th>${ORDER.map((k) => `<th>${NAMES[k]}</th>`).join('')}</tr>`;
    for (let i = 0; i < 7; i++) {
      const t = today(i);
      h += `<tr class="${i === 0 ? 'td' : ''}"><td>${days.format(new Date(Date.UTC(t.y, t.m - 1, t.d, 12)))}</td>${ORDER.map((k) => `<td>${fmt(t.hours[k])}</td>`).join('')}</tr>`;
    }
    $('#prWeek').innerHTML = h + '</table>';
  }
  let lastCur = null;
  function updateLive() {
    if (!$('#prCount')) return;
    const n = next();
    $('#prNextName').textContent = label(n.k) + (n.tomorrow ? ' — غداً' : '');
    $('#prCount').textContent = dur(n.ts - Date.now(), true);
    $('#prNextAt').textContent = 'تُقام عند ' + fmt(n.t.hours[n.k]) + ' — ' + P.city;
    let hijri = ''; try { hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { timeZone: P.tz, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); } catch {}
    let clock = ''; try { clock = new Intl.DateTimeFormat('ar-SA', { timeZone: P.tz, hour: 'numeric', minute: '2-digit', hour12: !P.h24 }).format(new Date()); } catch {}
    $('#prDates').innerHTML = `<div>${hijri}</div><div class="clk">${ic('clock')} الساعة الآن ${clock}</div>`;
    const c = current() + n.k;
    if (c !== lastCur) { lastCur = c; drawTimes(); }
  }
  function changed() { save(); lastCur = null; render(); updatePill(); }
  function bind() {
    $('#prCity').onchange = (e) => {
      const v = e.target.value;
      if (v === '@custom') { $('#prCustom').classList.remove('hidden'); return; }
      for (const [, l] of CITIES) for (const c of l) if (c[0] === v) { P.city = c[0]; P.lat = c[1]; P.lng = c[2]; P.tz = c[3]; }
      changed();
    };
    $('#prSaveLoc').onclick = () => {
      const la = parseFloat($('#prLat').value), lo = parseFloat($('#prLng').value);
      if (!(Math.abs(la) <= 90 && Math.abs(lo) <= 180)) { toast('الإحداثيات غير صحيحة'); return; }
      P.lat = la; P.lng = lo; P.city = $('#prName').value.trim() || 'موقعي';
      try { P.tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Baghdad'; } catch { P.tz = 'Asia/Baghdad'; }
      changed(); toast('حُفظ الموقع');
    };
    $('#prTimes').onclick = (e) => {
      const d = e.target.closest('[data-done]');
      if (d) {
        const k = d.dataset.done;
        if (logToday()[k]) { unmarkPrayed(k); drawTimes(); drawLog(); return; }
        const v = markPrayed(k); drawTimes(); drawLog();
        toast(Object.keys(logToday()).length === 5 ? 'أتممت صلوات اليوم الخمس، تقبّل الله منك' : v === 'o' ? 'تقبّل الله منك، صلّيتها في أول وقتها' : 'تقبّل الله منك');
        return;
      }
      const b = e.target.closest('[data-bell]'); if (!b) return; const k = b.dataset.bell; P.alert[k] = P.alert[k] ? 0 : 1; save(); drawTimes(); toast(P.alert[k] ? `تنبيه ${NAMES[k]} مفعّل` : `أوقفت تنبيه ${NAMES[k]}`); };
    $('#snBox').onclick = (e) => { const b = e.target.closest('[data-sn]'); if (!b) return; const SL = store.get('sunnahLog', {}), key = dayKey(); SL[key] = SL[key] || {}; const k = b.dataset.sn; if (SL[key][k]) delete SL[key][k]; else SL[key][k] = 1; store.set('sunnahLog', SL); drawSunnah(); };
    $('#prBefore').onchange = (e) => { P.before = +e.target.value; save(); };
    $('#prMethod').onchange = (e) => { P.method = e.target.value; changed(); };
    const seg = (id, fn) => { $(id).onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) fn(b.dataset.v); }; };
    seg('#prAsr', (v) => { P.asr = +v; changed(); });
    seg('#prH', (v) => { P.h24 = v === '24'; changed(); });
    seg('#prSound', (v) => {
      if (v === 'file' && !P.adhanName && !window.IS_MOBILE) { pick(); return; }
      P.sound = v; save(); $$('#prSound button').forEach((x) => x.classList.toggle('on', x.dataset.v === v));
    });
    $$('#prayerRoot [data-adj]').forEach((inp) => (inp.onchange = () => { P.adj[inp.dataset.adj] = Math.max(-30, Math.min(30, parseInt(inp.value, 10) || 0)); changed(); }));
    if ($('#prPick')) $('#prPick').onclick = pick;
    $('#prTest').onclick = () => playSound();
    $('#prStop').onclick = () => stopSound();
  }
  async function pick() {
    const r = await window.api.pickAdhan();
    if (r && r.ok) { P.adhanName = r.name; P.adhanV = Date.now(); P.sound = 'file'; save(); render(); toast('تم اختيار ملف الأذان'); }
    else if (r && r.error) toast(r.error);
  }

  window.prayerAPI = { today, fmt, dur, notify, chime, dayKey, ymdIn, get P() { return P; }, label, qibla,
    cities: CITIES.flatMap(([, l]) => l),
    setLocation(o) { Object.assign(P, o); save(); lastCur = null; if ($('#view-prayer').classList.contains('active')) render(); updatePill(); } };
  window.prayerNext = () => { const n = next(); return { name: label(n.k), at: fmt(n.t.hours[n.k]), left: dur(n.ts - Date.now()), city: P.city }; };
  document.addEventListener('viewshown', (e) => { if (e.detail === 'prayer') render(); });
  $('#prPill').onclick = () => showView('prayer');
  $('#prOvOk').onclick = () => { $('#prOverlay').classList.add('hidden'); };
  $('#prOvDone').onclick = () => { const k = $('#prOvDone').dataset.k; if (k) { const v = markPrayed(k); toast(v === 'o' ? 'تقبّل الله منك، صلّيتها في أول وقتها' : 'تقبّل الله منك'); } stopSound(); $('#prOverlay').classList.add('hidden'); };
  $('#prOvStop').onclick = () => { stopSound(); $('#prOverlay').classList.add('hidden'); };
  updatePill();
  setInterval(tick, 1000);
  window.__prayerCompute = (lat, lng, tz, method, y, m, d) => { const o = Object.assign({}, P); Object.assign(P, { lat, lng, tz, method, adj: DEF.adj, asr: 1 }); const r = compute(y, m, d); Object.assign(P, o); return Object.fromEntries(ORDER.map((k) => [k, fmt(r.hours[k])])); };
})();
