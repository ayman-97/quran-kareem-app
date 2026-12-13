'use strict';
/* واجهة الهاتف: تحلّ محل جزء الحاسوب (Electron) في نسخة أندرويد */
(function () {
  window.IS_MOBILE = true;
  document.documentElement.classList.add('mobile');
  const Cap = window.Capacitor;
  const native = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
  const P = (n) => (Cap && Cap.Plugins ? Cap.Plugins[n] : null);
  window.IS_NATIVE = native;
  const SURAH_NAMES = ['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];

  /* ---------- تخزين مؤقت دائم (IndexedDB) ---------- */
  let dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => { const r = indexedDB.open('qk-cache', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    return dbp;
  }
  async function cget(k) { try { const d = await db(); return await new Promise((res) => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(undefined); }); } catch { return undefined; } }
  async function cset(k, v) { try { const d = await db(); await new Promise((res) => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = res; }); } catch {} }

  /* ---------- الشبكة (عبر الطبقة الأصلية لتجاوز قيود المتصفح) ---------- */
  async function getJson(url) {
    if (native && P('CapacitorHttp')) {
      const r = await P('CapacitorHttp').get({ url, headers: { accept: 'application/json' }, responseType: 'json', connectTimeout: 20000, readTimeout: 60000 });
      if (r.status < 200 || r.status >= 300) throw new Error('HTTP ' + r.status);
      return typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
    }
    const r = await fetch(url, { headers: { accept: 'application/json' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  window.mobileGetJson = getJson;
  const local = async (p) => { const r = await fetch(p); if (!r.ok) throw new Error('missing ' + p); return r.json(); };
  const err = (e) => ({ ok: false, error: String((e && e.message) || e) });

  /* ---------- النص القرآني (مضمّن في التطبيق) ---------- */
  let tajweed = null, simple = null, tjP = null, smP = null;
  function loadTajweed() {
    if (tajweed) return Promise.resolve(tajweed);
    return tjP || (tjP = (async () => {
      try { tajweed = await local('data/tajweed.json'); } catch {
        tajweed = await cget('tajweed');
        if (!tajweed) {
          const j = await getJson('https://api.alquran.cloud/v1/quran/quran-tajweed');
          const out = []; let prev = 0;
          for (const s of j.data.surahs) for (const a of s.ayahs) { const hq = a.hizbQuarter || 0; out.push({ s: s.number, a: a.numberInSurah, p: a.page, t: a.text, sj: !!a.sajda, hq, j: a.juz, mk: hq !== prev ? hq : 0 }); prev = hq; }
          tajweed = out; cset('tajweed', out);
        }
      }
      tjP = null; return tajweed;
    })());
  }
  function loadSimple() {
    if (simple) return Promise.resolve(simple);
    return smP || (smP = (async () => {
      try { simple = await local('data/simple.json'); } catch {
        simple = await cget('simple');
        if (!simple) {
          const j = await getJson('https://api.alquran.cloud/v1/quran/quran-simple-clean');
          const out = [];
          for (const s of j.data.surahs) for (const a of s.ayahs) out.push({ s: s.number, a: a.numberInSurah, p: a.page, t: a.text });
          for (const x of out) if (x.a === 1 && x.s !== 1 && x.s !== 9) { const w = x.t.split(' '); if (w[0] === 'بسم' && w.length > 4) x.t = w.slice(4).join(' '); }
          simple = out; cset('simple', out);
        }
      }
      smP = null; return simple;
    })());
  }
  const normAr = (t) => t.replace(/[ً-ٰٟۖ-ۭـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  const stripPre = (w) => w.replace(/^(و|ف)?(ب|ك|ل)?(ال)?/, '') || w;

  /* ---------- التفاسير ومعاني الكلمات ---------- */
  function htmlToText(h) {
    return String(h || '').replace(/<\s*br\s*\/?>/gi, '\n').replace(/<\/(p|div|h\d|li)>/gi, '\n').replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&amp;/g, '&').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  const mem = {};
  async function seraj(n) {
    const k = 'seraj/' + n;
    if (mem[k]) return mem[k];
    let d = await cget(k);
    if (!d) {
      const j = await getJson('https://quranenc.com/api/v1/translation/sura/arabic_seraj/' + n);
      d = (Array.isArray(j) ? j : j.result || []).map((x) => ({ aya: +x.aya, text: x.arabic_text || '', mean: x.translation || '' }));
      if (!d.length) throw new Error('empty'); cset(k, d);
    }
    return (mem[k] = d);
  }

  /* ---------- القرّاء عبر الإنترنت والتنزيل ---------- */
  const ONLINE_OK = /^https:\/\/([a-z0-9-]+\.)*mp3quran\.net\//i;
  let dataUri = '';
  const FS = () => P('Filesystem');
  if (native && FS()) FS().getUri({ directory: 'DATA', path: '' }).then((r) => { dataUri = r.uri.replace(/\/$/, ''); }).catch(() => {});
  const dlCbs = [];
  if (native && FS() && FS().addListener) FS().addListener('progress', (p) => { const m = /_online\/(\d+)\/(\d{3})\.mp3/.exec(p.url ? '' : ''); });
  /* خطوط صفحات المصحف وبياناتها: من الهاتف إن نُزّلت كلها */
  window.qpcLocalBase = () => (localStorage.getItem('k_qpcLocal3') === 'true' && dataUri && Cap.convertFileSrc ? Cap.convertFileSrc(dataUri + '/_qpc/') : '');
  window.mobileUrl = (rel) => {
    if (/^_(online|audio)\//.test(rel) && dataUri && Cap.convertFileSrc) return Cap.convertFileSrc(dataUri + '/' + rel);
    return rel;
  };

  /* ---------- صورة الآية (رسم مباشر على لوحة) ---------- */
  const CARD = {
    light: { g: ['#fffdf6', '#f1e4c3'], fg: '#1b1b1b', ac: '#14533f', bd: '#c9a24b', sub: '#7a6b4c' },
    green: { g: ['#23805f', '#0b2e24'], fg: '#fff8e6', ac: '#f6e3a1', bd: '#d9b25a', sub: '#e5d6a8' },
    night: { g: ['#1f2a3a', '#0a0f17'], fg: '#f2ead6', ac: '#e5c77a', bd: '#8a6d1f', sub: '#b8ab8c' }
  };
  let lastCard = null, lastName = 'ayah.png';
  function rrect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  async function drawCard(o) {
    await document.fonts.load('40px AmiriQ').catch(() => {});
    const t = CARD[o.theme] || CARD.light, W = 1080, text = (o.plain || '').trim() + ' ۝' + o.num;
    const len = text.length, fs = len < 60 ? 58 : len < 120 ? 50 : len < 220 ? 42 : len < 380 ? 35 : 29;
    const cv = document.createElement('canvas'), x = cv.getContext('2d');
    const font = `${fs}px AmiriQ, "Noto Naskh Arabic", serif`;
    x.font = font; x.direction = 'rtl';
    const maxW = W - 220, words = text.split(/\s+/), lines = [];
    let cur = '';
    for (const w of words) { const tr = cur ? cur + ' ' + w : w; if (x.measureText(tr).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tr; }
    if (cur) lines.push(cur);
    const lh = fs * 2.05, H = Math.max(600, 70 + 60 + 26 + lines.length * lh + 22 + 50 + 30 + 70 + 56);
    cv.width = W; cv.height = H;
    const gr = x.createRadialGradient(W / 2, H * 0.3, 50, W / 2, H * 0.3, Math.max(W, H));
    gr.addColorStop(0, t.g[0]); gr.addColorStop(1, t.g[1]); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    x.strokeStyle = t.bd; x.lineWidth = 3; rrect(x, 26, 26, W - 52, H - 52, 28); x.stroke();
    x.globalAlpha = 0.6; x.lineWidth = 1; rrect(x, 36, 36, W - 72, H - 72, 22); x.stroke(); x.globalAlpha = 1;
    x.textAlign = 'center'; x.direction = 'rtl'; x.textBaseline = 'middle';
    x.fillStyle = t.bd; x.font = '40px AmiriQ, serif'; x.fillText('۞', W / 2, 100);
    x.fillStyle = t.fg; x.font = font;
    let y = 150 + lh / 2;
    for (const l of lines) { x.fillText(l, W / 2, y); y += lh; }
    x.fillStyle = t.ac; x.font = '30px AmiriQ, serif'; x.fillText(`﴿ سورة ${o.surah} — الآية ${o.num} ﴾`, W / 2, y + 20);
    x.fillStyle = t.sub; x.font = '24px Plex, sans-serif'; x.fillText('القرآن الكريم', W / 2, y + 95);
    return cv.toDataURL('image/png');
  }
  async function writeCardFile() {
    const b64 = lastCard.split(',')[1];
    const name = 'quran-' + Date.now() + '.png';
    const r = await FS().writeFile({ path: name, data: b64, directory: 'CACHE' });
    return r.uri;
  }

  /* ---------- الواجهة التي يستعملها البرنامج ---------- */
  let mainCb = null;
  window.api = {
    async catalogue() {
      const pages = await local('data/pages.json');
      const surahs = pages.map((pg, i) => ({ n: i + 1, name: SURAH_NAMES[i], pages: pg, start: pg[0], end: pg[pg.length - 1] }));
      return { ok: true, root: 'app', surahs, pageImage: null, audio: { reciters: [], playlists: [] }, library: [], pdfs: [], tools: [] };
    },
    titleBar() {},
    pickRoot: async () => ({ ok: false }),
    openTool() {}, openWindow() { if (window.toast) toast('هذه الميزة متاحة في نسخة الحاسوب فقط'); }, openFolder() {},
    async tajweedPage(n) { try { const d = await loadTajweed(); return { ok: true, ayat: d.filter((x) => x.p === n) }; } catch (e) { return err(e); } },
    async pageLines() { return { ok: false, error: 'n/a' }; },
    async quranSearch(q, mode) {
      try {
        const d = await loadSimple();
        const nq = normAr(String(q || '').trim()).replace(/\s+/g, ' ');
        if (nq.length < 2) return { ok: true, results: [], total: 0, bySurah: {} };
        const results = [], bySurah = {}; let total = 0, ayatCount = 0;
        const multi = nq.includes(' '), core = stripPre(nq);
        for (const x of d) {
          const nt = normAr(x.t); let count = 0;
          if (mode === 'word' && !multi) { for (const w of nt.split(' ')) if (w === nq || stripPre(w) === core) count++; }
          else { let i = -1; while ((i = nt.indexOf(nq, i + 1)) !== -1) count++; }
          if (count) { total += count; ayatCount++; bySurah[x.s] = (bySurah[x.s] || 0) + count; if (results.length < 1000) results.push({ s: x.s, a: x.a, p: x.p, t: x.t, n: count }); }
        }
        return { ok: true, results, total, ayat: ayatCount, bySurah };
      } catch (e) { return err(e); }
    },
    async suraText(n) { try { const d = await seraj(parseInt(n, 10)); return { ok: true, ayat: d }; } catch (e) { return err(e); } },
    async tafsirSura(src, n) {
      n = parseInt(n, 10);
      if (!/^(qc:\d+|qe:[a-z_]+)$/.test(src) || !(n >= 1 && n <= 114)) return { ok: false, error: 'bad args' };
      const k = 'tafsir/' + src + '/' + n;
      if (mem[k]) return { ok: true, ayat: mem[k] };
      let out = await cget(k);
      if (out) return { ok: true, ayat: (mem[k] = out) };
      try {
        out = [];
        if (src.startsWith('qc:')) {
          let pg = 1;
          for (let g = 0; g < 20 && pg; g++) {
            const j = await getJson(`https://api.quran.com/api/v4/tafsirs/${src.slice(3)}/by_chapter/${n}?per_page=50&page=${pg}`);
            for (const t of j.tafsirs || []) out.push({ a: parseInt(String(t.verse_key).split(':')[1], 10), t: htmlToText(t.text) });
            pg = j.pagination && j.pagination.next_page;
          }
        } else {
          const j = await getJson(`https://quranenc.com/api/v1/translation/sura/${src.slice(3)}/${n}`);
          out = (Array.isArray(j) ? j : j.result || []).map((x) => ({ a: +x.aya, t: htmlToText(x.translation) + (x.footnotes ? '\n\n' + htmlToText(x.footnotes) : '') }));
        }
        if (!out.length) throw new Error('empty');
        out.sort((a, b) => a.a - b.a); cset(k, out);
        return { ok: true, ayat: (mem[k] = out) };
      } catch (e) { return err(e); }
    },
    async onlineReciters(refresh) {
      const c = await cget('reciters');
      if (!refresh && c && Date.now() - c.t < 7 * 864e5) return { ok: true, list: c.list, cached: true };
      try {
        const j = await getJson('https://www.mp3quran.net/api/v3/reciters?language=ar');
        const list = [];
        for (const rc of j.reciters || []) for (const m of rc.moshaf || []) {
          let server = String(m.server || ''); if (!ONLINE_OK.test(server)) continue; if (!server.endsWith('/')) server += '/';
          list.push({ id: m.id, name: String(rc.name || '').trim(), moshaf: String(m.name || '').trim(), server, surahs: String(m.surah_list || '').split(',').map((x) => parseInt(x, 10)).filter((x) => x >= 1 && x <= 114) });
        }
        list.sort((a, b) => a.name.localeCompare(b.name, 'ar') || a.moshaf.localeCompare(b.moshaf, 'ar'));
        cset('reciters', { t: Date.now(), list });
        return { ok: true, list };
      } catch (e) { if (c) return { ok: true, list: c.list, cached: true, offline: true }; return err(e); }
    },
    async dlList(id) {
      if (!native || !FS()) return [];
      try { const r = await FS().readdir({ path: '_online/' + parseInt(id, 10), directory: 'DATA' }); return r.files.map((f) => f.name || f).filter((x) => /^\d{3}\.mp3$/.test(x)).map((x) => parseInt(x, 10)); } catch { return []; }
    },
    async dlSurah(id, server, n) {
      if (!native || !FS() || !ONLINE_OK.test(server)) return { ok: false, error: 'غير متاح' };
      const nn = String(parseInt(n, 10)).padStart(3, '0'), path = `_online/${parseInt(id, 10)}/${nn}.mp3`;
      try {
        const h = FS().addListener ? await FS().addListener('progress', (p) => { if (p.url === server + nn + '.mp3' && p.contentLength) dlCbs.forEach((cb) => cb(id, n, p.bytes / p.contentLength)); }) : null;
        try { await FS().mkdir({ path: `_online/${parseInt(id, 10)}`, directory: 'DATA', recursive: true }); } catch {}
        try { await FS().downloadFile({ url: server + nn + '.mp3', path, directory: 'DATA', recursive: true, progress: true }); }
        catch (e) { try { await FS().deleteFile({ path, directory: 'DATA' }); } catch {} throw e; }
        finally { if (h && h.remove) h.remove(); }
        return { ok: true };
      } catch (e) { return err(e); }
    },
    onDlProgress(cb) { dlCbs.push(cb); },
    // تلاوة الآيات المنزّلة: DATA/_audio/<القارئ>/<ملف>
    async audHave(dir) {
      if (!native || !FS() || !/^[A-Za-z0-9_.-]{1,80}$/.test(String(dir))) return [];
      try { const r = await FS().readdir({ path: '_audio/' + dir, directory: 'DATA' }); return r.files.map((f) => f.name || f).filter((x) => /^\d{3}(\d{3})?\.mp3$/.test(x)); } catch { return []; }
    },
    async audDl(url, rel) {
      const m = /^_audio\/([A-Za-z0-9_.-]{1,80})\/(\d{3}(?:\d{3})?\.mp3)$/.exec(String(rel));
      if (!native || !FS() || !m || /^\.+$/.test(m[1]) || !/^https:\/\/(cdn\.islamic\.network|everyayah\.com|download\.quranicaudio\.com|([a-z0-9-]+\.)*mp3quran\.net)\//i.test(String(url))) return { ok: false, error: 'غير متاح' };
      try {
        try { await FS().mkdir({ path: '_audio/' + m[1], directory: 'DATA', recursive: true }); } catch {}
        try { await FS().downloadFile({ url, path: rel, directory: 'DATA', recursive: true }); }
        catch (e) { try { await FS().deleteFile({ path: rel, directory: 'DATA' }); } catch {} throw e; }
        return { ok: true };
      } catch (e) { return err(e); }
    },
    async ayahImage(o) { lastCard = await drawCard(o); lastName = o.fileName || 'ayah.png'; return lastCard; },
    async cardSave() {
      if (!lastCard) return false;
      if (!native) { const a = document.createElement('a'); a.href = lastCard; a.download = lastName; a.click(); return true; }
      try { const uri = await writeCardFile(); await P('Share').share({ title: 'آية من القرآن الكريم', files: [uri] }); return false; } catch { return false; }
    },
    async cardCopy() { return window.api.cardSave(); },
    async pickAdhan() { return { ok: false }; },
    async allAyat() { try { return { ok: true, ayat: await loadSimple() }; } catch (e) { return err(e); } },
    async fetchJson(url) {
      try {
        if (native && P('CapacitorHttp')) {
          const r = await P('CapacitorHttp').get({ url, responseType: 'json', connectTimeout: 20000, readTimeout: 60000, headers: /wikimedia\.org\//.test(url) ? { 'User-Agent': 'QuranKareemApp/1.0 (https://github.com/ayman-97/quran-kareem-app)' } : {} });
          if (r.status < 200 || r.status >= 300) throw new Error('HTTP ' + r.status);
          return { ok: true, data: typeof r.data === 'string' ? JSON.parse(r.data) : r.data };
        }
        const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status);
        return { ok: true, data: await r.json() };
      } catch (e) { return err(e); }
    },
    // جزء من ملف (Range) مع حجم الملف الكلي
    async fetchRange(url, a, b) {
      try {
        const H = { Range: `bytes=${Math.floor(a)}-${Math.floor(b)}` };
        let data, cr = '', status;
        if (native && P('CapacitorHttp')) {
          const r = await P('CapacitorHttp').get({ url, headers: H, responseType: 'blob', connectTimeout: 20000, readTimeout: 120000 });
          status = r.status; if (status < 200 || status >= 300) throw new Error('HTTP ' + status);
          data = String(r.data).replace(/^data:[^,]*,/, '');
          for (const k in r.headers || {}) if (k.toLowerCase() === 'content-range') cr = r.headers[k];
        } else {
          const r = await fetch(url, { headers: H }); status = r.status; if (!r.ok) throw new Error('HTTP ' + status);
          cr = r.headers.get('content-range') || '';
          const bl = await r.blob(); data = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.readAsDataURL(bl); });
        }
        const m = /\/(\d+)/.exec(cr);
        return { ok: true, data, total: m ? +m[1] : 0, partial: status === 206 };
      } catch (e) { return err(e); }
    },
    async fetchBin(url) {
      try {
        if (native && P('CapacitorHttp')) {
          const r = await P('CapacitorHttp').get({ url, responseType: 'blob', connectTimeout: 20000, readTimeout: 120000, headers: /wikimedia\.org\//.test(url) ? { 'User-Agent': 'QuranKareemApp/1.0 (https://github.com/ayman-97/quran-kareem-app)' } : {} });
          if (r.status < 200 || r.status >= 300) throw new Error('HTTP ' + r.status);
          return { ok: true, data: String(r.data).replace(/^data:[^,]*,/, '') };
        }
        const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status);
        const b = await r.blob();
        return { ok: true, data: await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.readAsDataURL(b); }) };
      } catch (e) { return err(e); }
    },
    async saveFile(o) {
      if (!native) { const a = document.createElement('a'); a.href = 'data:' + (o.mime || 'application/octet-stream') + ';base64,' + o.data; a.download = o.name; a.click(); return { ok: true }; }
      try {
        const safe = (o.name || 'file').replace(/[^\w.\-\u0600-\u06FF]/g, '_');
        const r = await FS().writeFile({ path: safe, data: o.data, directory: 'CACHE' });
        await P('Share').share({ title: 'من تطبيق القرآن الكريم', files: [r.uri] });
        return { ok: true };
      } catch (e) { return err(e); }
    },
    // حفظ الفيديو في معرض الهاتف (Movies/القرآن الكريم)
    async saveVideo(o) {
      if (!native) return this.saveFile(o);
      try {
        const safe = (o.name || 'video.mp4').replace(/[^\w.\-\u0600-\u06FF]/g, '_');
        const r = await FS().writeFile({ path: safe, data: o.data, directory: 'CACHE' });
        const PW = P('Power'); if (!PW || !PW.saveVideo) throw new Error('غير متاح');
        const x = await PW.saveVideo({ path: r.uri, name: safe, mime: o.mime || 'video/mp4' });
        try { await FS().deleteFile({ path: safe, directory: 'CACHE' }); } catch {}
        return { ok: true, where: x && x.where };
      } catch (e) { return err(e); }
    },
    async showWindow(v) { if (v && window.showView) showView(v); },
    async quitApp() { const A = P('App'); if (A) A.exitApp(); },
    async bgGet() { return { tray: false, login: false }; },
    async bgSet() { return { tray: false, login: false }; },
    trayStatus() {},
    onMain(cb) { mainCb = cb; }
  };
  window.mobileStopAdhan = () => { if (mainCb) mainCb('stop-adhan'); };
})();
