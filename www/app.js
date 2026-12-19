'use strict';
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const AR = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
const qurl = (rel) => (window.mobileUrl ? window.mobileUrl(rel) : 'kalam://c/' + rel.split('/').map(encodeURIComponent).join('/'));
const JUZ = [1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
const store = {
  get(k, d) { try { const v = localStorage.getItem('k_' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('k_' + k, JSON.stringify(v)); } catch {} }
};

let C = null;           // catalogue
let page = store.get('page', 1);
let tafsirId = store.get('tafsir', null);
let zoom = store.get('zoom', 1);
let spread = store.get('spread', false);
let notes = store.get('notes', {});
const pageSurahs = {};  // page -> [surah numbers]

/* ---------- boot ---------- */
async function boot() {
  C = await window.api.catalogue();
  if (!C || !C.ok) { $('#setupOverlay').classList.remove('hidden'); return; }
  $('#setupOverlay').classList.add('hidden');
  // تصحيح صفحات ٥٦ آية لتطابق مصحف المدينة المعروض (طبعة ١٤٤١هـ التي رُسمت بها الخطوط)
  const PFIX = {"5:77":120,"5:83":121,"5:90":122,"6:131":145,"55:17":531,"55:18":531,"55:41":532,"55:68":533,"55:69":533,"68:16":564,"69:35":567,"70:40":569,"74:18":575,"79:16":583,"80:41":586,"80:42":586,"83:5":588,"83:6":588,"83:34":589,"84:25":590,"87:11":592,"87:12":592,"87:13":592,"87:14":592,"87:15":592,"88:23":593,"88:24":593,"88:25":593,"88:26":593,"89:23":594,"90:19":595,"90:20":595,"92:10":596,"92:11":596,"92:12":596,"92:13":596,"92:14":596,"94:3":597,"94:4":597,"94:5":597,"94:6":597,"94:7":597,"94:8":597,"96:13":598,"96:14":598,"96:15":598,"96:16":598,"96:17":598,"96:18":598,"96:19":598,"98:6":599,"98:7":599,"100:6":600,"100:7":600,"100:8":600,"100:9":600};
  for (const k in PFIX) { const [s, a] = k.split(':').map(Number), su = C.surahs[s - 1]; if (su && su.pages && su.pages.length >= a) su.pages[a - 1] = PFIX[k]; }
  for (const su of C.surahs) if (su.pages && su.pages.length) { su.start = su.pages[0]; su.end = su.pages[su.pages.length - 1]; }
  for (const s of C.surahs) {
    for (let p = s.start; p <= s.end; p++) (pageSurahs[p] = pageSurahs[p] || []).push(s.n);
  }
  buildSurahUI();
  buildTafsirSelects();
  buildAudioUI();
  buildLibrary();
  setPage(page, true);
}
$('#pickRoot').onclick = async () => {
  const r = await window.api.pickRoot();
  if (r && r.ok) { location.reload(); } else $('#pickErr').textContent = (r && r.error) || '';
};

/* ---------- tabs ---------- */
function showView(v) {
  $$('#tabs button').forEach((b) => b.classList.toggle('active', b.dataset.view === v));
  $$('.view').forEach((s) => s.classList.toggle('active', s.id === 'view-' + v));
  const CRUMB = { badges: ['star', 'أوسمتي وإنجازاتي'], mushaf: ['book-open', 'المصحف الشريف'], tafsir: ['book-open-text', 'التفسير والترجمة'], audio: ['headphones', 'التلاوات والصوتيات'], adhkar: ['circle-dot', 'الأذكار والتسبيح'], hifz: ['brain', 'الحفظ والمراجعة'], indexes: ['folder-tree', 'فهارس موضوعية'], settings: ['settings', 'الإعدادات'], prayer: ['clock', 'مواقيت الصلاة والقبلة'], seerah: ['scroll-text', 'السيرة النبوية'], ramadan: ['lamp', 'رمضان والعشر الأواخر'], growth: ['target', 'التحديات ومحاسبة النفس'], mood: ['heart', 'آية لحالتك'], vidmaker: ['video', 'فيديو من آية'], garden: ['sprout', 'حديقتك'], thread: ['git-branch', 'خيط الآيات'], salah: ['mosque', 'صفة الصلاة'], nooraniya: ['graduation-cap', 'القاعدة النورانية'], tajweed: ['mic', 'أحكام التجويد'], maarifa: ['heart', 'اعرف ربك'], ruqya: ['shield', 'الرقية الشرعية'], istikhara: ['compass', 'صلاة الاستخارة'], sahw: ['refresh-cw', 'سجود السهو'] };
  $('#crumb').innerHTML = CRUMB[v] ? ic(CRUMB[v][0]) + ' ' + CRUMB[v][1] : '';
  $('#homeBtn').classList.toggle('hidden', v === 'home');
  if (v === 'settings' && window.renderSettings) window.renderSettings();
  if (v === 'tafsir') loadTafsirMain();
  if (v === 'home' && window.renderHome) window.renderHome();
  if (v === 'mushaf') { setTimeout(() => applyZoom(zoom), 0); refreshSurahMeta(); }
  store.set('view', v);
  document.dispatchEvent(new CustomEvent('viewshown', { detail: v }));
}
$$('#tabs button').forEach((b) => (b.onclick = () => showView(b.dataset.view)));

/* ---------- surah lists ---------- */
function surahOptions(sel) {
  sel.innerHTML = C.surahs.map((s) => `<option value="${s.n}">${AR(s.n)}. ${s.name}</option>`).join('');
}
function buildSurahUI() {
  const list = $('#surahList');
  const MD = typeof MADANI !== 'undefined' ? MADANI : new Set();
  list.innerHTML = C.surahs.map((s) => `<div class="item" data-s="${s.n}"><div class="num">${AR(s.n)}</div><div><div class="name">${s.name}</div><div class="meta">${AR(s.pages.length)} آية · ص ${AR(s.start)}<span class="tp${MD.has(s.n) ? ' md' : ''}">${MD.has(s.n) ? 'مدنية' : 'مكية'}</span></div></div></div>`).join('');
  setTimeout(() => { if (typeof MADANI !== 'undefined') $$('#surahList .item').forEach((it) => { const t = it.querySelector('.tp'); const md = MADANI.has(+it.dataset.s); t.classList.toggle('md', md); t.textContent = md ? 'مدنية' : 'مكية'; }); refreshSurahMeta(); }, 300);
  list.onclick = (e) => { const it = e.target.closest('.item'); if (it) setPage(C.surahs[it.dataset.s - 1].start); };
  $('#surahFilter').oninput = (e) => {
    const q = e.target.value.trim().replace(/[أإآ]/g, 'ا');
    $$('#surahList .item').forEach((it) => {
      const s = C.surahs[it.dataset.s - 1];
      it.classList.toggle('hidden', !!q && !s.name.replace(/[أإآ]/g, 'ا').includes(q) && String(s.n) !== q);
    });
  };
  $('#juzList').innerHTML = JUZ.map((p, i) => `<button data-p="${p}">الجزء ${AR(i + 1)}</button>`).join('');
  $('#juzList').onclick = (e) => { const b = e.target.closest('button'); if (b) setPage(+b.dataset.p); };
  const PANELS = { surah: ['#surahFilter', '#surahList'], juz: ['#juzList'], marks: ['#marksList'], wird: ['#wirdPanel'] };
  $$('.side-tabs button').forEach((b) => (b.onclick = () => {
    $$('.side-tabs button').forEach((x) => x.classList.toggle('on', x === b));
    $$('.side .panel').forEach((el) => el.classList.add('hidden'));
    PANELS[b.dataset.list].forEach((sel) => $(sel).classList.remove('hidden'));
    if (b.dataset.list === 'marks') renderMarks();
    if (b.dataset.list === 'wird') renderWird();
  }));
  surahOptions($('#gotoSurah'));
  surahOptions($('#tSurah'));
  const syncAyahMax = (sel, inp) => { inp.max = C.surahs[sel.value - 1].pages.length; if (+inp.value > +inp.max) inp.value = inp.max; };
  $('#gotoSurah').onchange = () => syncAyahMax($('#gotoSurah'), $('#gotoAyah'));
  $('#tSurah').onchange = () => syncAyahMax($('#tSurah'), $('#tAyah'));
  const go = (sel, inp) => {
    const s = C.surahs[sel.value - 1];
    const a = Math.max(1, Math.min(s.pages.length, +inp.value || 1));
    setPage(s.pages[a - 1] || s.start);
  };
  $('#gotoBtn').onclick = () => go($('#gotoSurah'), $('#gotoAyah'));
  $('#tGo').onclick = () => go($('#tSurah'), $('#tAyah'));
  [['#gotoAyah', '#gotoBtn'], ['#tAyah', '#tGo']].forEach(([i, b]) => $(i).addEventListener('keydown', (e) => { if (e.key === 'Enter') $(b).click(); }));
}

function juzOf(p) { let j = 1; JUZ.forEach((s, i) => { if (p >= s) j = i + 1; }); return j; }

/* ---------- page ---------- */
function setPage(p, initial) {
  const raw = Math.round(+p) || 1;
  p = Math.max(1, Math.min(604, raw));
  if (!initial && p !== page && $('#view-mushaf').classList.contains('active')) {
    const fr = $('.page-frame'); fr.classList.remove('turn-next', 'turn-prev'); void fr.offsetWidth; fr.classList.add(p > page ? 'turn-next' : 'turn-prev');
  }
  page = p; store.set('page', p);
  if (!initial) trackRecent(p);
  const o = pairStart(p), o2 = Math.min(604, o + 1);
  if (C.pageImage) {
    $('#pageImg').src = qurl(C.pageImage.replace('%d', spread ? o : p));
    $('#pageImg2').classList.toggle('hidden', !spread || o2 === o);
    if (spread) $('#pageImg2').src = qurl(C.pageImage.replace('%d', o2));
  }
  $('.page-frame').classList.toggle('spread', spread);
  if (window.textMode && window.renderText) window.renderText(spread && o2 !== o ? [o, o2] : [p]);
  else if (window.qpcOn && window.qpcOn()) window.renderQpc(spread && o2 !== o ? [o, o2] : [p]);
  $('#pageInput').value = p; $('#tPage').value = p;
  const ss = pageSurahs[p] || [];
  const ssView = spread ? [...new Set([...(pageSurahs[o] || []), ...(pageSurahs[o2] || [])])] : ss;
  const pgTxt = spread && o2 !== o ? `الصفحتان ${AR(o)}–${AR(o2)}` : `الصفحة ${AR(p)}`;
  const info = `سورة ${ssView.map((n) => `<b class="stag" data-sinfo="${n}" title="معلومات السورة">${C.surahs[n - 1].name}</b>`).join(' و ')} · الجزء ${AR(juzOf(p))} · ${pgTxt}`;
  const wt = `<span class="wirdtag">ورد اليوم: ${AR(todayCount())} / ${AR(wird.daily)}</span>`;
  const nPages = spread ? [o, o2] : [p];
  const nt = nPages.filter((x) => notes[x]).map((x) => `<span class="notetag" data-note="${x}" title="${esc(notes[x]).slice(0, 200)}">📝 ملاحظة ص ${AR(x)}</span>`).join('');
  const ht = window.hifzTag ? window.hifzTag(spread ? [o, o2] : [p]) : '';
  $('#pageInfo').innerHTML = wt + info + nt + ht; $('#tInfo').innerHTML = info;
  $('#noteBtn').classList.toggle('on', !!notes[p]);
  $('#markBtn').classList.toggle('on', marks.includes(p));
  $('#markBtn').title = marks.includes(p) ? 'إزالة العلامة' : 'علامة على هذه الصفحة';
  $$('#surahList .item').forEach((it) => it.classList.toggle('on', ss.includes(+it.dataset.s)));
  const cur = $('#surahList .item.on');
  if (cur && !initial) cur.scrollIntoView({ block: 'nearest' });
  else if (cur) cur.scrollIntoView({ block: 'center' });
  if (ss[0]) { $('#gotoSurah').value = ss[0]; $('#tSurah').value = ss[0]; }
  if (!$('#sideTafsir').classList.contains('hidden')) loadSideTafsir();
  if ($('#view-tafsir').classList.contains('active')) loadTafsirMain();
  // preload neighbours
  if (C.pageImage) [p + 1, p - 1].forEach((n) => { if (n >= 1 && n <= 604) { const i = new Image(); i.src = qurl(C.pageImage.replace('%d', n)); } });
}
function pairStart(p) { return p % 2 ? p : p - 1; }
function stepNext() { if (spread) { const n = pairStart(page) + 2; if (n <= 604) setPage(n); else setPage(605); } else setPage(page + 1); }
function stepPrev() { setPage(spread ? Math.max(1, pairStart(page) - 2) : page - 1); }
$('#prevPage').onclick = $('#edgePrev').onclick = stepPrev;
$('#nextPage').onclick = $('#edgeNext').onclick = stepNext;
$('#tPrev').onclick = () => setPage(page - 1);
$('#tNext').onclick = () => setPage(page + 1);
$('#pageInput').onchange = (e) => setPage(e.target.value);
$('#tPage').onchange = (e) => setPage(e.target.value);
$('#tShowPage').onclick = () => showView('mushaf');
document.addEventListener('keydown', (e) => {
  if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
  const v = document.querySelector('.view.active').id;
  if (v !== 'view-mushaf' && v !== 'view-tafsir') return;
  const inMushaf = v === 'view-mushaf';
  if (e.key === 'ArrowLeft' || e.key === 'PageDown') { inMushaf ? stepNext() : setPage(page + 1); e.preventDefault(); }
  if (e.key === 'ArrowRight' || e.key === 'PageUp') { inMushaf ? stepPrev() : setPage(page - 1); e.preventDefault(); }
  if (e.key === ' ') { togglePlay(); e.preventDefault(); }
});
$('#pageStage').addEventListener('wheel', (e) => {
  if (e.ctrlKey) { e.preventDefault(); applyZoom(zoom + (e.deltaY < 0 ? 0.1 : -0.1)); }
}, { passive: false });
function applyZoom(z) {
  zoom = Math.max(1, Math.min(2.5, Math.round(z * 10) / 10)); store.set('zoom', zoom);
  const st = $('#pageStage');
  st.classList.toggle('zoomed', zoom > 1);
  ['#pageImg', '#pageImg2'].forEach((sel) => { $(sel).style.height = zoom > 1 ? (zoom * (st.clientHeight - 44)) + 'px' : ''; });
}
$('#zoomIn').onclick = () => applyZoom(zoom + 0.2);
$('#zoomOut').onclick = () => applyZoom(zoom - 0.2);
window.addEventListener('resize', () => applyZoom(zoom));

/* ---------- tafsir ---------- */
function buildTafsirSelects() {
  if (!window.tafsirOptions) { setTimeout(buildTafsirSelects, 50); return; }
  if (!window.tafsirIsValid || !tafsirIsValid(tafsirId)) tafsirId = 'qc:91';
  $('#sideTafsirSel').innerHTML = tafsirOptions(tafsirId);
  $('#sideTafsirSel').onchange = (e) => { tafsirId = e.target.value; store.set('tafsir', tafsirId); loadSideTafsir(); };
  $('#tafsirToggle').onclick = () => {
    const box = $('#sideTafsir'); box.classList.toggle('hidden');
    $('#tafsirToggle').classList.toggle('on', !box.classList.contains('hidden'));
    store.set('sideTafsir', !box.classList.contains('hidden'));
    loadSideTafsir(); applyZoom(zoom);
  };
  if (store.get('sideTafsir', false)) $('#tafsirToggle').click();
  $('#sideTafsirOpen').onclick = () => showView('tafsir');
}
function loadSideTafsir() {
  if ($('#sideTafsir').classList.contains('hidden') || !tafsirId || !window.renderTafsirCards) return;
  const box = $('#sideTafsirBody');
  const key = tafsirId + '|' + (spread ? pairStart(page) : page);
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  renderTafsirCards(box, page, tafsirId, null, true);
}
function loadTafsirMain() { if (window.renderTafsirView) renderTafsirView(); }

/* ---------- audio player ---------- */
const audio = $('#audio');
let queue = [], qi = -1, repeat = false, follow = true;
function fmt(t) { if (!isFinite(t)) return '0:00'; t = Math.floor(t); const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); }
function playQueue(items, start = 0) { queue = items; qi = start - 1; next(); }
function playAt(i) {
  if (i < 0 || i >= queue.length) { stop(); return; }
  qi = i; const it = queue[i];
  if (it.verse) startVerse(it, i);
  else { cur = null; ++playTok; audio.dataset.file = ''; pendingSeek = null; audio.src = it.abs ? it.url : qurl(it.url); audio.play().catch(() => {}); }
  showItem(it);
}
// واجهة العنصر الجاري: العنوان وتظليل الآية ومتابعة الصفحة
function showItem(it) {
  $('#npTitle').textContent = it.title; $('#npSub').textContent = it.sub || '';
  if (window.setPlayingAyah) window.setPlayingAyah(it.verse ? it : null);
  const samePage = it.verse && (page === it.page || (spread && pairStart(page) === pairStart(it.page)));
  if (it.page && follow && !samePage && !(it.surah && it.online && (pageSurahs[page] || []).includes(it.surah))) setPage(it.page);
  markPlaying();
  document.body.classList.add('has-audio');
}
function next() { playAt(qi + 1); }
function prev() { playAt(Math.max(0, qi - 1)); }
function stop() { cur = null; ++playTok; audio.dataset.file = ''; pendingSeek = null; if (window.setPlayingAyah) window.setPlayingAyah(null); audio.pause(); audio.removeAttribute('src'); audio.load(); qi = -1; queue = []; $('#pSeek').value = 0; $('#pBar').style.width = '0'; $('#tCur').textContent = $('#tDur').textContent = '0:00'; $('#npTitle').textContent = 'لا يوجد تشغيل'; $('#npSub').textContent = ''; markPlaying(); updPlay(); }
function togglePlay() { if (!audio.src) { if (C) listenFromPage(); return; } audio.paused ? audio.play() : audio.pause(); }
function updPlay() {
  $('#pPlay').innerHTML = ic(audio.paused ? 'play' : 'pause');
  const on = !audio.paused && queue[qi] && queue[qi].page;
  $('#listenBtn').innerHTML = ic(on ? 'pause' : 'play') + `<span>${on ? 'إيقاف' : 'استماع'}</span>`;
  document.body.classList.toggle('has-audio', qi >= 0 && queue.length > 0);
}
audio.onplay = audio.onpause = updPlay;
audio.onended = () => {
  if (cur && cur.mode === 'tm') { resyncTimed(Infinity); if (repeat) { audio.currentTime = cur.from; audio.play().catch(() => {}); return; } }
  if (repeat) { audio.currentTime = cur && cur.lead ? cur.lead : 0; audio.play().catch(() => {}); } else next();
};
audio.onerror = () => {
  if (!audio.src) return;
  if (cur && cur.mode === 'tm' && queue[qi]) { tmBad.add(cur.id); audio.dataset.file = ''; startVerse(queue[qi], qi); return; } // ملف السورة تعذّر: آية آية
  $('#npSub').textContent = 'تعذر تشغيل هذا الملف'; setTimeout(next, 800);
};

/* ---------- تلاوة الآيات بلا توقف ----------
   ١) قرّاء لهم تسجيل السورة كاملة مع توقيت كل آية (Quran.com): تُشغَّل السورة من ملف واحد بوقف القارئ ووصله،
      ويُستعمل التوقيت لتظليل الآية وتقليب الصفحة والبدء من أي آية والتوقف عند آخر الآيات المختارة.
   ٢) غيرهم آية آية: تُنزَّل الآيتان التاليتان مسبقاً، ويُتجاوز السكوت الزائد في أول كل ملف وآخره.
   ٣) ما نُزّل على الجهاز يُشغَّل منه دون إنترنت. */
let playTok = 0, cur = null, pendingSeek = null;
const tmBad = new Set();
const QDC = { 'ar.alafasy': 7, 'ar.husary': 6, 'ar.minshawi': 9, 'ar.abdulbasitmurattal': 2, 'ar.abdulsamad': 1, 'ar.abdurrahmaansudais': 3, 'ar.saoodshuraym': 10, 'ar.shaatree': 4, 'ar.hanirifai': 5, 'ea:Yasser_Ad-Dussary_128kbps': 97, 'ea:Husary_Muallim_128kbps': 12, 'ea:khalefa_al_tunaiji_64kbps': 161 };
window.QDC_RECITERS = QDC;
const recCfg = () => Object.assign({ trim: true }, store.get('reciteCfg', {}), { cont: true }); // التلاوة المتصلة دائماً
window.recCfg = recCfg;
/* مصدر التلاوة المتصلة للقارئ: {k:'q', id} من Quran.com أو {k:'m', id} من mp3quran */
const srcOf = (ed) => { if (QDC[ed]) return { k: 'q', id: QDC[ed] }; const m = /^mq:(\d+)$/.exec(ed || ''); return m ? { k: 'm', id: +m[1] } : null; };
const srcKey = (sr) => sr.k + sr.id;
/* قائمة قرّاء mp3quran الذين لهم توقيت آيات (رواية حفص)، تُجلب مرة وتُحفظ أسبوعاً */
const MQ_SKIP = ['العفاسي', 'الحصري', 'المنشاوي', 'عبدالباسط', 'السديس', 'الشريم', 'الشاطري', 'الرفاعي', 'الدوسري', 'الطنيجي'];
const normAr = (t) => String(t || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/\s+/g, '');
let mqList = null;
async function mqReads(force) {
  if (mqList && !force) return mqList;
  let c = null; try { c = JSON.parse(localStorage.getItem('mqReads') || 'null'); } catch {}
  if (c && c.list && !force && Date.now() - c.at < 7 * 864e5) return (mqList = c.list);
  try {
    const url = 'https://mp3quran.net/api/v3/ayat_timing/reads';
    let j;
    if (window.api.fetchJson) { const r = await window.api.fetchJson(url); if (!r || !r.ok) throw 0; j = r.data; }
    else { const r = await window.api.fetchBin(url); if (!r || !r.ok) throw 0; j = JSON.parse(new TextDecoder().decode(b64Buf(r.data))); }
    const seen = new Set(), list = [];
    for (const x of Array.isArray(j) ? j : []) {
      const n = String(x.name || '').trim(), u = String(x.folder_url || '');
      if (!x.id || !n || !/حفص/.test(x.rewaya || '') || !/^https:\/\/([a-z0-9-]+\.)*mp3quran\.net\//i.test(u) || (x.soar_count || 0) < 100) continue;
      const nn = normAr(n); if (seen.has(nn)) continue;
      if (MQ_SKIP.some((k) => nn.includes(k)) && !(nn.includes('مجود') && !nn.includes('عبدالباسط'))) continue; // موجود من Quran.com
      seen.add(nn); list.push({ id: +x.id, name: n, u: u.endsWith('/') ? u : u + '/' });
    }
    list.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    if (list.length) { localStorage.setItem('mqReads', JSON.stringify({ at: Date.now(), list })); return (mqList = list); }
  } catch {}
  return (mqList = (c && c.list) || []);
}
// إضافة قرّاء mp3quran إلى قائمة الاستماع، ونقل القارئ المحفوظ إن كان من قرّاء ملفات الآيات المنفردة
mqReads().then((list) => {
  for (const r of list) if (!VERSE_RECITERS.some((x) => x[0] === 'mq:' + r.id)) VERSE_RECITERS.push(['mq:' + r.id, r.name]);
  const fix = (ed) => {
    if (VERSE_RECITERS.some((x) => x[0] === ed)) return ed;
    const old = (window.VIDEO_RECITERS || []).find((x) => x[0] === ed);
    return (old && window.verseEdForName && verseEdForName(old[1])) || 'ar.alafasy';
  };
  const ve = store.get('verseEd', 'ar.alafasy'), nv = fix(ve); if (nv !== ve) store.set('verseEd', nv);
  const rc = store.get('reciter', ''); if (typeof rc === 'string' && rc.startsWith('v:')) { const n2 = fix(rc.slice(2)); if (n2 !== rc.slice(2)) store.set('reciter', 'v:' + n2); }
  if (typeof C !== 'undefined' && C && C.ok && typeof fillReciterSel === 'function') fillReciterSel();
});
const edOfItem = (it) => {
  if (it.ed) return it.ed;
  if (/^mq:\d+\//.test(it.url || '')) return 'mq:' + it.url.slice(3).split('/')[0];
  let m = /cdn\.islamic\.network\/quran\/audio\/\d+\/([^/]+)\//.exec(it.url || ''); if (m) return m[1];
  m = /everyayah\.com\/data\/([^/]+)\//.exec(it.url || ''); return m ? 'ea:' + m[1] : '';
};
const audDir = (ed) => ed.replace(/[^A-Za-z0-9_.-]/g, '_');
const p3 = (n) => String(n).padStart(3, '0');
const audHave = {};
async function audList(dir) {
  if (!audHave[dir]) { try { audHave[dir] = new Set((window.api.audHave && await window.api.audHave(dir)) || []); } catch { audHave[dir] = new Set(); } }
  return audHave[dir];
}
const b64Buf = (b64) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
const tmMem = {};
async function getJson(url) {
  if (window.api.fetchJson) { const r = await window.api.fetchJson(url); if (!r || !r.ok) throw new Error('net'); return r.data; }
  const r = await window.api.fetchBin(url); if (!r || !r.ok) throw new Error('net'); return JSON.parse(new TextDecoder().decode(b64Buf(r.data)));
}
async function surahTimings(sr, s, needW) {
  const k = srcKey(sr) + ':' + s, okC = (c) => c && c.u && !(needW && sr.k === 'q' && !c.w);
  if (okC(tmMem[k])) return tmMem[k];
  try { const c = JSON.parse(localStorage.getItem('qtm:' + k) || 'null'); if (okC(c)) return (tmMem[k] = c); } catch {}
  const t = {}, w = {}; let u;
  if (sr.k === 'q') {
    const j = await getJson(`https://api.qurancdn.com/api/qdc/audio/reciters/${sr.id}/audio_files?chapter=${s}&segments=true`); // التوقيت لا يأتي إلا مع segments=true
    const f = ((j && j.audio_files) || [])[0];
    if (!f || !/^https:\/\/download\.quranicaudio\.com\//.test(f.audio_url || '') || !Array.isArray(f.verse_timings) || !f.verse_timings.length) throw new Error('timings');
    for (const v of f.verse_timings) {
      const a = +String(v.verse_key).split(':')[1]; if (!a) continue;
      t[a] = [+v.timestamp_from, +v.timestamp_to];
      // توقيت كل كلمة: [رقم الكلمة، البداية] بالملّي ثانية من أول الملف
      if (Array.isArray(v.segments)) w[a] = v.segments.filter((g) => Array.isArray(g) && g.length >= 3).map((g) => (g.length >= 4 ? [+g[0], +g[2]] : [+g[0], +g[1]]));
    }
    u = f.audio_url;
  } else {
    const R = (await mqReads()).find((x) => x.id === sr.id); if (!R) throw new Error('reciter');
    const j = await getJson(`https://mp3quran.net/api/v3/ayat_timing?surah=${s}&read=${sr.id}`);
    if (!Array.isArray(j) || !j.length) throw new Error('timings');
    let pre = null;
    for (const v of j) { const a = +v.ayah; if (a === 0) { pre = +v.start_time; continue; } if (a > 0) t[a] = [+v.start_time, +v.end_time]; }
    if (t[1] && pre !== null) t[1][0] = Math.min(t[1][0], pre); // الآية الأولى تبدأ بالاستعاذة والبسملة كما سجّلها القارئ
    u = R.u + p3(s) + '.mp3';
  }
  if (!t[1]) throw new Error('timings');
  const c = sr.k === 'q' ? { u, t, w } : { u, t };
  try { localStorage.setItem('qtm:' + k, JSON.stringify(c)); } catch {}
  return (tmMem[k] = c);
}
window.reciteSrc = (ed) => srcOf(ed);
window.surahTimings = surahTimings;
window.mqReadsList = () => mqReads();
audio.addEventListener('loadedmetadata', () => { if (pendingSeek != null) { try { audio.currentTime = pendingSeek; } catch {} pendingSeek = null; } });
function setSrc(url, at) { pendingSeek = at || null; audio.src = url; audio.play().catch(() => {}); }
async function startVerse(it, i) {
  const tok = ++playTok, ed = edOfItem(it), cfg = recCfg(); cur = null;
  const sr = srcOf(ed), id = sr ? srcKey(sr) : null;
  if (sr && !tmBad.has(id)) {
    try {
      const T = await surahTimings(sr, it.s), r = T.t[it.a];
      const have = await audList(id);
      if (tok !== playTok) return;
      if (r) {
        const file = have.has(p3(it.s) + '.mp3') ? qurl(`_audio/${id}/${p3(it.s)}.mp3`) : T.u;
        cur = { mode: 'tm', id, s: it.s, T, from: r[0] / 1000, to: r[1] / 1000 };
        if (audio.dataset.file === file && audio.readyState >= 1) {
          if (Math.abs(audio.currentTime - cur.from) > 0.25) audio.currentTime = cur.from;
          if (audio.paused) audio.play().catch(() => {});
        } else { audio.dataset.file = file; setSrc(file, cur.from); }
        return;
      }
    } catch {}
    if (tok !== playTok) return;
  }
  if (/^mq:/.test(ed)) { $('#npSub').textContent = 'تعذّر تحميل التلاوة؛ تأكد من الاتصال بالإنترنت'; setTimeout(next, 1500); return; } // لا ملفات آيات منفردة لهذا القارئ
  const dir = audDir(ed), name = p3(it.s) + p3(it.a) + '.mp3', have = await audList(dir);
  if (tok !== playTok) return;
  const pf = pre.get(it.url);
  let url = it.url;
  if (pf && pf.blob) url = pf.blob; else if (have.has(name)) url = qurl(`_audio/${dir}/${name}`);
  cur = { mode: 'ay', lead: cfg.trim && pf && pf.lead ? pf.lead : 0, end: cfg.trim && pf && pf.end ? pf.end : 0 };
  audio.dataset.file = '';
  setSrc(url, cur.lead);
  for (let j = i + 1; j <= i + 2 && j < queue.length; j++) if (queue[j].verse) prefetch(queue[j]);
}
// تحميل مسبق للآية التالية وقياس السكوت في أولها وآخرها
const pre = new Map();
let recAC = null;
async function prefetch(it) {
  const ed = edOfItem(it), cfg = recCfg();
  const sr0 = srcOf(ed); if (pre.has(it.url) || (sr0 && !tmBad.has(srcKey(sr0)) && (cfg.cont || sr0.k === 'm'))) return;
  const ent = {}; pre.set(it.url, ent);
  try {
    const dir = audDir(ed), name = p3(it.s) + p3(it.a) + '.mp3', have = await audList(dir);
    let buf;
    if (have.has(name)) buf = await (await fetch(qurl(`_audio/${dir}/${name}`))).arrayBuffer();
    else { const r = await window.api.fetchBin(it.url); if (!r || !r.ok) throw new Error('dl'); buf = b64Buf(r.data); }
    ent.blob = URL.createObjectURL(new Blob([buf], { type: 'audio/mpeg' }));
    try {
      recAC = recAC || new (window.AudioContext || window.webkitAudioContext)();
      const ab = await recAC.decodeAudioData(buf.slice(0)), d = ab.getChannelData(0), sr = ab.sampleRate, n = d.length;
      let mx = 0; for (let k = 0; k < n; k += 8) mx = Math.max(mx, Math.abs(d[k]));
      const th = Math.max(0.006, mx * 0.03), win = Math.round(sr * 0.012);
      const loud = (k) => { for (let j = k; j < Math.min(n, k + win); j += 2) if (Math.abs(d[j]) >= th) return true; return false; };
      let a = 0; while (a < n && !loud(a)) a += win;
      let b = n; while (b > a && !loud(Math.max(0, b - win))) b -= win;
      if (b - a > sr * 0.3) { ent.lead = Math.min(1.5, Math.max(0, a / sr - 0.05)); ent.end = Math.min(n / sr, b / sr + 0.15); if (ent.end > n / sr - 0.05) ent.end = 0; }
    } catch {}
  } catch { pre.delete(it.url); return; }
  while (pre.size > 6) { const k = pre.keys().next().value, e = pre.get(k); if (e && e.blob && audio.src !== e.blob) URL.revokeObjectURL(e.blob); pre.delete(k); }
}
// موضع التشغيل داخل ملف السورة ← الآية المقابلة في قائمة التشغيل
function resyncTimed(t) {
  if (!cur || cur.mode !== 'tm') return;
  let best = -1;
  for (let j = 0; j < queue.length; j++) {
    const x = queue[j], sx = srcOf(edOfItem(x)); if (!x.verse || x.s !== cur.s || !sx || srcKey(sx) !== cur.id) continue;
    const r = cur.T.t[x.a]; if (r && r[0] / 1000 <= t + 0.05) best = j;
  }
  if (best < 0 || best === qi) return;
  const r = cur.T.t[queue[best].a]; qi = best; cur.from = r[0] / 1000; cur.to = r[1] / 1000; showItem(queue[qi]);
}
function reciteTick() {
  if (!cur || audio.paused || audio.seeking) return;
  const t = audio.currentTime;
  if (cur.mode === 'tm') {
    if (t < cur.from - 0.5 || t > cur.to + 0.5) { resyncTimed(t); return; }
    if (t < cur.to - 0.03) return;
    if (repeat) { audio.currentTime = cur.from; return; }
    const it = queue[qi], nx = queue[qi + 1], sn = nx && srcOf(edOfItem(nx)), r = nx && nx.verse && nx.s === cur.s && sn && srcKey(sn) === cur.id ? cur.T.t[nx.a] : null;
    if (r && Math.abs(r[0] / 1000 - cur.to) < 0.3) { qi++; cur.from = r[0] / 1000; cur.to = r[1] / 1000; showItem(nx); return; } // متصلة: لا يُمسّ الصوت
    void it; next();
  } else if (cur.mode === 'ay' && cur.end && t >= cur.end) {
    if (repeat) { audio.currentTime = cur.lead || 0; return; }
    cur = null; next();
  }
}
setInterval(reciteTick, 40);
audio.addEventListener('timeupdate', reciteTick);

/* تنزيل التلاوة للاستماع دون إنترنت */
let dlStop = false;
window.reciteDlStop = () => { dlStop = true; };
window.reciteDownload = async (ed, ayat, onP) => {
  dlStop = false;
  const sr = srcOf(ed), id = sr && (recCfg().cont || sr.k === 'm') ? srcKey(sr) : null, jobs = [];
  if (id) {
    const have = await audList(id);
    for (const s of [...new Set(ayat.map((x) => x[0]))]) { if (have.has(p3(s) + '.mp3')) continue; jobs.push(async () => {
      const T = await surahTimings(sr, s), rel = `_audio/${id}/${p3(s)}.mp3`;
      const r = await window.api.audDl(T.u, rel); if (!r || !r.ok) throw new Error('dl');
      have.add(p3(s) + '.mp3');
    }); }
  } else {
    const dir = audDir(ed), have = await audList(dir);
    let off = null;
    const g = (s, a) => { if (!off) { off = [0]; for (let k = 0; k < 114; k++) off.push(off[k] + C.surahs[k].pages.length); } return off[s - 1] + a; };
    for (const [s, a] of ayat) {
      const name = p3(s) + p3(a) + '.mp3'; if (have.has(name)) continue;
      jobs.push(async () => { const r = await window.api.audDl(verseAudioUrl(ed, s, a, g(s, a)), `_audio/${dir}/${name}`); if (!r || !r.ok) throw new Error('dl'); have.add(name); });
    }
  }
  let done = 0, bad = 0; const total = jobs.length;
  onP && onP(0, total, 0);
  const worker = async () => { while (jobs.length && !dlStop) { const j = jobs.shift(); try { await j(); } catch { bad++; } done++; onP && onP(done, total, bad); } };
  await Promise.all([worker(), worker(), worker()]);
  return { done, total, bad, stopped: dlStop };
};
audio.ontimeupdate = () => { $('#tCur').textContent = fmt(audio.currentTime); $('#tDur').textContent = fmt(audio.duration); if (audio.duration) { $('#pSeek').value = audio.currentTime / audio.duration * 1000; $('#pBar').style.width = (audio.currentTime / audio.duration * 100) + '%'; } };
$('#pSeek').oninput = (e) => { if (audio.duration) audio.currentTime = e.target.value / 1000 * audio.duration; };
$('#pVol').oninput = (e) => { audio.volume = +e.target.value; store.set('vol', audio.volume); };
audio.volume = $('#pVol').value = store.get('vol', 1);
$('#pPlay').onclick = togglePlay; $('#pNext').onclick = next; $('#pPrev').onclick = prev; $('#pStop').onclick = stop;
$('#pRepeat').onclick = () => { repeat = !repeat; $('#pRepeat').classList.toggle('on', repeat); };
$('#followChk').onchange = (e) => { follow = e.target.checked; };

function reciterQueue(r, fromPage, toPage) {
  const items = [];
  for (const p of r.pages) {
    if (p < fromPage || (toPage && p > toPage)) continue;
    const ss = pageSurahs[p] || [];
    items.push({ url: `Audio/${r.id}/${p}.${r.ext}`, page: p, title: `سورة ${ss.map((n) => C.surahs[n - 1].name).join(' و ')} — ص ${AR(p)}`, sub: r.name });
  }
  return items;
}
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let favOnline = store.get('favOnline', []);
let onlineList = null;
const dlDone = {}; // moshafId -> Set of downloaded surahs

function onlineQueue(m, fromSurah, onlyOne) {
  const have = dlDone[m.id] || new Set();
  const items = [];
  for (const n of m.surahs) {
    if (n < fromSurah || (onlyOne && n !== fromSurah)) continue;
    const s = C.surahs[n - 1];
    const nn = String(n).padStart(3, '0');
    const local = have.has(n);
    items.push({ url: local ? `_online/${m.id}/${nn}.mp3` : m.server + nn + '.mp3', abs: !local, online: true, page: s.start, surah: n,
      title: `سورة ${s.name}`, sub: `${m.name} — ${m.moshaf}`, coll: 'o:' + m.id });
  }
  return items;
}
async function loadDl(m) { dlDone[m.id] = new Set(await window.api.dlList(m.id)); return dlDone[m.id]; }

function listenFromPage() {
  const v = $('#reciterSel').value;
  if (!audio.paused && queue[qi] && queue[qi].page) { audio.pause(); return; }
  if (audio.src && audio.paused && queue[qi] && (queue[qi].page === page || (queue[qi].online && (pageSurahs[page] || []).includes(queue[qi].surah)))) { audio.play(); return; }
  if (v.startsWith('v:')) { window.playVerses(v.slice(2)); return; }
  if (v.startsWith('o:')) {
    const m = favOnline.find((x) => 'o:' + x.id === v);
    if (!m) return;
    const ss = pageSurahs[page] || [1];
    const from = ss[ss.length - 1] && C.surahs[ss[ss.length - 1] - 1].start === page ? ss[ss.length - 1] : ss[0];
    loadDl(m).then(() => {
      const q = onlineQueue(m, from);
      if (!q.length) { toast('هذه السورة غير متوفرة لهذا القارئ'); return; }
      playQueue(q);
    });
    return;
  }
  const r = C.audio.reciters.find((x) => x.id === v);
  if (!r) return;
  playQueue(reciterQueue(r, page));
}
$('#listenBtn').onclick = listenFromPage;

function fillReciterSel() {
  const R = C.audio.reciters;
  let html = R.length ? '<optgroup label="على جهازك (حسب الصفحة)">' + R.map((r) => `<option value="${r.id}">${esc(r.name)}</option>`).join('') + '</optgroup>' : '';
  if (favOnline.length) html += '<optgroup label="عبر الإنترنت (حسب السورة)">' + favOnline.map((m) => `<option value="o:${m.id}">${esc(m.name)} — ${esc(m.moshaf)}</option>`).join('') + '</optgroup>';
  if (window.VERSE_RECITERS) html += '<optgroup label="تلاوة متصلة مع تتبّع الآية (عبر الإنترنت)">' + VERSE_RECITERS.map(([id, n]) => `<option value="v:${id}">${n}</option>`).join('') + '</optgroup>';
  $('#reciterSel').innerHTML = html || '<option value="">لا توجد تلاوة</option>';
  const want = store.get('reciter', R[0] && R[0].id);
  $('#reciterSel').value = want;
  if ($('#reciterSel').selectedIndex < 0) $('#reciterSel').selectedIndex = 0;
  $('#listenBtn').disabled = !html;
}

/* ---------- audio view ---------- */
let currentColl = null;
function buildAudioUI() {
  const R = C.audio.reciters;
  fillReciterSel();
  $('#reciterSel').onchange = (e) => store.set('reciter', e.target.value);
  const colls = [
    { key: 'o:list', name: 'قرّاء عبر الإنترنت', sub: 'مئات القرّاء والروايات', icon: ic('globe') },
    ...R.map((r) => ({ key: 'r:' + r.id, name: r.name, sub: 'المصحف المرتل — ' + AR(r.pages.length) + ' صفحة', icon: ic('mic') })),
    ...C.audio.playlists.map((p) => ({ key: 'p:' + p.id, name: p.name, sub: AR(p.items.length) + ' مقطع', icon: ic('music') }))
  ];
  $('#collList').innerHTML = colls.map((c) => `<div class="item" data-k="${c.key}"><div class="num">${c.icon}</div><div><div class="name">${esc(c.name)}</div><div class="meta">${c.sub}</div></div></div>`).join('');
  $('#collList').onclick = (e) => { const it = e.target.closest('.item'); if (it) openColl(it.dataset.k); };
  openColl(R[0] ? 'r:' + R[0].id : 'o:list');
}
function openColl(key) {
  currentColl = key;
  const side = key.startsWith('o:') ? 'o:list' : key;
  $$('#collList .item').forEach((i) => i.classList.toggle('on', i.dataset.k === side));
  const [type, id] = [key[0], key.slice(2)];
  if (type === 'o') { id === 'list' ? openOnlineList() : openOnline(id); return; }
  if (type === 'r') {
    const r = C.audio.reciters.find((x) => x.id === id);
    $('#collHead').innerHTML = `<h2>${esc(r.name)}</h2><span class="sub">اختر سورة للاستماع إليها كاملة، أو استمع للمصحف من البداية</span><button class="primary" id="playAll">▶ المصحف كاملاً</button>`;
    $('#playAll').onclick = () => playQueue(reciterQueue(r, 1));
    const have = new Set(r.pages);
    $('#collItems').innerHTML = C.surahs.map((s) => {
      const ok = have.has(s.start);
      return `<div class="track${ok ? '' : ' hidden'}" data-s="${s.n}"><div class="num">${AR(s.n)}</div><div><div class="t">سورة ${s.name}</div><div class="s">الصفحات ${AR(s.start)}–${AR(s.end)}</div></div></div>`;
    }).join('');
    $('#collItems').onclick = (e) => {
      const t = e.target.closest('.track'); if (!t) return;
      const s = C.surahs[t.dataset.s - 1];
      playQueue(reciterQueue(r, s.start, s.end).map((x) => ({ ...x, coll: key, surah: s.n })));
    };
  } else {
    const p = C.audio.playlists.find((x) => x.id === id);
    $('#collHead').innerHTML = `<h2>${esc(p.name)}</h2><span class="sub">${AR(p.items.length)} مقطع</span><button class="primary" id="playAll">▶ تشغيل الكل</button>`;
    const items = p.items.map((it, i) => ({ ...it, sub: p.name, coll: key, idx: i }));
    $('#playAll').onclick = () => playQueue(items);
    $('#collItems').innerHTML = items.map((it, i) => `<div class="track" data-i="${i}"><div class="num">${AR(i + 1)}</div><div><div class="t">${esc(it.title)}</div><div class="s">${esc(p.name)}</div></div></div>`).join('');
    $('#collItems').onclick = (e) => { const t = e.target.closest('.track'); if (t) playQueue(items, +t.dataset.i); };
  }
  markPlaying();
}

async function openOnlineList(refresh) {
  $('#collHead').innerHTML = `<h2>قرّاء عبر الإنترنت</h2><div class="online-tools"><input class="search" id="onlineFilter" placeholder="ابحث باسم القارئ أو الرواية…" style="margin:0"><button id="onlineRefresh" title="تحديث القائمة">⟳ تحديث</button></div>`;
  $('#collItems').innerHTML = '<div class="status">جارٍ تحميل قائمة القرّاء…</div>';
  $('#onlineRefresh').onclick = () => { onlineList = null; openOnlineList(true); };
  if (!onlineList || refresh) {
    const r = await window.api.onlineReciters(refresh);
    if (currentColl !== 'o:list') return;
    if (!r.ok) { $('#collItems').innerHTML = '<div class="status">تعذّر الاتصال بالإنترنت لجلب قائمة القرّاء.<br>تأكد من الاتصال ثم اضغط «تحديث».</div>'; return; }
    onlineList = r.list;
    if (r.offline) toast('لا يوجد اتصال — تُعرض القائمة المحفوظة');
  }
  const favIds = new Set(favOnline.map((m) => m.id));
  const render = () => {
    const q = $('#onlineFilter').value.trim().replace(/[أإآ]/g, 'ا');
    const norm = (t) => t.replace(/[أإآ]/g, 'ا');
    const list = onlineList.filter((m) => !q || norm(m.name).includes(q) || norm(m.moshaf).includes(q));
    const sorted = [...list.filter((m) => favIds.has(m.id)), ...list.filter((m) => !favIds.has(m.id))];
    $('#collItems').innerHTML = sorted.slice(0, 400).map((m) => `<div class="track" data-m="${m.id}"><div class="num">${favIds.has(m.id) ? '⭐' : '🎙️'}</div><div><div class="t">${esc(m.name)}</div><div class="s">${esc(m.moshaf)} · ${AR(m.surahs.length)} سورة</div></div></div>`).join('')
      || '<div class="status">لا توجد نتائج</div>';
  };
  $('#onlineFilter').oninput = render;
  $('#collItems').onclick = (e) => { const t = e.target.closest('.track'); if (t) openColl('o:' + t.dataset.m); };
  render();
  $('#onlineFilter').focus();
}

async function openOnline(id) {
  let m = (onlineList || []).find((x) => String(x.id) === String(id)) || favOnline.find((x) => String(x.id) === String(id));
  if (!m) { openOnlineList(); return; }
  const have = await loadDl(m);
  const isFav = () => favOnline.some((x) => x.id === m.id);
  $('#collHead').innerHTML = `<button id="onlineBack">→ القرّاء</button><h2>${esc(m.name)}</h2><span class="sub">${esc(m.moshaf)}</span>
    <button class="primary" id="playAll">▶ تشغيل الكل</button><button id="favBtn"></button><button id="dlAll">⬇ تنزيل الكل</button>`;
  const updFav = () => { $('#favBtn').textContent = isFav() ? '⭐ في قائمة المصحف' : '☆ أضف إلى قائمة المصحف'; };
  updFav();
  $('#onlineBack').onclick = () => openColl('o:list');
  $('#playAll').onclick = () => playQueue(onlineQueue(m, 1));
  $('#favBtn').onclick = () => {
    if (isFav()) favOnline = favOnline.filter((x) => x.id !== m.id);
    else { favOnline.unshift({ id: m.id, name: m.name, moshaf: m.moshaf, server: m.server, surahs: m.surahs }); $('#reciterSel').value = 'o:' + m.id; store.set('reciter', 'o:' + m.id); toast('أُضيف القارئ إلى زر «استماع» في المصحف'); }
    store.set('favOnline', favOnline); fillReciterSel(); updFav();
  };
  $('#dlAll').onclick = async () => {
    $('#dlAll').disabled = true;
    for (const n of m.surahs) {
      if (currentColl !== 'o:' + m.id) break;
      if (!dlDone[m.id].has(n)) await downloadSurah(m, n);
    }
    if ($('#dlAll')) $('#dlAll').disabled = false;
  };
  const avail = new Set(m.surahs);
  $('#collItems').innerHTML = C.surahs.filter((s) => avail.has(s.n)).map((s) => `<div class="track" data-s="${s.n}"><div class="num">${AR(s.n)}</div><div><div class="t">سورة ${s.name}</div><div class="s">${AR(s.pages.length)} آية</div></div>
    <button class="dl${have.has(s.n) ? ' ok' : ''}" data-dl="${s.n}" title="${have.has(s.n) ? 'محفوظة على جهازك' : 'تنزيل للاستماع بدون إنترنت'}">${have.has(s.n) ? '✓' : '⬇'}</button></div>`).join('');
  $('#collItems').onclick = (e) => {
    const d = e.target.closest('[data-dl]');
    if (d) { e.stopPropagation(); if (!dlDone[m.id].has(+d.dataset.dl)) downloadSurah(m, +d.dataset.dl); return; }
    const t = e.target.closest('.track'); if (!t) return;
    playQueue(onlineQueue(m, +t.dataset.s));
  };
  markPlaying();
}
async function downloadSurah(m, n) {
  const btn = () => $(`#collItems [data-dl="${n}"]`);
  if (btn()) btn().innerHTML = '<span class="pct">…</span>';
  const r = await window.api.dlSurah(m.id, m.server, n);
  if (r.ok) { dlDone[m.id].add(n); if (btn()) { btn().className = 'dl ok'; btn().textContent = '✓'; btn().title = 'محفوظة على جهازك'; } }
  else { if (btn()) btn().textContent = '⬇'; toast('تعذّر تنزيل سورة ' + C.surahs[n - 1].name); }
  return r.ok;
}
window.api.onDlProgress((id, n, f) => { const b = $(`#collItems [data-dl="${n}"]`); if (b && currentColl === 'o:' + id) b.innerHTML = `<span class="pct">${Math.round(f * 100)}٪</span>`; });

function markPlaying() {
  const it = queue[qi];
  $$('#collItems .track').forEach((t) => {
    let on = false;
    if (it && it.coll === currentColl) on = it.surah ? +t.dataset.s === it.surah : +t.dataset.i === it.idx;
    t.classList.toggle('playing', on);
  });
  updPlay();
}

/* ---------- toast ---------- */
let toastT = null;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), 3200); }

/* ---------- bookmarks ---------- */
let marks = store.get('marks', []);
function pageLabel(p) { const ss = pageSurahs[p] || []; return 'سورة ' + ss.map((n) => C.surahs[n - 1].name).join(' و '); }
function renderMarks() {
  const el = $('#marksList');
  const np = Object.keys(notes).map(Number).sort((a, b) => a - b);
  const notesHtml = '<div class="sec-h">📝 الملاحظات</div>' + (np.length ? np.map((p) => `<div class="item" data-p="${p}" data-open-note="${p}"><div class="num">📝</div><div><div class="name">${pageLabel(p)}</div><div class="meta">الصفحة ${AR(p)}</div><div class="note-snip">${esc(notes[p])}</div></div></div>`).join('')
    : '<div class="empty">لا توجد ملاحظات.<br>اضغط «📝 ملاحظة» فوق الصفحة لكتابة ملاحظة.</div>');
  if (!marks.length) { el.innerHTML = '<div class="sec-h">🔖 العلامات</div><div class="empty">لا توجد علامات بعد.<br>اضغط «🔖 علامة» فوق الصفحة لحفظها هنا.</div>' + notesHtml; return; }
  el.innerHTML = '<div class="sec-h">🔖 العلامات</div>' + marks.map((p) => `<div class="item${p === page ? ' on' : ''}" data-p="${p}"><div class="num">🔖</div><div><div class="name">${pageLabel(p)}</div><div class="meta">الصفحة ${AR(p)} · الجزء ${AR(juzOf(p))}</div></div><button class="mark-del" data-del="${p}" title="حذف">×</button></div>`).join('') + notesHtml;
}
$('#marksList').onclick = (e) => {
  const d = e.target.closest('[data-del]');
  if (d) { marks = marks.filter((x) => x !== +d.dataset.del); store.set('marks', marks); renderMarks(); setPage(page, true); return; }
  const it = e.target.closest('.item'); if (it) { setPage(+it.dataset.p); if (it.dataset.openNote) openNote(+it.dataset.openNote); }
};
$('#markBtn').onclick = () => {
  if (marks.includes(page)) { marks = marks.filter((x) => x !== page); toast('أُزيلت العلامة'); }
  else { marks.push(page); marks.sort((a, b) => a - b); toast('حُفظت علامة على الصفحة ' + AR(page)); }
  store.set('marks', marks); renderMarks(); setPage(page, true);
};

/* ---------- daily wird ---------- */
const DAILY_OPTS = [[2, 'صفحتان'], [5, '٥ صفحات'], [10, 'نصف جزء (١٠ صفحات)'], [20, 'جزء واحد (٢٠ صفحة)'], [40, 'جزءان (٤٠ صفحة)'], [60, 'ثلاثة أجزاء (٦٠ صفحة)']];
let wird = Object.assign({ daily: 20, pos: 0, khatmas: 0, history: {} }, store.get('wird', {}));
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const todayCount = () => wird.history[today()] || 0;
function saveWird() {
  const keys = Object.keys(wird.history).sort();
  while (keys.length > 400) delete wird.history[keys.shift()];
  store.set('wird', wird);
}
function streak() {
  let n = 0; const d = new Date();
  if ((wird.history[today()] || 0) < wird.daily) d.setDate(d.getDate() - 1); // today not finished yet: count from yesterday
  for (;;) {
    const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    if ((wird.history[k] || 0) >= wird.daily) { n++; d.setDate(d.getDate() - 1); } else break;
  }
  return n;
}
/* تسجيل الورد: الصفحة تُحسب حين تبقى ظاهرة دقيقة كاملة (والتطبيق أمامك وفي عرض المصحف)،
   أيّاً كان موضعها، ومرة واحدة في اليوم لكل صفحة. وإن كانت الصفحة التالية في الختمة تقدّم موضع الختمة.
   في عرض الصفحتين: الأولى بعد دقيقة، والثانية بعد دقيقتين. */
const WIRD_SEC = 60;
let dwell = { key: '', sec: 0 };
function shownPages() { if (!spread) return [page]; const o = pairStart(page), o2 = Math.min(604, o + 1); return o2 === o ? [o] : [o, o2]; }
function wirdTick() {
  const view = $('#view-mushaf');
  if (document.hidden || !view || !view.classList.contains('active')) return;
  const pg = shownPages(), key = pg.join(',');
  if (dwell.key !== key) dwell = { key, sec: 0 };
  dwell.sec++;
  pg.forEach((q, i) => { if (dwell.sec === WIRD_SEC * (i + 1)) wirdCount(q); });
}
setInterval(wirdTick, 1000);
function wirdCount(from) {
  const d = today();
  if (!wird.seen || wird.seen.d !== d) wird.seen = { d, p: [] };
  if (wird.seen.p.includes(from)) return; // قُرئت اليوم من قبل
  wird.seen.p.push(from);
  const before = todayCount();
  if (from === wird.pos + 1) wird.pos = from; // متابعة الختمة
  wird.history[d] = before + 1;
  $$('.wirdtag').forEach((e) => { e.textContent = `ورد اليوم: ${AR(before + 1)} / ${AR(wird.daily)}`; });
  if (before < wird.daily && before + 1 >= wird.daily) setTimeout(() => toast('أتممت ورد اليوم، بارك الله فيك ✓'), 50);
  if (wird.pos >= 604) {
    wird.khatmas += 1; wird.pos = 0;
    $('#khatmaText').textContent = 'أتممت الختمة رقم ' + AR(wird.khatmas);
    $('#khatmaOverlay').classList.remove('hidden');
  }
  saveWird();
  if (!$('#wirdPanel').classList.contains('hidden')) setTimeout(renderWird, 0);
}
$('#khatmaOk').onclick = () => $('#khatmaOverlay').classList.add('hidden');
function renderWird() {
  const tc = todayCount(), pct = Math.round(wird.pos / 604 * 100);
  const next = Math.min(604, wird.pos + 1);
  const left = Math.max(0, wird.daily - tc);
  const endToday = Math.min(604, wird.pos + left);
  $('#wirdPanel').innerHTML = `
    <div class="box"><div class="lbl">الختمة الحالية${wird.khatmas ? ' (ختمات سابقة: ' + AR(wird.khatmas) + ')' : ''}</div>
      <div class="big">${AR(pct)}٪</div><div class="bar"><i style="width:${pct}%"></i></div>
      <div class="lbl" style="margin-top:6px">قرأت حتى الصفحة ${AR(wird.pos)} من ٦٠٤</div></div>
    <div class="box"><div class="lbl">ورد اليوم</div>
      <div class="big">${AR(tc)} / ${AR(wird.daily)} <span style="font-size:15px">صفحة</span></div>
      <div class="bar"><i style="width:${Math.min(100, tc / wird.daily * 100)}%"></i></div>
      <div class="lbl" style="margin-top:6px">${left ? `المتبقي: من الصفحة ${AR(next)} إلى ${AR(endToday)}` : '<span class="done">✓ أتممت ورد اليوم</span>'}</div>
      ${streak() ? `<div class="lbl">🔥 ${AR(streak())} يوم متتالٍ أتممت فيه الورد</div>` : ''}
      <div class="lbl" style="opacity:.75">تُحسب الصفحة في الورد بعد بقائها مفتوحة دقيقة كاملة.</div></div>
    <button class="primary" id="wirdGo">▶ متابعة القراءة من الصفحة ${AR(next)}</button>
    <div class="lbl" style="font-size:12px;color:var(--muted);line-height:1.7">تُحسب الصفحة مقروءة عندما تنتقل منها إلى الصفحة التي بعدها (بالسهم أو أثناء الاستماع).</div>
    <div class="box"><div class="lbl">المقدار اليومي</div>
      <select id="wirdDaily">${DAILY_OPTS.map(([v, t]) => `<option value="${v}"${v === wird.daily ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
    <div class="box"><div class="lbl">تعديل موضع الختمة (آخر صفحة قرأتها)</div>
      <div class="row2"><input type="number" id="wirdPos" min="0" max="603" value="${wird.pos}"><button id="wirdSet">حفظ</button></div>
      <button id="wirdHere" style="margin-top:6px">جعل الصفحة الحالية آخر ما قرأت</button></div>
    <button id="wirdStats">📊 الإحصاءات</button>
    <button id="wirdReset">بدء ختمة جديدة من الفاتحة</button>`;
  $('#wirdStats').onclick = showStats;
  $('#wirdGo').onclick = () => setPage(next);
  $('#wirdDaily').onchange = (e) => { wird.daily = +e.target.value; saveWird(); renderWird(); setPage(page, true); };
  $('#wirdSet').onclick = () => { wird.pos = Math.max(0, Math.min(603, +$('#wirdPos').value || 0)); saveWird(); renderWird(); toast('حُفظ موضع الختمة'); };
  $('#wirdHere').onclick = () => { wird.pos = Math.min(603, page); saveWird(); renderWird(); toast('موضعك الآن: الصفحة ' + AR(wird.pos)); };
  $('#wirdReset').onclick = () => { if (confirmBox()) { wird.pos = 0; saveWird(); renderWird(); } };
}
function confirmBox() { return window.confirm('بدء ختمة جديدة؟ سيعود الموضع إلى أول المصحف (تبقى سجلات الأيام كما هي).'); }


/* ---------- notes ---------- */
let notePage = 1;
function openNote(p) {
  notePage = p;
  $('#noteTitle').textContent = `ملاحظة — ${pageLabel(p)} · الصفحة ${AR(p)}`;
  $('#noteText').value = notes[p] || '';
  $('#noteDel').classList.toggle('hidden', !notes[p]);
  $('#noteOverlay').classList.remove('hidden');
  setTimeout(() => $('#noteText').focus(), 50);
}
function saveNotes() { store.set('notes', notes); setPage(page, true); if (!$('#marksList').classList.contains('hidden')) renderMarks(); }
$('#noteBtn').onclick = () => openNote(page);
$('#pageInfo').addEventListener('click', (e) => { const t = e.target.closest('[data-note]'); if (t) openNote(+t.dataset.note); });
$('#noteSave').onclick = () => {
  const t = $('#noteText').value.trim();
  if (t) notes[notePage] = t; else delete notes[notePage];
  saveNotes(); $('#noteOverlay').classList.add('hidden'); if (t) toast('حُفظت الملاحظة');
};
$('#noteDel').onclick = () => { delete notes[notePage]; saveNotes(); $('#noteOverlay').classList.add('hidden'); toast('حُذفت الملاحظة'); };
$('#noteCancel').onclick = () => $('#noteOverlay').classList.add('hidden');

/* ---------- two-page spread ---------- */
function applySpread(on) {
  spread = on; store.set('spread', on);
  $('#spreadBtn').classList.toggle('on', on);
  $('#spreadBtn').title = on ? 'العودة إلى صفحة واحدة' : 'عرض صفحتين متقابلتين';
  if (C && C.ok) { setPage(page, true); applyZoom(zoom); }
}
$('#spreadBtn').onclick = () => applySpread(!spread);

/* ---------- focus (full screen) ---------- */
function enterFocus() {
  showView('mushaf');
  document.body.classList.add('focus'); $('#focusExit').classList.remove('hidden');
  document.documentElement.requestFullscreen().catch(() => {});
  setTimeout(() => applyZoom(zoom), 300);
}
function exitFocus() {
  document.body.classList.remove('focus'); $('#focusExit').classList.add('hidden');
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  setTimeout(() => applyZoom(zoom), 300);
}
$('#focusBtn').onclick = enterFocus;
$('#focusExit').onclick = exitFocus;
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && document.body.classList.contains('focus')) exitFocus(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('focus')) exitFocus(); });

/* ---------- statistics ---------- */
function dayKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function sumDays(n) { let t = 0; const d = new Date(); for (let i = 0; i < n; i++) { t += wird.history[dayKey(d)] || 0; d.setDate(d.getDate() - 1); } return t; }
/* الإحصاءات الشاملة: القراءة والصلاة والأذكار والتسبيح والاستماع */
let statsTab = 'all';
function showStats() {
  const card = (v, k, sub) => `<div class="box"><div class="v">${v}</div><div class="k">${k}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div>`;
  const last = (n) => { const out = [], d = new Date(); d.setDate(d.getDate() - (n - 1)); for (let i = 0; i < n; i++) { out.push({ k: dayKey(d), day: d.getDate() }); d.setDate(d.getDate() + 1); } return out; };
  const D30 = last(30), D7 = D30.slice(-7), tk = dayKey(new Date());
  // رسم أعمدة لآخر ٣٠ يوماً؛ part: الجزء الملوّن من العمود (مثل الصلاة في وقتها)
  const chart = (vals, max, goal, part) => `<div class="chart">${D30.map((x, i) => { const v = vals[i] || 0, p = part ? part[i] || 0 : 0; return `<div class="col" title="${x.k}: ${v}"><div class="c">${v ? AR(v) : ''}</div><div class="b${goal && v >= goal ? ' goal' : ''}${part ? ' two' : ''}" style="height:${Math.min(100, v / Math.max(max, 1) * 100)}%">${part && v ? `<i style="height:${p / v * 100}%"></i>` : ''}</div></div>`; }).join('')}</div>
    <div class="chart-x">${D30.map((x, i) => `<span>${i % 3 === 0 || i === 29 ? AR(x.day) : ''}</span>`).join('')}</div>`;
  const pct = (a, b) => (b ? AR(Math.round(a / b * 100)) + '٪' : '—');

  // القراءة
  const H = wird.history || {}, rv = D30.map((x) => H[x.k] || 0), hz = store.get('hifz', {});
  const readVals = Object.values(H), best = readVals.length ? Math.max(...readVals) : 0;
  // الصلاة
  const PL = store.get('prayLog', {}), PS = window.prayStatsAll ? window.prayStatsAll() : null;
  const pn = (k) => Object.keys(PL[k] || {}).length, po = (k) => Object.values(PL[k] || {}).filter((v) => v === 'o').length;
  const p7 = D7.reduce((a, x) => a + pn(x.k), 0), o7 = D7.reduce((a, x) => a + po(x.k), 0), p30 = D30.reduce((a, x) => a + pn(x.k), 0), o30 = D30.reduce((a, x) => a + po(x.k), 0);
  const full30 = D30.filter((x) => pn(x.k) >= 5).length;
  const SN = window.sunnahStats ? sunnahStats() : { duha: 0, witr: 0, snFull: 0 };
  // الأذكار والتسبيح
  const AD = store.get('adhkarDays', {}), TD = store.get('tasDays', {}), LD = store.get('listenDays', {});
  const an = (k) => Object.keys(AD[k] || {}).length, adh30 = D30.reduce((a, x) => a + an(x.k), 0);
  const sabah30 = D30.filter((x) => (AD[x.k] || {}).sabah).length, masa30 = D30.filter((x) => (AD[x.k] || {}).masa).length;
  const ts = store.get('tasbeeh', {}), tsTotal = Object.values(ts.total || {}).reduce((a, b) => a + b, 0);
  const ad0 = Object.keys(AD).sort()[0], logSince = ad0 ? ad0 : tk;
  const lmin = (k) => Math.round((LD[k] || 0) / 60);
  const MF = window.maarifaStats ? maarifaStats() : null;
  const earned = Object.keys(store.get('badgesEarned', {})).length;

  const sec = (id, title, ico, body) => `<section class="st-sec" data-sec="${id}"><h3>${ic(ico)} ${title}</h3>${body}</section>`;
  const today = `<div class="st-today">${card(`${AR(todayCount())}<small>/${AR(wird.daily)}</small>`, 'صفحات اليوم')}${card(`${AR(pn(tk))}<small>/٥</small>`, 'صلوات اليوم', po(tk) ? `${AR(po(tk))} في وقتها` : '')}${card(AR(an(tk)), 'أذكار أتممتها اليوم')}${card(AR(TD[tk] || 0), 'تسبيحة اليوم')}${card(AR(lmin(tk)), 'دقيقة استماع اليوم')}</div>`;
  const html = `
    <div class="st-tabs">${[['all', 'الكل'], ['read', 'القراءة'], ['pray', 'الصلاة'], ['adhkar', 'الأذكار والتسبيح'], ['more', 'أخرى']].map(([k, n]) => `<button data-st="${k}" class="${statsTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    ${sec('today', 'يومك', 'sun', today)}
    ${sec('read', 'القراءة', 'book-open', `<div class="stats-cards">${card(AR(sumDays(7)), 'صفحة آخر ٧ أيام')}${card(AR(sumDays(30)), 'صفحة آخر ٣٠ يوماً')}${card(AR(readVals.reduce((a, b) => a + b, 0)), 'مجموع الصفحات')}${card(AR(wird.khatmas || 0), 'ختمة مكتملة')}
      ${card(AR(readVals.filter((v) => v >= wird.daily).length), 'يوم أتممت فيه الورد')}${card(AR(streak()), 'أيام متتالية الآن')}${card(AR(best), 'أكثر صفحات في يوم')}${card(AR(Object.keys(hz).length), 'صفحة محفوظة')}</div>
      <div class="st-lbl">الصفحات المقروءة في آخر ٣٠ يوماً (المؤطَّر: يوم أتممت فيه الورد)</div>${chart(rv, Math.max(wird.daily, ...rv, 1), wird.daily)}`)}
    ${sec('pray', 'الصلاة', 'clock', `<div class="stats-cards">${card(`${AR(p7)}<small>/٣٥</small>`, 'صلاة آخر ٧ أيام', `${pct(o7, p7)} في وقتها`)}${card(`${AR(p30)}<small>/١٥٠</small>`, 'صلاة آخر ٣٠ يوماً', `${pct(o30, p30)} في وقتها`)}${card(AR(full30), 'يوماً صلّيت فيه الخمس', 'آخر ٣٠ يوماً')}${card(AR(PS ? PS.prayBest : 0), 'أطول سلسلة أيام كاملة')}
      ${card(AR(PS ? PS.fajr : 0), 'مرة صلّيت الفجر')}${card(AR(PS ? PS.onTime : 0), 'صلاة في أول وقتها')}${card(AR(SN.duha), 'مرة صلّيت الضحى')}${card(AR(SN.witr), 'مرة أوترت')}</div>
      <div class="st-lbl">الصلوات المسجّلة في آخر ٣٠ يوماً (الجزء الأغمق: في وقتها، والمؤطَّر: الخمس كاملة)</div>${chart(D30.map((x) => pn(x.k)), 5, 5, D30.map((x) => po(x.k)))}`)}
    ${sec('adhkar', 'الأذكار والتسبيح', 'circle-dot', `<div class="stats-cards">${card(AR(store.get('adhkarDone', 0)), 'مجموع الأذكار التي أتممتها')}${card(AR(adh30), 'أذكار آخر ٣٠ يوماً')}${card(`${AR(sabah30)}<small>/٣٠</small>`, 'يوماً قرأت أذكار الصباح')}${card(`${AR(masa30)}<small>/٣٠</small>`, 'يوماً قرأت أذكار المساء')}
      ${card(AR(tsTotal), 'مجموع التسبيح')}${card(AR(D7.reduce((a, x) => a + (TD[x.k] || 0), 0)), 'تسبيحة آخر ٧ أيام')}</div>
      <div class="st-lbl">الأذكار التي أتممتها في آخر ٣٠ يوماً</div>${chart(D30.map((x) => an(x.k)), Math.max(3, ...D30.map((x) => an(x.k))))}
      <div class="stats-note">التسجيل اليومي للأذكار والتسبيح بدأ من ${new Intl.DateTimeFormat('ar', { day: 'numeric', month: 'long' }).format(new Date(logSince))}، وما قبله محسوب في المجموع فقط.</div>`)}
    ${sec('more', 'الاستماع والتعلّم', 'headphones', `<div class="stats-cards">${card(AR(Math.floor(store.get('listenSec', 0) / 60)), 'دقيقة استماع للقرآن')}${card(AR(D7.reduce((a, x) => a + lmin(x.k), 0)), 'دقيقة استماع آخر ٧ أيام')}${MF ? card(`${AR(MF.mfDone)}<small>/${AR(MF.mfTotal)}</small>`, 'درساً في «اعرف ربك»') : ''}${card(AR(earned), 'وساماً حصلت عليه')}</div>`)}`;
  $('#statsBody').innerHTML = html;
  const filt = () => $$('#statsBody .st-sec').forEach((s) => s.classList.toggle('hidden', statsTab !== 'all' && s.dataset.sec !== statsTab && !(s.dataset.sec === 'today' && statsTab === 'all')));
  filt();
  $$('#statsBody [data-st]').forEach((b) => (b.onclick = () => { statsTab = b.dataset.st; $$('#statsBody [data-st]').forEach((x) => x.classList.toggle('on', x === b)); filt(); }));
  $('#statsOverlay').classList.remove('hidden');
}
$('#statsClose').onclick = () => $('#statsOverlay').classList.add('hidden');

/* ---------- title bar & colour themes ---------- */
function syncTitleBar() {
  setTimeout(() => {
    const cs = getComputedStyle(document.body);
    const c = cs.getPropertyValue('--top2').trim(), g = cs.getPropertyValue('--gold2').trim();
    if (window.api.titleBar && /^#[0-9a-f]{6}$/i.test(c)) window.api.titleBar(c, /^#[0-9a-f]{6}$/i.test(g) ? g : '#e5c77a');
  }, 40);
}
function applyTheme(t) {
  if (t && t !== 'green') document.body.dataset.theme = t; else delete document.body.dataset.theme;
  store.set('theme', t || 'green'); syncTitleBar();
  // شعار التطبيق داخل البرنامج بلون البرنامج المختار
  const lg = t && t !== 'green' ? `logo-${t}.png` : 'logo.png';
  document.querySelectorAll('img.logo-img, img.hero-logo').forEach((im) => { if (im.getAttribute('src') !== lg) im.setAttribute('src', lg); });
  if (window.mobileIconTheme) window.mobileIconTheme(t || 'green');
}
applyTheme(store.get('theme', 'green'));

/* ---------- night mode ---------- */
function applyNight(on) { document.body.classList.toggle('night', on); document.body.classList.toggle('black', on && store.get('black', false)); $('#btnNight').innerHTML = ic(on ? 'sun' : 'moon'); syncTitleBar(); $('#btnNight').title = on ? 'الوضع النهاري' : 'الوضع الليلي'; store.set('night', on); }
$('#btnNight').onclick = () => applyNight(!document.body.classList.contains('night'));
applyNight(store.get('night', false));

/* ---------- library ---------- */
const hist = [];
let hpos = -1;
function buildLibrary() {
  $('#libCards').innerHTML = C.library.map((b, i) => `<div class="card" data-i="${i}"><div class="ic">${b.icon}</div><div><div class="ct">${b.title}</div><div class="cs">${b.sub}</div></div></div>`).join('') || '<p class="note">لا توجد كتب.</p>';
  $('#libCards').onclick = (e) => { const c = e.target.closest('.card'); if (c) { const b = C.library[c.dataset.i]; openDoc(b.url, b.title); } };
  const groups = {};
  C.pdfs.forEach((p, i) => (groups[p.group] = groups[p.group] || []).push([p, i]));
  $('#pdfGroups').innerHTML = Object.entries(groups).map(([g, arr]) => `<div class="pdf-group"><h3>${g}</h3><div class="chips">${arr.map(([p, i]) => `<span class="chip" data-i="${i}" title="${p.url}">📄 ${p.title}</span>`).join('')}</div></div>`).join('') || '<p class="note">لا توجد ملفات PDF.</p>';
  $('#pdfGroups').onclick = (e) => { const c = e.target.closest('.chip'); if (c) { const p = C.pdfs[c.dataset.i]; openDoc(p.url, p.title); } };
  $('#toolCards').innerHTML = C.tools.map((t, i) => `<div class="card" data-i="${i}"><div class="ic">🧰</div><div><div class="ct">${t.title}</div></div></div>`).join('');
  $('#toolCards').onclick = (e) => { const c = e.target.closest('.card'); if (c) window.api.openTool(C.tools[c.dataset.i].url); };
}
function openDoc(url, title) {
  $('#libHome').classList.add('hidden'); $('#docView').classList.remove('hidden');
  $('#docTitle').textContent = title; $('#docView').dataset.url = url; $('#docView').dataset.title = title;
  $('#docFrame').src = qurl(url);
}
$('#docHome').onclick = () => { $('#docView').classList.add('hidden'); $('#libHome').classList.remove('hidden'); $('#docFrame').src = 'about:blank'; };
$('#docBack').onclick = () => { try { $('#docFrame').contentWindow.history.back(); } catch {} };
$('#docFwd').onclick = () => { try { $('#docFrame').contentWindow.history.forward(); } catch {} };
$('#docWin').onclick = () => {
  let rel = $('#docView').dataset.url;
  try { const u = new URL($('#docFrame').contentWindow.location.href); if (u.protocol === 'kalam:') rel = decodeURIComponent(u.pathname).replace(/^\/+/, ''); } catch {}
  window.api.openWindow(rel, $('#docView').dataset.title);
};

/* ---------- exit ---------- */
$('#btnExit').onclick = () => $('#exitOverlay').classList.remove('hidden');
$('#homeBtn').onclick = () => showView('home');
$('#btnSettings').onclick = () => showView('settings');
$('#exitNo').onclick = () => $('#exitOverlay').classList.add('hidden');
$('#exitYes').onclick = () => { if (window.api.quitApp) window.api.quitApp(); else window.close(); };
$('#exitBg').onclick = () => { $('#exitOverlay').classList.add('hidden'); window.close(); };
if (window.api.onMain) window.api.onMain((ev, v) => {
  if (ev === 'go-view' && v) showView(v);
  if (ev === 'stop-adhan' && window.stopAdhan) stopAdhan();
  if (ev === 'bg-changed' && window.refreshBgSettings) refreshBgSettings();
});

boot().then(() => { if (C && C.ok) { showView(store.get('startView', 'home')); applySpread(spread); } applyZoom(zoom); });

/* ---------- toolbar "more" menu ---------- */
$('#moreBtn').onclick = (e) => { e.stopPropagation(); $('#mmBg').innerHTML = readBgSwatches('mmBgSw'); bindReadBg('mmBgSw'); $('#moreMenu').classList.toggle('hidden'); };
document.addEventListener('click', (e) => { if (!e.target.closest('.more-wrap')) $('#moreMenu').classList.add('hidden'); });
// شريطا ألوان التجويد ومعلومات الصفحة: مخفيان افتراضياً، ويُظهَران من قائمة النقاط الثلاث
$('#legendChk').checked = store.get('legendOpen', false);
$('#legendChk').onchange = (e) => {
  const open = e.target.checked; store.set('legendOpen', open);
  $('#tajLegend').classList.toggle('hidden', !(open && window.textMode));
  if (open && !window.textMode) toast('شريط ألوان التجويد يظهر في وضع «نص»');
};
const applyPinfo = (on) => document.body.classList.toggle('no-pinfo', !on);
$('#pinfoChk').checked = store.get('pageInfoBar', false); applyPinfo($('#pinfoChk').checked);
$('#pinfoChk').onchange = (e) => { store.set('pageInfoBar', e.target.checked); applyPinfo(e.target.checked); setTimeout(() => window.qpcRefit && window.qpcRefit(), 50); };

/* ---------- recently read ---------- */
function trackRecent(p) {
  const s = (pageSurahs[p] || [1])[0];
  let r = store.get('recent', []).filter((x) => x.s !== s);
  r.unshift({ s, p, t: Date.now() });
  store.set('recent', r.slice(0, 6));
}
/* ---------- surah list: makki/madani + memorised share ---------- */
function refreshSurahMeta() {
  const hz = store.get('hifz', {});
  $$('#surahList .item').forEach((it) => {
    const s = C.surahs[it.dataset.s - 1];
    let m = 0; for (let p = s.start; p <= s.end; p++) if (hz[p]) m++;
    const tot = s.end - s.start + 1;
    let el = it.querySelector('.memo');
    if (!m) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('span'); el.className = 'memo'; it.appendChild(el); }
    el.classList.toggle('full', m === tot);
    el.textContent = m === tot ? '✓ محفوظة' : AR(Math.round(m / tot * 100)) + '٪';
    el.title = `حفظت ${m} من ${tot} صفحة`;
  });
}

/* listening time (for statistics and badges) */
setInterval(() => { if (!audio.paused && audio.src) { store.set('listenSec', store.get('listenSec', 0) + 10); const D = store.get('listenDays', {}), dk = dayKey(new Date()); D[dk] = (D[dk] || 0) + 10; store.set('listenDays', D); } }, 10000);
/* reading background */
function applyReadBg(v) { if (v && v !== 'cream') document.body.dataset.rbg = v; else delete document.body.dataset.rbg; store.set('readBg', v || 'cream'); }
applyReadBg(store.get('readBg', 'cream'));
const READ_BGS = [['cream', '#fffdf6', 'كريمي'], ['white', '#ffffff', 'أبيض ناصع'], ['parchment', '#ecd9ac', 'ورق قديم'], ['green', '#e3efe2', 'أخضر مريح'], ['gray', '#ecebe8', 'رمادي هادئ']];
function readBgSwatches(id) { const cur = store.get('readBg', 'cream'); return `<div class="swatches small" id="${id}">${READ_BGS.map(([k, c, n]) => `<span class="swatch${cur === k ? ' on' : ''}" data-rbg="${k}" title="${n}" style="background:${c}"></span>`).join('')}</div>`; }
function bindReadBg(id) { $('#' + id).onclick = (e) => { const b = e.target.closest('[data-rbg]'); if (!b) return; applyReadBg(b.dataset.rbg); $$('#' + id + ' .swatch').forEach((x) => x.classList.toggle('on', x === b)); }; }
