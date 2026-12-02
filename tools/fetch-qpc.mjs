// تنزيل بيانات صفحات مصحف المدينة (مجمع الملك فهد) وخطوطها الملوّنة بالتجويد لكل صفحة
import fs from 'node:fs';
const OUT = process.argv[2] || 'out';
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
const first = +(process.argv[3] || 1), last = +(process.argv[4] || 604);
const work = [];
for (let p = first; p <= last; p++) work.push(p);
async function one(p) {
  const j = await get(`https://api.quran.com/api/v4/verses/by_page/${p}?words=true&word_fields=code_v2,line_number,page_number,char_type_name&fields=&per_page=50&mushaf=1`);
  const lines = {};
  for (const v of j.verses) {
    const [s, a] = v.verse_key.split(':').map(Number);
    for (const w of v.words) {
      if (w.page_number !== p) continue;
      (lines[w.line_number] = lines[w.line_number] || []).push([w.code_v2, s, a, w.char_type_name === 'end' ? 1 : 0]);
    }
  }
  fs.writeFileSync(`${OUT}/${p}.json`, JSON.stringify({ p, l: lines }));
  fs.writeFileSync(`${OUT}/p${p}.woff2`, await get(`https://quran.com/fonts/quran/hafs/v4/colrv1/woff2/p${p}.woff2`, true));
}
const workers = Array.from({ length: 4 }, async () => { while (work.length) { const p = work.shift(); await one(p); if (p % 50 === 0) console.log('page', p); } });
await Promise.all(workers);
fs.writeFileSync(`${OUT}/sura_names.woff2`, await get('https://quran.com/fonts/quran/surah-names/v1/sura_names.woff2', true));
console.log('done', fs.readdirSync(OUT).length);
