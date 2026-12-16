/* مشاهد مرسومة ومتحركة تناسب معنى الآية (تُرسم بالبرنامج، بلا صور ولا إنترنت)
   - كل مشهد طبقات بعمق تتحرك بسرعات مختلفة
   - يُختار المشهد من كلمات الآية ورقم السورة
   - أحداث تبدأ لحظة نطق القارئ لكلمتها (نزول المطر، طلوع الشمس، اخضرار الأرض…)
   ضوابط: لا وجوه ولا أشخاص ولا أنبياء ولا ملائكة، والغيبيات بالرموز والألوان فقط */
(function () {
  'use strict';
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (p) => p * p * (3 - 2 * p);
  const mix = (a, b, p) => a + (b - a) * p;
  function hex(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function mixC(a, b, p) { const A = hex(a), B = hex(b); return `rgb(${Math.round(mix(A[0], B[0], p))},${Math.round(mix(A[1], B[1], p))},${Math.round(mix(A[2], B[2], p))})`; }
  function rnd(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const pts = {}; // نقاط عشوائية ثابتة لكل مشهد (نجوم، قطرات…)
  function P(key, n) { if (!pts[key]) { const r = rnd(key.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7)); pts[key] = Array.from({ length: n }, () => [r(), r(), r(), r()]); } return pts[key]; }

  // تطبيع النص العربي: حذف التشكيل والعلامات وتوحيد الألفات
  // الرسم العثماني: الألف الخنجرية تُكتب ألفاً (السموٰت = السماوات، يغشىٰها = يغشاها)، وفي آخر الكلمة ياءً (الأعمىٰ = الأعمي)، و«الّيل» = الليل
  const norm = (t) => String(t || '').replace(/[\u0649\u064A]\u0670(?=[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u0653\u0654\u0655]*[\u0621-\u064A])/g, 'ا').replace(/[\u0649\u064A]\u0670/g, 'ي').replace(/\u0670/g, 'ا').replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/(^|\s|[وفبل])اليل/g, '$1الليل').replace(/ءا/g, 'ا');
  const PRE = ['', 'و', 'ف', 'ب', 'ل', 'ك', 'ال', 'وال', 'فال', 'بال', 'كال', 'لل', 'ول', 'وب', 'فب', 'ولل', 'فل', 'وك', 'اف', 'ا'];
  function forms(w) { const f = []; for (const p of PRE) if (w.startsWith(p) && w.length - p.length >= 2) f.push(w.slice(p.length)); return f; }
  // stem: يبدأ بها شكل من أشكال الكلمة؛ '=stem': تطابق تام؛ '~عبارة': تُبحث في النص الملصوق بلا مسافات
  function hitWord(w, stem) { const fs = forms(w); return stem[0] === '=' ? fs.includes(stem.slice(1)) : fs.some((f) => f.startsWith(stem)); }

  /* ———————— أدوات الرسم ———————— */
  function sky(c, W, H, cols) { const g = c.createLinearGradient(0, 0, 0, H); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  // سلسلة جبال/تلال متصلة؛ off تزيح الشكل أفقياً للحركة البطيئة
  function ridge(c, W, H, y, amp, seed, col, off, sharp) {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
    const n = 40;
    for (let i = 0; i <= n; i++) {
      const xx = (i / n) * W, q = (xx + off) / W;
      let v = Math.sin(q * 6.1 + seed) * 0.5 + Math.sin(q * 13.7 + seed * 2.3) * 0.28 + Math.sin(q * 29.3 + seed * 5.1) * 0.12;
      if (sharp) v = 1 - Math.abs(v) * 2.1;
      c.lineTo(xx, y - v * amp);
    }
    c.lineTo(W, H); c.closePath(); c.fill();
  }
  function palm(c, x, y, h, col, sway) {
    c.save(); c.translate(x, y); c.fillStyle = col; c.strokeStyle = col;
    const tw = h * 0.05, bend = sway * h * 0.05;
    c.beginPath(); c.moveTo(-tw, 0); c.quadraticCurveTo(-tw + bend * 0.5, -h * 0.5, bend - tw * 0.5, -h); c.lineTo(bend + tw * 0.5, -h); c.quadraticCurveTo(tw + bend * 0.5, -h * 0.5, tw, 0); c.fill();
    c.translate(bend, -h);
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI / 2 + (k - 3) * 0.48 + sway * 0.06, L = h * (0.42 + (k % 2) * 0.08);
      c.beginPath(); c.moveTo(0, 0);
      const ex = Math.cos(a) * L, ey = Math.sin(a) * L + L * 0.38;
      c.quadraticCurveTo(Math.cos(a) * L * 0.5, Math.sin(a) * L * 0.5 - L * 0.12, ex, ey);
      c.quadraticCurveTo(Math.cos(a) * L * 0.5 + 4, Math.sin(a) * L * 0.5 + L * 0.05, 0, 3); c.fill();
    }
    c.restore();
  }
  function tree(c, x, y, h, col) { c.fillStyle = col; c.fillRect(x - h * 0.05, y - h * 0.45, h * 0.1, h * 0.45); [[0, -0.62, 0.32], [-0.2, -0.5, 0.24], [0.2, -0.5, 0.24], [0, -0.82, 0.22]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx * h, y + dy * h, r * h, 0, 7); c.fill(); }); }
  function dome(c, x, y, s, col, gold) {
    c.fillStyle = col;
    c.fillRect(x - s * 0.9, y - s * 0.55, s * 1.8, s * 0.55); // جسم المسجد
    c.beginPath(); c.moveTo(x - s * 0.55, y - s * 0.55); c.quadraticCurveTo(x - s * 0.6, y - s * 1.35, x, y - s * 1.45); c.quadraticCurveTo(x + s * 0.6, y - s * 1.35, x + s * 0.55, y - s * 0.55); c.fill();
    c.fillRect(x - s * 0.02, y - s * 1.7, s * 0.04, s * 0.26);
    if (gold) { c.fillStyle = gold; c.beginPath(); c.arc(x, y - s * 1.72, s * 0.05, 0, 7); c.fill(); }
    [[-1.25, 1.9], [1.25, 1.9]].forEach(([dx, hh]) => { c.fillStyle = col; c.fillRect(x + dx * s - s * 0.08, y - s * hh, s * 0.16, s * hh); c.beginPath(); c.moveTo(x + dx * s - s * 0.1, y - s * hh); c.lineTo(x + dx * s, y - s * (hh + 0.28)); c.lineTo(x + dx * s + s * 0.1, y - s * hh); c.fill(); });
  }
  function camel(c, x, y, s, col, step) {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col;
    c.beginPath(); c.ellipse(0, -60, 38, 18, 0, 0, 7); c.fill(); // الجسم
    c.beginPath(); c.ellipse(-4, -76, 16, 14, 0, Math.PI, 0); c.fill(); // السنام
    c.beginPath(); c.moveTo(-34, -62); c.quadraticCurveTo(-52, -76, -50, -100); c.lineTo(-42, -100); c.quadraticCurveTo(-42, -78, -28, -66); c.fill(); // الرقبة
    c.beginPath(); c.ellipse(-56, -102, 11, 6, -0.2, 0, 7); c.fill(); // الرأس
    const L = (lx, ph) => { const sw = Math.sin(step + ph) * 6; c.fillRect(lx + sw - 3, -50, 6, 50); };
    L(-24, 0); L(-14, Math.PI); L(20, Math.PI); L(30, 0);
    c.restore();
  }
  function ship(c, x, y, s, col, sail) {
    c.save(); c.translate(x, y); c.fillStyle = col;
    c.beginPath(); c.moveTo(-s, 0); c.lineTo(s, 0); c.lineTo(s * 0.72, s * 0.32); c.lineTo(-s * 0.72, s * 0.32); c.closePath(); c.fill();
    c.fillRect(-s * 0.03, -s * 1.3, s * 0.06, s * 1.3);
    c.fillStyle = sail; c.beginPath(); c.moveTo(s * 0.05, -s * 1.22); c.quadraticCurveTo(s * 0.75, -s * 0.7, s * 0.05, -s * 0.12); c.fill();
    c.beginPath(); c.moveTo(-s * 0.05, -s * 1.0); c.quadraticCurveTo(-s * 0.55, -s * 0.6, -s * 0.05, -s * 0.18); c.fill();
    c.restore();
  }
  function bird(c, x, y, s, flap) { c.beginPath(); c.moveTo(x - s, y - flap * s * 0.5); c.quadraticCurveTo(x - s * 0.4, y - s * 0.2, x, y); c.quadraticCurveTo(x + s * 0.4, y - s * 0.2, x + s, y - flap * s * 0.5); c.stroke(); }
  function stars(c, W, H, key, n, a, t, mot, yMax) {
    const L = P(key, n); c.fillStyle = '#fff';
    for (const [px, py, pz, pw] of L) { if (py * H > (yMax || H)) continue; c.globalAlpha = a * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + pz * 2) * mot + pw * 9))); const r = (0.6 + pz * 1.6) * (W / 720); c.fillRect(px * W - r, py * H - r, r * 2, r * 2); }
    c.globalAlpha = 1;
  }
  // هلال حقيقي (لا قرص بلون السماء) على لوحة صغيرة محفوظة
  const moonC = {};
  function moon(c, x, y, r, col) {
    const k = Math.round(r) + col; let m = moonC[k];
    if (!m) { m = document.createElement('canvas'); m.width = m.height = Math.ceil(r * 2 + 4); const q = m.getContext('2d'), o = r + 2; q.fillStyle = col; q.beginPath(); q.arc(o, o, r, 0, 7); q.fill(); q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.arc(o + r * 0.42, o - r * 0.18, r * 0.88, 0, 7); q.fill(); moonC[k] = m; }
    c.drawImage(m, x - r - 2, y - r - 2);
  }
  function glow(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  function clouds(c, W, H, y, n, col, off, s) {
    c.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const bx = (((i / n) * W * 1.4 + off * (0.6 + (i % 3) * 0.2)) % (W * 1.4)) - W * 0.2, by = y + ((i * 37) % 5) * s * 0.18;
      c.beginPath(); // شكل واحد حتى لا تتراكب الشفافية
      [[0, 0, 1], [-0.7, 0.12, 0.7], [0.75, 0.15, 0.65], [0.3, -0.35, 0.7]].forEach(([dx, dy, r]) => { c.moveTo(bx + dx * s + r * s * 0.55, by + dy * s); c.arc(bx + dx * s, by + dy * s, r * s * 0.55, 0, 7); });
      c.moveTo(bx - s * 0.9, by); c.rect(bx - s * 0.9, by, s * 1.8, s * 0.32); c.fill('nonzero');
    }
  }
  function rain(c, W, H, a, t, mot, wind) {
    if (a <= 0) return;
    const L = P('rain', 170), u = W / 720; c.strokeStyle = 'rgba(205,225,245,.75)'; c.lineWidth = 1.6 * u;
    c.beginPath();
    for (const [px, py, pz] of L) {
      if (pz > a) continue;
      const sp = (0.9 + pz) * H * 0.9 * Math.max(0.5, mot), yy = ((py * H + t * sp) % (H * 1.1)) - H * 0.05, xx = (px * W + yy * wind) % W, ln = (14 + pz * 18) * u;
      c.moveTo(xx, yy); c.lineTo(xx + ln * wind, yy + ln);
    }
    c.stroke();
  }
  function water(c, W, H, y, cols, t, mot, amp) {
    c.fillStyle = cols[0]; c.fillRect(0, y, W, H - y);
    const u = W / 720;
    for (let k = 0; k < 5; k++) {
      const yy = y + (k + 0.5) * (H - y) / 5.5; c.strokeStyle = cols[1]; c.globalAlpha = 0.35 + k * 0.08; c.lineWidth = (1.5 + k * 0.6) * u; c.beginPath();
      for (let i = 0; i <= 36; i++) { const xx = (i / 36) * W, v = Math.sin(xx / W * 9 + t * mot * (0.9 + k * 0.15) + k) * amp * u * (1 + k * 0.4); i ? c.lineTo(xx, yy + v) : c.moveTo(xx, yy + v); }
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  function kaaba(c, x, y, s) {
    c.fillStyle = '#0d0d0d'; c.fillRect(x - s, y - s * 1.6, s * 2, s * 1.6);
    c.fillStyle = '#1c1c1c'; c.beginPath(); c.moveTo(x + s, y - s * 1.6); c.lineTo(x + s * 1.5, y - s * 1.85); c.lineTo(x + s * 1.5, y - s * 0.25); c.lineTo(x + s, y); c.fill();
    c.fillStyle = '#0d0d0d'; c.beginPath(); c.moveTo(x - s, y - s * 1.6); c.lineTo(x - s * 0.5, y - s * 1.85); c.lineTo(x + s * 1.5, y - s * 1.85); c.lineTo(x + s, y - s * 1.6); c.fill();
    c.fillStyle = '#d4a845'; c.fillRect(x - s, y - s * 1.28, s * 2, s * 0.12); c.beginPath(); c.moveTo(x + s, y - s * 1.28); c.lineTo(x + s * 1.5, y - s * 1.53); c.lineTo(x + s * 1.5, y - s * 1.41); c.lineTo(x + s, y - s * 1.16); c.fill();
    c.fillStyle = '#b8902f'; c.fillRect(x + s * 0.35, y - s * 0.95, s * 0.3, s * 0.6);
  }
  // قبة الصخرة: قاعدة مثمّنة وقبة ذهبية
  function aqsaDome(c, x, y, s, base, gold) {
    c.fillStyle = base; c.fillRect(x - s * 1.4, y - s * 0.85, s * 2.8, s * 0.85);
    c.fillRect(x - s * 0.7, y - s * 1.15, s * 1.4, s * 0.3);
    c.fillStyle = gold; c.beginPath(); c.moveTo(x - s * 0.72, y - s * 1.15); c.quadraticCurveTo(x - s * 0.78, y - s * 2.05, x, y - s * 2.15); c.quadraticCurveTo(x + s * 0.78, y - s * 2.05, x + s * 0.72, y - s * 1.15); c.fill();
    c.fillRect(x - s * 0.025, y - s * 2.45, s * 0.05, s * 0.32);
    c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = -5; i <= 5; i++) c.fillRect(x + i * s * 0.25 - s * 0.05, y - s * 0.7, s * 0.1, s * 0.35);
  }
  // جدار صخري ومدخل غير منتظم
  function cave(c, W, H, col, inner) {
    c.fillStyle = col; c.fillRect(0, 0, W, H);
    c.fillStyle = inner; c.beginPath(); const n = 28;
    for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI, wob = 1 + Math.sin(i * 0.45) * 0.05 + Math.sin(i * 1.15 + 1) * 0.025; const xx = W / 2 + Math.cos(a) * W * 0.36 * wob, yy = H * 0.9 + Math.sin(a) * H * 0.42 * wob; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); }
    c.lineTo(W * 0.86, H); c.lineTo(W * 0.14, H); c.closePath(); c.fill();
  }
  function dogLying(c, x, y, s, col) {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col;
    c.beginPath(); c.ellipse(0, -14, 42, 14, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(-44, -16, 13, 11, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(-50, -24); c.lineTo(-46, -36); c.lineTo(-40, -24); c.fill();
    c.fillRect(-62, -8, 30, 7); // الذراعان ممدودتان «باسط ذراعيه»
    c.beginPath(); c.moveTo(40, -14); c.quadraticCurveTo(62, -8, 66, -22); c.lineTo(62, -24); c.quadraticCurveTo(58, -14, 40, -20); c.fill();
    c.restore();
  }
  function elephant(c, x, y, s, col) {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col;
    c.beginPath(); c.ellipse(0, -70, 52, 36, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(-52, -82, 24, 24, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(-70, -78); c.quadraticCurveTo(-86, -40, -74, -12); c.lineTo(-66, -14); c.quadraticCurveTo(-74, -42, -56, -70); c.fill();
    [-34, -14, 18, 36].forEach((lx) => c.fillRect(lx - 7, -44, 14, 44));
    c.restore();
  }
  function well(c, x, y, s, col, rim) {
    c.fillStyle = col; c.fillRect(x - s, y - s * 0.7, s * 2, s * 0.7);
    c.fillStyle = rim; c.fillRect(x - s * 1.08, y - s * 0.78, s * 2.16, s * 0.12);
    c.fillStyle = col; c.fillRect(x - s * 0.95, y - s * 1.9, s * 0.1, s * 1.15); c.fillRect(x + s * 0.85, y - s * 1.9, s * 0.1, s * 1.15); c.fillRect(x - s * 1.05, y - s * 1.98, s * 2.1, s * 0.12);
    c.strokeStyle = col; c.lineWidth = s * 0.03; c.beginPath(); c.moveTo(x, y - s * 1.9); c.lineTo(x, y - s * 1.1); c.stroke();
    c.fillRect(x - s * 0.12, y - s * 1.12, s * 0.24, s * 0.2);
  }
  function shirt(c, x, y, s, col) {
    c.fillStyle = col; c.beginPath();
    c.moveTo(x - s * 0.35, y - s); c.lineTo(x - s * 0.15, y - s * 0.92); c.quadraticCurveTo(x, y - s * 0.8, x + s * 0.15, y - s * 0.92); c.lineTo(x + s * 0.35, y - s);
    c.lineTo(x + s * 0.8, y - s * 0.7); c.lineTo(x + s * 0.62, y - s * 0.42); c.lineTo(x + s * 0.4, y - s * 0.56); c.lineTo(x + s * 0.4, y); c.lineTo(x - s * 0.4, y); c.lineTo(x - s * 0.4, y - s * 0.56); c.lineTo(x - s * 0.62, y - s * 0.42); c.lineTo(x - s * 0.8, y - s * 0.7); c.closePath(); c.fill();
  }

  /* ———————— المشاهد ———————— */
  // ev(name, dur): تقدّم الحدث من لحظة نطق كلمته (أو من بداية الآية إن لم تُذكر)
  const S = {};
  const def = (id, o) => { S[id] = Object.assign({ id, kw: [], sur: {}, trig: [], dim: 0.35 }, o); };

  def('calm', {
    name: 'سماء هادئة', dim: 0.3, kw: [['سبح', 0.4], ['حمد', 0.3], ['=الله', 0.05]],
    draw(c, W, H, t, s) {
      const m = s.mot; sky(c, W, H, ['#16203f', '#3b3e6b', '#c77d61', '#f2b56b']);
      glow(c, W * 0.5, H * 0.78, W * 0.7, 'rgba(255,200,130,A)', 0.45);
      stars(c, W, H, 'calm', 60, 0.5, t, m, H * 0.4);
      ridge(c, W, H, H * 0.8, H * 0.04, 1.3, '#3a2a3a', t * 6 * m);
      dome(c, W * 0.5, H * 0.9, Math.min(W, H) * 0.1, '#1b1424', '#f2c46d');
      ridge(c, W, H, H * 0.93, H * 0.02, 4.1, '#120d18', t * 14 * m);
    },
  });
  def('rain', {
    name: 'المطر', dim: 0.3,
    kw: [['~السماءماء', 3], ['مطر', 2], ['=ماء', 1.6], ['=ماءا', 1.6], ['غيث', 2], ['سحاب', 1.6], ['مزن', 2], ['ودق', 2], ['صيب', 2], ['لواقح', 1.5], ['ثجاج', 2], ['معصرات', 2], ['فسالت', 1.4]],
    trig: [['مطر', 'rain'], ['=ماء', 'rain'], ['=ماءا', 'rain'], ['غيث', 'rain'], ['ودق', 'rain'], ['صيب', 'rain'], ['مزن', 'rain'], ['ثجاج', 'rain'], ['سحاب', 'clouds']], tgt: [0.5, 0.2],
    draw(c, W, H, t, s) {
      const m = s.mot, r = s.ev('rain', 2.5), cl = Math.max(s.ev('clouds', 2), r);
      sky(c, W, H, [mixC('#5b7da3', '#2c3c50', cl), mixC('#9ab8d0', '#4f6272', cl), mixC('#c9dbe0', '#73848a', cl)]);
      clouds(c, W, H, H * mix(0.05, 0.13, ease(cl)), 5, `rgba(${mix(235, 90, cl) | 0},${mix(240, 102, cl) | 0},${mix(245, 118, cl) | 0},.95)`, t * 10 * m, Math.min(W, H) * 0.2);
      rain(c, W, H, ease(r), t, m, 0.12);
      ridge(c, W, H, H * 0.82, H * 0.05, 2.2, mixC('#6c8a5e', '#3e6b3c', r), t * 5 * m);
      ridge(c, W, H, H * 0.9, H * 0.03, 5.4, mixC('#4f6b44', '#2c5a2c', r), t * 11 * m);
      for (let i = 0; i < 6; i++) { const gx = W * (0.08 + i * 0.17), g = ease(clamp(r * 1.4 - i * 0.08)); if (g > 0) tree(c, gx, H * 0.94, H * 0.07 * g, '#24451f'); }
    },
  });
  def('revive', {
    name: 'إحياء الأرض', dim: 0.3,
    kw: [['~بعدموتها', 3], ['اهتزت', 2.5], ['هامده', 2.5], ['=ربت', 2], ['انبتت', 2], ['نبات', 1.4], ['زرع', 1.2], ['حدائق', 0.8], ['~الارضالميته', 3], ['=فاحيا', 1.5], ['يحيي', 0.8]],
    trig: [['احيا', 'grow'], ['يحيي', 'grow'], ['اهتزت', 'grow'], ['انبتت', 'grow'], ['نبات', 'grow'], ['ربت', 'grow'], ['=ماء', 'rain']], tgt: [0.5, 0.85],
    draw(c, W, H, t, s) {
      const m = s.mot, g = ease(s.ev('grow', 3.5, true)), r = clamp(s.ev('rain', 2) * (1 - g * 0.8));
      sky(c, W, H, [mixC('#a58a6a', '#6fa3d0', g), mixC('#d7bf98', '#b9dbea', g), mixC('#ead8b4', '#eaf4e6', g)]);
      c.globalAlpha = 1 - g * 0.6; clouds(c, W, H, H * 0.1, 3, 'rgba(120,128,140,.8)', t * 8 * m, Math.min(W, H) * 0.18); c.globalAlpha = 1;
      rain(c, W, H, r, t, m, 0.1);
      ridge(c, W, H, H * 0.8, H * 0.04, 3.3, mixC('#9c7a52', '#5f9a4c', g), t * 4 * m);
      ridge(c, W, H, H * 0.88, H * 0.03, 6.2, mixC('#7d5d3b', '#3f7d35', g), t * 9 * m);
      // شقوق الأرض اليابسة تختفي مع الاخضرار
      c.strokeStyle = `rgba(70,45,25,${0.5 * (1 - g)})`; c.lineWidth = 2 * W / 720; c.beginPath();
      P('cr', 14).forEach(([a, b, d]) => { const xx = a * W, yy = H * (0.92 + b * 0.06); c.moveTo(xx, yy); c.lineTo(xx + d * 40, yy + 8); c.lineTo(xx + d * 70, yy + 2); }); c.stroke();
      P('sprout', 26).forEach(([a, b, d], i) => {
        const k = ease(clamp(g * 1.6 - a * 0.6)); if (k <= 0) return;
        const xx = a * W, yy = H * (0.9 + b * 0.08), hh = H * (0.02 + d * 0.05) * k, sw = Math.sin(t * 1.6 * m + i) * 3;
        c.strokeStyle = '#2f6b2a'; c.lineWidth = 2.5 * W / 720; c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + sw, yy - hh * 0.6, xx + sw * 1.5, yy - hh); c.stroke();
        c.fillStyle = i % 4 ? '#4c9a3c' : '#e9c24a'; c.beginPath(); c.ellipse(xx + sw * 1.5, yy - hh, 6 * k * W / 720, 4 * k * W / 720, 0.5, 0, 7); c.fill();
      });
      for (let i = 0; i < 4; i++) { const k = ease(clamp(g * 1.3 - 0.25 - i * 0.12)); if (k > 0) palm(c, W * (0.12 + i * 0.25), H * 0.9, H * 0.18 * k, '#2b5a26', Math.sin(t * m + i)); }
    },
  });
  def('light', {
    name: 'الظلمات والنور', dim: 0.32,
    kw: [['~الظلماتالىالنور', 4], ['=نور', 1.8], ['=النور', 1.8], ['نوره', 1.8], ['ظلمات', 1.8], ['مصباح', 2], ['مشكاه', 2.5], ['زجاجه', 2], ['=ضياء', 1.5], ['اشرقت', 1.5]],
    trig: [['نور', 'light'], ['مصباح', 'light'], ['ضياء', 'light'], ['اشرقت', 'light']], tgt: [0.5, 0.3],
    draw(c, W, H, t, s) {
      const m = s.mot, L = ease(s.ev('light', 3, true));
      sky(c, W, H, [mixC('#05060c', '#f6e3a8', L), mixC('#0a0d18', '#f3c983', L), mixC('#0b0f1a', '#c9a06a', L)]);
      stars(c, W, H, 'lt', 40, 0.4 * (1 - L), t, m, H);
      // مشكاة: قنديل معلّق يشتعل
      const lx = W * 0.5, ly = H * 0.26, R = Math.min(W, H) * 0.06;
      glow(c, lx, ly, Math.min(W, H) * mix(0.15, 0.9, L), 'rgba(255,226,150,A)', mix(0.15, 0.85, L));
      c.strokeStyle = mixC('#3a3220', '#6b4a12', L); c.lineWidth = 2 * W / 720; c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx, ly - R * 1.4); c.stroke();
      c.fillStyle = mixC('#2a2416', '#8a6418', L); c.beginPath(); c.moveTo(lx - R * 0.5, ly - R * 1.4); c.lineTo(lx + R * 0.5, ly - R * 1.4); c.lineTo(lx + R, ly - R * 0.4); c.lineTo(lx - R, ly - R * 0.4); c.fill();
      c.fillStyle = `rgba(255,${mix(160, 236, L) | 0},${mix(80, 170, L) | 0},${0.35 + L * 0.6})`; c.beginPath(); c.ellipse(lx, ly + R * 0.2, R * 0.9, R * 0.75, 0, 0, 7); c.fill();
      c.fillStyle = mixC('#2a2416', '#8a6418', L); c.fillRect(lx - R * 0.7, ly + R * 0.9, R * 1.4, R * 0.18);
      // أشعة
      if (L > 0.05) { c.save(); c.globalAlpha = L * 0.25; c.fillStyle = '#fff3c9'; for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2 + t * 0.05 * m; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + Math.cos(a - 0.04) * W, ly + Math.sin(a - 0.04) * W); c.lineTo(lx + Math.cos(a + 0.04) * W, ly + Math.sin(a + 0.04) * W); c.fill(); } c.restore(); }
      ridge(c, W, H, H * 0.9, H * 0.03, 2.8, mixC('#04050a', '#7a5a34', L), t * 5 * m);
    },
  });
  def('night', {
    name: 'الليل والنجوم', dim: 0.25,
    kw: [['=ليل', 1.6], ['=الليل', 1.8], ['ليله', 1.4], ['=ليال', 1.8], ['=وليال', 1.8], ['=ليالي', 1.8], ['نجم', 1.6], ['نجوم', 1.8], ['قمر', 1.8], ['كواكب', 1.6], ['كوكب', 1.2], ['مصابيح', 1.6], ['بروج', 1.6], ['غسق', 2], ['طارق', 1.6], ['=سراجا', 0.6], ['يغشي', 1], ['يغشاها', 1.2], ['تلاها', 0.8], ['سجي', 1.5], ['عسعس', 2], ['خنس', 2]],
    sur: { 92: 2, 97: 2, 86: 2, 85: 2, 53: 1.5, 54: 1.5 },
    trig: [['ليل', 'night'], ['نجم', 'stars'], ['نجوم', 'stars'], ['كواكب', 'stars'], ['قمر', 'moon'], ['مصابيح', 'stars'], ['طارق', 'star1']], tgt: [0.72, 0.16],
    draw(c, W, H, t, s) {
      const m = s.mot, n = ease(s.ev('night', 3)), st = Math.max(n, s.ev('stars', 2.5)), mo = Math.max(n, s.ev('moon', 2));
      sky(c, W, H, [mixC('#2a3a68', '#050818', n), mixC('#55557e', '#101633', n), mixC('#c5896e', '#1f2747', n)]);
      stars(c, W, H, 'ngt', 150, 0.3 + st * 0.7, t, m, H * 0.75);
      const sh = s.ev('star1', 1.2); if (sh > 0 && sh < 1) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2.5 * W / 720; c.beginPath(); c.moveTo(W * (0.9 - sh * 0.5), H * (0.08 + sh * 0.12)); c.lineTo(W * (0.98 - sh * 0.5), H * (0.04 + sh * 0.12)); c.stroke(); }
      const mx = W * 0.72, my = H * mix(0.3, 0.16, ease(mo)), mr = Math.min(W, H) * 0.07;
      c.globalAlpha = mo; glow(c, mx, my, mr * 4, 'rgba(255,240,200,A)', 0.35); moon(c, mx, my, mr, '#f6eac2'); c.globalAlpha = 1;
      ridge(c, W, H, H * 0.82, H * 0.05, 1.9, '#141a33', t * 4 * m, true);
      ridge(c, W, H, H * 0.9, H * 0.025, 4.6, '#0a0e1f', t * 9 * m);
      palm(c, W * 0.2, H * 0.93, H * 0.16, '#070a16', Math.sin(t * 0.7 * m)); palm(c, W * 0.86, H * 0.95, H * 0.12, '#070a16', Math.sin(t * 0.7 * m + 1));
    },
  });
  def('dawn', {
    name: 'الفجر والصبح', dim: 0.32,
    kw: [['فجر', 2], ['=صبح', 1.8], ['=الصبح', 2], ['اصباح', 2], ['تنفس', 1.2], ['=فلق', 1.2], ['=الفلق', 2], ['سحر', 0.6], ['اسحار', 1.8], ['مشرق', 1.2]],
    sur: { 89: 2.5, 113: 2, 81: 0.5 },
    trig: [['فجر', 'rise'], ['صبح', 'rise'], ['فلق', 'rise'], ['اصباح', 'rise']], tgt: [0.5, 0.75],
    draw(c, W, H, t, s) {
      const m = s.mot, r = ease(s.ev('rise', 4, true));
      sky(c, W, H, [mixC('#1c2348', '#5c86c4', r), mixC('#5b4a7a', '#f2a7a0', r), mixC('#d1786a', '#fde2b3', r)]);
      stars(c, W, H, 'dwn', 70, 0.7 * (1 - r), t, m, H * 0.5);
      const sy = H * mix(0.92, 0.7, r), sr = Math.min(W, H) * 0.09;
      glow(c, W * 0.5, sy, W * 0.9, 'rgba(255,190,140,A)', 0.55);
      c.fillStyle = '#ffe0a3'; c.beginPath(); c.arc(W * 0.5, sy, sr, 0, 7); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3 * W / 720; for (let i = 0; i < 3; i++) bird(c, W * (0.2 + i * 0.07) + ((t * 30 * m) % W), H * (0.3 + i * 0.03), 12 * W / 720, Math.sin(t * 6 + i));
      ridge(c, W, H, H * 0.8, H * 0.06, 3.7, mixC('#2b2140', '#7d5a6e', r), t * 4 * m);
      ridge(c, W, H, H * 0.88, H * 0.035, 1.2, mixC('#18132a', '#4c3550', r), t * 8 * m);
      dome(c, W * 0.25, H * 0.95, Math.min(W, H) * 0.07, mixC('#100c1c', '#2d2036', r), '#f2c46d');
    },
  });
  def('sun', {
    name: 'الشمس والنهار', dim: 0.42,
    kw: [['شمس', 2], ['=الضحي', 2.5], ['=الضحا', 2.5], ['ضحاها', 2], ['نهار', 1.8], ['=جلاها', 1.5], ['ظلال', 0.6], ['حر', 0.3]],
    sur: { 91: 2.5, 93: 2.5 },
    trig: [['شمس', 'sun'], ['ضحي', 'sun'], ['ضحا', 'sun'], ['نهار', 'sun']], tgt: [0.72, 0.2],
    draw(c, W, H, t, s) {
      const m = s.mot, k = ease(s.ev('sun', 2.5));
      sky(c, W, H, ['#4f8fd6', '#8fc1ea', '#f4e6c2']);
      const sx = W * 0.72, sy = H * mix(0.32, 0.18, k), R = Math.min(W, H) * 0.08;
      glow(c, sx, sy, R * 6, 'rgba(255,240,180,A)', 0.5 + 0.3 * k);
      c.save(); c.translate(sx, sy); c.rotate(t * 0.15 * m); c.fillStyle = 'rgba(255,236,170,.35)'; for (let i = 0; i < 16; i++) { c.rotate(Math.PI / 8); c.beginPath(); c.moveTo(R * 1.2, -R * 0.12); c.lineTo(R * (1.9 + 0.4 * k), 0); c.lineTo(R * 1.2, R * 0.12); c.fill(); } c.restore();
      c.fillStyle = '#fff2bf'; c.beginPath(); c.arc(sx, sy, R, 0, 7); c.fill();
      clouds(c, W, H, H * 0.36, 3, 'rgba(255,255,255,.85)', t * 12 * m, Math.min(W, H) * 0.12);
      ridge(c, W, H, H * 0.82, H * 0.04, 2.5, '#d9b073', t * 4 * m);
      ridge(c, W, H, H * 0.9, H * 0.03, 5.5, '#b98a4f', t * 9 * m);
      palm(c, W * 0.15, H * 0.92, H * 0.2, '#5c4a26', Math.sin(t * 0.8 * m)); palm(c, W * 0.82, H * 0.95, H * 0.16, '#5c4a26', Math.sin(t * 0.8 * m + 2));
    },
  });
  def('sea', {
    name: 'البحر والسفن', dim: 0.35,
    kw: [['بحر', 2], ['=البحار', 2], ['فلك', 1.4], ['سفين', 2], ['موج', 2.5], ['حوت', 1.8], ['لولو', 1.4], ['مرجان', 1.6], ['=الجوار', 1.2], ['اغرق', 1], ['يم', 0.3], ['=اليم', 1.8], ['مرسيها', 1.8], ['مجريها', 1.8]],
    trig: [['موج', 'waves'], ['بحر', 'waves'], ['=اليم', 'waves'], ['فلك', 'ship'], ['سفين', 'ship'], ['جوار', 'ship']], tgt: [0.5, 0.62],
    draw(c, W, H, t, s) {
      const m = s.mot, wv = s.ev('waves', 2), sp = ease(s.ev('ship', 3));
      sky(c, W, H, ['#33557a', '#7fa6c4', '#e9d8b9']);
      glow(c, W * 0.5, H * 0.55, W * 0.6, 'rgba(255,225,170,A)', 0.5);
      c.fillStyle = '#fbe3a8'; c.beginPath(); c.arc(W * 0.5, H * 0.52, Math.min(W, H) * 0.07, 0, 7); c.fill();
      clouds(c, W, H, H * 0.15, 4, 'rgba(240,240,245,.7)', t * 8 * m, Math.min(W, H) * 0.16);
      const wy = H * 0.6;
      water(c, W, H, wy, ['#1f4f6b', '#bfe1ef'], t, m, 6 + wv * 14);
      const bx = mix(W * 1.15, W * 0.55, sp) - t * 4 * m, by = wy + Math.sin(t * 1.6 * m) * 6 * W / 720;
      c.save(); c.translate(bx, by); c.rotate(Math.sin(t * 1.3 * m) * 0.04 * (1 + wv)); ship(c, 0, 0, Math.min(W, H) * 0.1, '#3b2414', '#f6ecd6'); c.restore();
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.5 * W / 720; for (let i = 0; i < 3; i++) bird(c, ((W * (0.2 + i * 0.12) - t * 20 * m) % W + W) % W, H * (0.25 + i * 0.04), 11 * W / 720, Math.sin(t * 5 + i));
    },
  });
  def('garden', {
    name: 'الجنات والأنهار', dim: 0.42,
    kw: [['=جنات', 2], ['=جنه', 1.8], ['=الجنه', 2], ['جناتهم', 2], ['انهار', 2], ['=نهر', 1.5], ['نخل', 1.6], ['اعناب', 1.8], ['عنب', 1.5], ['رمان', 1.8], ['زيتون', 1.5], ['فاكه', 1.6], ['عيون', 1], ['سلسبيل', 2], ['فردوس', 2], ['نعيم', 1.4], ['ارائك', 1.6], ['سرر', 1.2], ['رضوان', 1.2], ['ظلال', 1.2], ['حدائق', 1.4], ['=جنتين', 2], ['مدهامتان', 2]],
    sur: { 55: 1.5, 56: 0.8, 76: 1 },
    trig: [['انهار', 'river'], ['نهر', 'river'], ['عيون', 'river'], ['نخل', 'palm'], ['جنات', 'bloom'], ['جنه', 'bloom'], ['فاكه', 'bloom'], ['اعناب', 'bloom']], tgt: [0.5, 0.86],
    draw(c, W, H, t, s) {
      const m = s.mot, rv = ease(s.ev('river', 2.5)), pm = ease(s.ev('palm', 2.5)), bl = ease(s.ev('bloom', 3));
      sky(c, W, H, ['#8fc7e8', '#d5ecf2', '#f6f1da']);
      glow(c, W * 0.5, H * 0.35, W * 0.8, 'rgba(255,250,220,A)', 0.6);
      ridge(c, W, H, H * 0.72, H * 0.04, 2.9, '#9cc49a', t * 3 * m);
      ridge(c, W, H, H * 0.8, H * 0.035, 6.3, '#6fa86a', t * 6 * m);
      // النهر يجري
      c.fillStyle = '#7cc6e2'; c.beginPath(); const rw = mix(0.02, 0.07, rv);
      c.moveTo(W * (0.5 - rw * 0.3), H * 0.8); c.bezierCurveTo(W * 0.3, H * 0.86, W * 0.75, H * 0.9, W * (0.45 - rw * 3), H); c.lineTo(W * (0.45 + rw * 4), H); c.bezierCurveTo(W * 0.85, H * 0.9, W * 0.4, H * 0.86, W * (0.5 + rw * 0.3), H * 0.8); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2 * W / 720; P('rv', 10).forEach(([a, b]) => { const yy = H * (0.82 + ((b + t * 0.04 * m) % 1) * 0.17), xx = W * (0.45 + (a - 0.5) * 0.15 * (yy / H)); c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 14 * W / 720, yy); c.stroke(); });
      for (let i = 0; i < 5; i++) { const k = i < 2 ? 1 : pm; if (k > 0) palm(c, W * [0.08, 0.92, 0.22, 0.78, 0.65][i], H * [0.92, 0.9, 0.84, 0.86, 0.8][i], H * [0.26, 0.24, 0.16, 0.17, 0.12][i] * ease(k), '#2e6a2c', Math.sin(t * 0.9 * m + i)); }
      P('fl', 30).forEach(([a, b, d], i) => { const k = ease(clamp(bl * 1.5 - a * 0.5)); if (k <= 0) return; c.fillStyle = ['#f6c94a', '#f08aa0', '#ffffff', '#c9a1e8'][i % 4]; c.beginPath(); c.arc(W * a, H * (0.82 + b * 0.16), (3 + d * 4) * k * W / 720, 0, 7); c.fill(); });
    },
  });
  def('mountains', {
    name: 'الجبال والأرض', dim: 0.38,
    kw: [['جبال', 2], ['=جبل', 1.6], ['=الجبل', 1.8], ['رواسي', 2], ['اوتاد', 1.6], ['=الارض', 0.5], ['=ارض', 0.4], ['مهاد', 1.2], ['فجاج', 1.4], ['نصبت', 1.6], ['سطحت', 1.6]],
    sur: { 88: 1 },
    trig: [['جبال', 'peaks'], ['جبل', 'peaks'], ['رواسي', 'peaks'], ['ارض', 'land']], tgt: [0.5, 0.6],
    draw(c, W, H, t, s) {
      const m = s.mot, pk = ease(s.ev('peaks', 3));
      sky(c, W, H, ['#5d84b5', '#a9c3d9', '#f3dfc0']);
      const sx = W * 0.25, sy = H * 0.24; glow(c, sx, sy, W * 0.5, 'rgba(255,215,160,A)', 0.5); c.fillStyle = '#ffe4ae'; c.beginPath(); c.arc(sx, sy, Math.min(W, H) * 0.06, 0, 7); c.fill();
      clouds(c, W, H, H * 0.32, 3, 'rgba(255,255,255,.6)', t * 7 * m, Math.min(W, H) * 0.14);
      ridge(c, W, H, H * mix(0.72, 0.6, pk), H * mix(0.08, 0.18, pk), 2.1, '#7c8fa8', t * 2 * m, true);
      // ثلج القمم
      ridge(c, W, H, H * mix(0.78, 0.7, pk), H * mix(0.06, 0.12, pk), 4.7, '#5b6a7e', t * 5 * m, true);
      ridge(c, W, H, H * 0.86, H * 0.05, 7.3, '#8a6a4d', t * 9 * m);
      ridge(c, W, H, H * 0.93, H * 0.025, 9.1, '#5e4530', t * 15 * m);
      c.strokeStyle = 'rgba(30,30,40,.7)'; c.lineWidth = 2.5 * W / 720; for (let i = 0; i < 2; i++) bird(c, ((W * (0.6 + i * 0.1) + t * 18 * m) % W), H * (0.4 + i * 0.03), 12 * W / 720, Math.sin(t * 4 + i));
    },
  });
  def('desert', {
    name: 'الصحراء والإبل', dim: 0.38,
    kw: [['=الابل', 2.5], ['=ابل', 2], ['جمل', 1.6], ['ناقه', 2], ['ريح', 1.6], ['رياح', 1.6], ['=عاد', 1.6], ['ثمود', 1.6], ['احقاف', 2.5], ['صرصر', 2], ['عقيم', 1], ['=رمال', 1.5], ['تذروه', 2], ['ذاريات', 2.5]],
    sur: { 46: 1.5, 51: 1.5 },
    trig: [['ابل', 'camels'], ['ناقه', 'camels'], ['جمل', 'camels'], ['ريح', 'wind'], ['رياح', 'wind'], ['صرصر', 'wind'], ['ذاريات', 'wind']], tgt: [0.45, 0.82],
    draw(c, W, H, t, s) {
      const m = s.mot, cm = ease(s.ev('camels', 3)), wd = s.ev('wind', 2);
      sky(c, W, H, ['#e5a15f', '#f3c98a', '#fbe7c0']);
      const sr = Math.min(W, H) * 0.12; glow(c, W * 0.6, H * 0.48, W * 0.7, 'rgba(255,220,160,A)', 0.6); c.fillStyle = '#fff0c9'; c.beginPath(); c.arc(W * 0.6, H * 0.5, sr, 0, 7); c.fill();
      ridge(c, W, H, H * 0.66, H * 0.03, 1.6, '#d48c4f', t * 3 * m);
      ridge(c, W, H, H * 0.75, H * 0.04, 4.2, '#c07a3f', t * 6 * m);
      ridge(c, W, H, H * 0.86, H * 0.05, 8.1, '#a3602e', t * 10 * m);
      if (wd > 0) { c.fillStyle = 'rgba(240,200,140,.55)'; P('sand', 90).forEach(([a, b, d]) => { if (d > wd) return; const xx = ((a * W + t * W * 0.6 * m * (0.5 + d)) % W), yy = H * (0.55 + b * 0.4); c.fillRect(xx, yy, (6 + d * 18) * W / 720, 1.5 * W / 720); }); }
      if (cm > 0) { const step = t * 3 * m; c.globalAlpha = cm; for (let i = 0; i < 3; i++) camel(c, mix(W * 1.2, W * (0.3 + i * 0.2), cm) - ((t * 6 * m) % (W * 0.4)) * 0.1, H * (0.78 - i * 0.012), Math.min(W, H) * 0.0017 * (1 - i * 0.12), '#4a2b16', step + i); c.globalAlpha = 1; }
      palm(c, W * 0.88, H * 0.9, H * 0.15, '#5a3418', Math.sin(t * m * (1 + wd * 2)) * (1 + wd * 2));
    },
  });
  def('storm', {
    name: 'الرعد والبرق', dim: 0.3,
    kw: [['رعد', 2.5], ['برق', 2.5], ['صواعق', 2.5], ['صاعقه', 2.2], ['عاصف', 1.8], ['قاصف', 2], ['ظلمات ورعد', 2]],
    sur: { 13: 1 },
    trig: [['برق', 'flash'], ['صاعق', 'flash'], ['صواعق', 'flash'], ['رعد', 'flash'], ['عاصف', 'rain']], tgt: [0.55, 0.15],
    draw(c, W, H, t, s) {
      const m = s.mot, f = s.ev('flash', 1.3), fl = f > 0 && f < 1 ? (Math.sin(f * 20) > 0.2 ? 1 - f : 0) : 0, r = Math.max(0.5, s.ev('rain', 2));
      sky(c, W, H, ['#1d2430', '#38414f', '#59606a']);
      clouds(c, W, H, H * 0.08, 6, '#2a313c', t * 14 * m, Math.min(W, H) * 0.24);
      if (fl > 0) { c.fillStyle = `rgba(235,240,255,${fl * 0.55})`; c.fillRect(0, 0, W, H);
        c.strokeStyle = `rgba(255,255,255,${fl})`; c.lineWidth = 4 * W / 720; c.beginPath(); let xx = W * 0.58, yy = H * 0.12; c.moveTo(xx, yy); const R = rnd(Math.floor(s.evT('flash') * 10)); for (let i = 0; i < 8; i++) { xx += (R() - 0.5) * W * 0.12; yy += H * 0.07; c.lineTo(xx, yy); } c.stroke(); }
      rain(c, W, H, r, t, m * 1.3, 0.25);
      ridge(c, W, H, H * 0.86, H * 0.05, 3.1, '#151a21', t * 6 * m);
      palm(c, W * 0.2, H * 0.92, H * 0.16, '#0d1116', Math.sin(t * 2.2 * m) * 2); palm(c, W * 0.8, H * 0.94, H * 0.13, '#0d1116', Math.sin(t * 2.2 * m + 1) * 2);
    },
  });
  // من الأرض إلى السماء: تبدأ الكاميرا على سطح الأرض ثم تبتعد حتى تظهر الأرض كرة صغيرة بين الكواكب
  def('cosmos', {
    name: 'من الأرض إلى السماء', dim: 0.25,
    kw: [['سماوات', 1.6], ['=السماء', 0.9], ['=خلق', 0.5], ['عرش', 1.2], ['كرسي', 1.6], ['=فلك', 0.8], ['=سبع', 0.4], ['طباقا', 2], ['=يسبحون', 1.2], ['اقطار', 1.4], ['=خلق السماوات', 0], ['~خلقالسماواتوالارض', 2.5], ['بديع', 1.2], ['فاطر', 1.2], ['=استوي', 1], ['=رفعت', 1.3], ['=رفعها', 1.3]],
    trig: [['=خلق', 'open'], ['بديع', 'open'], ['فاطر', 'open'], ['سماوات', 'open'], ['سماء', 'open'], ['فلك', 'orbit']], tgt: [0.5, 0.35],
    draw(c, W, H, t, s) {
      const m = s.mot, R0 = Math.min(W, H), p = ease(s.ev('open', 6, true));
      sky(c, W, H, ['#03040c', '#0c1030', '#1d1640']);
      const g = c.createRadialGradient(W * 0.6, H * 0.3, 0, W * 0.6, H * 0.3, W * 0.9); g.addColorStop(0, `rgba(160,110,220,${0.35 * p})`); g.addColorStop(0.5, `rgba(70,90,200,${0.15 * p})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      stars(c, W, H, 'cos', 220, 0.2 + p * 0.8, t, m);
      // الكواكب والمدارات تظهر مع الابتعاد
      if (p > 0.45) {
        const q = clamp((p - 0.45) / 0.55), cx = W * 0.5, cy = H * 0.34;
        c.globalAlpha = q; c.strokeStyle = 'rgba(220,200,255,.2)'; c.lineWidth = 1.2 * W / 720;
        [0.16, 0.27, 0.4].forEach((rr, i) => { c.beginPath(); c.ellipse(cx, cy, R0 * rr, R0 * rr * 0.3, -0.2, 0, 7); c.stroke(); const a = t * (0.25 - i * 0.06) * m + i * 2; c.fillStyle = ['#f3c46d', '#d9a1c9', '#9ec0ff'][i]; c.beginPath(); c.arc(cx + Math.cos(a) * R0 * rr, cy + Math.sin(a) * R0 * rr * 0.3, R0 * (0.014 + i * 0.006), 0, 7); c.fill(); });
        glow(c, cx, cy, R0 * 0.14, 'rgba(255,230,170,A)', 0.8 * q); c.fillStyle = '#ffe9b0'; c.beginPath(); c.arc(cx, cy, R0 * 0.04 * q, 0, 7); c.fill();
        c.globalAlpha = 1;
      }
      // الأرض: نصف قطرها يتقلص من ضخم (أفق) إلى كرة صغيرة
      const R = R0 * 7 * Math.pow(0.09 / 7, p), ecx = mix(W * 0.5, W * 0.72, p), ecy = mix(H * 0.74 + R, H * 0.72, p);
      // الغلاف الجوي يغطي السماء في البداية
      c.save(); c.globalAlpha = 1 - clamp(p * 1.8); sky(c, W, H, ['#4f86c6', '#8cbbe3', '#cfe6f2']); c.restore();
      const ag = c.createRadialGradient(ecx, ecy, R * 0.98, ecx, ecy, R * 1.06 + 8); ag.addColorStop(0, 'rgba(120,180,255,.7)'); ag.addColorStop(1, 'rgba(120,180,255,0)'); c.fillStyle = ag; c.beginPath(); c.arc(ecx, ecy, R * 1.06 + 8, 0, 7); c.fill();
      c.save(); c.beginPath(); c.arc(ecx, ecy, R, 0, 7); c.clip();
      c.fillStyle = '#2c6fa8'; c.fillRect(ecx - R, ecy - R, R * 2, R * 2);
      c.fillStyle = '#4f8f46'; P('land', 9).forEach(([a, b, d]) => { const ang = a * 6.28 + t * 0.03 * m, rr = R * (0.2 + b * 0.7); c.beginPath(); c.ellipse(ecx + Math.cos(ang) * rr, ecy + Math.sin(ang) * rr * 0.8, R * (0.18 + d * 0.22), R * (0.12 + d * 0.15), ang, 0, 7); c.fill(); });
      // التلال قرب الأفق حين تكون الكاميرا قريبة
      if (p < 0.4) { c.globalAlpha = 1 - p / 0.4; ridge(c, W, H, ecy - R + H * 0.02, H * 0.035, 2.7, '#3f7d35', t * 6 * m); c.globalAlpha = 1; }
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(ecx + R * 0.35, ecy + R * 0.2, R * 1.02, 0, 7); c.fill(); // جانب الليل
      c.restore();
    },
  });
  def('hereafter', {
    name: 'يوم القيامة (رموز)', dim: 0.3,
    kw: [['=الساعه', 1.6], ['قيامه', 2], ['نفخ', 2], ['=النار', 1.5], ['=نار', 1.2], ['جهنم', 2], ['جحيم', 2], ['سعير', 2], ['زلزل', 2.5], ['قارعه', 2.5], ['حاقه', 2.5], ['=الواقعه', 2.5], ['طامه', 2.5], ['صاخه', 2.5], ['=حشر', 1.2], ['يحشر', 1.2], ['ميزان', 1.2], ['موازين', 1.6], ['بعثر', 2], ['كورت', 2.5], ['انفطرت', 2.5], ['انشقت', 2.5], ['انكدرت', 2.5], ['سجرت', 2.5], ['انتثرت', 2.5], ['سقر', 2], ['لظي', 2], ['=يومئذ', 0.8], ['غاشيه', 2.5], ['=الحطمه', 2]],
    sur: { 99: 2.5, 101: 2.5, 81: 2, 82: 2, 84: 2, 69: 2, 56: 1.5, 75: 1.5, 88: 1, 104: 1.5, 79: 1.5, 80: 1 },
    trig: [['زلزل', 'quake'], ['نفخ', 'quake'], ['قارعه', 'quake'], ['انشقت', 'quake'], ['انفطرت', 'quake'], ['كورت', 'dark'], ['انكدرت', 'dark'], ['نار', 'ember'], ['جحيم', 'ember'], ['سعير', 'ember'], ['جهنم', 'ember']], tgt: [0.5, 0.75],
    draw(c, W, H, t, s) {
      const m = s.mot, q = s.ev('quake', 2.5), dk = ease(s.ev('dark', 3)), em = ease(s.ev('ember', 3));
      const sh = q > 0 && q < 1 ? Math.sin(t * 50) * (1 - q) * 10 * W / 720 : 0;
      c.save(); c.translate(sh, 0);
      sky(c, W, H, [mixC('#1a1010', '#050303', dk), mixC('#3a1d14', '#1a0d0a', dk), mixC('#6b3420', '#2a120a', dk)]);
      glow(c, W * 0.5, H * 0.3, W * 0.5, 'rgba(255,150,80,A)', 0.25 * (1 - dk));
      c.fillStyle = mixC('#7a3c20', '#2a1208', dk); c.beginPath(); c.arc(W * 0.5, H * 0.3, Math.min(W, H) * 0.12, 0, 7); c.fill();
      ridge(c, W, H, H * 0.82, H * 0.04, 2.4, '#1a0d08', t * 3 * m);
      // شقوق تتوهج
      c.strokeStyle = `rgba(255,${120 + em * 60 | 0},40,${0.25 + 0.6 * Math.max(em, q > 0 ? 1 - q * 0.5 : 0)})`; c.lineWidth = 2.5 * W / 720; c.beginPath();
      P('crk', 8).forEach(([a, b, d]) => { let xx = a * W, yy = H * (0.86 + b * 0.1); c.moveTo(xx, yy); for (let i = 0; i < 4; i++) { xx += (d - 0.5) * 60 + 20; yy += (i % 2 ? -1 : 1) * 10; c.lineTo(xx, yy); } }); c.stroke();
      if (em > 0) P('emb', 60).forEach(([a, b, d]) => { const yy = H * (1 - ((b + t * 0.08 * m * (0.5 + d)) % 1) * 0.6), xx = W * a + Math.sin(t * 2 + d * 9) * 10; c.fillStyle = `rgba(255,${140 + d * 80 | 0},60,${em * (0.3 + d * 0.6)})`; c.fillRect(xx, yy, 3 * W / 720, 3 * W / 720); });
      c.restore();
    },
  });
  def('kaaba', {
    name: 'الكعبة والبيت الحرام', dim: 0.32,
    kw: [['كعبه', 3], ['~البيتالحرام', 3], ['~المسجدالحرام', 3], ['=البيت', 1.6], ['=مكه', 3], ['=بكه', 3], ['=الحج', 2], ['=حج', 2], ['طواف', 2], ['طائفين', 2.5], ['صفا', 2], ['مروه', 2], ['عرفات', 2.5], ['~مقامابراهيم', 3], ['=المشعر', 2], ['=قريش', 1.5], ['=الهدي', 1]],
    sur: { 106: 3, 22: 0.8 },
    trig: [['كعبه', 'glow'], ['بيت', 'glow'], ['حرام', 'glow'], ['طواف', 'glow'], ['طائفين', 'glow']], tgt: [0.5, 0.72],
    draw(c, W, H, t, s) {
      const m = s.mot, gl = ease(s.ev('glow', 2.5)), R = Math.min(W, H);
      sky(c, W, H, ['#0c1430', '#26305a', '#6a5a7a']);
      stars(c, W, H, 'kb', 70, 0.6, t, m, H * 0.45);
      ridge(c, W, H, H * 0.68, H * 0.06, 2.6, '#1a1a2e', t * 2 * m, true);
      // ساحة الحرم المضيئة
      const g = c.createRadialGradient(W * 0.5, H * 0.8, 0, W * 0.5, H * 0.8, W * 0.7); g.addColorStop(0, `rgba(255,240,210,${0.55 + gl * 0.3})`); g.addColorStop(1, 'rgba(255,240,210,0)'); c.fillStyle = g; c.fillRect(0, H * 0.55, W, H * 0.45);
      c.fillStyle = '#e9e1d0'; c.beginPath(); c.ellipse(W * 0.5, H * 0.82, W * 0.48, H * 0.08, 0, 0, 7); c.fill();
      // الطائفون نقاط صغيرة تدور بلا ملامح
      c.fillStyle = 'rgba(255,255,255,.95)';
      P('taw', 120).forEach(([a, b]) => { const ang = a * Math.PI * 2 + t * 0.25 * m, rr = 0.25 + b * 0.7; const xx = W * 0.5 + Math.cos(ang) * W * 0.44 * rr, yy = H * 0.82 + Math.sin(ang) * H * 0.07 * rr; c.fillRect(xx, yy, 2.2 * W / 720, 2.2 * W / 720); });
      kaaba(c, W * 0.49, H * 0.82, R * 0.075);
      [[0.12, 0.74], [0.88, 0.74]].forEach(([fx, fy]) => { const xx = W * fx, yy = H * fy, s2 = R * 0.03; c.fillStyle = '#d9cfb8'; c.fillRect(xx - s2 * 0.4, yy - s2 * 6, s2 * 0.8, s2 * 6); c.beginPath(); c.moveTo(xx - s2 * 0.5, yy - s2 * 6); c.lineTo(xx, yy - s2 * 7.2); c.lineTo(xx + s2 * 0.5, yy - s2 * 6); c.fill(); c.fillStyle = '#f2c46d'; c.beginPath(); c.arc(xx, yy - s2 * 7.3, s2 * 0.18, 0, 7); c.fill(); });
    },
  });
  def('valley', {
    name: 'وادي مكة', dim: 0.38,
    kw: [['~غيرذيزرع', 4], ['=واد', 1.6], ['=بواد', 2], ['=الوادي', 1.2], ['=البلد', 1.2], ['~البلدالامين', 3], ['=امنا', 0.6]],
    sur: { 90: 1.5, 95: 0.6 },
    trig: [['واد', 'glow'], ['بلد', 'glow'], ['زرع', 'glow']], tgt: [0.5, 0.78],
    draw(c, W, H, t, s) {
      const m = s.mot, gl = ease(s.ev('glow', 3)), R = Math.min(W, H);
      sky(c, W, H, ['#e9a86b', '#f4cf96', '#fbe6c3']);
      glow(c, W * 0.5, H * 0.6, W * 0.8, 'rgba(255,230,180,A)', 0.5);
      ridge(c, W, H, H * 0.62, H * 0.14, 1.4, '#9a6a45', t * 2 * m, true);
      ridge(c, W, H, H * 0.72, H * 0.1, 3.9, '#7d5236', t * 4 * m, true);
      c.fillStyle = '#c9a079'; c.beginPath(); c.moveTo(0, H); c.lineTo(W * 0.3, H * 0.74); c.lineTo(W * 0.7, H * 0.74); c.lineTo(W, H); c.fill();
      glow(c, W * 0.5, H * 0.8, R * 0.3, 'rgba(255,245,210,A)', 0.4 + gl * 0.5);
      kaaba(c, W * 0.49, H * 0.82, R * 0.045);
    },
  });
  def('aqsa', {
    name: 'المسجد الأقصى', dim: 0.38,
    kw: [['~المسجدالاقصي', 4], ['=الاقصي', 3], ['=الاقصا', 3], ['=اسري', 2.5], ['=اسرا', 2.5], ['~الارضالمقدسه', 3], ['=المقدسه', 2], ['=القريه', 0.3], ['=باركنا', 1.2]],
    sur: { 17: 1.2 },
    trig: [['اقصي', 'glow'], ['اسري', 'glow'], ['باركنا', 'glow'], ['مقدسه', 'glow']], tgt: [0.5, 0.62],
    draw(c, W, H, t, s) {
      const m = s.mot, gl = ease(s.ev('glow', 2.5)), R = Math.min(W, H);
      sky(c, W, H, ['#152246', '#3b4f85', '#e0a27a']);
      stars(c, W, H, 'aq', 60, 0.5, t, m, H * 0.4);
      moon(c, W * 0.78, H * 0.18, R * 0.045, '#f6eac2');
      ridge(c, W, H, H * 0.74, H * 0.03, 3.4, '#2a2b45', t * 3 * m);
      glow(c, W * 0.5, H * 0.66, R * 0.45, 'rgba(255,215,120,A)', 0.25 + gl * 0.5);
      aqsaDome(c, W * 0.5, H * 0.8, R * 0.09, '#3a3f66', `rgb(${mix(200, 245, gl) | 0},${mix(160, 196, gl) | 0},${mix(60, 80, gl) | 0})`);
      for (let i = 0; i < 4; i++) { tree(c, W * [0.1, 0.24, 0.76, 0.9][i], H * 0.85, H * 0.08, '#1d2a33'); }
      ridge(c, W, H, H * 0.86, H * 0.015, 5.1, '#1a1c30', t * 8 * m);
    },
  });
  def('tur', {
    name: 'جبل الطور', dim: 0.32,
    kw: [['=الطور', 3], ['=طور', 2.5], ['سيناء', 3], ['سينين', 3], ['=طوي', 3], ['~الواديالمقدس', 4], ['تجلي', 2.5], ['=دكا', 2], ['=الالواح', 2], ['=نارا', 0.6], ['=جانب', 0.4]],
    sur: { 52: 2, 95: 1.5, 20: 0.6, 28: 0.4 },
    trig: [['طور', 'glow'], ['تجلي', 'glow'], ['سيناء', 'glow'], ['طوي', 'glow'], ['نارا', 'fire']], tgt: [0.5, 0.42],
    draw(c, W, H, t, s) {
      const m = s.mot, gl = ease(s.ev('glow', 3)), fi = ease(s.ev('fire', 2)), R = Math.min(W, H);
      sky(c, W, H, ['#0e1026', '#2c2a4e', '#6b4a5a']);
      stars(c, W, H, 'tr', 90, 0.7 * (1 - gl * 0.6), t, m, H * 0.5);
      glow(c, W * 0.5, H * 0.38, R * mix(0.2, 0.9, gl), 'rgba(255,240,200,A)', 0.3 + gl * 0.5);
      c.fillStyle = '#2a2232'; c.beginPath(); c.moveTo(0, H * 0.85); c.lineTo(W * 0.32, H * 0.55); c.lineTo(W * 0.46, H * 0.42); c.lineTo(W * 0.54, H * 0.43); c.lineTo(W * 0.7, H * 0.56); c.lineTo(W, H * 0.82); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      c.fillStyle = `rgba(255,236,190,${0.2 + gl * 0.5})`; c.beginPath(); c.moveTo(W * 0.46, H * 0.42); c.lineTo(W * 0.54, H * 0.43); c.lineTo(W * 0.6, H * 0.48); c.lineTo(W * 0.42, H * 0.47); c.fill();
      ridge(c, W, H, H * 0.88, H * 0.03, 4.4, '#141019', t * 6 * m);
      if (fi > 0) { const fx = W * 0.3, fy = H * 0.86; glow(c, fx, fy, R * 0.12, 'rgba(255,170,70,A)', fi * 0.8); c.fillStyle = `rgba(255,200,90,${fi})`; c.beginPath(); c.moveTo(fx - 8, fy); c.quadraticCurveTo(fx, fy - 30 - Math.sin(t * 9) * 5, fx + 8, fy); c.fill(); }
    },
  });
  def('yusuf', {
    name: 'رموز قصة يوسف', dim: 0.35,
    kw: [['=جب', 2.5], ['=الجب', 3], ['=غيابت', 3], ['قميص', 3], ['=بئر', 1.5], ['=الذئب', 2], ['=يوسف', 1.5], ['=سياره', 1.5], ['=بقرات', 1.5], ['=سنبلات', 1.5]],
    sur: { 12: 2.5 },
    trig: [['جب', 'well'], ['غيابت', 'well'], ['قميص', 'shirt']], tgt: [0.5, 0.7],
    draw(c, W, H, t, s) {
      const m = s.mot, sh = ease(s.ev('shirt', 2.5)), R = Math.min(W, H);
      sky(c, W, H, ['#2c3d6a', '#8a7aa0', '#efc49a']);
      glow(c, W * 0.7, H * 0.5, W * 0.7, 'rgba(255,215,160,A)', 0.5);
      ridge(c, W, H, H * 0.72, H * 0.03, 2.1, '#a4775a', t * 3 * m);
      ridge(c, W, H, H * 0.82, H * 0.03, 5.2, '#8a5d40', t * 6 * m);
      well(c, W * 0.48, H * 0.86, R * 0.1, '#4a3022', '#6b4630');
      if (sh > 0) { c.save(); c.globalAlpha = sh; const yy = mix(H * 0.6, H * 0.42, sh) + Math.sin(t * 1.5 * m) * 6; glow(c, W * 0.5, yy - R * 0.05, R * 0.25, 'rgba(255,245,210,A)', 0.6); shirt(c, W * 0.5, yy, R * 0.09, '#f6ead0'); c.restore(); }
      palm(c, W * 0.15, H * 0.9, H * 0.16, '#3b2a20', Math.sin(t * 0.8 * m)); palm(c, W * 0.86, H * 0.92, H * 0.13, '#3b2a20', Math.sin(t * 0.8 * m + 1));
    },
  });
  def('kahf', {
    name: 'رموز أهل الكهف', dim: 0.3,
    kw: [['=الكهف', 3], ['=كهف', 3], ['كهفهم', 3], ['=الرقيم', 3], ['كلبهم', 3], ['=رقود', 2.5], ['=فتيه', 1.5], ['=الفتيه', 2], ['=ذراعيه', 2], ['تزاور', 2.5], ['=لبثوا', 1.5]],
    sur: { 18: 2 },
    trig: [['كهف', 'sun'], ['كلب', 'dog'], ['تزاور', 'sun'], ['رقود', 'sun']], tgt: [0.5, 0.82],
    draw(c, W, H, t, s) {
      const m = s.mot, dg = ease(s.ev('dog', 2.5)), su = s.ev('sun', 4), R = Math.min(W, H);
      c.fillStyle = '#d9b183'; c.fillRect(0, 0, W, H);
      // ضوء الشمس يتزاور عن الكهف: شعاع يتحرك ولا يدخل
      const bx = mix(W * 0.9, W * 0.1, ((t * 0.04 * m) + su * 0.3) % 1);
      const g = c.createLinearGradient(bx, 0, bx + W * 0.2, H); g.addColorStop(0, 'rgba(255,240,200,.5)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      cave(c, W, H, '#5e3f2a', '#1a110c');
      glow(c, W / 2, H * 0.62, W * 0.25, 'rgba(255,220,160,A)', 0.1);
      // العتبة (الوصيد) مضاءة، والكلب عليها باسطاً ذراعيه
      c.fillStyle = '#9a7150'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * 0.93); c.quadraticCurveTo(W / 2, H * 0.9, W, H * 0.93); c.lineTo(W, H); c.fill();
      c.globalAlpha = 0.35 + dg * 0.65; dogLying(c, W * 0.52, H * 0.955, R * 0.004, '#2a1a10'); c.globalAlpha = 1;
      // صخور فوق المدخل
      c.fillStyle = '#4b3020'; P('rk', 10).forEach(([a, b, d]) => { c.beginPath(); c.ellipse(W * a, H * (0.02 + b * 0.2), R * (0.05 + d * 0.06), R * (0.03 + d * 0.04), d, 0, 7); c.fill(); });
    },
  });
  def('fil', {
    name: 'رموز أصحاب الفيل', dim: 0.35,
    kw: [['=الفيل', 3], ['=ابابيل', 3], ['سجيل', 3], ['=عصف', 1], ['=كيدهم', 1], ['=طيرا', 1.5]],
    sur: { 105: 4 },
    trig: [['ابابيل', 'birds'], ['طيرا', 'birds'], ['سجيل', 'stones'], ['ترميهم', 'stones']], tgt: [0.5, 0.2],
    draw(c, W, H, t, s) {
      const m = s.mot, bd = ease(s.ev('birds', 3)), st = s.ev('stones', 4), R = Math.min(W, H);
      sky(c, W, H, ['#d87d4a', '#eeb17a', '#f9dfb6']);
      ridge(c, W, H, H * 0.7, H * 0.12, 2.3, '#9a5a35', t * 2 * m, true);
      ridge(c, W, H, H * 0.8, H * 0.04, 5.7, '#7d4527', t * 5 * m);
      elephant(c, W * 0.28, H * 0.9, R * 0.0028, '#3a2216'); elephant(c, W * 0.7, H * 0.93, R * 0.0022, '#3a2216');
      if (bd > 0) { c.strokeStyle = '#2a1a12'; c.lineWidth = 2.8 * W / 720; P('abb', 26).forEach(([a, b, d], i) => { const xx = mix(W * 1.2, W * a, bd) + Math.sin(t * 0.8 * m + i) * 20, yy = H * (0.08 + b * 0.25); bird(c, xx, yy, (9 + d * 8) * W / 720, Math.sin(t * 8 * m + i)); }); }
      if (st > 0) { c.fillStyle = '#5b3a26'; P('sjl', 40).forEach(([a, b, d]) => { const k = clamp(st * 1.6 - b * 0.6); if (k <= 0 || k >= 1) return; const xx = W * a, yy = mix(H * (0.12 + b * 0.2), H * 0.95, k); c.beginPath(); c.arc(xx, yy, (2.5 + d * 2) * W / 720, 0, 7); c.fill(); }); }
    },
  });

  const ORDER = ['calm', 'rain', 'revive', 'light', 'night', 'dawn', 'sun', 'sea', 'garden', 'mountains', 'desert', 'storm', 'cosmos', 'hereafter', 'kaaba', 'valley', 'aqsa', 'tur', 'yusuf', 'kahf', 'fil'];

  // درجة كل مشهد لآية واحدة
  function score(words, joined, sur, surW = 1) {
    const out = {};
    for (const id of ORDER) {
      const d = S[id]; let v = id === 'calm' ? 0.15 : 0;
      for (const [k, w] of d.kw) {
        if (k[0] === '~') { if (joined.includes(k.slice(1))) v += w; }
        else if (words.some((x) => hitWord(x, k))) v += w;
      }
      if (d.sur[sur]) v += d.sur[sur] * surW;
      out[id] = v;
    }
    return out;
  }
  const wordsOf = (text) => norm(text).split(/\s+/).filter(Boolean);
  // ترتيب المشاهد لنص أو مجموعة آيات: [{id, v}]
  function rank(ayat) {
    const tot = {};
    for (const { text, s } of ayat) { const w = wordsOf(text), sc = score(w, w.join(''), s); for (const k in sc) tot[k] = (tot[k] || 0) + sc[k]; }
    return ORDER.map((id) => ({ id, v: tot[id] || 0 })).sort((a, b) => b.v - a.v);
  }
  // خطة الفيديو: مشهد لكل آية (مع ثبات المشهد إن لم يتغير المعنى) وأوقات الأحداث من كلمات القارئ
  /* العدّ المرئي: رقم في الآية → رموز تظهر واحداً بعد واحد بحسب المعدود */
  const NUMS = [['=اثنا', 12, 2], ['=اثني', 12, 2], ['=تسعه', 9], ['=تسع', 9], ['=سبعين', 70], ['=سبعون', 70], ['=سبعه', 7], ['=سبع', 7], ['=سبعا', 7], ['=ثلاث', 3], ['=ثلاثه', 3], ['=ثلاثين', 30], ['=اربع', 4], ['=اربعه', 4], ['=اربعين', 40], ['=خمس', 5], ['=خمسه', 5], ['=خمسين', 50], ['=ست', 6], ['=سته', 6], ['=ستين', 60], ['=ثمانيه', 8], ['=ثماني', 8], ['=ثمان', 8], ['=عشر', 10], ['=عشره', 10], ['=عشرا', 10], ['=مايه', 100], ['=مايتين', 200], ['=الف', 1000], ['=الفا', 1000], ['=الفين', 2000], ['=اثنين', 2], ['=اثنتين', 2], ['=زوجين', 2]];
  const KINDS = [['سماوات', 'sky'], ['سنابل', 'wheat'], ['سنبل', 'wheat'], ['بقرات', 'cow'], ['ليال', 'moon'], ['=ليله', 'moon'], ['ايام', 'sun'], ['=يوم', 'sun'], ['ابواب', 'door'], ['كوكب', 'star'], ['اشهر', 'cres'], ['=شهرا', 'cres'], ['عين', 'drop'], ['بحر', 'drop'], ['سنين', 'cres'], ['=سنه', 'cres'], ['حجج', 'cres'], ['=حبه', 'wheat']];
  function counts(words, ws) {
    const out = [];
    for (let i = 0; i < ws.length; i++) {
      const n = NUMS.find(([k]) => hitWord(ws[i], k)); if (!n) continue;
      let v = n[1];
      if (n[2] && ws[i + 1] && hitWord(ws[i + 1], '=عشر')) v = 12; // اثنا عشر
      else if (v === 9 && ws[i + 1] && hitWord(ws[i + 1], '=عشر')) v = 19;
      const nx = ws.slice(i + 1, i + 3); let kind = 'dot';
      for (const w of nx) { const k = KINDS.find(([st]) => hitWord(w, st)); if (k) { kind = k[1]; break; } }
      if (out.length && Math.abs(out[out.length - 1].i - i) < 3) continue;
      out.push({ i, n: v, kind, at: words[i].at });
    }
    return out;
  }
  /* المقابلة بين نقيضين: إن اجتمعا في آية تنقسم الشاشة إلى مشهدين متقابلين */
  const DONE = -99, NEVER = 1e9;
  const PAIRS = [
    [['=حي', '=الحي', 'حياه', 'يحيي', 'احيا', '=احياء'], ['ميت', 'يميت', 'موت', 'اموات'], { id: 'revive', ev: { grow: DONE } }, { id: 'revive', ev: { grow: NEVER, rain: NEVER } }],
    [['ظلمات', '=الظلمه'], ['=نور', '=النور', 'نوره'], { id: 'light', ev: { light: NEVER } }, { id: 'light', ev: { light: DONE } }],
    [['=ليل', '=الليل'], ['نهار'], { id: 'night', ev: { night: DONE, stars: DONE, moon: DONE } }, { id: 'sun', ev: { sun: DONE } }],
    [['=الجنه', '=جنه', '=جنات'], ['=النار', '=نار', 'جحيم', 'جهنم'], { id: 'garden', ev: { river: DONE, palm: DONE, bloom: DONE } }, { id: 'hereafter', ev: { ember: DONE } }],
    [['=الاعمي', '=اعمي'], ['=البصير', '=بصير'], { id: 'light', ev: { light: NEVER } }, { id: 'light', ev: { light: DONE } }],
    [['=الظل', '=ظل', '=الظلال'], ['حرور'], { id: 'garden', ev: { river: DONE, palm: DONE, bloom: DONE } }, { id: 'desert', ev: { wind: DONE } }],
    [['عذب'], ['ملح'], { id: 'garden', ev: { river: DONE, palm: DONE } }, { id: 'sea', ev: { waves: DONE } }],
    [['=الحق', '=بالحق'], ['=الباطل', '=باطل'], { id: 'light', ev: { light: DONE } }, { id: 'light', ev: { light: NEVER } }],
  ];
  function split(words, ws) {
    for (const [ga, gb, A, B] of PAIRS) {
      const ia = ws.findIndex((w) => ga.some((k) => hitWord(w, k))), ib = ws.findIndex((w) => gb.some((k) => hitWord(w, k)));
      if (ia < 0 || ib < 0) continue;
      // المذكور أولاً على اليمين (اتجاه القراءة)
      return ia < ib ? { a: A, b: B, ta: words[ia].at, tb: words[ib].at } : { a: B, b: A, ta: words[ib].at, tb: words[ia].at };
    }
    return null;
  }
  // level: light = المشهد فقط (أحداثه مكتملة من البداية)، mid = + الأحداث عند نطق الكلمات، full = + العدّ والمقابلة
  function plan(segs, choice, level) {
    level = level || 'full';
    let prev = null; const out = [];
    return segs.map((g) => {
      const words = g.toks.filter((x) => !x.num), ws = words.map((x) => norm(x.t).replace(/\s+/g, ''));
      let id = choice && S[choice] ? choice : null;
      if (!id) {
        const sc = score(ws, ws.join(''), g.s, 0.35); let best = 'calm', bv = 0.15;
        for (const k of ORDER) if (sc[k] > bv + 1e-9) { best = k; bv = sc[k]; }
        // لا يُغيَّر المشهد لآية ضعيفة الدلالة؛ تبقى على مشهد ما قبلها
        id = prev && bv < 1.2 ? prev : best;
      }
      const ev = {}, evTk = [], last = out[out.length - 1];
      for (const [k, name] of S[id].trig) {
        const i = ws.findIndex((w) => hitWord(w, k));
        if (i >= 0 && ev[name] == null) { ev[name] = words[i].at; evTk.push({ tk: words[i], name }); }
      }
      // المشهد نفسه مستمر من الآية السابقة: تبقى أحداثه مكتملة ولا تُعاد من البداية
      if (last && last.id === id) for (const [, name] of S[id].trig) if (ev[name] == null) ev[name] = last.ev[name] != null ? last.ev[name] : last.start + 0.35;
      prev = id;
      if (level === 'light') { for (const [, name] of S[id].trig) ev[name] = g.start + DONE; evTk.length = 0; }
      const pl = { id, ev, evTk, start: g.start, dur: g.dur, counts: level === 'full' ? counts(words, ws) : [], split: level === 'full' ? split(words, ws) : null };
      out.push(pl); return pl;
    });
  }
  /* ———— اللقطات: مشاهد متتابعة داخل الآية تتبع معناها جملةً جملة ————
     كل كلمة تدل بقوة على مشهد (كلمة حدث، أو كلمة وزنها كبير) نقطةُ تحوّل؛ تبدأ لقطة جديدة عند أول كلمة
     لمشهد مختلف، بشرط مرور ٤ كلمات على الأقل من بداية اللقطة الحالية (حتى لا تتقافز المشاهد).
     يعمل بترتيب الكلمات لا بالزمن، فيتطابق السيناريو المعروض قبل الإنشاء مع الفيديو نفسه. */
  function anchorOf(w, sur, lock, min) {
    let best = null, bv = min || 1.19;
    for (const id of ORDER) {
      if (id === 'calm') continue; const d = S[id]; let v = 0;
      // الوزن من معجم المشهد فقط؛ الكلمات العامة (الأرض، السماء، خلق) أوزانها صغيرة فلا تقطع المشهد
      for (const [k, wt] of d.kw) if (k[0] !== '~' && hitWord(w, k)) v = Math.max(v, wt);
      // في سور الساعة (التكوير والانفطار…) ذكرُ الشمس والبحار والجبال وصفٌ لزوالها، فلا يقطع مشهد القيامة إلا وزن كبير جداً
      if (lock && id !== lock && v < 2.6) v = 0;
      if (v > bv) { bv = v; best = id; }
    }
    return best ? [best, bv] : null;
  }
  const MINW = 3;
  function cutsOf(segs) {
    const W = []; segs.forEach((g) => g.toks.forEach((tk) => { if (!tk.num) W.push({ tk, g, w: norm(tk.t).replace(/\s+/g, '') }); }));
    if (!W.length) return { W, cuts: [] };
    const lock = segs.length && (S.hereafter.sur[segs[0].s] || 0) >= 2 ? 'hereafter' : null;
    const A0 = W.map((x) => anchorOf(x.w, x.g.s, lock)), anc = A0.map((z) => (z ? z[0] : null)), wt = A0.map((z) => (z ? z[1] : 0));
    // آية بلا كلمة قوية: تأخذ مشهدها من أقوى كلماتها الأضعف (مثل «وإلى السماء كيف رُفعت») حتى يكون لكل آية مشهدها
    const byAyah = new Map(); W.forEach((x, i) => { if (!byAyah.has(x.g)) byAyah.set(x.g, []); byAyah.get(x.g).push(i); });
    for (const idx of byAyah.values()) {
      if (idx.some((i) => anc[i])) continue;
      let bi = -1, bz = null; for (const i of idx) { const z = anchorOf(W[i].w, W[i].g.s, lock, 0.84); if (z && (!bz || z[1] > bz[1])) { bz = z; bi = i; } }
      if (bi >= 0) { anc[bi] = bz[0]; wt[bi] = bz[1]; }
    }
    // عبارات من عدة كلمات (مثل «بعد موتها»، «المسجد الأقصى») على نافذة من ثلاث كلمات
    for (let i = 0; i < W.length; i++) {
      const j3 = W.slice(i, i + 3).map((x) => x.w).join('');
      for (const id of ORDER) for (const [k, w2] of S[id].kw) if (k[0] === '~' && w2 >= 2 && j3.startsWith(k.slice(1)) && (!lock || id === lock)) { anc[i] = id; wt[i] = w2; }
    }
    // أقوى كلمة دالّة في أول الآية تحدد اللقطة الأولى؛ وإلا أول كلمة دالّة في النص
    let fi = -1; for (let i = 0; i < Math.min(MINW, W.length); i++) if (anc[i] && (fi < 0 || wt[i] > wt[fi])) fi = i;
    let first = fi >= 0 ? anc[fi] : lock, anchored = !!first;
    if (!first) first = anc.find(Boolean) || null; // أول كلمة دالّة في النص
    if (!first) { const r = rank(segs.slice(0, 1).map((g) => ({ text: g.toks.map((t) => t.t).join(' '), s: g.s })))[0]; first = r && r.v >= 1.2 ? r.id : 'calm'; }
    const cuts = [{ i: 0, id: first, anchored, v: fi >= 0 ? wt[fi] : 0 }];
    for (let i = 0; i < W.length; i++) {
      const id = anc[i], cur = cuts[cuts.length - 1]; if (!id || id === cur.id) { if (id === cur.id) { cur.anchored = true; cur.v = Math.max(cur.v, wt[i]); } continue; }
      // قريب من بداية اللقطة: يحلّ محلها إن كان أقوى دلالة؛ إلا في آية جديدة فيبدأ مشهدها مباشرة
      if (i - cur.i < MINW && W[i].g === W[cur.i].g) { if (!cur.anchored || wt[i] > cur.v) { cur.id = id; cur.anchored = true; cur.v = wt[i]; } continue; }
      cuts.push({ i, id, anchored: true, v: wt[i] });
    }
    return { W, cuts };
  }
  // ov: { رقم اللقطة: مشهد } تعديلات المستخدم على السيناريو
  function shots(segs, level, ov) {
    level = level || 'full'; ov = ov || {};
    const { W, cuts } = cutsOf(segs); if (!cuts.length) return plan(segs, null, level);
    const end = segs[segs.length - 1].start + segs[segs.length - 1].dur, out = [];
    cuts.forEach((c, k) => {
      const id = S[ov[k]] ? ov[k] : c.id, i1 = k + 1 < cuts.length ? cuts[k + 1].i : W.length, ws0 = W.slice(c.i, i1);
      const words = ws0.map((x) => x.tk), ws = ws0.map((x) => x.w), last = out[out.length - 1];
      const start = k === 0 ? segs[0].start : Math.max(last.start + 0.6, words[0].at - 0.6);
      const ev = {}, evTk = [];
      for (const [kk, name] of S[id].trig) { const i = ws.findIndex((w) => hitWord(w, kk)); if (i >= 0 && ev[name] == null) { ev[name] = words[i].at; evTk.push({ tk: words[i], name }); } }
      if (last && last.id === id) for (const [, name] of S[id].trig) if (ev[name] == null) ev[name] = last.ev[name] != null ? last.ev[name] : last.start + 0.35;
      if (level === 'light') { for (const [, name] of S[id].trig) ev[name] = start + DONE; evTk.length = 0; }
      out.push({ id, auto: c.id, ev, evTk, start, dur: 0, text: words.map((w) => w.t).join(' '), counts: level === 'full' ? counts(words, ws) : [], split: level === 'full' ? split(words, ws) : null });
    });
    out.forEach((p, k) => { p.dur = (k + 1 < out.length ? out[k + 1].start : end) - p.start; });
    return out;
  }
  const MOT = { calm: 0.45, mid: 1, live: 1.7 };
  // رسم المشهد عند الزمن t؛ pl: خطة الآية الحالية، all: كل الخطط (لتراكم الأحداث داخل المشهد نفسه)
  function draw(c, W, H, t, pl, mot) {
    const d = S[pl.id] || S.calm;
    const st = {
      mot: MOT[mot] || mot || 1,
      evT: (n) => (pl.ev[n] != null ? pl.ev[n] : pl.start + 0.4),
      // whole=true: الحدث يمتد على الآية كلها إن لم تُذكر كلمته (قبل/بعد)
      ev(n, dur, whole) {
        if (pl.ev[n] != null) return clamp((t - pl.ev[n]) / dur);
        if (whole) return clamp((t - pl.start - 0.3) / Math.max(dur, pl.dur * 0.85));
        return clamp((t - pl.start - 0.4) / dur);
      },
    };
    c.save(); d.draw(c, W, H, t, st); c.restore();
  }
  // رسم خطة الآية مع المقابلة: المشهد الأول يملأ الشاشة عند ذكره، ثم ينقسم بخط نور ويظهر نقيضه على اليسار
  function drawPlan(c, W, H, t, pl, mot) {
    const sp = pl.split;
    if (!sp || t < sp.ta - 0.1) return draw(c, W, H, t, pl, mot);
    const mk = (o) => ({ id: o.id, ev: Object.fromEntries(Object.entries(o.ev).map(([k, v]) => [k, v === DONE ? pl.start + DONE : v])), start: pl.start, dur: pl.dur });
    const A = mk(sp.a), B = mk(sp.b), fa = ease(clamp((t - sp.ta + 0.1) / 0.8));
    if (fa < 1) { draw(c, W, H, t, pl, mot); c.save(); c.globalAlpha = fa; draw(c, W, H, t, A, mot); c.restore(); }
    else draw(c, W, H, t, A, mot);
    const d = ease(clamp((t - sp.tb + 0.1) / 0.9)); if (d <= 0) return;
    const dx = W * 0.5 * d;
    c.save(); c.beginPath(); c.rect(0, 0, dx, H); c.clip(); draw(c, W, H, t, B, mot); c.restore();
    const u = W / 720; c.save(); c.shadowColor = 'rgba(255,220,140,.9)'; c.shadowBlur = 22 * u; c.fillStyle = '#ffe7a6'; c.fillRect(dx - 1.5 * u, 0, 3 * u, H); c.restore();
  }
  // رموز العدّ: تظهر واحداً بعد واحد ثم تخفت؛ الأعداد الكبيرة تُكتب رقماً مذهّباً
  const AR = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  function icon(c, kind, x, y, r, t) {
    c.save(); c.translate(x, y);
    if (kind === 'sky') { c.strokeStyle = '#cfe0ff'; c.lineWidth = r * 0.12; c.beginPath(); c.arc(0, r * 0.5, r * 0.9, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.beginPath(); c.arc(0, r * 0.5, r * 0.55, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    else if (kind === 'wheat') { c.strokeStyle = '#e8c35a'; c.fillStyle = '#f0cf6a'; c.lineWidth = r * 0.1; c.beginPath(); c.moveTo(0, r); c.lineTo(0, -r * 0.6); c.stroke(); for (let k = 0; k < 4; k++) { const yy = -r * 0.7 + k * r * 0.35; [-1, 1].forEach((sd) => { c.beginPath(); c.ellipse(sd * r * 0.2, yy, r * 0.14, r * 0.26, sd * 0.5, 0, 7); c.fill(); }); } c.beginPath(); c.ellipse(0, -r * 0.92, r * 0.12, r * 0.22, 0, 0, 7); c.fill(); }
    else if (kind === 'cow') { c.fillStyle = '#e9dcc3'; c.beginPath(); c.ellipse(0, 0, r * 0.75, r * 0.42, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(-r * 0.82, -r * 0.2, r * 0.26, r * 0.22, 0, 0, 7); c.fill(); [-0.45, -0.2, 0.25, 0.5].forEach((lx) => c.fillRect(lx * r - r * 0.06, r * 0.25, r * 0.12, r * 0.55)); }
    else if (kind === 'moon') { c.fillStyle = '#f6eac2'; c.beginPath(); c.arc(0, 0, r * 0.7, 0, 7); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(r * 0.32, -r * 0.14, r * 0.62, 0, 7); c.fill(); }
    else if (kind === 'sun') { c.fillStyle = '#ffd77a'; c.beginPath(); c.arc(0, 0, r * 0.45, 0, 7); c.fill(); c.strokeStyle = '#ffd77a'; c.lineWidth = r * 0.1; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6); c.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85); c.stroke(); } }
    else if (kind === 'door') { c.fillStyle = '#d9b25a'; c.beginPath(); c.moveTo(-r * 0.45, r * 0.9); c.lineTo(-r * 0.45, -r * 0.3); c.quadraticCurveTo(0, -r * 1.05, r * 0.45, -r * 0.3); c.lineTo(r * 0.45, r * 0.9); c.fill(); c.fillStyle = '#5a3d14'; c.fillRect(-r * 0.04, -r * 0.2, r * 0.08, r * 1.1); }
    else if (kind === 'cres') { c.strokeStyle = '#f6eac2'; c.lineWidth = r * 0.16; c.beginPath(); c.arc(0, 0, r * 0.6, Math.PI * 0.35, Math.PI * 1.65); c.stroke(); }
    else if (kind === 'drop') { c.fillStyle = '#8fd0f0'; c.beginPath(); c.moveTo(0, -r * 0.85); c.quadraticCurveTo(r * 0.6, 0, r * 0.45, r * 0.35); c.arc(0, r * 0.3, r * 0.45, 0, Math.PI); c.quadraticCurveTo(-r * 0.6, 0, 0, -r * 0.85); c.fill(); }
    else { const sp = kind === 'star' ? 0.4 : 0.55; c.fillStyle = '#f2cd6b'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.75 * sp : r * 0.75; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.fill(); }
    c.restore();
  }
  function drawCount(c, W, H, t, pl, y, u) {
    for (const ct of pl.counts || []) {
      const t0 = ct.at, life = Math.max(3.6, Math.min(ct.n, 12) * 0.22 + 2.6), age = t - t0;
      if (age < 0 || age > life + 0.6) continue;
      const fade = (1 - clamp((age - life) / 0.6)) * c.globalAlpha;
      c.save(); c.globalAlpha = fade; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 10 * u;
      if (ct.n <= 12) {
        const r = 22 * u, gap = 12 * u, per = Math.min(ct.n, 7), rows = Math.ceil(ct.n / per);
        for (let i = 0; i < ct.n; i++) {
          const row = Math.floor(i / per), inRow = row === rows - 1 ? ct.n - row * per : per, col = i % per;
          const xx = W / 2 + ((inRow - 1) / 2 - col) * (r * 2 + gap), yy = y + row * (r * 2 + gap) - (rows - 1) * (r + gap / 2);
          const k = clamp((age - i * 0.22) / 0.35); if (k <= 0) continue;
          const sc = k < 1 ? 0.4 + 0.6 * ease(k) + Math.sin(k * Math.PI) * 0.25 : 1;
          c.globalAlpha = fade * clamp(k * 1.5); icon(c, ct.kind, xx, yy, r * sc, t);
        }
        // رقم العدد بجانب الرموز
        const k = clamp((age - ct.n * 0.22) / 0.4);
        if (k > 0) { c.globalAlpha = fade * k; c.fillStyle = '#ffe7a6'; c.font = `${30 * u}px AmiriQ, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(AR(ct.n), W / 2, y + Math.ceil(ct.n / 7) * (r + 6 * u) + 26 * u); }
      } else {
        const k = ease(clamp(age / 0.8)); c.globalAlpha = fade * k;
        c.fillStyle = '#ffe7a6'; c.font = `${mix(30, 66, k) * u}px AmiriQ, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(AR(ct.n), W / 2, y);
        P('cnt', 24).forEach(([a, b], i) => { const ang = a * 6.28 + age, rr = (60 + b * 60) * u * k; c.globalAlpha = fade * k * 0.6; icon(c, ct.kind, W / 2 + Math.cos(ang) * rr * 1.6, y + Math.sin(ang) * rr * 0.5, 8 * u, t); });
      }
      c.restore();
    }
  }
  // معاينة متحركة: أحداث المشهد تتوالى كل ثانية تقريباً
  function previewPlan(id) { const ev = {}; (S[id] || S.calm).trig.forEach(([, n], i) => { if (ev[n] == null) ev[n] = 0.8 + Object.keys(ev).length * 0.9; }); return { id, ev, evTk: [], start: 0, dur: 5 }; }
  // مشهد ثابت مكتمل الأحداث، لصور الاختيار المصغّرة
  function thumb(cv, id) {
    const c = cv.getContext('2d'), d = S[id]; const ev = {}; d.trig.forEach(([, n]) => { ev[n] = 0; });
    draw(c, cv.width, cv.height, 6, { id, ev, start: 0, dur: 6 }, 0.6);
  }
  window.QScenes = { hit: hitWord, S, ORDER, rank, plan, shots, draw, drawPlan, drawCount, previewPlan, thumb, norm, name: (id) => (S[id] || S.calm).name, dim: (id) => (S[id] || S.calm).dim, tgt: (id) => (S[id] || S.calm).tgt || [0.5, 0.3] };
})();
