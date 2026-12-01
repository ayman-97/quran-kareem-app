'use strict';
/* search, per-ayah menu, verse-by-verse recitation with highlighting */
window.VERSE_RECITERS = [
  ['ar.alafasy', 'مشاري العفاسي', 128], ['ar.husary', 'محمود خليل الحصري (مرتل)', 128], ['ar.husarymujawwad', 'الحصري (مجوّد)', 128],
  ['ar.minshawi', 'محمد صديق المنشاوي (مرتل)', 128], ['ar.minshawimujawwad', 'المنشاوي (مجوّد)', 64], ['ar.abdulbasitmurattal', 'عبد الباسط عبد الصمد (مرتل)', 192],
  ['ar.abdulsamad', 'عبد الباسط عبد الصمد (مجوّد)', 64], ['ar.abdurrahmaansudais', 'عبد الرحمن السديس', 192], ['ar.saoodshuraym', 'سعود الشريم', 64],
  ['ar.mahermuaiqly', 'ماهر المعيقلي', 128], ['ar.hudhaify', 'علي الحذيفي', 128], ['ar.ahmedajamy', 'أحمد العجمي', 128],
  ['ar.muhammadayyoub', 'محمد أيوب', 128], ['ar.muhammadjibreel', 'محمد جبريل', 128], ['ar.shaatree', 'أبو بكر الشاطري', 128],
  ['ar.abdullahbasfar', 'عبد الله بصفر', 192], ['ar.hanirifai', 'هاني الرفاعي', 192], ['ar.aymanswoaid', 'أيمن سويد (تعليمي)', 64],
  ['ar.ibrahimakhbar', 'إبراهيم الأخضر', 32]
];
/* نقل اختيارات القرّاء القديمة إلى المعرّفات الصحيحة */
(function () {
  const OLD = { 'ar.abdulbasit': 'ar.abdulbasitmurattal', 'ar.abdulbasitmujawwad': 'ar.abdulsamad', 'ar.sudais': 'ar.abdurrahmaansudais', 'ar.shuraim': 'ar.saoodshuraym', 'ar.ajamy': 'ar.ahmedajamy', 'ar.muhammadayoub': 'ar.muhammadayyoub' };
  try {
    const ve = store.get('verseEd', ''); if (OLD[ve]) store.set('verseEd', OLD[ve]);
    const rc = store.get('reciter', ''); if (typeof rc === 'string' && rc.startsWith('v:') && OLD[rc.slice(2)]) store.set('reciter', 'v:' + OLD[rc.slice(2)]);
  } catch {}
})();
(function () {
  let offsets = null;
  const gNum = (s, a) => {
    if (!offsets) { offsets = [0]; for (let i = 0; i < 114; i++) offsets.push(offsets[i] + C.surahs[i].pages.length); }
    return offsets[s - 1] + a;
  };
  const verseUrl = (ed, s, a) => { const r = VERSE_RECITERS.find((x) => x[0] === ed) || VERSE_RECITERS[0]; return `https://cdn.islamic.network/quran/audio/${r[2]}/${r[0]}/${gNum(s, a)}.mp3`; };
  const curVerseEd = () => { const v = $('#reciterSel').value; return v.startsWith('v:') ? v.slice(2) : store.get('verseEd', 'ar.alafasy'); };
  function verseQueue(ed, s, a, onlyOne) {
    const name = (VERSE_RECITERS.find((x) => x[0] === ed) || VERSE_RECITERS[0])[1];
    const q = [];
    for (let si = s; si <= 114; si++) {
      const sur = C.surahs[si - 1];
      for (let ai = si === s ? a : 1; ai <= sur.pages.length; ai++) {
        q.push({ url: verseUrl(ed, si, ai), abs: true, verse: true, s: si, a: ai, page: sur.pages[ai - 1], title: `سورة ${sur.name} — الآية ${AR(ai)}`, sub: name });
        if (onlyOne) return q;
      }
    }
    return q;
  }
  window.playVerses = (ed, s, a) => {
    store.set('verseEd', ed);
    if (!s) { const first = firstAyahOfPage(spread ? pairStart(page) : page); s = first.s; a = first.a; }
    if (!window.textMode) toast('تتبّع الآية يظهر في وضع «نص»');
    playQueue(verseQueue(ed, s, a));
  };
  function firstAyahOfPage(p) {
    for (const sur of C.surahs) { const i = sur.pages.indexOf(p); if (i >= 0) return { s: sur.n, a: i + 1 }; }
    return { s: 1, a: 1 };
  }
  function applyMarks() {
    $$('#textPages .ay').forEach((el) => {
      const s = +el.dataset.s, a = +el.dataset.a;
      el.classList.toggle('playing', !!(window.playAyah && window.playAyah.s === s && window.playAyah.a === a));
      el.classList.toggle('hl', !!(window.hlAyah && window.hlAyah.s === s && window.hlAyah.a === a));
    });
    const t = $('#textPages .ay.playing');
    if (t) t.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  window.setPlayingAyah = (it) => { window.playAyah = it ? { s: it.s, a: it.a } : null; applyMarks(); };

  /* ---------- search ---------- */
  let searchMode = store.get('searchMode', 'part');
  async function runSearch() {
    const q = $('#qSearch').value.trim();
    if (q.length < 2) { toast('اكتب حرفين على الأقل'); return; }
    $('#searchOverlay').classList.remove('hidden');
    $('#srStats').innerHTML = '<div class="status">جارٍ البحث…</div>'; $('#srList').innerHTML = '';
    $('#srTitle').textContent = `البحث عن «${q}»`;
    $$('#srModes button').forEach((b) => b.classList.toggle('on', b.dataset.m === searchMode));
    const r = await window.api.quranSearch(q, searchMode);
    if (!r.ok) { $('#srStats').innerHTML = '<div class="status">يحتاج البحث إلى تنزيل نص المصحف مرة واحدة من الإنترنت، ثم يعمل دائماً بدون اتصال.<br>تأكد من الاتصال ثم أعد المحاولة.</div>'; return; }
    if (!r.total) { $('#srStats').innerHTML = '<div class="status">لا توجد نتائج. جرّب «جزء من كلمة» أو كلمة أقصر.</div>'; return; }
    const surs = Object.entries(r.bySurah).map(([s, n]) => [+s, n]).sort((a, b) => b[1] - a[1]);
    const max = surs[0][1];
    $('#srStats').innerHTML = `<div class="sr-sum">وردت <b>${AR(r.total)}</b> مرة في <b>${AR(r.ayat)}</b> آية، في <b>${AR(surs.length)}</b> سورة</div>
      <div class="sr-bars">${surs.slice(0, 12).map(([s, n]) => `<div class="sr-bar" data-sfilter="${s}" title="عرض نتائج هذه السورة فقط"><span class="nm">${C.surahs[s - 1].name}</span><span class="tr"><i style="width:${n / max * 100}%"></i></span><span class="ct">${AR(n)}</span></div>`).join('')}</div>
      ${surs.length > 12 ? `<div class="sr-more">و${AR(surs.length - 12)} سورة أخرى</div>` : ''}`;
    const norm = (t) => t.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
    const nq = norm(q);
    const mark = (t) => {
      const words = t.split(' ');
      return words.map((w) => (norm(w).includes(nq) || (searchMode === 'word' && norm(w).endsWith(nq.replace(/^ال/, ''))) ? `<mark>${w}</mark>` : w)).join(' ');
    };
    const draw = (filter) => {
      $('#srList').innerHTML = r.results.filter((x) => !filter || x.s === filter).map((x) => `<div class="sr-it" data-s="${x.s}" data-a="${x.a}" data-p="${x.p}">
        <div class="sr-ref">${C.surahs[x.s - 1].name} ${AR(x.a)} · ص ${AR(x.p)}</div><div class="sr-tx">${mark(x.t)}</div></div>`).join('')
        + (r.results.length >= 1000 ? '<div class="sr-more">تُعرض أول ١٠٠٠ آية فقط</div>' : '');
    };
    draw();
    $('#srStats').onclick = (e) => { const b = e.target.closest('[data-sfilter]'); if (b) { const s = +b.dataset.sfilter; $$('.sr-bar').forEach((x) => x.classList.toggle('on', x === b && !b.classList.contains('on'))); draw(b.classList.contains('on') ? s : null); } };
  }
  $('#qSearch').addEventListener('keydown', (e) => { if (e.key === 'Enter') runSearch(); });
  $('#qSearchBtn').onclick = runSearch;
  $('#srModes').onclick = (e) => { const b = e.target.closest('[data-m]'); if (b) { searchMode = b.dataset.m; store.set('searchMode', searchMode); runSearch(); } };
  $('#srClose').onclick = () => $('#searchOverlay').classList.add('hidden');
  $('#srList').onclick = (e) => {
    const it = e.target.closest('.sr-it'); if (!it) return;
    window.hlAyah = { s: +it.dataset.s, a: +it.dataset.a };
    $('#searchOverlay').classList.add('hidden');
    showView('mushaf');
    if (!window.textMode) $('#textModeBtn').click();
    setPage(+it.dataset.p);
    setTimeout(applyMarks, 400);
  };

  /* ---------- per-ayah menu ---------- */
  let menuAyah = null;
  $('#textPages').addEventListener('click', (e) => {
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) return;
    const el = e.target.closest('.ay'); if (!el) return;
    menuAyah = { s: +el.dataset.s, a: +el.dataset.a, el };
    window.hlAyah = { s: menuAyah.s, a: menuAyah.a }; applyMarks();
    const m = $('#ayahMenu');
    $('#amTitle').textContent = `${C.surahs[menuAyah.s - 1].name} — الآية ${AR(menuAyah.a)}`;
    const signs = [...new Set((ayahText(menuAyah.s, menuAyah.a).match(/[\u06D6-\u06DC]/g) || []))];
    $('#amWaqf').innerHTML = signs.length ? '<div class="am-wq-h">علامات الوقف في الآية</div>' + signs.map((c) => `<div class="am-wq"><b>${c}</b>${(window.WAQF || {})[c] || ''}</div>`).join('') : '';
    m.classList.remove('hidden');
    const w = m.offsetWidth, h = m.offsetHeight;
    m.style.left = Math.max(8, Math.min(innerWidth - w - 8, e.clientX - w / 2)) + 'px';
    m.style.top = (e.clientY + h + 20 > innerHeight ? e.clientY - h - 12 : e.clientY + 16) + 'px';
  });
  document.addEventListener('mousedown', (e) => { if (!e.target.closest('#ayahMenu') && !e.target.closest('#textPages .ay')) $('#ayahMenu').classList.add('hidden'); });
  $('#ayahMenu').onclick = async (e) => {
    const b = e.target.closest('[data-am]'); if (!b || !menuAyah) return;
    const { s, a, el } = menuAyah;
    $('#ayahMenu').classList.add('hidden');
    const act = b.dataset.am;
    if (act === 'tabari') openAyahDialog(s, a, 'sel');
    if (act === 'mean') openAyahDialog(s, a, 'mean');
    if (act === 'listen') playQueue(verseQueue(curVerseEd(), s, a, true));
    if (act === 'from') playQueue(verseQueue(curVerseEd(), s, a));
    if (act === 'copy') {
      const spans = $$(`#textPages .ay[data-s="${s}"][data-a="${a}"]`);
      const r = document.createRange(); r.setStartBefore(spans[0]); r.setEndAfter(spans[spans.length - 1]);
      const sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(r);
      document.execCommand('copy'); sl.removeAllRanges();
    }
    if (act === 'image') openShare(s, a, el);
    if (act === 'video' && window.openAyahVideo) openAyahVideo(s, a);
    if (act === 'thread' && window.openThread) openThread(s, a);
    if (act === 'mark') $('#markBtn').click();
    if (act === 'note') openNote(C.surahs[s - 1].pages[a - 1]);
  };

  const ayahHtml = (s, a) => [...$$(`#textPages .ay[data-s="${s}"][data-a="${a}"]`)].map((x) => x.innerHTML).join(' ');
  const ayahText = (s, a) => [...$$(`#textPages .ay[data-s="${s}"][data-a="${a}"]`)].map((x) => x.textContent).join(' ');
  /* ---------- share as image ---------- */
  let shareCur = null;
  async function makeCard(theme) {
    const { s, a, html, plainLen } = shareCur;
    store.set('cardTheme', theme);
    $$('#shThemes [data-th]').forEach((b) => b.classList.toggle('on', b.dataset.th === theme));
    $('#shImg').classList.add('hidden'); $('#shWait').classList.remove('hidden');
    try {
      const url = await window.api.ayahImage({ html, plainLen, plain: shareCur.plain, theme, surah: C.surahs[s - 1].name, num: AR(a), fileName: `سورة-${C.surahs[s - 1].name}-${a}.png` });
      $('#shImg').src = url; $('#shImg').classList.remove('hidden'); $('#shWait').classList.add('hidden');
    } catch (e) { $('#shWait').textContent = 'تعذّر تجهيز الصورة'; }
  }
  function openShare(s, a, el) {
    shareCur = { s, a, html: ayahHtml(s, a).replace(/ title="[^"]*"/g, '').replace(/ class="tj"/g, '').replace(/<span class="wq"[^>]*>([^<]*)<\/span>/g, '$1'), plainLen: ayahText(s, a).length, plain: ayahText(s, a) };
    $('#shareDialog').classList.remove('hidden');
    makeCard(store.get('cardTheme', 'light'));
  }
  $('#shThemes').onclick = (e) => { const b = e.target.closest('[data-th]'); if (b && shareCur) makeCard(b.dataset.th); };
  $('#shClose').onclick = () => $('#shareDialog').classList.add('hidden');
  $('#shSave').onclick = async () => { const p = await window.api.cardSave(); if (p) toast('حُفظت الصورة'); };
  $('#shCopy').onclick = async () => { if (await window.api.cardCopy()) toast('نُسخت الصورة، الصقها حيث تريد'); };

  window.openAyahDialog = (s, a, tab) => openAyahDialog(s, a, tab);
  function openAyahDialog(s, a, tab) {
    const sur = C.surahs[s - 1];
    $('#adTitle').textContent = `سورة ${sur.name} — الآية ${AR(a)}`;
    const html = ayahHtml(s, a);
    $('#adAyah').innerHTML = html ? html + ` <span class="ayn">۝${AR(a)}</span>` : '';
    $('#ayahDialog').classList.remove('hidden');
    const show = (t) => {
      $$('#adTabs button').forEach((x) => x.classList.toggle('on', x.dataset.t === t));
      if (t === 'sel') {
        const src = $('#adSrc').value;
        $('#adBody').innerHTML = '<div class="status">جارٍ التحميل…</div>';
        tafsirForAyah(src, s, a).then((r) => {
          const ltr = /english|french|spanish|indonesian|turkish/.test(src);
          $('#adBody').innerHTML = r.t ? `<div class="ad-mean" dir="${ltr ? 'ltr' : 'rtl'}">${r.from ? `<div class="tf-note">التفسير مشترك مع الآيات من الآية ${AR(r.from)}</div>` : ''}${esc(r.t).split(/\n+/).map((p) => `<p>${p}</p>`).join('')}</div>`
            : '<div class="status">لا يوجد نص لهذه الآية في هذا المصدر.</div>';
        }).catch(() => { $('#adBody').innerHTML = '<div class="status">يحتاج هذا المصدر إلى الإنترنت أول مرة لكل سورة.</div>'; });
      } else {
        $('#adBody').innerHTML = '<div class="status">جارٍ التحميل…</div>';
        window.api.suraText(s).then((r) => {
          const x = r.ok && r.ayat.find((y) => y.aya === a);
          $('#adBody').innerHTML = x ? `<div class="ad-mean">${esc(x.mean).replace(/\n/g, '<br>')}</div><div class="sr-more">المصدر: السراج في بيان غريب القرآن</div>`
            : '<div class="status">تحتاج معاني الكلمات إلى الإنترنت أول مرة لكل سورة.</div>';
        });
      }
    };
    $('#adSrc').innerHTML = tafsirOptions(tafsirId);
    $('#adSrc').onchange = () => show('sel');
    $('#adTabs').onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) show(b.dataset.t); };
    show(tab);
  }
  $('#adClose').onclick = () => $('#ayahDialog').classList.add('hidden');
  $('#ayahDialog').addEventListener('click', (e) => { if (e.target.id === 'ayahDialog') e.target.classList.add('hidden'); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { $('#ayahMenu').classList.add('hidden'); $('#ayahDialog').classList.add('hidden'); $('#searchOverlay').classList.add('hidden'); }
    if (e.ctrlKey && (e.key === 'f' || e.key === 'F' || e.key === 'ب')) { e.preventDefault(); $('#qSearch').focus(); $('#qSearch').select(); }
  });
})();
