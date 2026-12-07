'use strict';
(function () {
  /* عرض «النص»: الآيات متتابعة بخطوط مجمّع الملك فهد نفسها (رسم مصحف المدينة وألوان تجويده الرسمية)،
     والنص المنسوخ من النص العثماني الموثّق (qtext.js) */
  // ألوان التجويد في خطوط المجمّع (مصحف التجويد): للدلالة فقط
  const LEGEND = [['#a50f1e', 'مد لازم ٦ حركات'], ['#e8402d', 'مد واجب ٤–٥ حركات'], ['#f48f35', 'مد جائز ٢ أو ٤ أو ٦'], ['#c9a227', 'مد طبيعي حركتان'], ['#2d9b4a', 'غنة وإخفاء'], ['#2f8fd8', 'قلقلة'], ['#1d3f8f', 'تفخيم'], ['#9a9a9a', 'لا يُنطق']];
  window.textMode = store.get('textMode', !!window.IS_MOBILE);
  let tsize = store.get('textSize', 27);
  let colors = store.get('tajColors', true);
  const WAQF = { 'ۖ': 'صلى — الوصل أولى، ويجوز الوقف', 'ۗ': 'قلى — الوقف أولى، ويجوز الوصل', 'ۘ': 'م — وقف لازم، يجب الوقف هنا', 'ۙ': 'لا — لا تقف هنا', 'ۚ': 'ج — وقف جائز، يستوي الوقف والوصل', 'ۛ': '∴ تعانق الوقف — قف على أحد الموضعين لا كليهما', 'ۜ': 'س — سكتة لطيفة بلا تنفس' };
  window.WAQF = WAQF;
  window.lineMode = 'flow';

  const marks = (s, a) => (window.playAyah && window.playAyah.s === s && window.playAyah.a === a ? ' playing' : '') + (window.hlAyah && window.hlAyah.s === s && window.hlAyah.a === a ? ' hl' : '');
  const hizbLabel = (mk) => { const q = (mk - 1) % 4, hz = Math.ceil(mk / 4); return (mk - 1) % 8 === 0 ? `الجزء ${AR(Math.ceil(mk / 8))}` : ['الحزب', 'ربع الحزب', 'نصف الحزب', 'ثلاثة أرباع الحزب'][q] + ' ' + AR(hz); };

  async function pageHtml(n) {
    await window.QT.load();
    const [d] = await Promise.all([window.qpcPageData(n), window.qpcPageFont(n)]);
    // كلمات الصفحة مجمّعة حسب الآية بترتيبها
    const groups = []; let g = null;
    for (const ln of Object.keys(d.l).map(Number).sort((x, y) => x - y)) for (const [c, s, a, e] of d.l[ln]) {
      if (!g || g.s !== s || g.a !== a) { g = { s, a, w: [] }; groups.push(g); }
      g.w.push([c, n, e]);
    }
    const bas = groups.some((x) => x.a === 1 && x.s !== 1 && x.s !== 9 && (window.QT.getSync(x.s, x.a) || {}).p === n) ? await window.qpcBasmala() : '';
    let h = '';
    for (const x of groups) {
      const m = window.QT.getSync(x.s, x.a) || {}, starts = m.p === n;
      if (starts && x.a === 1) {
        h += `<div class="sura-hd"><span>سورة ${C.surahs[x.s - 1].name}</span></div>`;
        if (x.s !== 1 && x.s !== 9) h += `<div class="basmala">${bas}</div>`;
      }
      if (starts && m.mk && !(x.s === 1 && x.a === 1)) h += `<span class="hzb" title="${hizbLabel(m.mk)}"><b>۞</b>${hizbLabel(m.mk)}</span>`;
      const words = x.w.filter((w) => !w[2]).map(window.qpcGlyph).join(' ');
      const end = x.w.filter((w) => w[2]).map(window.qpcGlyph).join('');
      h += `<span class="ay${marks(x.s, x.a)}" data-s="${x.s}" data-a="${x.a}">${words}</span>${end ? '\u00a0' + end : ''} `;
    }
    return `<div class="tpage-body qflow" style="font-family:QPC${n};--qpal:--nQPC${n}">${h}</div><div class="tpage-no">${AR(n)}</div>`;
  }

  async function renderText(pages) {
    const box = $('#textPages');
    box.style.setProperty('--tsize', tsize + 'px');
    box.classList.toggle('nocol', !colors);
    box.innerHTML = pages.map((n) => `<div class="tpage" data-n="${n}"><div class="tload">جارٍ تحميل الصفحة ${AR(n)}…</div></div>`).join('');
    for (const n of pages) {
      const el = box.querySelector(`.tpage[data-n="${n}"]`);
      try {
        const html = await pageHtml(n);
        if (!el.isConnected) return;
        el.classList.remove('lines');
        el.innerHTML = html;
        const target = el.querySelector('.ay.playing, .ay.hl');
        if (target) target.scrollIntoView({ block: 'center', behavior: 'smooth' });
      } catch (e) {
        if (!el.isConnected) return;
        el.innerHTML = `<div class="tload">تعذّر تحميل الصفحة.<br>${window.IS_MOBILE ? 'يحتاج إلى الإنترنت أول مرة تُفتح فيها الصفحة، أو نزّل الصفحات كلها من الإعدادات لتعمل دون إنترنت.' : 'لم تُعثر على خطوط المصحف في مجلد البرنامج.'}<br><br><button class="primary" id="textRetry">إعادة المحاولة</button></div>`;
        $('#textRetry').onclick = () => renderText(pages);
        return;
      }
    }
  }
  window.renderText = renderText;

  function setTextMode(on) {
    window.textMode = on; store.set('textMode', on);
    const pst = window.IS_MOBILE ? 'qpc' : store.get('pageStyle', 'qpc');
    $('#textModeBtn').innerHTML = ic(on ? (pst === 'qpc' ? 'book-open' : 'image') : 'type');
    $('#textModeBtn').title = on ? (pst === 'qpc' ? 'عرض الصفحة كاملة كالمصحف' : 'عرض الصفحة كصورة') : 'عرض الصفحة كنص قابل للنسخ مع ألوان التجويد';
    if ($('#stMode')) $$('#stMode button').forEach((x) => x.classList.toggle('on', on ? x.dataset.v === 'text' : x.dataset.v === pst));
    $('#textModeBtn').classList.toggle('on', on);
    $('#tajLegend').classList.toggle('hidden', !on || !store.get('legendOpen', false));
    const qpc = !!(window.qpcOn && window.qpcOn());
    $('.page-frame').classList.toggle('text', on || qpc);
    $('.page-frame').classList.toggle('qpc', qpc);
    $('#textPages').classList.toggle('hidden', !on && !qpc);
    if (typeof C !== 'undefined' && C && C.ok) setPage(page, true);
  }
  $('#textModeBtn').onclick = () => setTextMode(!window.textMode);
  window.setTextMode = setTextMode;
  window.setLineMode = () => {};
  window.setTajColors = (v) => { colors = v; store.set('tajColors', v); const c = $('#tajColors'); if (c) c.checked = v; $('#textPages').classList.toggle('nocol', !v); };
  window.setTextSize = (v) => { tsize = Math.max(18, Math.min(48, v)); store.set('textSize', tsize); $('#textPages').style.setProperty('--tsize', tsize + 'px'); };

  // font size via the zoom buttons while in text mode
  const sizeBy = (d) => { tsize = Math.max(18, Math.min(48, tsize + d)); store.set('textSize', tsize); $('#textPages').style.setProperty('--tsize', tsize + 'px'); };
  $('#zoomIn').addEventListener('click', (e) => { if (window.textMode) { e.stopImmediatePropagation(); sizeBy(2); } }, true);
  $('#zoomOut').addEventListener('click', (e) => { if (window.textMode) { e.stopImmediatePropagation(); sizeBy(-2); } }, true);

  // legend + colour toggle
  $('#tajLegend').innerHTML = `<label class="chk"><input type="checkbox" id="tajColors"${colors ? ' checked' : ''}> ألوان التجويد</label>` +
    LEGEND.map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join('');
  $('#tajColors').onchange = (e) => window.setTajColors(e.target.checked);

  // النسخ: تُنسخ الآيات المحددة كاملة من النص العثماني الموثّق مع مرجعها
  document.addEventListener('copy', (e) => {
    const sel = window.getSelection();
    if (!sel.rangeCount || !$('#textPages').contains(sel.anchorNode)) return;
    const ays = [...$$('#textPages .ay')].filter((a) => sel.containsNode(a, true));
    if (!ays.length) return;
    const keys = []; ays.forEach((a) => { const k = a.dataset.s + ':' + a.dataset.a; if (!keys.includes(k)) keys.push(k); });
    const parts = keys.map((k) => { const [s, a] = k.split(':').map(Number); const x = window.qpcAyah(s, a); return x ? `${x.text} (${AR(a)})` : ''; }).filter(Boolean);
    if (!parts.length) return;
    const [s1, a1] = keys[0].split(':').map(Number), [s2, a2] = keys[keys.length - 1].split(':').map(Number);
    const refTxt = s1 === s2 ? `[سورة ${C.surahs[s1 - 1].name}: ${a1 === a2 ? AR(a1) : AR(a1) + '–' + AR(a2)}]` : `[${C.surahs[s1 - 1].name} ${AR(a1)} – ${C.surahs[s2 - 1].name} ${AR(a2)}]`;
    const text = parts.join(' ');
    e.clipboardData.setData('text/plain', `﴿${text}﴾ ${refTxt}`);
    e.clipboardData.setData('text/html', `<div dir="rtl" style="font-family:'Amiri Quran','Traditional Arabic',serif;font-size:20pt;line-height:2">﴿${text.replace(/</g, '&lt;')}﴾ <span style="font-size:12pt;color:#666">${refTxt}</span></div>`);
    e.preventDefault();
    toast(keys.length > 1 ? `نُسخت ${AR(keys.length)} آيات كاملة` : 'نُسخت الآية كاملة');
  });

  const waitC = setInterval(() => { if (typeof C !== 'undefined' && C && C.ok) { clearInterval(waitC); setTextMode(window.textMode); } }, 200);
})();

