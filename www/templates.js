/* قوالب عرض فيديو الآيات (مستوحاة من أسلوب «الفكرة المرئية الواحدة»):
   - sent: الجمل المرقّمة: الآية مقسّمة إلى جمل حسب الوقوف، رقم كبير داخل قوس، والجملة الجارية في بطاقة
   - evo: الرمز المتطوّر: رمز من ذرات في المنتصف يتحوّل مع الكلمات المفتاحية، وشريط مراحل ومقياس جانبي
   وأنماط الألوان الثلاثة (ليلي، ورقي، ترابي)، والعنوان الافتتاحي لكل الأنماط. */
(function () {
  'use strict';
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (p) => p * p * (3 - 2 * p);
  const mix = (a, b, p) => a + (b - a) * p;
  const hx = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mixC = (a, b, p) => { const A = hx(a), B = hx(b); return `rgb(${Math.round(mix(A[0], B[0], p))},${Math.round(mix(A[1], B[1], p))},${Math.round(mix(A[2], B[2], p))})`; };
  function rnd(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ———— أنماط الألوان ———— */
  const PAL = {
    night: { name: 'ليلي ذهبي', bg: ['#081128', '#0f1f45', '#152a57'], panel: '#0e2150', card: '#f7f0dd', ink: '#1d2a44', on: '#ffffff', gold: '#e8c56a', gold2: '#b98a2c', muted: '#93a4c8', soft: 'rgba(255,255,255,.08)', glow: true },
    paper: { name: 'ورقي كريمي', bg: ['#f8f2e2', '#f3ead3', '#efe3c6'], panel: '#1f5b44', card: '#ffffff', ink: '#1f3a2e', on: '#1f3a2e', gold: '#b88a2e', gold2: '#8a6418', muted: '#8a7d62', soft: 'rgba(31,91,68,.08)', glow: false },
    earth: { name: 'طبيعي ترابي', bg: ['#8fbfe0', '#cfe2ec', '#efe6d0'], panel: '#3b2a1e', card: 'rgba(28,20,14,.72)', ink: '#fff7e6', on: '#ffffff', gold: '#f2c14e', gold2: '#c9962f', muted: '#e9dcc3', soft: 'rgba(0,0,0,.12)', glow: false, earth: true },
  };

  /* ———— معجم الكلمات المفتاحية للرمز المتطوّر ———— */
  // [جذر, الرمز, اللون, قيمة المقياس (اختياري), معنى قصير]
  const LEX = [
    ['سلاله', 'swirl', '#c8a27a', null, 'خلاصةٌ استُلّت من الطين'], ['=طين', 'swirl', '#a57a52', null, 'ترابٌ مخلوطٌ بماء'], ['تراب', 'swirl', '#b08860', null, 'أصل الخلق'],
    ['نطفه', 'drop', '#f3f0ea', null, 'قطرةٌ من ماء'], ['علقه', 'crescent', '#c0303c', null, 'دمٌ جامدٌ عالق'], ['مضغه', 'lump', '#c76a5c', null, 'قطعةُ لحمٍ بقدر ما يُمضغ'],
    ['=العظام', 'bones', '#eee3cc', null, 'تكوّن الهيكل'], ['=عظاما', 'bones', '#eee3cc', null, 'تكوّن الهيكل'], ['=لحما', 'ring', '#cf7f6c', null, 'كُسيت العظام لحماً'], ['~خلقااخر', 'burst', '#ffd98a', null, 'نُفخت فيه الروح'],
    ['=ضعف', 'seed', '#8fbf6a', 0.18, 'ضعف الطفولة'], ['=قوه', 'tree', '#3f9b4a', 1, 'قوة الشباب'], ['=ضعفا', 'treeW', '#ece6da', 0.35, 'ضعف الكِبَر'], ['شيبه', 'treeW', '#ece6da', 0.3, 'الشيب'],
    ['شمس', 'sun', '#ffcf5a', null, 'الشمس'], ['=الضحي', 'sun', '#ffd77a', null, 'وقت الضحى'], ['=الضحا', 'sun', '#ffd77a', null, 'وقت الضحى'], ['نهار', 'sun', '#ffd77a', null, 'النهار'],
    ['قمر', 'moon', '#f3e6b8', null, 'القمر'], ['=ليل', 'moon', '#dfe6ff', null, 'الليل'], ['=الليل', 'moon', '#dfe6ff', null, 'الليل'], ['نجم', 'star', '#fff1b8', null, 'النجم'], ['نجوم', 'star', '#fff1b8', null, 'النجوم'], ['كواكب', 'star', '#fff1b8', null, 'الكواكب'],
    ['=ماء', 'drop', '#8fd0f0', null, 'الماء'], ['=ماءا', 'drop', '#8fd0f0', null, 'الماء'], ['مطر', 'drop', '#8fd0f0', null, 'المطر'], ['سحاب', 'cloud', '#e3ebf3', null, 'السحاب'],
    ['جبال', 'mountain', '#c2a37f', null, 'الجبال'], ['=جبل', 'mountain', '#c2a37f', null, 'الجبل'], ['بحر', 'wave', '#5fb4d9', null, 'البحر'], ['موج', 'wave', '#5fb4d9', null, 'الموج'],
    ['شجر', 'tree', '#4caf50', null, 'الشجر'], ['نخل', 'tree', '#4f9a3e', null, 'النخل'], ['=جنات', 'tree', '#4caf50', null, 'الجنات'], ['=الجنه', 'tree', '#4caf50', null, 'الجنة'],
    ['سنابل', 'grain', '#e8c35a', null, 'السنابل'], ['سنبله', 'grain', '#e8c35a', null, 'السنبلة'], ['=حبه', 'grain', '#e8c35a', null, 'الحبّة'],
    ['=نور', 'burst', '#ffe7a6', null, 'النور'], ['=النور', 'burst', '#ffe7a6', null, 'النور'], ['مصباح', 'lamp', '#ffd98a', null, 'المصباح'], ['ظلمات', 'ring', '#5b6a8e', null, 'الظلمات'],
    ['كتاب', 'book', '#e6d3a3', null, 'الكتاب'], ['=القران', 'book', '#e6d3a3', null, 'القرآن'], ['ميزان', 'scale', '#e8c56a', null, 'الميزان'], ['موازين', 'scale', '#e8c56a', null, 'الموازين'],
    ['ابواب', 'door', '#d9b25a', null, 'الأبواب'], ['=باب', 'door', '#d9b25a', null, 'الباب'], ['=النار', 'flame', '#ff8a3d', null, 'النار'], ['=نار', 'flame', '#ff8a3d', null, 'النار'], ['جحيم', 'flame', '#ff7a2e', null, 'الجحيم'],
    ['سماوات', 'globe', '#9ec0ff', null, 'السماوات'], ['=الارض', 'globe', '#6fae6a', null, 'الأرض'], ['=قلوب', 'heart', '#e57373', null, 'القلوب'], ['قلبه', 'heart', '#e57373', null, 'القلب'], ['صراط', 'path', '#e8c56a', null, 'الصراط'],
    ['=اعين', 'eye', '#cfe3ff', null, 'الأعين'], ['=بصير', 'eye', '#cfe3ff', null, 'البصير'],
  ];
  const SCENE_SYM = { night: 'moon', rain: 'drop', revive: 'seed', light: 'lamp', dawn: 'sun', sun: 'sun', sea: 'wave', garden: 'tree', mountains: 'mountain', desert: 'swirl', storm: 'cloud', cosmos: 'globe', hereafter: 'flame', kaaba: 'door', valley: 'mountain', aqsa: 'door', tur: 'mountain', yusuf: 'drop', kahf: 'ring', fil: 'star', calm: 'glow' };

  /* ———— أشكال الرموز: تُرسم على لوحة صغيرة ثم تؤخذ منها نقاط الذرات ———— */
  const SHAPES = {
    glow(c) { c.beginPath(); c.arc(128, 128, 70, 0, 7); c.fill(); },
    swirl(c) { c.lineWidth = 9; c.lineCap = 'round'; for (let k = 0; k < 5; k++) { c.beginPath(); for (let i = 0; i < 60; i++) { const a = k * 1.256 + i * 0.09, r = 10 + i * 1.75; i ? c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r) : c.moveTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.stroke(); } },
    drop(c) { c.beginPath(); c.moveTo(128, 30); c.bezierCurveTo(170, 95, 200, 140, 180, 180); c.arc(128, 165, 55, 0.3, Math.PI - 0.3); c.bezierCurveTo(56, 140, 86, 95, 128, 30); c.fill(); },
    crescent(c) { c.beginPath(); c.arc(128, 128, 95, 0.35, Math.PI * 2 - 0.35); c.arc(150, 128, 70, Math.PI * 2 - 0.5, 0.5, true); c.closePath(); c.fill(); },
    lump(c) { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = 80 + Math.sin(a * 5) * 9 + Math.sin(a * 3 + 1) * 7; c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r * 0.85); } c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(160, 128, 34, 0, 7); c.fill(); },
    bones(c) { for (let i = 0; i < 14; i++) { const a = 0.45 + i / 13 * (Math.PI * 2 - 0.9); c.save(); c.translate(128 + Math.cos(a) * 84, 128 + Math.sin(a) * 84); c.rotate(a); c.beginPath(); c.roundRect(-12, -9, 24, 18, 5); c.fill(); c.restore(); } },
    ring(c) { c.beginPath(); c.arc(128, 128, 96, 0.4, Math.PI * 2 - 0.4); c.arc(128, 128, 62, Math.PI * 2 - 0.4, 0.4, true); c.closePath(); c.fill(); },
    burst(c) { c.beginPath(); for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, r = i % 2 ? 46 : 112; c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.fill(); c.beginPath(); c.arc(128, 128, 50, 0, 7); c.fill(); },
    seed(c) { c.beginPath(); c.ellipse(128, 200, 70, 18, 0, 0, 7); c.fill(); c.fillRect(124, 140, 8, 60); c.beginPath(); c.ellipse(104, 140, 26, 11, -0.5, 0, 7); c.fill(); c.beginPath(); c.ellipse(152, 132, 26, 11, 0.5, 0, 7); c.fill(); },
    tree(c) { c.fillRect(116, 120, 24, 105); c.beginPath(); [[128, 85, 62], [80, 110, 44], [176, 110, 44], [100, 62, 40], [156, 62, 40]].forEach(([x, y, r]) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }); c.fill(); },
    treeW(c) { SHAPES.tree(c); },
    sun(c) { c.beginPath(); c.arc(128, 128, 56, 0, 7); c.fill(); for (let i = 0; i < 12; i++) { c.save(); c.translate(128, 128); c.rotate(i * Math.PI / 6); c.fillRect(70, -6, 40, 12); c.restore(); } },
    moon(c) { c.beginPath(); c.arc(128, 128, 90, 0, 7); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(165, 105, 80, 0, 7); c.fill(); },
    star(c) { c.beginPath(); for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, r = i % 2 ? 50 : 112; c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.fill(); },
    mountain(c) { c.beginPath(); c.moveTo(10, 215); c.lineTo(90, 70); c.lineTo(130, 140); c.lineTo(170, 45); c.lineTo(246, 215); c.fill(); },
    wave(c) { c.lineWidth = 16; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { c.beginPath(); for (let i = 0; i <= 40; i++) { const xx = 20 + i * 5.4, yy = 85 + k * 45 + Math.sin(i / 40 * Math.PI * 3 + k) * 16; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); } },
    cloud(c) { c.beginPath(); [[90, 140, 45], [140, 115, 58], [185, 145, 40], [128, 160, 45]].forEach(([x, y, r]) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }); c.fill(); },
    grain(c) { c.fillRect(125, 90, 6, 140); for (let k = 0; k < 6; k++) [-1, 1].forEach((s) => { c.beginPath(); c.ellipse(128 + s * 18, 60 + k * 24, 11, 20, s * 0.5, 0, 7); c.fill(); }); c.beginPath(); c.ellipse(128, 38, 10, 20, 0, 0, 7); c.fill(); },
    book(c) { c.beginPath(); c.moveTo(128, 80); c.quadraticCurveTo(80, 60, 25, 75); c.lineTo(25, 195); c.quadraticCurveTo(80, 180, 128, 200); c.quadraticCurveTo(176, 180, 231, 195); c.lineTo(231, 75); c.quadraticCurveTo(176, 60, 128, 80); c.fill(); c.globalCompositeOperation = 'destination-out'; c.fillRect(125, 80, 6, 120); },
    scale(c) { c.fillRect(124, 50, 8, 165); c.fillRect(70, 210, 116, 10); c.fillRect(40, 70, 176, 8); [[56, 150], [200, 150]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x - 36, y); c.lineTo(x + 36, y); c.lineTo(x + 22, y + 22); c.lineTo(x - 22, y + 22); c.fill(); c.fillRect(x - 2, 74, 4, y - 74); }); },
    door(c) { c.beginPath(); c.moveTo(60, 225); c.lineTo(60, 110); c.quadraticCurveTo(60, 35, 128, 30); c.quadraticCurveTo(196, 35, 196, 110); c.lineTo(196, 225); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(85, 225); c.lineTo(85, 115); c.quadraticCurveTo(85, 60, 128, 56); c.quadraticCurveTo(171, 60, 171, 115); c.lineTo(171, 225); c.fill(); },
    flame(c) { c.beginPath(); c.moveTo(128, 25); c.bezierCurveTo(190, 100, 200, 150, 180, 190); c.quadraticCurveTo(128, 240, 76, 190); c.bezierCurveTo(56, 150, 80, 110, 105, 90); c.quadraticCurveTo(110, 130, 125, 135); c.quadraticCurveTo(110, 80, 128, 25); c.fill(); },
    globe(c) { c.lineWidth = 8; c.beginPath(); c.arc(128, 128, 96, 0, 7); c.stroke(); [0.35, 0.7].forEach((k) => { c.beginPath(); c.ellipse(128, 128, 96 * k, 96, 0, 0, 7); c.stroke(); }); [-48, 0, 48].forEach((dy) => { const r = Math.sqrt(96 * 96 - dy * dy); c.beginPath(); c.moveTo(128 - r, 128 + dy); c.lineTo(128 + r, 128 + dy); c.stroke(); }); },
    heart(c) { c.beginPath(); c.moveTo(128, 215); c.bezierCurveTo(20, 140, 40, 45, 128, 85); c.bezierCurveTo(216, 45, 236, 140, 128, 215); c.fill(); },
    path(c) { c.beginPath(); c.moveTo(40, 235); c.lineTo(120, 30); c.lineTo(136, 30); c.lineTo(216, 235); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(80, 235); c.lineTo(126, 40); c.lineTo(130, 40); c.lineTo(176, 235); c.fill(); },
    lamp(c) { c.fillRect(124, 10, 8, 40); c.beginPath(); c.moveTo(100, 50); c.lineTo(156, 50); c.lineTo(176, 80); c.lineTo(80, 80); c.fill(); c.beginPath(); c.ellipse(128, 135, 62, 55, 0, 0, 7); c.fill(); c.fillRect(90, 190, 76, 12); },
    eye(c) { c.beginPath(); c.moveTo(20, 128); c.quadraticCurveTo(128, 30, 236, 128); c.quadraticCurveTo(128, 226, 20, 128); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(128, 128, 44, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; c.beginPath(); c.arc(128, 128, 24, 0, 7); c.fill(); },
  };
  const N = 760, ptCache = {}, maskCache = {};
  function shapeMask(id) {
    if (maskCache[id]) return maskCache[id];
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.strokeStyle = '#fff';
    (SHAPES[id] || SHAPES.glow)(c); return (maskCache[id] = cv);
  }
  // نقاط الشكل مرتبة بالزاوية حول المركز حتى يبدو التحوّل متصلاً لا عشوائياً
  function shapePts(id) {
    if (ptCache[id]) return ptCache[id];
    const cv = shapeMask(id), d = cv.getContext('2d').getImageData(0, 0, 256, 256).data, cand = [];
    for (let y = 0; y < 256; y += 2) for (let x = 0; x < 256; x += 2) if (d[(y * 256 + x) * 4 + 3] > 128) cand.push([x, y]);
    const R = rnd(id.length * 977 + id.charCodeAt(0)), pts = [];
    for (let i = 0; i < N; i++) { const p = cand.length ? cand[Math.floor(R() * cand.length)] : [128, 128]; pts.push([(p[0] + (R() - 0.5) * 2 - 128) / 128, (p[1] + (R() - 0.5) * 2 - 128) / 128]); }
    pts.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
    return (ptCache[id] = pts);
  }
  const tintCache = {};
  function tinted(id, col) { const k = id + col; if (tintCache[k]) return tintCache[k]; const m = shapeMask(id), cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'); c.drawImage(m, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, 256, 256); return (tintCache[k] = cv); }

  /* ———— تقسيم الآيات إلى جمل حسب علامات الوقف، مع ضبط الطول ———— */
  const WAQF = /[ۖ-ۜ]/;
  function sentences(segs) {
    const out = [];
    for (const g of segs) {
      let cur = [];
      const words = () => cur.filter((t) => !t.num && !/^[ۖ-ۜ]+$/.test(t.t)).length;
      const push = () => { if (cur.length && words()) out.push({ g, toks: cur }); cur = []; };
      g.toks.forEach((tk) => { cur.push(tk); if (!tk.num && WAQF.test(tk.t) && words() >= 3) push(); });
      push();
    }
    // الجمل الطويلة تُقسم إلى أجزاء متقاربة (نحو ٨ كلمات)
    const res = [];
    for (const s of out) {
      const ws = s.toks.filter((t) => !t.num), n = ws.length;
      if (n <= 10) { res.push(s); continue; }
      const parts = Math.ceil(n / 8), per = Math.ceil(n / parts); let cur = [], c = 0;
      s.toks.forEach((tk) => { cur.push(tk); if (!tk.num) c++; if (c >= per && !tk.num) { res.push({ g: s.g, toks: cur }); cur = []; c = 0; } });
      if (cur.length) { if (cur.every((t) => t.num) && res.length) res[res.length - 1].toks.push(...cur); else res.push({ g: s.g, toks: cur }); }
    }
    res.forEach((s, i) => { const ws = s.toks.filter((t) => !t.num); s.t0 = (ws[0] ? ws[0].at : s.g.start) - 0.2; s.i = i; });
    return res;
  }

  /* ———— المراحل للرمز المتطوّر ———— */
  function stagesOf(segs, QS) {
    const out = [], hit = QS && QS.hit, norm = QS && QS.norm;
    if (hit) for (const g of segs) {
      const words = g.toks.filter((t) => !t.num), ws = words.map((t) => norm(t.t).replace(/\s+/g, '')); // بعض الكلمات ملتصقة بعلامة الوقف بمسافة غير مرئية
      words.forEach((tk, i) => {
        let e = LEX.find(([k]) => k[0] !== '~' && hit(ws[i], k));
        // عبارة من كلمتين (مثل «خلقاً آخر»): تُطابق مع الكلمة التالية
        if (i + 1 < ws.length) { const pair = ws[i] + ws[i + 1], e2 = LEX.find(([k]) => k[0] === '~' && k.slice(1) === pair); if (e2) e = e2; }
        if (!e) return;
        const last = out[out.length - 1]; if (last && last.sym === e[1]) return;
        out.push({ sym: e[1], col: e[2], val: e[3], gloss: e[4], tk, at: tk.at, g });
      });
    }
    if (!out.length) segs.forEach((g) => {
      let sym = 'glow'; try { const r = QS.rank([{ text: g.toks.map((t) => t.t).join(' '), s: g.s }])[0]; if (r && r.v > 0.6) sym = SCENE_SYM[r.id] || 'glow'; } catch {}
      const last = out[out.length - 1];
      if (last && last.sym === sym) return;
      out.push({ sym, col: '#ffd98a', val: null, gloss: '', tk: null, label: 'الآية ' + g.a, at: g.start, g });
    });
    return out;
  }

  /* ———— العنوان الافتتاحي المقترح ———— */
  function suggestHook(list, QS, texts) {
    const has = (s, a) => list.some(([x, y]) => x === s && (a == null || y === a));
    if (has(2, 255)) return 'أعظم آية في كتاب الله';
    if (has(112)) return 'سورة تعدل ثلث القرآن';
    if (has(2, 285) || has(2, 286)) return 'خواتيم سورة البقرة';
    if (has(23, 12) || has(23, 13) || has(23, 14) || has(22, 5)) return 'مراحل خلقك في آية';
    if (has(30, 54)) return 'حياتك كلها في آية واحدة';
    if (has(1)) return 'أمّ الكتاب';
    const M = { night: 'سرّ الليل في القرآن', rain: 'كيف يُحيي الله الأرض؟', revive: 'حياةٌ بعد موت', light: 'من الظلمات إلى النور', dawn: 'نورُ الفجر', sun: 'آية الشمس', sea: 'آيات الله في البحر', garden: 'صفة الجنة كما في القرآن', mountains: 'الجبال أوتاداً', desert: 'عبرةُ الأقوام', storm: 'الرعد يسبّح بحمده', cosmos: 'عظمة الخلق في آية', hereafter: 'مشهدٌ من يوم القيامة', kaaba: 'البيت الحرام', aqsa: 'المسجد الأقصى', tur: 'جبل الطور', yusuf: 'من قصة يوسف', kahf: 'أصحاب الكهف', fil: 'قصة أصحاب الفيل' };
    try { const r = QS.rank(texts)[0]; if (r && r.v >= 1.2 && M[r.id]) return M[r.id]; } catch {}
    return 'تأمّل هذه الآية';
  }

  /* ———— المصنع: يعيد دالة رسم الإطار للقالب المختار ———— */
  function make(o) {
    const { x, W, H, u, land, segs, mode, pal: palK, fontOf, AR, sName, reciter, intro, hook, hookSub, END, layoutTok } = o;
    const P = PAL[palK] || PAL.night, cx = W / 2, QS = window.QScenes;
    const sents = sentences(segs), stages = mode === 'evo' ? stagesOf(segs, QS) : [];
    const TXT = (fs) => `${fs}px AmiriQ, "Noto Naskh Arabic", serif`;
    const UI = (fs) => `${fs}px Plex, sans-serif`;

    function bg(t) {
      const g = x.createLinearGradient(0, 0, 0, H); P.bg.forEach((c, i) => g.addColorStop(i / (P.bg.length - 1), c)); x.fillStyle = g; x.fillRect(0, 0, W, H);
      if (P.earth) { // سماء وأرض
        x.fillStyle = 'rgba(255,255,255,.75)'; [[0.2, 0.14, 1], [0.75, 0.2, 0.8]].forEach(([a, b, s], i) => { const xx = ((a * W + t * 8 * u * (i + 1)) % (W * 1.3)) - W * 0.15, yy = b * H, r = 50 * u * s; x.beginPath(); x.arc(xx, yy, r, 0, 7); x.arc(xx + r, yy + r * 0.2, r * 0.75, 0, 7); x.arc(xx - r, yy + r * 0.25, r * 0.65, 0, 7); x.fill(); });
        x.fillStyle = '#9cbf86'; x.beginPath(); x.moveTo(0, H * 0.7); for (let i = 0; i <= 20; i++) x.lineTo(i / 20 * W, H * 0.7 - Math.sin(i / 20 * 6 + 1) * 18 * u); x.lineTo(W, H); x.lineTo(0, H); x.fill();
        const gg = x.createLinearGradient(0, H * 0.74, 0, H); gg.addColorStop(0, '#5a3d27'); gg.addColorStop(1, '#2e1f14'); x.fillStyle = gg; x.fillRect(0, H * 0.74, W, H * 0.26);
        // ظلّ داكن أعلى الشاشة حتى يُقرأ النص فوق السماء الفاتحة
        const ts = x.createLinearGradient(0, 0, 0, H * 0.34); ts.addColorStop(0, 'rgba(22,16,10,.72)'); ts.addColorStop(0.75, 'rgba(22,16,10,.4)'); ts.addColorStop(1, 'rgba(22,16,10,0)'); x.fillStyle = ts; x.fillRect(0, 0, W, H * 0.34);
      } else {
        const r = x.createRadialGradient(cx, H * 0.42, 0, cx, H * 0.42, W * 0.9); r.addColorStop(0, P.glow ? 'rgba(232,197,106,.16)' : 'rgba(184,138,46,.08)'); r.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = r; x.fillRect(0, 0, W, H);
        if (P.glow) { x.fillStyle = '#fff'; const R = rnd(7); for (let i = 0; i < 70; i++) { const px = R() * W, py = R() * H * 0.6, z = R(); x.globalAlpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * (1 + z * 2) + z * 9)); x.fillRect(px, py, 1.6 * u, 1.6 * u); } x.globalAlpha = 1; }
        else { x.strokeStyle = 'rgba(184,138,46,.22)'; x.lineWidth = 1.2 * u; const m = 26 * u; x.strokeRect(m, m, W - 2 * m, H - 2 * m); x.strokeRect(m + 8 * u, m + 8 * u, W - 2 * m - 16 * u, H - 2 * m - 16 * u); }
      }
    }
    function footer(t) {
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
      x.fillStyle = P.earth ? 'rgba(255,247,230,.92)' : P.muted; x.font = UI(24 * u);
      x.fillText(`بصوت ${reciter}  ·  القرآن الكريم`, cx, H * (land ? 0.95 : 0.955));
      const pr = clamp(t / END), y = H - (land ? 18 : 30) * u; x.fillStyle = P.soft; x.fillRect(80 * u, y, W - 160 * u, 3 * u); x.fillStyle = P.gold; x.fillRect(80 * u, y, (W - 160 * u) * pr, 3 * u);
    }
    // نص جملة في سطور ضمن عرض محدد، مع إبراز الكلمة الجارية وتأطير الكلمة المفتاحية
    // علامات الوقف تُلصق بالكلمة التي قبلها حتى لا تظهر معلّقة وحدها
    const dispCache = new Map();
    function disp(toks) {
      if (dispCache.has(toks)) return dispCache.get(toks);
      const out = [];
      for (const tk of toks) {
        if (!tk.num && /^[\u06D6-\u06DC\u06E9]+$/.test(tk.t) && out.length && !tk.fam) { const p = out[out.length - 1]; out[out.length - 1] = Object.assign({}, p, { t: p.t + tk.t }); continue; }
        out.push(Object.assign({}, tk, { src: tk }));
      }
      dispCache.set(toks, out); return out;
    }
    function drawPhrase(toks0, t, box, o2) {
      const toks = disp(toks0);
      const { fsMax, fsMin, maxLines, color, cur, past, fut, keyTk } = o2;
      let fs = fsMax, L;
      for (;;) { L = layoutTok(toks, fs, box.w); if (L.lines.length <= maxLines || fs <= fsMin) break; fs -= 2 * u; }
      const lh = fs * 1.75, y0 = box.y + box.h / 2 - (L.lines.length * lh) / 2 + lh / 2;
      x.textBaseline = 'middle'; x.direction = 'rtl'; x.textAlign = 'right';
      L.lines.forEach((ln, li) => {
        let xr = box.x + box.w / 2 + ln.w / 2;
        ln.ws.forEach((wd) => {
          const tk = wd.tk, y = y0 + li * lh, said = tk.num ? true : t >= tk.at - 0.05, now = !tk.num && said && t < (tk.end || tk.at + 0.6);
          if (keyTk && tk.src === keyTk) { x.save(); x.strokeStyle = P.gold; x.lineWidth = 2.5 * u; x.fillStyle = P.gold + '22'; x.beginPath(); x.roundRect(xr - wd.w - 8 * u, y - fs * 0.72, wd.w + 16 * u, fs * 1.44, 8 * u); x.fill(); x.stroke(); x.restore(); }
          x.font = fontOf(tk, fs); x.fillStyle = now ? cur : said ? past : fut; x.globalAlpha = said || tk.num ? 1 : 0.38;
          x.fillText(tk.t, xr, y); x.globalAlpha = 1; xr -= wd.w + L.sp;
        });
      });
    }
    // مدة كل كلمة حتى بداية التالية، لإبراز الكلمة الجارية
    segs.forEach((g) => { const ws = g.toks.filter((t) => !t.num); ws.forEach((w, i) => { w.end = ws[i + 1] ? ws[i + 1].at : g.start + g.dur; }); });
    const sentAt = (t) => { let i = 0; for (let k = 0; k < sents.length; k++) if (t >= sents[k].t0) i = k; return i; };

    /* ——— قالب الجمل المرقّمة ——— */
    function arch(ax, ay, aw, ah) {
      x.beginPath(); x.moveTo(ax, ay + ah); x.lineTo(ax, ay + aw * 0.42); x.quadraticCurveTo(ax, ay, ax + aw / 2, ay - aw * 0.06); x.quadraticCurveTo(ax + aw, ay, ax + aw, ay + aw * 0.42); x.lineTo(ax + aw, ay + ah); x.closePath();
    }
    function frameSent(t) {
      bg(t);
      const i = sentAt(t), S = sents[i], n = sents.length;
      const A = land ? { x: W * 0.06, y: H * 0.16, w: W * 0.3, h: H * 0.66 } : { x: W * 0.2, y: H * 0.16, w: W * 0.6, h: H * 0.34 };
      const C = land ? { x: W * 0.41, y: H * 0.2, w: W * 0.53, h: H * 0.58 } : { x: W * 0.07, y: H * 0.56, w: W * 0.86, h: H * 0.3 };
      // العنوان
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
      const f = segs[0], l = segs[segs.length - 1];
      x.fillStyle = P.gold; x.font = TXT(46 * u); x.fillText(hook || `سورة ${sName(f.s)}`, cx, H * (land ? 0.07 : 0.075));
      x.fillStyle = P.muted; x.font = UI(22 * u); x.fillText(`سورة ${sName(f.s)} · ${f === l ? 'الآية ' + AR(f.a) : 'الآيات ' + AR(f.a) + '–' + AR(l.a)}`, cx, H * (land ? 0.12 : 0.115));
      // القوس والرقم
      x.save(); arch(A.x, A.y, A.w, A.h); x.fillStyle = P.panel; x.fill(); x.strokeStyle = P.gold; x.lineWidth = 3 * u; x.stroke();
      x.translate(A.x + A.w / 2, A.y + A.h / 2); x.scale(0.93, 0.95); x.translate(-(A.x + A.w / 2), -(A.y + A.h / 2)); arch(A.x, A.y, A.w, A.h); x.globalAlpha = 0.5; x.lineWidth = 1.2 * u; x.stroke(); x.restore();
      const ncx = A.x + A.w / 2, ny = A.y + A.h * (land ? 0.46 : 0.5);
      x.fillStyle = '#ffffffcc'; x.font = UI(22 * u); x.fillText('الجملة', ncx, A.y + A.h * (land ? 0.2 : 0.16));
      const tr = clamp((t - S.t0) / 0.45);
      x.save(); x.beginPath(); x.rect(A.x, ny - 90 * u, A.w, 180 * u); x.clip();
      x.fillStyle = '#ffffff'; x.font = TXT(130 * u);
      if (i > 0 && tr < 1) { x.globalAlpha = 1 - ease(tr); x.fillText(AR(i), ncx, ny - ease(tr) * 80 * u); x.globalAlpha = ease(tr); x.fillText(AR(i + 1), ncx, ny + (1 - ease(tr)) * 80 * u); }
      else x.fillText(AR(i + 1), ncx, ny);
      x.restore(); x.globalAlpha = 1;
      x.fillStyle = P.gold; x.font = UI(26 * u); x.fillText('من ' + AR(n), ncx, ny + 82 * u);
      // نقاط التقدّم داخل القوس
      const dy = A.y + A.h * 0.9, dw = Math.min(A.w * 0.8, n * 22 * u), step = n > 1 ? dw / (n - 1) : 0;
      for (let k = 0; k < n; k++) { x.beginPath(); x.arc(ncx + dw / 2 - k * step, dy, (k === i ? 6 : 3.5) * u, 0, 7); x.fillStyle = k <= i ? P.gold : 'rgba(255,255,255,.3)'; x.fill(); }
      // البطاقة
      x.save(); x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = 24 * u; x.fillStyle = P.card; x.beginPath(); x.roundRect(C.x, C.y, C.w, C.h, 22 * u); x.fill(); x.restore();
      x.strokeStyle = P.gold; x.lineWidth = 2 * u; x.beginPath(); x.roundRect(C.x + 8 * u, C.y + 8 * u, C.w - 16 * u, C.h - 16 * u, 16 * u); x.stroke();
      const pill = `الجملة ${AR(i + 1)} من ${AR(n)}`; x.font = UI(20 * u); const pw = x.measureText(pill).width + 34 * u;
      x.fillStyle = P.panel; x.beginPath(); x.roundRect(cx - pw / 2 + (land ? C.x + C.w / 2 - cx : 0), C.y - 16 * u, pw, 32 * u, 16 * u); x.fill(); x.fillStyle = P.gold; x.textAlign = 'center'; x.fillText(pill, C.x + C.w / 2, C.y);
      const fade = i > 0 ? clamp((t - S.t0) / 0.35) : 1; x.globalAlpha = fade;
      drawPhrase(S.toks, t, { x: C.x + 30 * u, y: C.y + 22 * u, w: C.w - 60 * u, h: C.h - 40 * u }, { fsMax: 58 * u, fsMin: 30 * u, maxLines: 3, cur: P.gold2, past: P.ink, fut: P.ink });
      x.globalAlpha = 1;
      footer(t);
    }

    /* ——— قالب الرمز المتطوّر ——— */
    const stageAt = (t) => { let i = 0; for (let k = 0; k < stages.length; k++) if (t >= stages[k].at - 0.25) i = k; return i; };
    const scatter = (() => { const R = rnd(99); return Array.from({ length: N }, () => [(R() - 0.5) * 3, (R() - 0.5) * 3]); })();
    const hasMeter = stages.filter((s) => s.val != null).length >= 2;
    function particles(t, i, R0, ccx, ccy) {
      const S = stages[i], prev = stages[i - 1], MT = 1.3;
      const p = ease(clamp((t - (S.at - 0.25)) / MT));
      const A = prev ? shapePts(prev.sym) : scatter, B = shapePts(S.sym);
      const p0 = i === 0 ? ease(clamp((t - Math.max(0, S.at - 1.6)) / 1.4)) : p;
      const colA = prev ? prev.col : S.col, col = p0 < 1 ? mixC(colA[0] === '#' ? colA : '#ffd98a', S.col, p0) : S.col;
      // ظلّ الشكل يتلاشى من القديم إلى الجديد لكي يبدو صلباً
      const sz = R0 * 2.1;
      x.save();
      if (prev && p0 < 1) { x.globalAlpha = (1 - p0) * 0.38; x.drawImage(tinted(prev.sym, prev.col), ccx - sz / 2, ccy - sz / 2, sz, sz); }
      x.globalAlpha = p0 * 0.38; x.drawImage(tinted(S.sym, S.col), ccx - sz / 2, ccy - sz / 2, sz, sz);
      x.restore();
      if (P.glow) x.globalCompositeOperation = 'lighter';
      x.fillStyle = col;
      for (let k = 0; k < N; k++) {
        const a = A[k], b = B[k], ph = k * 1.37;
        const w = Math.sin(p0 * Math.PI) * 0.22, nx = Math.sin(ph + t * 0.9) * 0.012 + Math.cos(ph * 2 + t * 1.3) * w * 0.4, ny = Math.cos(ph + t * 0.8) * 0.012 + Math.sin(ph * 3 + t) * w * 0.4;
        const px = ccx + (mix(a[0], b[0], p0) + nx) * R0, py = ccy + (mix(a[1], b[1], p0) + ny) * R0, s = (1.4 + (k % 5) * 0.35) * u;
        x.globalAlpha = 0.55 + 0.45 * Math.sin(ph * 5 + t * 2) ** 2; x.fillRect(px - s / 2, py - s / 2, s, s);
      }
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      // تأثيرات خاصة: أوراق تتساقط من الشجرة البيضاء، وأشعة للنور
      if (S.sym === 'treeW' && p0 > 0.5) { x.fillStyle = '#e8b35a'; const R = rnd(5); for (let k = 0; k < 22; k++) { const ox = (R() - 0.5) * R0 * 1.4, sp = 0.15 + R() * 0.2, ph = R(); const yy = ccy - R0 * 0.3 + (((t * sp + ph) % 1) * R0 * 1.6); x.globalAlpha = 0.8; x.beginPath(); x.ellipse(ccx + ox + Math.sin(t * 2 + k) * 10 * u, yy, 5 * u, 3 * u, k, 0, 7); x.fill(); } x.globalAlpha = 1; }
      if (S.sym === 'burst' && p0 > 0.3) { const g = x.createRadialGradient(ccx, ccy, 0, ccx, ccy, R0 * 2.2); g.addColorStop(0, `rgba(255,225,150,${0.45 * p0})`); g.addColorStop(1, 'rgba(255,225,150,0)'); x.fillStyle = g; x.fillRect(ccx - R0 * 2.2, ccy - R0 * 2.2, R0 * 4.4, R0 * 4.4); }
    }
    function frameEvo(t) {
      bg(t);
      if (!stages.length) { footer(t); return; }
      const i = stageAt(t), S = stages[i], n = stages.length;
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
      // شريط المراحل في الأعلى (نافذة حول المرحلة الحالية)
      const vis = 5, a0 = Math.max(0, Math.min(n - vis, i - 2)), shown = stages.slice(a0, a0 + vis), cw = Math.min(W * 0.18, (W - 120 * u) / shown.length), by = H * 0.055;
      shown.forEach((s, j) => {
        const k = a0 + j, xx = cx + ((shown.length - 1) / 2 - j) * (cw + 8 * u), lab = s.tk ? (s.tk.fam ? s.gloss : s.tk.t.replace(/[ۖ-ۜ]/g, '')) : s.label;
        x.beginPath(); x.roundRect(xx - cw / 2, by - 17 * u, cw, 34 * u, 17 * u);
        if (k === i) { x.fillStyle = P.gold; x.fill(); } else { x.strokeStyle = k < i ? P.gold : P.soft.replace(/[\d.]+\)$/, '.35)'); x.lineWidth = 1.5 * u; x.stroke(); }
        x.fillStyle = k === i ? (P.glow ? '#1b1405' : '#fff') : k < i ? P.gold : P.muted; x.font = k === i || !s.tk || s.tk.fam ? UI(17 * u) : fontOf(s.tk, 22 * u);
        x.fillText(`${AR(k + 1)}. ${lab}`.slice(0, 22), xx, by + 1 * u);
      });
      // الجملة الجارية في الأعلى
      const si = sentAt(t), SS = sents[si];
      x.save(); x.globalAlpha = si > 0 ? clamp((t - SS.t0) / 0.35) : 1;
      drawPhrase(SS.toks, t, { x: 50 * u, y: H * (land ? 0.1 : 0.09), w: W - 100 * u, h: H * (land ? 0.16 : 0.15) }, { fsMax: 44 * u, fsMin: 26 * u, maxLines: land ? 2 : 3, cur: P.gold, past: P.on, fut: P.on, keyTk: S.tk });
      x.restore();
      // الرمز
      const R0 = Math.min(W, H) * (land ? 0.2 : 0.26), ccx = cx, ccy = H * (land ? 0.5 : 0.47);
      particles(t, i, R0, ccx, ccy);
      // الكلمة المفتاحية كبيرة، ورقم المرحلة، ومعناها
      const kin = ease(clamp((t - (S.at - 0.1)) / 0.6)), ky = H * (land ? 0.77 : 0.73);
      x.globalAlpha = kin; x.textAlign = 'center';
      if (S.tk) { x.font = fontOf(S.tk, 78 * u); x.fillStyle = P.gold; x.shadowColor = P.glow ? 'rgba(232,197,106,.6)' : 'transparent'; x.shadowBlur = 20 * u; x.fillText(S.tk.t.replace(/[ۖ-ۜ]/g, ''), cx, ky); x.shadowBlur = 0; }
      x.fillStyle = P.earth ? '#fff7e6' : P.muted; x.font = UI(20 * u); x.fillText(`المرحلة ${AR(i + 1)} من ${AR(n)}${S.gloss ? '  ·  ' + S.gloss : ''}`, cx, ky + 60 * u);
      x.globalAlpha = 1;
      // المقياس الجانبي
      if (hasMeter) {
        const mx = W - 54 * u, m0 = H * 0.3, m1 = H * 0.6; let v = 0;
        for (let k = 0; k <= i; k++) if (stages[k].val != null) { const pv = v; v = mix(pv, stages[k].val, k === i ? ease(clamp((t - stages[k].at) / 1.2)) : 1); }
        x.fillStyle = P.soft.replace(/[\d.]+\)$/, '.35)'); x.beginPath(); x.roundRect(mx - 7 * u, m0, 14 * u, m1 - m0, 7 * u); x.fill();
        x.fillStyle = P.gold; const hh = (m1 - m0) * v; x.beginPath(); x.roundRect(mx - 7 * u, m1 - hh, 14 * u, hh, 7 * u); x.fill();
        x.save(); x.translate(mx, m0 - 26 * u); x.fillStyle = P.earth ? '#fff' : P.muted; x.font = UI(18 * u); x.fillText('القوة', 0, 0); x.restore();
      }
      footer(t);
    }
    // العنوان الافتتاحي (لكل القوالب)
    function drawHookCard(t, col, sub) {
      if (!intro || t > intro) return false;
      const a = Math.min(ease(clamp(t / 0.45)), 1 - ease(clamp((t - (intro - 0.5)) / 0.5)));
      x.save(); x.globalAlpha = a; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
      const ws = hook.split(/\s+/), half = Math.ceil(ws.length / 2), lines = ws.length > 3 ? [ws.slice(0, half).join(' '), ws.slice(half).join(' ')] : [hook];
      const fs = Math.min(84 * u, (W - 120 * u) / Math.max(...lines.map((l) => l.length)) * 2.2), y0 = H * 0.44 - (lines.length - 1) * fs * 0.6;
      lines.forEach((l, k) => { x.font = TXT(fs); x.fillStyle = k === lines.length - 1 ? col.gold : col.on; x.fillText(l, cx, y0 + k * fs * 1.25 + (1 - a) * 20 * u); });
      x.strokeStyle = col.gold; x.lineWidth = 1.5 * u; const ly = y0 + lines.length * fs * 1.25 - fs * 0.2; x.beginPath(); x.moveTo(cx - 90 * u, ly); x.lineTo(cx + 90 * u, ly); x.stroke();
      x.fillStyle = col.muted; x.font = UI(24 * u); x.fillText(sub, cx, ly + 36 * u);
      x.restore(); return true;
    }
    const frame = (t) => {
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.shadowBlur = 0;
      if (intro && t < intro) { bg(t); drawHookCard(t, P, hookSub); footer(t); return; }
      if (mode === 'evo') frameEvo(t); else frameSent(t);
      if (intro && t < intro + 0.5) { /* تلاشي العنوان مكتمل؛ لا شيء */ }
    };
    return { frame, drawHookCard, stages, sents };
  }
  window.QTpl = { make, PAL, suggestHook, sentences, LEX, stagesOf };
})();
