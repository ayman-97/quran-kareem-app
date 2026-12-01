'use strict';
window.TAFSIR_SOURCES = [
  ['التفاسير', [
    ['qc:91', 'تفسير السعدي'], ['qe:arabic_mokhtasar', 'المختصر في التفسير'], ['qc:16', 'التفسير الميسر'],
    ['qc:14', 'تفسير ابن كثير'], ['qc:15', 'تفسير الطبري'], ['qc:90', 'تفسير القرطبي'], ['qc:94', 'تفسير البغوي'],
    ['qc:93', 'التفسير الوسيط (طنطاوي)'], ['qe:arabic_seraj', 'معاني الكلمات (السراج)']]],
  ['ترجمات معاني القرآن', [
    ['qe:english_saheeh', 'English — Saheeh International'], ['qe:english_rwwad', 'English — Rowwad'], ['qe:french_hameedullah', 'Français — Hamidullah'],
    ['qe:spanish_garcia', 'Español — García'], ['qe:indonesian_affairs', 'Bahasa Indonesia'], ['qe:turkish_rwwad', 'Türkçe — Rowwad'], ['qe:urdu_junagarhi', 'اردو — جوناگڑھی']]]
];
(function () {
  const ALL = TAFSIR_SOURCES.flatMap((g) => g[1]);
  const LTR = /english|french|spanish|indonesian|turkish/;
  const nameOf = (id) => (ALL.find((x) => x[0] === id) || [id, id])[1];
  const isValid = (id) => ALL.some((x) => x[0] === id);
  window.tafsirIsValid = isValid;
  window.tafsirOptions = (sel) => TAFSIR_SOURCES.map(([g, items]) => `<optgroup label="${g}">${items.map(([id, n]) => `<option value="${id}"${id === sel ? ' selected' : ''}>${n}</option>`).join('')}</optgroup>`).join('');
  const mem = {};
  async function suraTafsir(src, n) {
    const k = src + '/' + n;
    if (mem[k]) return mem[k];
    const r = await window.api.tafsirSura(src, n);
    if (!r.ok) throw new Error(r.error);
    mem[k] = r.ayat; return r.ayat;
  }
  window.tafsirForAyah = async (src, s, a) => {
    const list = await suraTafsir(src, s);
    let i = list.findIndex((x) => x.a === a);
    if (i < 0) return { t: '', from: null };
    if (list[i].t) return { t: list[i].t, from: null };
    // grouped commentary: the explanation is attached to an earlier ayah of the group
    while (i > 0 && !list[i].t) i--;
    return { t: list[i].t, from: list[i].a };
  };
  const paras = (t) => esc(t).split(/\n+/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${p}</p>`).join('');
  function pageAyat(p) {
    const out = [];
    for (const s of C.surahs) { if (p < s.start || p > s.end) continue; s.pages.forEach((pg, i) => { if (pg === p) out.push({ s: s.n, a: i + 1 }); }); }
    return out;
  }
  async function colHtml(src, s, a) {
    try {
      const r = await tafsirForAyah(src, s, a);
      const dir = LTR.test(src) ? 'ltr' : 'rtl';
      if (!r.t) return `<div class="tf-txt muted">لا يوجد نص لهذه الآية في هذا المصدر.</div>`;
      return (r.from ? `<div class="tf-note">التفسير مشترك مع الآيات من الآية ${AR(r.from)}</div>` : '') + `<div class="tf-txt" dir="${dir}">${paras(r.t)}</div>`;
    } catch { return `<div class="tf-txt muted">تعذّر التحميل. يحتاج هذا المصدر إلى الإنترنت أول مرة لكل سورة، ثم يُحفظ على جهازك.</div>`; }
  }
  // renders the cards of a page into a container; compact = side panel
  window.renderTafsirCards = async function (box, p, src, src2, compact) {
    const token = (box.dataset.tok = String(Math.random()));
    const ay = pageAyat(p);
    box.innerHTML = ay.map(({ s, a }) => `<div class="tf-card${compact ? ' compact' : ''}" data-s="${s}" data-a="${a}">
      <div class="tf-ref"><span>سورة ${C.surahs[s - 1].name} · الآية ${AR(a)}</span>${compact ? '' : `<button class="tf-play" data-s="${s}" data-a="${a}" title="استماع للآية">▶</button>`}</div>
      <div class="tf-ayah"></div><div class="tf-cols${src2 ? ' two' : ''}"><div class="tf-col"><div class="tf-txt muted">جارٍ التحميل…</div></div>${src2 ? '<div class="tf-col"><div class="tf-txt muted">جارٍ التحميل…</div></div>' : ''}</div></div>`).join('');
    // ayah text with tajweed colours, when the text has been downloaded
    window.tajweedPageData && window.tajweedPageData(p).then((list) => {
      if (box.dataset.tok !== token) return;
      for (const x of list) { const c = box.querySelector(`.tf-card[data-s="${x.s}"][data-a="${x.a}"] .tf-ayah`); if (c) c.innerHTML = window.tajweedAyahHtml(x) + ` <span class="ayn">۝${AR(x.a)}</span>`; }
    }).catch(() => {});
    for (const { s, a } of ay) {
      const card = box.querySelector(`.tf-card[data-s="${s}"][data-a="${a}"]`);
      const cols = card.querySelectorAll('.tf-col');
      const head = (id) => (src2 ? `<div class="tf-src">${nameOf(id)}</div>` : '');
      const h1 = await colHtml(src, s, a); if (box.dataset.tok !== token) return; cols[0].innerHTML = head(src) + h1;
      if (src2) { const h2 = await colHtml(src2, s, a); if (box.dataset.tok !== token) return; cols[1].innerHTML = head(src2) + h2; }
    }
  };

  /* ---------- tafsir view ---------- */
  let tfSize = store.get('tfSize', 19);
  let cmp = store.get('tfCmp', false), src2 = store.get('tfSrc2', 'qc:14');
  window.setTafsirSize = (v) => { tfSize = Math.max(14, Math.min(32, v)); store.set('tfSize', tfSize); document.documentElement.style.setProperty('--tfsize', tfSize + 'px'); };
  setTafsirSize(tfSize);
  window.renderTafsirView = function () {
    if (!$('#view-tafsir').classList.contains('active')) return;
    const ss = pageSurahs[page] || [1];
    $('#tfSrc').innerHTML = tafsirOptions(tafsirId);
    $('#tfSrc2').innerHTML = tafsirOptions(src2);
    $('#tfCmp').checked = cmp; $('#tfSrc2').disabled = !cmp;
    $('#tfSurah').value = ss[0];
    $('#tfPage').value = page;
    $('#tfHead').innerHTML = `<h2>${nameOf(tafsirId)}${cmp ? ` <span class="vs">مقارنة مع</span> ${nameOf(src2)}` : ''}</h2><span class="sub">سورة ${ss.map((n) => C.surahs[n - 1].name).join(' و ')} · الصفحة ${AR(page)} · الجزء ${AR(juzOf(page))}</span>`;
    renderTafsirCards($('#tfBody'), page, tafsirId, cmp ? src2 : null, false);
    $('#tfBody').scrollTop = 0;
  };
  const setSrc = (v) => { tafsirId = v; store.set('tafsir', v); if ($('#sideTafsirSel')) $('#sideTafsirSel').value = v; renderTafsirView(); loadSideTafsir(); };
  $('#tfSrc').onchange = (e) => setSrc(e.target.value);
  $('#tfSrc2').onchange = (e) => { src2 = e.target.value; store.set('tfSrc2', src2); renderTafsirView(); };
  $('#tfCmp').onchange = (e) => { cmp = e.target.checked; store.set('tfCmp', cmp); renderTafsirView(); };
  $('#tfSurah').innerHTML = '';
  const fillSurahs = () => { if (!$('#tfSurah').options.length) $('#tfSurah').innerHTML = C.surahs.map((s) => `<option value="${s.n}">${AR(s.n)}. ${s.name}</option>`).join(''); };
  $('#tfSurah').onchange = (e) => setPage(C.surahs[e.target.value - 1].start);
  $('#tfPage').onchange = (e) => setPage(+e.target.value);
  $('#tfPrev').onclick = () => setPage(page - 1);
  $('#tfNext').onclick = () => setPage(page + 1);
  $('#tfSmall').onclick = () => setTafsirSize(tfSize - 1);
  $('#tfBig').onclick = () => setTafsirSize(tfSize + 1);
  $('#tfToMushaf').onclick = () => showView('mushaf');
  $('#tfBody').addEventListener('click', (e) => {
    const b = e.target.closest('.tf-play'); if (!b) return;
    const ed = store.get('verseEd', 'ar.alafasy');
    const s = +b.dataset.s, a = +b.dataset.a, sur = C.surahs[s - 1];
    const off = C.surahs.slice(0, s - 1).reduce((t, x) => t + x.pages.length, 0) + a;
    const r = VERSE_RECITERS.find((x) => x[0] === ed) || VERSE_RECITERS[0];
    playQueue([{ url: `https://cdn.islamic.network/quran/audio/${r[2]}/${r[0]}/${off}.mp3`, abs: true, verse: true, s, a, page: sur.pages[a - 1], title: `سورة ${sur.name} — الآية ${AR(a)}`, sub: r[1] }]);
  });
  const waitC = setInterval(() => { if (typeof C !== 'undefined' && C && C.ok) { clearInterval(waitC); fillSurahs(); if (!isValid(tafsirId)) { tafsirId = 'qc:91'; store.set('tafsir', tafsirId); } } }, 100);
})();
