'use strict';
/* عرض الصفحة كاملة كمصحف المدينة: نص مرسوم بخطوط مجمع الملك فهد لكل صفحة، ملوّن بالتجويد */
(function () {
  // في الحاسوب: «صفحة المصحف» (هذا العرض) أو «صورة» حسب الإعداد، وفي الهاتف دائماً هذا العرض بدل الصورة
  document.body.dataset.mframe = store.get('mframe', 'madina'); document.body.dataset.mpaper = store.get('mpaper', 'cream');
  window.qpcOn = () => !window.textMode && (window.IS_MOBILE || store.get('pageStyle', 'qpc') === 'qpc');
  const REMOTE = ['https://raw.githubusercontent.com/ayman-97/quran-kareem-app/pages/qpc/', 'https://cdn.jsdelivr.net/gh/ayman-97/quran-kareem-app@pages/qpc/'];
  const base = () => (window.IS_MOBILE ? (window.qpcLocalBase && window.qpcLocalBase()) : 'kalam://c/qpc/') || REMOTE[0];
  const dataC = {}, fontC = {}, tajC = {};
  let zoomQ = store.get('qpcZoom', 1), cur = 0;

  async function getJson(name) {
    const urls = [base() + name, ...REMOTE.filter((u) => u !== base()).map((u) => u + name)];
    for (const u of urls) { try { const r = await fetch(u); if (r.ok) return await r.json(); } catch {} }
    throw new Error('net');
  }
  function font(fam, file) {
    if (fontC[fam]) return fontC[fam];
    const tryLoad = async () => {
      const urls = [base() + file, ...REMOTE.filter((u) => u !== base()).map((u) => u + file)];
      for (const u of urls) {
        try { const f = new FontFace(fam, `url("${u}") format("woff2")`, { display: 'block' }); await f.load(); document.fonts.add(f); palette(fam); return f; } catch {}
      }
      delete fontC[fam]; throw new Error('font');
    };
    return (fontC[fam] = tryLoad());
  }
  // ألوان الليل الجاهزة داخل الخط (اللوحة رقم ١: نص فاتح على خلفية داكنة)
  let palSheet = null;
  function palette(fam) {
    if (!/^QPC\d+$/.test(fam)) return;
    try { if (!palSheet) { palSheet = document.createElement('style'); document.head.appendChild(palSheet); }
      palSheet.sheet.insertRule(`@font-palette-values --n${fam} { font-family: ${fam}; base-palette: 1; }`, palSheet.sheet.cssRules.length); } catch {}
  }
  const pageData = (p) => dataC[p] || (dataC[p] = getJson(p + '.json').catch((e) => { delete dataC[p]; throw e; }));
  // q{N}.woff2: خطوط المجمّع بعد حذف إطارات مربعة زائدة كانت تظهر حول بعض الحركات (٥٢٩ موضعاً في ٢٧٩ صفحة)
  const pageFont = (p) => font('QPC' + p, 'q' + p + '.woff2');
  function preload(p) { [p + 1, p - 1].forEach((n) => { if (n >= 1 && n <= 604) { pageData(n).catch(() => {}); pageFont(n).catch(() => {}); } }); }

  // نص الآية الحقيقي (للنسخ ومشاركة الصورة): النص العثماني الموثّق
  function loadTaj() { if (window.QT) window.QT.load().catch(() => {}); }
  window.qpcAyah = (s, a) => {
    const x = window.QT && window.QT.getSync(s, a); if (!x) return null;
    const text = x.t.replace(/^۞\s*/, '');
    return { html: text.replace(/&/g, '&amp;').replace(/</g, '&lt;'), text };
  };

  /* كلمات آية بخطوط المجمّع: [[رمز الكلمة، الصفحة، علامة نهاية الآية؟]] — قد تمتد الآية إلى الصفحة التالية */
  // صفحة كل آية في مصحف المدينة (الإصدار نفسه الذي رُسمت به الخطوط)
  let aypC = null;
  const aypLoad = () => aypC || (aypC = getJson('ayah-pages.json').catch(() => { aypC = null; return null; }));
  window.qpcAyahPage = async (s, a) => { const m = await aypLoad(); if (m && m[s + ':' + a]) return m[s + ':' + a]; const x = await window.QT.get(s, a); return x ? x.p : 0; };
  async function ayahGlyphs(s, a) {
    const p0 = await window.qpcAyahPage(s, a); if (!p0) throw new Error('missing');
    const out = [];
    for (let p = Math.max(1, p0 - 1); p <= Math.min(604, p0 + 2); p++) {
      const d = await pageData(p); let found = false;
      for (const ln of Object.keys(d.l).map(Number).sort((m, n) => m - n)) for (const [c, ss, aa, e] of d.l[ln]) if (ss === s && aa === a) { out.push([c, p, e]); found = true; }
      if ((out.length && out[out.length - 1][2]) || (!found && out.length)) break;
    }
    if (!out.length) throw new Error('nowords');
    return out;
  }
  const glyph = ([c, p, e]) => `<span class="qg${e ? ' qge' : ''}" style="font-family:QPC${p};--qpal:--nQPC${p}">${c}</span>`;
  window.qpcAyahGlyphs = ayahGlyphs;
  window.qpcGlyph = glyph;
  // HTML الآية بخط المجمّع (opt.end=false: بلا علامة نهاية الآية)
  window.qpcAyahHtml = async (s, a, opt) => {
    const w = await ayahGlyphs(s, a);
    await Promise.all([...new Set(w.map((x) => x[1]))].map(pageFont));
    const words = w.filter((x) => !x[2]).map(glyph).join(' '), end = opt && opt.end === false ? '' : w.filter((x) => x[2]).map(glyph).join('');
    return end ? words + '\u00a0' + end : words;
  };
  window.qpcBasmala = async () => { await pageFont(1); return ['ﱁ', 'ﱂ', 'ﱃ', 'ﱄ'].map((c) => glyph([c, 1, 0])).join(' '); };
  window.qpcPageData = pageData; window.qpcPageFont = pageFont; window.qpcFont = font;

  /* توزيع الأسطر: السطور الفارغة في البيانات هي عناوين السور والبسملة */
  function layout(p, d) {
    const T = p <= 2 ? 8 : 15, rows = [];
    let lastS = 0;
    for (let i = 1; i <= T; i++) { const w = d.l[i]; if (w && w.length) lastS = w[w.length - 1][1]; }
    let i = 1;
    while (i <= T) {
      if (d.l[i] && d.l[i].length) { rows.push({ t: 'w', w: d.l[i] }); i++; continue; }
      let j = i; while (j <= T && !(d.l[j] && d.l[j].length)) j++;
      const n = j - i, gap = [];
      if (j <= T) { // عنوان سورة تبدأ بعد هذه الأسطر
        const S = d.l[j][0][1];
        const bas = S !== 1 && S !== 9;
        for (let k = 0; k < n; k++) gap.push({ t: 'blank' });
        if (bas && n >= 1) gap[n - 1] = { t: 'bas' };
        const hi = bas ? n - 2 : n - 1; if (hi >= 0) gap[hi] = { t: 'hd', s: S };
      } else { // في آخر الصفحة: عنوان السورة التالية ثم البسملة
        const S = Math.min(114, lastS + 1);
        for (let k = 0; k < n; k++) gap.push({ t: 'blank' });
        gap[0] = { t: 'hd', s: S }; if (n > 1 && S !== 9) gap[1] = { t: 'bas' };
      }
      rows.push(...gap); i = j;
    }
    return rows;
  }
  window.qpcLayout = layout;
  const marks = (s, a) => ((window.playAyah && window.playAyah.s === s && window.playAyah.a === a ? ' playing' : '') + (window.hlAyah && window.hlAyah.s === s && window.hlAyah.a === a ? ' hl' : ''));
  function html(p, rows) {
    const s0 = (rows.find((r) => r.t === 'w') || { w: [[0, 1]] }).w[0][1];
    const name = C.surahs[s0 - 1] ? C.surahs[s0 - 1].name : '';
    const center = p <= 2 ? ' center' : '';
    const body = rows.map((r) => {
      if (r.t === 'w') return `<div class="qline${center}">${r.w.map(([c, s, a, e]) => `<span class="ay qw${e ? ' qe' : ''}${marks(s, a)}" data-s="${s}" data-a="${a}">${c}</span>`).join('')}</div>`;
      if (r.t === 'hd') return `<div class="qline qhd"><span>${String.fromCharCode(0xE000)}</span><span>${String.fromCharCode(parseInt('E' + String(r.s).padStart(3, '0'), 16))}</span></div>`; // «سورة» ثم اسمها: كل كلمة رمز مستقل حتى لا ينعكس ترتيبهما
      if (r.t === 'bas') return `<div class="qline qbas center"><span>ﱁ</span><span>ﱂ</span><span>ﱃ</span><span>ﱄ</span></div>`;
      return '<div class="qline"></div>';
    }).join('');
    return `<div class="qtop"><span>سورة ${name}</span><span>الجزء ${AR(typeof juzOf === 'function' ? juzOf(p) : 1)}</span></div>
      <div class="qbody" style="font-family:QPC${p};--qpal:--nQPC${p}">${body}</div><div class="qno">${AR(p)}</div>`;
  }

  /* حجم الخط: أطول سطر يملأ العرض، والصفحة كلها تسع الشاشة */
  function fit(el) {
    const bd = el.querySelector('.qbody'), box = $('#textPages'); if (!bd || !box || box.clientWidth < 50) return;
    const nP = box.querySelectorAll('.qpage').length || 1, cs = getComputedStyle(el);
    const px = (k) => parseFloat(cs[k]) || 0;
    const chromeW = px('borderLeftWidth') + px('borderRightWidth') + px('paddingLeft') + px('paddingRight');
    const chromeH = px('borderTopWidth') + px('borderBottomWidth') + px('paddingTop') + px('paddingBottom');
    bd.style.fontSize = '100px';
    const lines = [...bd.querySelectorAll('.qline:not(.qhd):not(.qbas)')];
    let maxW = 0;
    lines.forEach((ln) => { let w = 0; ln.querySelectorAll('.qw').forEach((x) => { w += x.offsetWidth; }); if (w > maxW) maxW = w; });
    if (!maxW) return;
    const n = bd.children.length;
    const availW = (box.clientWidth - (nP - 1) * 12) / nP - chromeW - 4;
    const extra = (el.querySelector('.qtop').offsetHeight || 0) + (el.querySelector('.qno').offsetHeight || 0) + 8;
    const availH = box.clientHeight - chromeH - extra - 4;
    const fsW = 100 * availW / (maxW * 1.04), fsH = availH / (n * 1.72);
    // الشاشة العريضة القصيرة (الهاتف بالعرض): يملأ العرض ويُمرَّر بدل تصغير الصفحة جداً
    const scroll = !!window.IS_MOBILE && fsH < fsW * 0.6;
    let fs = (scroll ? Math.min(fsW, 34) : Math.min(fsW, fsH, 64));
    fs = Math.max(10, fs) * zoomQ;
    bd.style.fontSize = fs + 'px';
    bd.style.setProperty('--lw', (maxW * fs / 100 * 1.04) + 'px');
    // تتباعد الأسطر لتملأ ارتفاع الصفحة كالمصحف الورقي (دون تجاوز حدّ معقول)
    const lh = scroll || zoomQ > 1 ? fs * 1.72 : Math.max(fs * 1.72, Math.min(availH / n, fs * 2.5));
    bd.style.setProperty('--lh', lh + 'px');
    el.classList.toggle('zoomed', zoomQ > 1 || scroll);
  }

  async function render(pages) {
    const key = pages.join(','); cur = key;
    const box = $('#textPages');
    box.innerHTML = pages.map((p) => `<div class="tpage qpage" data-n="${p}"><div class="tload">جارٍ تحميل الصفحة ${AR(p)}…</div></div>`).join('');
    await Promise.all(pages.map(async (p) => {
      const el = box.querySelector(`.qpage[data-n="${p}"]`);
      loadTaj(p);
      try {
        const [d] = await Promise.all([pageData(p), pageFont(p), font('QSUR', 'sura_names.woff2'), p > 1 ? pageFont(1) : null]);
        if (cur !== key || !el.isConnected) return;
        el.innerHTML = html(p, layout(p, d));
        fit(el); requestAnimationFrame(() => fit(el));
        const t = el.querySelector('.ay.playing, .ay.hl');
        if (t && el.classList.contains('zoomed')) t.scrollIntoView({ block: 'center' });
        setTimeout(() => { if (cur === key) preload(p); }, 800);   // بعد انتهاء حركة التقليب حتى لا يثقلها تحميل الخطوط
      } catch (e) {
        if (cur !== key || !el.isConnected) return;
        const alt = window.IS_MOBILE ? '' : ' <button data-qimg>عرض صورة الصفحة</button>';
        el.innerHTML = `<div class="tload">تعذّر تحميل الصفحة.<br>${window.IS_MOBILE ? 'يحتاج عرض الصفحة كاملة إلى الإنترنت أول مرة تُفتح فيها الصفحة،<br>أو نزّل الصفحات كلها من الإعدادات لتعمل دون إنترنت.' : 'لم تُعثر على خطوط المصحف في مجلد البرنامج، وتعذّر تنزيلها من الإنترنت.'}<br><br><button class="primary" data-qretry>إعادة المحاولة</button> <button data-qtext>العرض كنص</button>${alt}</div>`;
        el.querySelector('[data-qretry]').onclick = () => render(pages);
        el.querySelector('[data-qtext]').onclick = () => window.setTextMode(true);
        const im = el.querySelector('[data-qimg]'); if (im) im.onclick = () => { store.set('pageStyle', 'img'); window.setTextMode(false); };
      }
    }));
  }
  // يُحفظ وعد الرسم ليتمكن تقليب الصفحة من انتظار جاهزية الصفحة الجديدة قبل بدء الحركة
  window.renderQpc = (pages) => (window.qpcPending = render((Array.isArray(pages) ? pages : [pages]).map((p) => Math.max(1, Math.min(604, +p || 1)))));
  const refit = () => $$('#textPages .qpage').forEach(fit);
  window.qpcRefit = refit;
  window.addEventListener('resize', refit);
  // إعادة الضبط فقط إذا تغيّر حجم المساحة فعلاً (لا عند كل تغيير في المحتوى)
  let lastBox = '';
  try { new ResizeObserver((ents) => { const r = ents[0].contentRect, k = Math.round(r.width) + 'x' + Math.round(r.height); if (k !== lastBox) { lastBox = k; refit(); } }).observe($('#textPages')); } catch {}
  document.addEventListener('viewshown', (e) => { if (e.detail === 'mushaf') setTimeout(refit, 60); });
  document.addEventListener('fullscreenchange', () => setTimeout(refit, 300));

  // التكبير والتصغير في هذا الوضع
  const zoomBy = (dz) => { zoomQ = Math.max(1, Math.min(2.5, Math.round((zoomQ + dz) * 10) / 10)); store.set('qpcZoom', zoomQ); refit(); };
  $('#zoomIn').addEventListener('click', (e) => { if (window.qpcOn()) { e.stopImmediatePropagation(); zoomBy(0.25); } }, true);
  $('#zoomOut').addEventListener('click', (e) => { if (window.qpcOn()) { e.stopImmediatePropagation(); zoomBy(-0.25); } }, true);

  // تنزيل كل الصفحات للعمل دون إنترنت (تُستدعى من الإعدادات)
  window.qpcFiles = () => { const f = ['sura_names.woff2', 'ayah-pages.json']; for (let p = 1; p <= 604; p++) f.push(p + '.json', 'q' + p + '.woff2'); return f; };
  window.QPC_REMOTE = REMOTE;
})();
