// يُنزّل نص المصحف (بالتجويد، وبالإملاء المبسّط للبحث) ويضمّنه في التطبيق ليعمل بلا إنترنت
import { writeFileSync, mkdirSync } from 'node:fs';
const get = async (u) => { for (let i = 0; i < 4; i++) { try { const r = await fetch(u); if (r.ok) return r.json(); } catch {} await new Promise((r) => setTimeout(r, 3000 * (i + 1))); } throw new Error('failed ' + u); };
mkdirSync('www/data', { recursive: true });
const tj = await get('https://api.alquran.cloud/v1/quran/quran-tajweed');
const out = []; let prev = 0;
for (const s of tj.data.surahs) for (const a of s.ayahs) { const hq = a.hizbQuarter || 0; out.push({ s: s.number, a: a.numberInSurah, p: a.page, t: a.text, sj: !!a.sajda, hq, j: a.juz, mk: hq !== prev ? hq : 0 }); prev = hq; }
if (out.length !== 6236) throw new Error('tajweed count ' + out.length);
writeFileSync('www/data/tajweed.json', JSON.stringify(out));
const sm = await get('https://api.alquran.cloud/v1/quran/quran-simple-clean');
const s2 = [];
for (const s of sm.data.surahs) for (const a of s.ayahs) s2.push({ s: s.number, a: a.numberInSurah, p: a.page, t: a.text });
if (s2.length !== 6236) throw new Error('simple count ' + s2.length);
for (const x of s2) if (x.a === 1 && x.s !== 1 && x.s !== 9) { const w = x.t.split(' '); if (w[0] === 'بسم' && w.length > 4) x.t = w.slice(4).join(' '); }
writeFileSync('www/data/simple.json', JSON.stringify(s2));
console.log('data ok:', out.length, s2.length);
