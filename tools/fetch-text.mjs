// تنزيل النص العثماني (رواية حفص، مصحف المدينة) من quran.com مع بيانات الصفحة والجزء والحزب والسجدة
import fs from 'node:fs';
const OUT = process.argv[2] || 'out';
fs.mkdirSync(OUT, { recursive: true });
const UA = { 'User-Agent': 'Mozilla/5.0 QuranKareemApp (github.com/ayman-97/quran-kareem-app)', 'Accept': 'application/json' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url) {
  for (let i = 0; i < 6; i++) {
    try { const r = await fetch(url, { headers: UA }); if (r.ok) return await r.json(); console.log('HTTP', r.status, url); }
    catch (e) { console.log('ERR', e.message, url); }
    await sleep(1500 * (i + 1));
  }
  throw new Error('failed ' + url);
}
const out = [];
for (let c = 1; c <= 114; c++) {
  const j = await get(`https://api.quran.com/api/v4/verses/by_chapter/${c}?fields=text_uthmani,text_qpc_hafs,juz_number,rub_el_hizb_number,sajdah_number,page_number&per_page=300&words=false`);
  for (const v of j.verses) {
    const [s, a] = v.verse_key.split(':').map(Number);
    out.push({ s, a, p: v.page_number, t: v.text_uthmani, h: v.text_qpc_hafs, j: v.juz_number, hq: v.rub_el_hizb_number, sj: !!v.sajdah_number });
  }
  if (c % 20 === 0) console.log('chapter', c, out.length);
}
if (out.length !== 6236) throw new Error('count ' + out.length);
let prev = 0; for (const x of out) { x.mk = x.hq !== prev ? x.hq : 0; prev = x.hq; }
fs.writeFileSync(`${OUT}/uthmani.json`, JSON.stringify(out));
console.log('done', out.length);
