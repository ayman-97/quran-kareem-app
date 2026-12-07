'use strict';
(function () {
  const RULES = {
    h: ['#9a9a9a', 'همزة وصل (لا تُنطق)'], s: ['#9a9a9a', 'حرف لا يُنطق'], l: ['#9a9a9a', 'لام شمسية'],
    n: ['#537FFF', 'مد طبيعي (حركتان)'], p: ['#4050FF', 'مد جائز (٢ أو ٤ أو ٦ حركات)'], m: ['#000EBC', 'مد لازم (٦ حركات)'],
    o: ['#2144C1', 'مد واجب متصل (٤–٥ حركات)'], q: ['#DD0008', 'قلقلة'], c: ['#D500B7', 'إخفاء شفوي'], f: ['#9400A8', 'إخفاء'],
    w: ['#58B800', 'إدغام شفوي'], i: ['#26BFFD', 'إقلاب'], a: ['#169777', 'إدغام بغنة'], u: ['#169200', 'إدغام بلا غنة'],
    d: ['#A1A1A1', 'إدغام متجانسين'], b: ['#A1A1A1', 'إدغام متقاربين'], g: ['#FF7E1E', 'غنة (حركتان)']
  };
  const LEGEND = [['g', 'غنة'], ['f', 'إخفاء'], ['a', 'إدغام بغنة'], ['u', 'إدغام بلا غنة'], ['i', 'إقلاب'], ['q', 'قلقلة'], ['n', 'مد طبيعي'], ['p', 'مد جائز'], ['o', 'مد واجب'], ['m', 'مد لازم'], ['h', 'لا يُنطق']];
  window.textMode = store.get('textMode', !!window.IS_MOBILE);
  let tsize = store.get('textSize', 27);
  let colors = store.get('tajColors', true);
  const cache = {};
  const escT = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const fixChars = (t) => t.replace(/ٲ/g, 'ٰ');

  // raw "[x:123[text]" markup -> tokens [{c, ch}]
  function tokens(raw) {
    // محلّل بمكدّس: يدعم الوسوم المتداخلة مثل [o[ُوٓ[s[اْ]‌ۖ] ويتجاهل الأقواس الشاذّة
    const out = [], stack = [], re = /^\[([a-z])(?::\d+)?\[/;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      if (ch === '[') { const m = re.exec(raw.slice(i, i + 12)); if (m) { stack.push(m[1]); i += m[0].length - 1; } continue; }
      if (ch === ']') { stack.pop(); continue; }
      out.push({ c: stack.length ? stack[stack.length - 1] : null, ch });
    }
    return out;
  }
  function toHtml(toks) {
    let html = '', cur, buf = '';
    const flush = () => {
      if (!buf) return;
      const t = escT(fixChars(buf)).replace(WAQF_RE, (m) => `<span class="wq" data-wq="${m}">${m}</span>`);
      html += cur && colors && RULES[cur] ? `<span class="tj" style="color:${RULES[cur][0]}" title="${RULES[cur][1]}">${t}</span>` : t;
      buf = '';
    };
    for (const k of toks) { if (k.c !== cur) { flush(); cur = k.c; } buf += k.ch; }
    flush();
    return html;
  }
  function stripBasmala(toks) {
    const plain = toks.map((k) => k.ch).join('');
    if (!plain.startsWith('بِسْمِ')) return toks;
    let spaces = 0, i = 0;
    for (; i < plain.length; i++) if (plain[i] === ' ' && ++spaces === 4) break;
    return toks.slice(Array.from(plain.slice(0, i + 1)).length);
  }
  const WAQF = { '\u06D6': 'صلى — الوصل أولى، ويجوز الوقف', '\u06D7': 'قلى — الوقف أولى، ويجوز الوصل', '\u06D8': 'م — وقف لازم، يجب الوقف هنا', '\u06D9': 'لا — لا تقف هنا', '\u06DA': 'ج — وقف جائز، يستوي الوقف والوصل', '\u06DB': '∴ تعانق الوقف — قف على أحد الموضعين لا كليهما', '\u06DC': 'س — سكتة لطيفة بلا تنفس' };
  window.WAQF = WAQF;
  const WAQF_RE = /[\u06D6-\u06DC]/g;
  const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';

  async function pageData(n) {
    if (cache[n]) return cache[n];
    const r = await window.api.tajweedPage(n);
    if (!r.ok) throw new Error(r.error);
    cache[n] = r.ayat; return r.ayat;
  }
  function pageHtml(n, ayat) {
    let h = '';
    for (const x of ayat) {
      let toks = tokens(x.t);
      if (x.a === 1) {
        h += `<div class="sura-hd"><span>سورة ${C.surahs[x.s - 1].name}</span></div>`;
        if (x.s !== 1 && x.s !== 9) { toks = stripBasmala(toks); h += `<div class="basmala">${BASMALA}</div>`; }
      }
      if (x.mk && !(x.s === 1 && x.a === 1)) {
        const q = (x.mk - 1) % 4, hz = Math.ceil(x.mk / 4);
        const lbl = (x.mk - 1) % 8 === 0 ? `الجزء ${AR(Math.ceil(x.mk / 8))}` : ['الحزب', 'ربع الحزب', 'نصف الحزب', 'ثلاثة أرباع الحزب'][q] + ' ' + AR(hz);
        h += `<span class="hzb" title="${lbl}"><b>۞</b>${lbl}</span>`;
      }
      const mk = (window.playAyah && window.playAyah.s === x.s && window.playAyah.a === x.a ? ' playing' : '') + (window.hlAyah && window.hlAyah.s === x.s && window.hlAyah.a === x.a ? ' hl' : '');
      h += `<span class="ay${mk}" data-s="${x.s}" data-a="${x.a}">${toHtml(toks)}</span> <span class="ayn">۝${AR(x.a)}</span>${x.sj ? '<span class="sajda" title="سجدة">۩</span>' : ''} `;
    }
    return `<div class="tpage-body">${h}</div><div class="tpage-no">${AR(n)}</div>`;
  }

  /* ---------- Madani 15-line layout ---------- */
  window.lineMode = 'flow';
  const linesCache = {};
  async function pageLines(n) {
    if (linesCache[n]) return linesCache[n];
    const r = await window.api.pageLines(n);
    if (!r.ok) throw new Error(r.error);
    linesCache[n] = r.ayat; return r.ayat;
  }
  function wordsOf(toks) {
    const ws = [[]];
    for (const k of toks) { if (k.ch === ' ') { if (ws[ws.length - 1].length) ws.push([]); } else ws[ws.length - 1].push(k); }
    return ws.filter((w) => w.length);
  }
  function marks(x) {
    return ' ' + ((window.playAyah && window.playAyah.s === x.s && window.playAyah.a === x.a ? 'playing ' : '') + (window.hlAyah && window.hlAyah.s === x.s && window.hlAyah.a === x.a ? 'hl' : '')).trim();
  }
  function linesHtml(n, lines, taj) {
    const tmap = {}; for (const x of taj || []) tmap[x.s + ':' + x.a] = x;
    const L = {}, firstAyah = {}, side = {};
    for (const v of lines) {
      const tx = tmap[v.s + ':' + v.a];
      let tw = null;
      if (tx) { let toks = tokens(tx.t); if (v.a === 1 && v.s !== 1 && v.s !== 9) toks = stripBasmala(toks); const ws = wordsOf(toks); if (ws.length === v.w.filter((w) => !w.e).length) tw = ws; }
      let wi = 0, first = true;
      for (const w of v.w) {
        if (first) { if (!(w.l in firstAyah)) firstAyah[w.l] = v; if (tx && tx.mk && !(v.s === 1 && v.a === 1)) side[w.l] = tx.mk; first = false; }
        let part;
        if (w.e) part = `<span class="ayn">\u06DD${AR(v.a)}</span>${tx && tx.sj ? '<span class="sajda" title="سجدة">۩</span>' : ''}`;
        else { part = `<span class="ay${marks(v)}" data-s="${v.s}" data-a="${v.a}">${tw ? toHtml(tw[wi]) : escT(w.t).replace(WAQF_RE, (m) => `<span class="wq" data-wq="${m}">${m}</span>`)}</span>`; wi++; }
        (L[w.l] = L[w.l] || []).push(part);
      }
    }
    const used = Object.keys(L).map(Number);
    const maxL = n <= 2 ? Math.max(...used) : 15;
    const last = lines[lines.length - 1];
    const lastSur = C.surahs[last.s - 1];
    const header = (S) => `<div class="mline hd"><div class="sura-hd"><span>سورة ${C.surahs[S - 1].name}</span></div></div>`;
    const basm = `<div class="mline bs">${BASMALA}</div>`;
    let out = '';
    for (let l = 1; l <= maxL; l++) {
      if (L[l]) {
        const items = L[l];
        const words = items.filter((x) => x.startsWith('<span class="ay')).length;
        const hz = side[l] ? (() => { const mk = side[l], q = (mk - 1) % 4, hz2 = Math.ceil(mk / 4); const lbl = (mk - 1) % 8 === 0 ? `الجزء ${AR(Math.ceil(mk / 8))}` : ['الحزب', 'ربع الحزب', 'نصف الحزب', 'ثلاثة أرباع الحزب'][q] + ' ' + AR(hz2); return `<span class="hzb-m" title="${lbl}">۞<small>${lbl}</small></span>`; })() : '';
        out += `<div class="mline${n <= 2 || words < 4 ? ' c' : ''}">${hz}${items.join(' ')}</div>`;
        continue;
      }
      // a run of empty lines: surah header (+ basmala)
      let r = l; while (r + 1 <= maxL && !L[r + 1]) r++;
      const len = r - l + 1;
      let S = null;
      if (r + 1 <= maxL && firstAyah[r + 1] && firstAyah[r + 1].a === 1) S = firstAyah[r + 1].s;
      else if (r === maxL && last.a === lastSur.pages.length && last.s < 114) S = last.s + 1;
      const blocks = [];
      if (S) { blocks.push(header(S)); if (S !== 1 && S !== 9 && (len >= 2 || r === maxL)) blocks.push(basm); }
      while (blocks.length < len) blocks.unshift('<div class="mline"></div>');
      out += blocks.slice(blocks.length - len).join('');
      l = r;
    }
    return `<div class="tpage-body mlines">${out}</div><div class="tpage-no">${AR(n)}</div>`;
  }
  function fitLines(el) {
    const body = el.querySelector('.tpage-body.mlines');
    if (!body || el.clientHeight < 100) return;
    // whole page must fit the frame height: 15 lines (+ page number)
    body.style.fontSize = '';
    const n = body.children.length || 15;
    const availH = el.clientHeight - (el.querySelector('.tpage-no') ? el.querySelector('.tpage-no').offsetHeight : 0) - 30;
    const want = parseFloat(getComputedStyle(body).fontSize);
    const maxFs = availH / (n * 1.95);
    if (want > maxFs) body.style.fontSize = Math.max(12, maxFs) + 'px';
    el.querySelectorAll('.mline').forEach((ln) => {
      ln.style.fontSize = '';
      if (ln.clientWidth < 80) return; // not laid out yet (hidden view) — fit again when visible
      const base = parseFloat(getComputedStyle(ln).fontSize);
      for (let i = 0; i < 8 && ln.scrollWidth > ln.clientWidth; i++) {
        const next = parseFloat(getComputedStyle(ln).fontSize) * Math.min(0.98, ln.clientWidth / ln.scrollWidth);
        ln.style.fontSize = Math.max(base * 0.55, next) + 'px';
        if (next <= base * 0.55) break;
      }
    });
  }
  window.addEventListener('resize', () => $$('#textPages .tpage.lines').forEach(fitLines));
  try { new ResizeObserver(() => $$('#textPages .tpage.lines').forEach(fitLines)).observe($('#textPages')); } catch {}
  document.addEventListener('viewshown', (e) => { if (e.detail === 'mushaf') setTimeout(() => $$('#textPages .tpage.lines').forEach(fitLines), 60); });
  document.addEventListener('fullscreenchange', () => setTimeout(() => $$('#textPages .tpage.lines').forEach(fitLines), 300));

  async function renderText(pages) {
    const box = $('#textPages');
    box.style.setProperty('--tsize', tsize + 'px');
    box.innerHTML = pages.map((n) => `<div class="tpage" data-n="${n}"><div class="tload">جارٍ تحميل الصفحة ${AR(n)}…</div></div>`).join('');
    for (const n of pages) {
      const el = box.querySelector(`.tpage[data-n="${n}"]`);
      try {
        let done = false;
        if (window.lineMode === 'lines') {
          try {
            const [ln, taj] = await Promise.all([pageLines(n), pageData(n).catch(() => null)]);
            if (!el.isConnected) return;
            el.innerHTML = linesHtml(n, ln, taj);
            el.classList.add('lines'); fitLines(el); requestAnimationFrame(() => fitLines(el)); document.fonts.ready.then(() => fitLines(el)); setTimeout(() => fitLines(el), 400); done = true;
          } catch (e) { /* fall back to flowing text */ }
        }
        if (!done) {
          const ayat = await pageData(n);
          if (!el.isConnected) return;
          el.classList.remove('lines');
          el.innerHTML = pageHtml(n, ayat);
        }
        const target = el.querySelector('.ay.playing, .ay.hl');
        if (target) target.scrollIntoView({ block: 'center', behavior: 'smooth' });
      } catch (e) {
        if (!el.isConnected) return;
        el.innerHTML = `<div class="tload">تعذّر تحميل نص المصحف المجوَّد.<br>يحتاج هذا الوضع إلى الإنترنت مرة واحدة لتنزيل نص المصحف (حوالي ٥ ميغابايت)، ثم يعمل دائماً بدون اتصال.<br><br><button class="primary" id="textRetry">إعادة المحاولة</button> <button id="textBack">العودة إلى الصور</button></div>`;
        $('#textRetry').onclick = () => renderText(pages);
        $('#textBack').onclick = () => setTextMode(false);
        return;
      }
    }
  }
  window.renderText = renderText;
  window.tajweedAyahHtml = (x) => toHtml(x.a === 1 && x.s !== 1 && x.s !== 9 ? stripBasmala(tokens(x.t)) : tokens(x.t));
  window.tajweedPageData = pageData;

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
  window.setTajColors = (v) => { colors = v; store.set('tajColors', v); const c = $('#tajColors'); if (c) c.checked = v; if (window.textMode) setPage(page, true); };
  window.setTextSize = (v) => { tsize = Math.max(18, Math.min(48, v)); store.set('textSize', tsize); $('#textPages').style.setProperty('--tsize', tsize + 'px'); $$('#textPages .tpage.lines').forEach(fitLines); };

  // font size via the zoom buttons while in text mode
  const sizeBy = (d) => { tsize = Math.max(18, Math.min(48, tsize + d)); store.set('textSize', tsize); $('#textPages').style.setProperty('--tsize', tsize + 'px'); $$('#textPages .tpage.lines').forEach(fitLines); };
  $('#zoomIn').addEventListener('click', (e) => { if (window.textMode) { e.stopImmediatePropagation(); sizeBy(2); } }, true);
  $('#zoomOut').addEventListener('click', (e) => { if (window.textMode) { e.stopImmediatePropagation(); sizeBy(-2); } }, true);

  // legend + colour toggle
  $('#tajLegend').innerHTML = `<label class="chk"><input type="checkbox" id="tajColors"${colors ? ' checked' : ''}> ألوان التجويد</label>` +
    LEGEND.map(([k, t]) => `<span><i style="background:${RULES[k][0]}"></i>${t}</span>`).join('');
  $('#tajColors').onchange = (e) => { colors = e.target.checked; store.set('tajColors', colors); if (window.textMode) setPage(page, true); };

  // copy: add the surah/ayah reference after the copied text
  document.addEventListener('copy', (e) => {
    const sel = window.getSelection();
    if (!window.textMode || !sel.rangeCount || !$('#textPages').contains(sel.anchorNode)) return;
    const ays = [...$$('#textPages .ay')].filter((a) => sel.containsNode(a, true));
    if (!ays.length) return;
    const s1 = +ays[0].dataset.s, a1 = +ays[0].dataset.a, s2 = +ays[ays.length - 1].dataset.s, a2 = +ays[ays.length - 1].dataset.a;
    const refTxt = s1 === s2 ? `[سورة ${C.surahs[s1 - 1].name}: ${a1 === a2 ? AR(a1) : AR(a1) + '–' + AR(a2)}]` : `[${C.surahs[s1 - 1].name} ${AR(a1)} – ${C.surahs[s2 - 1].name} ${AR(a2)}]`;
    const div = document.createElement('div');
    div.appendChild(sel.getRangeAt(0).cloneContents());
    div.querySelectorAll('.tj').forEach((sp) => { sp.removeAttribute('title'); sp.removeAttribute('class'); });
    div.querySelectorAll('.ay,.ayn,.sajda,.tline,.tpage-body').forEach((x) => x.removeAttribute('class'));
    const text = sel.toString().replace(/\s+/g, ' ').trim();
    e.clipboardData.setData('text/plain', `﴿${text}﴾ ${refTxt}`);
    e.clipboardData.setData('text/html', `<div dir="rtl" style="font-family:'Amiri Quran','Traditional Arabic',serif;font-size:20pt;line-height:2">﴿${div.innerHTML}﴾ <span style="font-size:12pt;color:#666">${refTxt}</span></div>`);
    e.preventDefault();
    toast('نُسخ النص مع ألوان التجويد');
  });

  const waitC = setInterval(() => { if (typeof C !== 'undefined' && C && C.ok) { clearInterval(waitC); setTextMode(window.textMode); } }, 200);
})();

/* waqf tooltip */
(function () {
  const tip = document.createElement('div'); tip.className = 'wq-tip hidden'; document.body.appendChild(tip);
  document.addEventListener('mouseover', (e) => {
    const w = e.target.closest && e.target.closest('.wq');
    if (!w) { tip.classList.add('hidden'); return; }
    tip.innerHTML = `<b>${w.dataset.wq}</b> ${window.WAQF[w.dataset.wq] || ''}`;
    const r = w.getBoundingClientRect();
    tip.classList.remove('hidden');
    tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, r.left + r.width / 2 - tip.offsetWidth / 2)) + 'px';
    tip.style.top = (r.top - tip.offsetHeight - 8) + 'px';
  });
})();
