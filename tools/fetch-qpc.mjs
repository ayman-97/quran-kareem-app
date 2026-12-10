// تنزيل بيانات صفحات مصحف المدينة (مجمع الملك فهد، الإصدار الثاني ١٤٤١هـ) وخطوطها الملوّنة بالتجويد
// تُجلب كلمات كل سورة كاملة ثم توزَّع على الصفحات والأسطر حسب أرقام هذا الإصدار نفسه،
// حتى لا تسقط آيات عند حدود الصفحات (كان الخطأ السابق: طلب الآيات بترقيم صفحات طبعة أخرى).
// JSON_ONLY=1: البيانات فقط دون الخطوط (الخطوط المصلحة q*.woff2 موجودة في فرع الصفحات)
import fs from 'node:fs';
const OUT = process.argv[2] || 'out';
const JSON_ONLY = !!process.env.JSON_ONLY;
fs.mkdirSync(OUT, { recursive: true });
const UA = { 'User-Agent': 'Mozilla/5.0 QuranKareemApp (github.com/ayman-97/quran-kareem-app)', 'Accept': '*/*' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url, bin) {
  for (let i = 0; i < 6; i++) {
    try { const r = await fetch(url, { headers: UA }); if (r.ok) return bin ? Buffer.from(await r.arrayBuffer()) : await r.json(); console.log('HTTP', r.status, url); }
    catch (e) { console.log('ERR', e.message, url); }
    await sleep(1500 * (i + 1));
  }
  throw new Error('failed ' + url);
}
const AYAT = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const pages = {}; // p -> line -> [[code, s, a, end, pos]]
const seen = new Set(); let words = 0;
for (let c = 1; c <= 114; c++) {
  for (let pg = 1; ; pg++) {
    const j = await get(`https://api.quran.com/api/v4/verses/by_chapter/${c}?words=true&word_fields=code_v2,line_number,page_number,char_type_name,position&fields=&per_page=50&page=${pg}&mushaf=1`);
    for (const v of j.verses) {
      const [s, a] = v.verse_key.split(':').map(Number);
      seen.add(v.verse_key);
      for (const w of v.words) {
        const P = (pages[w.page_number] = pages[w.page_number] || {});
        (P[w.line_number] = P[w.line_number] || []).push([w.code_v2, s, a, w.char_type_name === 'end' ? 1 : 0, w.position]);
        words++;
      }
    }
    const pn = j.pagination || {};
    if (!pn.next_page) break;
  }
  if (c % 10 === 0) console.log('chapter', c, words);
}
// التحقق قبل الحفظ
const errs = [];
for (let c = 1; c <= 114; c++) for (let a = 1; a <= AYAT[c - 1]; a++) if (!seen.has(c + ':' + a)) errs.push('missing ayah ' + c + ':' + a);
let ends = 0;
for (let p = 1; p <= 604; p++) {
  const P = pages[p]; if (!P) { errs.push('missing page ' + p); continue; }
  for (const ln of Object.keys(P).map(Number)) {
    if (ln < 1 || ln > 15) errs.push(`page ${p} bad line ${ln}`);
    // ترتيب الكلمات داخل السطر: بالسورة ثم الآية ثم موضع الكلمة
    P[ln].sort((x, y) => x[1] - y[1] || x[2] - y[2] || x[4] - y[4]);
    ends += P[ln].filter((w) => w[3]).length;
    if (P[ln].some((w) => !w[0])) errs.push(`page ${p} line ${ln} empty glyph`);
  }
}
if (Object.keys(pages).length !== 604) errs.push('page count ' + Object.keys(pages).length);
if (ends !== 6236) errs.push('end marks ' + ends);
if (errs.length) { console.log(errs.slice(0, 50).join('\n')); throw new Error(errs.length + ' errors'); }
for (let p = 1; p <= 604; p++) {
  const l = {}; for (const ln of Object.keys(pages[p])) l[ln] = pages[p][ln].map((w) => w.slice(0, 4));
  fs.writeFileSync(`${OUT}/${p}.json`, JSON.stringify({ p, l }));
}
// فهرس: صفحة كل آية في هذا الإصدار
const ayp = {}; for (let p = 1; p <= 604; p++) for (const ln of Object.keys(pages[p])) for (const w of pages[p][ln]) { const k = w[1] + ':' + w[2]; if (!(k in ayp)) ayp[k] = p; }
fs.writeFileSync(`${OUT}/ayah-pages.json`, JSON.stringify(ayp));
console.log('ok: words', words, 'ayat', seen.size, 'ends', ends);
if (!JSON_ONLY) {
  const work = []; for (let p = 1; p <= 604; p++) work.push(p);
  await Promise.all(Array.from({ length: 4 }, async () => { while (work.length) { const p = work.shift(); fs.writeFileSync(`${OUT}/p${p}.woff2`, await get(`https://quran.com/fonts/quran/hafs/v4/colrv1/woff2/p${p}.woff2`, true)); } }));
  fs.writeFileSync(`${OUT}/sura_names.woff2`, await get('https://quran.com/fonts/quran/surah-names/v1/sura_names.woff2', true));
}
console.log('done', fs.readdirSync(OUT).length);
