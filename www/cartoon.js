/* رسوم كرتونية متحركة بألوان مسطّحة لقصص القرآن ولكلمات أي آية.
   ضوابط: الأنبياء والملائكة لا يُصوَّرون أبداً؛ وبقية الناس ظلال داكنة بلا ملامح ومن بعيد؛ ولا مشاهد عنف (يُرمز للهلاك بالضوء والظلام والزلزلة).
   البناء: «خط زمني» من أحداث (خلفية، إضافة عنصر، تحريك، تغيير حالة، تأثير، عبارة) لكل منها زمن يأتي من كلمة الآية حين يُنطق بها.
   الحالة عند أي زمن t تُحسب من كل الأحداث التي وقعت قبله، فتصح المعاينة والقفز والإنشاء السريع. */
(function () {
  'use strict';
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (p) => p * p * (3 - 2 * p);
  const mix = (a, b, p) => a + (b - a) * p;
  const hx = (h) => { if (h[0] !== '#') return h.match(/\d+/g).map(Number); const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mixC = (a, b, p) => { const A = hx(a), B = hx(b); return `rgb(${Math.round(mix(A[0], B[0], p))},${Math.round(mix(A[1], B[1], p))},${Math.round(mix(A[2], B[2], p))})`; };
  function rnd(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const AR = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const INK = '#2c2438'; // لون الخطوط الخارجية
  const SIL = '#2f2a3d'; // ظلال الناس

  /* ———— أدوات رسم مسطّحة ———— */
  function blob(c, pts, fill, stroke, lw) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } }
  function rr(c, x, y, w, h, r, fill, stroke, lw) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } }
  function circ(c, x, y, r, fill, stroke, lw) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } }
  function ell(c, x, y, rx, ry, fill, stroke, lw, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 7); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } }
  function hills(c, W, y, amp, seed, col, n) { c.fillStyle = col; c.beginPath(); c.moveTo(0, c.canvas ? 99999 : 99999); c.lineTo(0, y); for (let i = 0; i <= (n || 24); i++) { const xx = (i / (n || 24)) * W, v = Math.sin(i * 0.9 + seed) * 0.6 + Math.sin(i * 0.37 + seed * 2) * 0.4; c.lineTo(xx, y - v * amp); } c.lineTo(W, 99999); c.closePath(); c.fill(); }

  /* ———— الخلفيات ———— */
  // كل خلفية: سماء + أرض؛ gy خط الأرض
  const BG = {
    sky(c, W, H, t, S) { // السماء حسب الوقت: day / dusk / night / dawn
      const m = S.tod || 'day', cols = { day: ['#7cc4f2', '#bfe6fb'], dusk: ['#f39a6b', '#fbd49b'], night: ['#1b2350', '#3a3f7a'], dawn: ['#f7a8a2', '#fde3b8'], dark: ['#2b2233', '#4a3b40'], sea: ['#7cc4f2', '#cdeefc'], doom: ['#1e0f12', '#6e2f1c'], void: ['#05040a', '#18122a'] }[m] || ['#7cc4f2', '#bfe6fb'];
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
      if (m === 'night' || m === 'void') { const R = rnd(3); c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const a = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.6 + R()) + i)); c.globalAlpha = a; c.fillRect(R() * W, R() * H * 0.55, 2.2, 2.2); } c.globalAlpha = 1; }
    },
    clouds(c, W, H, t, u) { [[0.15, 0.42, 1], [0.7, 0.47, 0.8]].forEach(([fx, fy, s], i) => { const x = ((fx * W + t * 10 * u * (i + 1)) % (W * 1.3)) - W * 0.15, y = fy * H, r = 34 * u * s; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.arc(x + r, y + r * 0.25, r * 0.8, 0, 7); c.arc(x - r, y + r * 0.3, r * 0.7, 0, 7); c.fill(); }); },
    desert(c, W, H, t, u, gy) { hills(c, W, gy - 40 * u, 30 * u, 1, '#e8b56b'); c.fillStyle = '#f2c97c'; c.fillRect(0, gy, W, H - gy); hills(c, W, gy + 20 * u, 10 * u, 3, '#e6b468'); },
    field(c, W, H, t, u, gy) { hills(c, W, gy - 50 * u, 28 * u, 2, '#8fcf6a'); c.fillStyle = '#7cc35a'; c.fillRect(0, gy, W, H - gy); hills(c, W, gy + 30 * u, 8 * u, 5, '#6fb44f'); },
    garden(c, W, H, t, u, gy) { BG.field(c, W, H, t, u, gy); },
    village(c, W, H, t, u, gy) {
      BG.desert(c, W, H, t, u, gy);
      const R = rnd(11); for (let i = 0; i < 7; i++) { const x = (i + 0.3) / 7 * W, w = (60 + R() * 40) * u, h = (50 + R() * 40) * u, y = gy - 18 * u; rr(c, x - w / 2, y - h, w, h, 4 * u, i % 2 ? '#e9c79a' : '#dcb486', INK, 3 * u); rr(c, x - 8 * u, y - 26 * u, 16 * u, 26 * u, 3 * u, '#7a5236'); rr(c, x - w / 3, y - h + 12 * u, 12 * u, 12 * u, 2 * u, '#6b8fb3'); if (i === 3) { c.beginPath(); c.arc(x, y - h, w * 0.32, Math.PI, 0); c.fillStyle = '#e0b66a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3 * u; c.stroke(); } }
    },
    city(c, W, H, t, u, gy) { BG.village(c, W, H, t, u, gy); },
    rockcity(c, W, H, t, u, gy) { // بيوت منحوتة في الجبال (ثمود)
      c.fillStyle = '#c98a5a'; c.beginPath(); c.moveTo(0, gy); c.lineTo(0, gy - 260 * u); c.lineTo(W * 0.3, gy - 300 * u); c.lineTo(W * 0.55, gy - 240 * u); c.lineTo(W * 0.8, gy - 310 * u); c.lineTo(W, gy - 250 * u); c.lineTo(W, gy); c.fill(); c.strokeStyle = INK; c.lineWidth = 3 * u; c.stroke();
      for (let i = 0; i < 6; i++) { const x = (i + 0.5) / 6 * W, y = gy - (80 + (i % 2) * 90) * u; c.beginPath(); c.moveTo(x - 22 * u, y + 40 * u); c.lineTo(x - 22 * u, y); c.arc(x, y, 22 * u, Math.PI, 0); c.lineTo(x + 22 * u, y + 40 * u); c.fillStyle = '#5a3a28'; c.fill(); }
      c.fillStyle = '#e3a66f'; c.fillRect(0, gy, W, H - gy);
    },
    mountains(c, W, H, t, u, gy) {
      [['#a68a7a', 0.15, 250], ['#8f7566', 0.55, 300], ['#a68a7a', 0.9, 230]].forEach(([col, fx, h]) => { blob(c, [[fx * W - 230 * u, gy], [fx * W, gy - h * u], [fx * W + 230 * u, gy]], col, INK, 3 * u); blob(c, [[fx * W - 40 * u, gy - (h - 70) * u], [fx * W, gy - h * u], [fx * W + 40 * u, gy - (h - 70) * u]], '#f4f1ec'); });
      c.fillStyle = '#b89b6a'; c.fillRect(0, gy, W, H - gy);
    },
    caveIn(c, W, H, t, u, gy) { // داخل الكهف: جدار صخري وفتحة مضيئة
      c.fillStyle = '#4a3428'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#6e5038'; c.beginPath(); c.ellipse(W / 2, gy + 40 * u, W * 0.6, H * 0.5, 0, Math.PI, 0); c.fill();
      c.fillStyle = '#ffe9b8'; c.beginPath(); c.ellipse(W * 0.82, gy - 120 * u, 70 * u, 110 * u, 0, 0, 7); c.fill();
      c.fillStyle = '#5d4230'; c.fillRect(0, gy, W, H - gy);
    },
    sea(c, W, H, t, u, gy) {
      const sy = gy - 140 * u; c.fillStyle = '#3d8fc9'; c.fillRect(0, sy, W, H - sy);
      c.strokeStyle = '#bfe6fb'; c.lineWidth = 4 * u; for (let k = 0; k < 6; k++) { const y = sy + 20 * u + k * 45 * u; c.beginPath(); for (let i = 0; i <= 30; i++) { const x = i / 30 * W, v = Math.sin(i * 0.8 + t * 2 + k) * 6 * u; i ? c.lineTo(x, y + v) : c.moveTo(x, y + v); } c.stroke(); }
    },
    plain(c, W, H, t, u, gy) { c.fillStyle = '#e9dcc0'; c.fillRect(0, gy, W, H - gy); c.fillStyle = '#ddcca8'; c.fillRect(0, gy, W, 6 * u); },
    under(c, W, H, t, u) { // في الظلمات تحت الماء
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d2a4a'); g.addColorStop(1, '#050d1c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(160,210,255,.25)'; const R = rnd(5); for (let i = 0; i < 30; i++) { const x = R() * W, y = H - ((t * 30 * u + R() * H) % H); circ(c, x, y, (2 + R() * 4) * u, 'rgba(160,210,255,.25)'); }
    },
    shore(c, W, H, t, u, gy) { BG.sea(c, W, H, t, u, gy + 60 * u); c.fillStyle = '#f0d39a'; c.beginPath(); c.moveTo(0, gy); c.quadraticCurveTo(W * 0.5, gy - 30 * u, W, gy - 10 * u); c.lineTo(W, H); c.lineTo(0, H); c.fill(); },
    gap(c, W, H, t, u, gy) { // جبلان متقابلان وبينهما فجوة (السدّان)
      c.fillStyle = '#c9b38a'; c.fillRect(0, gy, W, H - gy);
      const mh = Math.min(420 * u, gy - H * 0.4); blob(c, [[0, gy], [0, gy - mh * 0.9], [W * 0.18, gy - mh], [W * 0.36, gy - mh * 0.8], [W * 0.4, gy]], '#8a6f5c', INK, 3 * u);
      blob(c, [[W, gy], [W, gy - mh * 0.92], [W * 0.82, gy - mh], [W * 0.64, gy - mh * 0.78], [W * 0.6, gy]], '#8a6f5c', INK, 3 * u);
    },
    mecca(c, W, H, t, u, gy) { BG.desert(c, W, H, t, u, gy); blob(c, [[0, gy - 60 * u], [W * 0.25, gy - 220 * u], [W * 0.45, gy - 90 * u], [W * 0.6, gy - 200 * u], [W, gy - 70 * u], [W, gy], [0, gy]], '#c58d5a', INK, 3 * u); },
    sunsetSpring(c, W, H, t, u, gy) { BG.desert(c, W, H, t, u, gy); },
  };

  /* ———— العناصر (ممثلون) ———— */
  // كل عنصر: draw(c, a, t, u) حيث a = {x, y (على الأرض), s مقياس، حالات...}
  const walk = (t, sp) => Math.sin(t * (sp || 6));
  const A = {
    person(c, a, t, u) { // ظلّ إنسان بلا ملامح
      const s = (a.s || 1) * u, x = a.x, y = a.y, pose = a.pose || 'stand', col = a.col || SIL, ph = (a.ph || 0) + t;
      c.save(); c.translate(x, y); c.scale(a.flip ? -1 : 1, 1);
      if (pose === 'sleep') { ell(c, 0, -14 * s, 46 * s, 14 * s, col); circ(c, -50 * s, -18 * s, 13 * s, col); c.restore(); return; }
      if (pose === 'sit' || pose === 'regret') {
        rr(c, -14 * s, -62 * s, 28 * s, 40 * s, 12 * s, col); ell(c, 4 * s, -18 * s, 26 * s, 12 * s, col);
        circ(c, 0, -76 * s, 14 * s, col);
        if (pose === 'regret') { c.strokeStyle = col; c.lineWidth = 8 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8 * s, -55 * s); c.lineTo(-14 * s, -82 * s); c.moveTo(8 * s, -55 * s); c.lineTo(14 * s, -82 * s); c.stroke(); }
        c.restore(); return;
      }
      const moving = pose === 'walk', sw = moving ? walk(ph, 7) : 0;
      c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = 9 * s;
      c.beginPath(); c.moveTo(-5 * s, -40 * s); c.lineTo(-5 * s + sw * 10 * s, 0); c.moveTo(5 * s, -40 * s); c.lineTo(5 * s - sw * 10 * s, 0); c.stroke();
      rr(c, -16 * s, -88 * s, 32 * s, 52 * s, 13 * s, col);
      circ(c, 0, -102 * s, 15 * s, col);
      c.lineWidth = 8 * s; c.beginPath();
      if (pose === 'point' || pose === 'argue') { const k = pose === 'argue' ? Math.sin(ph * 5) * 0.3 : 0; c.moveTo(10 * s, -78 * s); c.lineTo(38 * s, (-96 + k * 20) * s); c.moveTo(-10 * s, -78 * s); c.lineTo(-18 * s, -48 * s); }
      else if (pose === 'pray' || pose === 'raise') { c.moveTo(10 * s, -80 * s); c.lineTo(24 * s, -112 * s); c.moveTo(-10 * s, -80 * s); c.lineTo(-24 * s, -112 * s); }
      else if (pose === 'proud') { c.moveTo(12 * s, -80 * s); c.lineTo(22 * s, -60 * s); c.lineTo(12 * s, -52 * s); c.moveTo(-12 * s, -80 * s); c.lineTo(-22 * s, -60 * s); c.lineTo(-12 * s, -52 * s); }
      else { c.moveTo(12 * s, -80 * s); c.lineTo(16 * s + sw * 8 * s, -48 * s); c.moveTo(-12 * s, -80 * s); c.lineTo(-16 * s - sw * 8 * s, -48 * s); }
      c.stroke();
      if (a.rich) { rr(c, -18 * s, -70 * s, 36 * s, 10 * s, 4 * s, '#e8c04a'); }
      c.restore();
    },
    crowd(c, a, t, u) { const n = a.n || 4, sl = a.pose === 'sleep', sp = sl ? 62 : 40; for (let i = 0; i < n; i++) A.person(c, { x: a.x + (i - (n - 1) / 2) * sp * (a.s || 1) * u, y: a.y + (sl ? (i % 2 ? -26 : 0) : (i % 2) * 6) * u, s: (a.s || 1) * (0.85 + (i % 3) * 0.08), pose: a.pose, ph: i * 1.3, flip: a.flip, col: a.col }, t, u); },
    cow(c, a, t, u) {
      const s = (a.s || 1) * u, col = a.col || '#c8a27a', x = a.x, y = a.y, b = Math.sin(t * 2 + (a.ph || 0)) * 2 * s;
      c.save(); c.translate(x, y); c.scale(a.flip ? -1 : 1, 1);
      if (a.glow) { const g = c.createRadialGradient(0, -60 * s, 0, 0, -60 * s, 140 * s); g.addColorStop(0, 'rgba(255,240,170,.75)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.fillRect(-150 * s, -200 * s, 300 * s, 260 * s); }
      [-40, -20, 24, 42].forEach((lx) => rr(c, (lx - 6) * s, -38 * s, 12 * s, 38 * s, 4 * s, col, INK, 2.5 * u));
      ell(c, 0, -58 * s + b, 62 * s, 32 * s, col, INK, 3 * u);
      if (a.spots) { ell(c, -15 * s, -62 * s + b, 12 * s, 9 * s, '#fff'); ell(c, 22 * s, -52 * s + b, 10 * s, 8 * s, '#fff'); }
      c.save(); c.translate(-64 * s, -76 * s + b); ell(c, 0, 0, 24 * s, 20 * s, col, INK, 3 * u); ell(c, -10 * s, 8 * s, 14 * s, 10 * s, '#f2c9b0', INK, 2 * u);
      c.strokeStyle = '#f3ead8'; c.lineWidth = 5 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(6 * s, -14 * s); c.quadraticCurveTo(16 * s, -30 * s, 4 * s, -34 * s); c.moveTo(-8 * s, -16 * s); c.quadraticCurveTo(-10 * s, -32 * s, -22 * s, -30 * s); c.stroke();
      circ(c, -4 * s, -4 * s, 3.2 * s, INK); c.restore();
      c.strokeStyle = INK; c.lineWidth = 3 * u; c.beginPath(); c.moveTo(60 * s, -66 * s + b); c.quadraticCurveTo(78 * s, -50 * s + Math.sin(t * 3) * 8 * s, 74 * s, -30 * s); c.stroke();
      c.restore();
    },
    camel(c, a, t, u) {
      const s = (a.s || 1) * u, col = a.col || '#d9a066', sw = a.walk ? walk(t + (a.ph || 0), 5) : 0;
      c.save(); c.translate(a.x, a.y); c.scale(a.flip ? -1 : 1, 1);
      [-34, -18, 22, 38].forEach((lx, i) => { const k = (i % 2 ? 1 : -1) * sw * 6 * s; c.strokeStyle = col; c.lineWidth = 10 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(lx * s, -50 * s); c.lineTo(lx * s + k, 0); c.stroke(); });
      ell(c, 0, -66 * s, 52 * s, 24 * s, col, INK, 3 * u); ell(c, -2 * s, -90 * s, 24 * s, 22 * s, col, INK, 3 * u);
      c.strokeStyle = col; c.lineWidth = 16 * s; c.beginPath(); c.moveTo(-44 * s, -70 * s); c.quadraticCurveTo(-70 * s, -90 * s, -66 * s, -122 * s); c.stroke();
      ell(c, -76 * s, -124 * s, 18 * s, 11 * s, col, INK, 3 * u); circ(c, -80 * s, -128 * s, 2.6 * s, INK);
      if (a.pack) { rr(c, -20 * s, -122 * s, 40 * s, 22 * s, 6 * s, '#a0522d', INK, 2 * u); rr(c, -14 * s, -130 * s, 28 * s, 10 * s, 4 * s, '#e8c04a', INK, 1.5 * u); }
      c.restore();
    },
    elephant(c, a, t, u) {
      const s = (a.s || 1) * u, col = a.col || '#8d8fa3', sw = a.walk ? walk(t + (a.ph || 0), 4) : 0;
      c.save(); c.translate(a.x, a.y); c.scale(a.flip ? -1 : 1, 1);
      [-36, -14, 18, 40].forEach((lx, i) => rr(c, (lx - 9) * s + (i % 2 ? sw : -sw) * 4 * s, -44 * s, 18 * s, 44 * s, 5 * s, col, INK, 2.5 * u));
      ell(c, 0, -70 * s, 62 * s, 40 * s, col, INK, 3 * u);
      circ(c, -62 * s, -86 * s, 28 * s, col, INK, 3 * u); ell(c, -52 * s, -86 * s, 20 * s, 26 * s, '#a3a5b8', INK, 2.5 * u);
      c.strokeStyle = col; c.lineWidth = 14 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(-84 * s, -80 * s); c.quadraticCurveTo(-98 * s, -40 * s, -86 * s, -20 * s + Math.sin(t * 2) * 4 * s); c.stroke();
      circ(c, -72 * s, -94 * s, 3 * s, INK); c.restore();
    },
    dog(c, a, t, u) { // كلب مستلقٍ باسطٌ ذراعيه
      const s = (a.s || 1) * u, col = a.col || '#b8865a';
      c.save(); c.translate(a.x, a.y); c.scale(a.flip ? -1 : 1, 1);
      ell(c, 0, -16 * s, 46 * s, 16 * s, col, INK, 2.5 * u); rr(c, -78 * s, -10 * s, 40 * s, 9 * s, 4 * s, col, INK, 2 * u);
      ell(c, -50 * s, -26 * s, 18 * s, 14 * s, col, INK, 2.5 * u); ell(c, -46 * s, -38 * s, 7 * s, 12 * s, '#8a5f3c', INK, 2 * u, 0.4);
      c.strokeStyle = INK; c.lineWidth = 2.5 * u; c.beginPath(); c.moveTo(-58 * s, -26 * s); c.lineTo(-52 * s, -26 * s); c.stroke(); // عين مغمضة
      c.strokeStyle = col; c.lineWidth = 7 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(44 * s, -18 * s); c.quadraticCurveTo(64 * s, -22 * s + Math.sin(t * 2) * 3 * s, 70 * s, -34 * s); c.stroke();
      c.restore();
    },
    birds(c, a, t, u) { const n = a.n || 9, R = rnd(a.seed || 4); c.strokeStyle = a.col || '#3a2e48'; c.lineWidth = 4 * u; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = a.x + (R() - 0.5) * 300 * u, y = a.y + (R() - 0.5) * 90 * u, f = Math.sin(t * 9 + i) * 10 * u, w = (16 + R() * 8) * u; c.beginPath(); c.moveTo(x - w, y - f); c.quadraticCurveTo(x - w * 0.4, y - 6 * u, x, y); c.quadraticCurveTo(x + w * 0.4, y - 6 * u, x + w, y - f); c.stroke(); } },
    whale(c, a, t, u) {
      const s = (a.s || 1) * u, col = a.col || '#4a6fa5', b = Math.sin(t * 1.5) * 6 * s;
      c.save(); c.translate(a.x, a.y + b); c.scale(a.flip ? -1 : 1, 1);
      blob(c, [[110 * s, -20 * s], [150 * s, -60 * s], [150 * s, 20 * s]], col, INK, 3 * u);
      ell(c, 0, 0, 125 * s, 58 * s, col, INK, 3 * u); ell(c, -10 * s, 22 * s, 100 * s, 28 * s, '#c9dbf0');
      circ(c, -80 * s, -14 * s, 6 * s, '#fff'); circ(c, -80 * s, -14 * s, 3 * s, INK);
      c.strokeStyle = INK; c.lineWidth = 3 * u; c.beginPath(); c.moveTo(-122 * s, 8 * s); c.quadraticCurveTo(-90 * s, 18 * s, -60 * s, 12 * s); c.stroke();
      if (a.glow) { c.globalAlpha = 0.6 + 0.3 * Math.sin(t * 3); circ(c, -10 * s, -4 * s, 22 * s, '#fff1b0'); c.globalAlpha = 1; }
      c.restore();
    },
    ship(c, a, t, u) {
      const s = (a.s || 1) * u, rock = Math.sin(t * 1.6) * 0.04;
      c.save(); c.translate(a.x, a.y); c.rotate(rock);
      blob(c, [[-110 * s, -40 * s], [110 * s, -40 * s], [80 * s, 0], [-80 * s, 0]], '#9a5a32', INK, 3 * u);
      rr(c, -4 * s, -190 * s, 8 * s, 152 * s, 2 * s, '#6b3f22');
      blob(c, [[6 * s, -184 * s], [86 * s, -70 * s], [6 * s, -60 * s]], '#f6ecd6', INK, 3 * u); blob(c, [[-6 * s, -170 * s], [-70 * s, -70 * s], [-6 * s, -64 * s]], '#efe2c6', INK, 3 * u);
      if (a.full) for (let i = 0; i < 5; i++) A.person(c, { x: (-70 + i * 32) * s, y: -40 * s, s: 0.4 * (a.s || 1), pose: 'stand', ph: i }, t, u);
      c.restore();
    },
    palm(c, a, t, u) {
      const s = (a.s || 1) * u, sw = Math.sin(t * 1.2 + (a.ph || 0)) * 4 * s, dead = a.dead;
      c.save(); c.translate(a.x, a.y);
      c.strokeStyle = '#8a5a34'; c.lineWidth = 14 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(8 * s, -80 * s, sw, -160 * s); c.stroke();
      const lc = dead ? '#a08a5a' : '#3f9b4a'; c.fillStyle = lc;
      for (let k = 0; k < 6; k++) { const ang = -Math.PI / 2 + (k - 2.5) * 0.55, L = 80 * s; c.save(); c.translate(sw, -160 * s); c.rotate(ang + (dead ? 0.6 : 0)); c.beginPath(); c.ellipse(L / 2, 0, L / 2, 12 * s, 0, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5 * u; c.stroke(); c.restore(); }
      if (a.fruit && !dead) for (let k = 0; k < 4; k++) circ(c, sw + (k - 1.5) * 9 * s, -150 * s, 7 * s, '#b4561f', INK, 1.5 * u);
      c.restore();
    },
    tree(c, a, t, u) {
      const s = (a.s || 1) * u, g = a.grow == null ? 1 : a.grow; if (g <= 0) return;
      c.save(); c.translate(a.x, a.y); c.scale(g, g);
      rr(c, -10 * s, -90 * s, 20 * s, 90 * s, 5 * s, '#8a5a34', INK, 2.5 * u);
      const cc = a.dead ? '#9a8a6a' : a.col || '#4caf50'; [[0, -130, 58], [-40, -105, 40], [40, -105, 40]].forEach(([x, y, r]) => circ(c, x * s, y * s, r * s, cc, INK, 3 * u));
      if (a.fruit && !a.dead) { const fc = a.fruitCol || '#e2463a'; [[-20, -130], [18, -140], [-42, -100], [40, -98], [5, -112]].forEach(([x, y]) => circ(c, x * s, y * s, 8 * s, fc, INK, 1.5 * u)); }
      c.restore();
    },
    vine(c, a, t, u) { // عريشة عنب: أعمدة وسقف، تسقط عند الخراب
      const s = (a.s || 1) * u, fall = a.fall || 0;
      c.save(); c.translate(a.x, a.y);
      c.strokeStyle = '#7a5232'; c.lineWidth = 8 * s; c.lineCap = 'round';
      c.save(); c.rotate(fall * 0.5); c.beginPath(); c.moveTo(-80 * s, 0); c.lineTo(-80 * s, -140 * s); c.moveTo(80 * s, 0); c.lineTo(80 * s, -140 * s * (1 - fall * 0.6)); c.moveTo(-90 * s, -140 * s); c.lineTo(90 * s, -140 * s * (1 - fall * 0.6)); c.stroke();
      if (!a.dead) { ell(c, 0, -150 * s, 110 * s, 30 * s, '#5aa84a', INK, 3 * u); if (a.fruit) for (let k = 0; k < 7; k++) { const x = (-75 + k * 25) * s, y = -125 * s; for (let j = 0; j < 4; j++) circ(c, x + (j % 2) * 7 * s, y + Math.floor(j / 2) * 9 * s, 6 * s, '#6a3d8f', INK, 1 * u); } }
      else ell(c, 0, -60 * s, 90 * s, 14 * s, '#8c7a58', INK, 2 * u);
      c.restore(); c.restore();
    },
    crop(c, a, t, u) { const s = (a.s || 1) * u, n = a.n || 9, g = a.grow == null ? 1 : a.grow; if (g <= 0) return; c.strokeStyle = a.dead ? '#a08a5a' : '#4f9a3e'; c.lineWidth = 4 * s; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = a.x + (i - (n - 1) / 2) * 22 * s, h = (40 + (i % 3) * 10) * s * g, sw = Math.sin(t * 2 + i) * 4 * s; c.beginPath(); c.moveTo(x, a.y); c.quadraticCurveTo(x + sw, a.y - h / 2, x + sw * 1.5, a.y - h); c.stroke(); if (!a.dead && g > 0.6) ell(c, x + sw * 1.5, a.y - h, 5 * s, 11 * s, '#e8c35a', INK, 1 * u); } },
    river(c, a, t, u) { if (a.dry) { c.fillStyle = '#b99a6a'; c.beginPath(); c.ellipse(a.x, a.y + 10 * u, 300 * u, 22 * u, 0, 0, 7); c.fill(); return; } c.fillStyle = '#5bb5e8'; c.beginPath(); c.ellipse(a.x, a.y + 10 * u, 320 * u, 26 * u, 0, 0, 7); c.fill(); c.strokeStyle = '#d4f0ff'; c.lineWidth = 3 * u; for (let k = 0; k < 4; k++) { const x = a.x - 250 * u + (((t * 60 * u) + k * 150 * u) % (500 * u)); c.beginPath(); c.moveTo(x, a.y + 8 * u); c.lineTo(x + 30 * u, a.y + 8 * u); c.stroke(); } },
    house(c, a, t, u) { const s = (a.s || 1) * u; rr(c, a.x - 60 * s, a.y - 90 * s, 120 * s, 90 * s, 6 * s, a.col || '#e9c79a', INK, 3 * u); blob(c, [[a.x - 72 * s, a.y - 88 * s], [a.x, a.y - 140 * s], [a.x + 72 * s, a.y - 88 * s]], '#b5552e', INK, 3 * u); rr(c, a.x - 14 * s, a.y - 44 * s, 28 * s, 44 * s, 4 * s, '#7a5236'); },
    palace(c, a, t, u) { const s = (a.s || 1) * u, sink = a.sink || 0; c.save(); c.beginPath(); c.rect(a.x - 200 * s, a.y - 400 * s, 400 * s, 400 * s); c.clip(); c.translate(0, sink * 260 * s); rr(c, a.x - 120 * s, a.y - 170 * s, 240 * s, 170 * s, 6 * s, '#f0d9a6', INK, 3 * u); [-80, 0, 80].forEach((dx) => { c.beginPath(); c.arc(a.x + dx * s, a.y - 170 * s, 36 * s, Math.PI, 0); c.fillStyle = '#e8b84a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3 * u; c.stroke(); }); for (let k = 0; k < 4; k++) rr(c, a.x + (-90 + k * 52) * s, a.y - 120 * s, 24 * s, 50 * s, 10 * s, '#7a95b8', INK, 2 * u); c.restore(); },
    cave(c, a, t, u) { const s = (a.s || 1) * u; blob(c, [[a.x - 320 * s, a.y], [a.x - 200 * s, a.y - 260 * s], [a.x, a.y - 330 * s], [a.x + 220 * s, a.y - 240 * s], [a.x + 330 * s, a.y]], '#9a7a62', INK, 3 * u); c.fillStyle = '#2a1d16'; c.beginPath(); c.moveTo(a.x - 70 * s, a.y); c.quadraticCurveTo(a.x - 70 * s, a.y - 150 * s, a.x, a.y - 160 * s); c.quadraticCurveTo(a.x + 70 * s, a.y - 150 * s, a.x + 70 * s, a.y); c.fill(); },
    tablet(c, a, t, u) { const s = (a.s || 1) * u; rr(c, a.x - 26 * s, a.y - 60 * s, 52 * s, 60 * s, 8 * s, '#d8cdb8', INK, 3 * u); c.strokeStyle = '#8a7d66'; c.lineWidth = 3 * u; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(a.x - 16 * s, a.y - 48 * s + k * 12 * s); c.lineTo(a.x + 16 * s, a.y - 48 * s + k * 12 * s); c.stroke(); } },
    coins(c, a, t, u) { for (let k = 0; k < 5; k++) { const x = a.x + (k - 2) * 14 * u, y = a.y - k % 2 * 6 * u; ell(c, x, y, 12 * u, 6 * u, '#d9dbe3', INK, 2 * u); } },
    sun(c, a, t, u) { const r = (a.r || 46) * u; c.save(); c.translate(a.x, a.y); c.rotate(t * 0.2); c.fillStyle = a.col || '#ffd34d'; for (let k = 0; k < 12; k++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(r * 1.15, -6 * u); c.lineTo(r * 1.5, 0); c.lineTo(r * 1.15, 6 * u); c.fill(); } c.restore(); circ(c, a.x, a.y, r, a.col || '#ffd34d', INK, 3 * u); },
    moon(c, a, t, u) { const r = (a.r || 34) * u; c.save(); c.beginPath(); c.arc(a.x, a.y, r, 0, 7); c.clip(); circ(c, a.x, a.y, r, '#f6e7a8'); circ(c, a.x + r * 0.5, a.y - r * 0.2, r * 0.85, a.bg || '#1b2350'); c.restore(); },
    cloud(c, a, t, u) { const s = (a.s || 1) * u, x = a.x + Math.sin(t * 0.4) * 10 * u; c.fillStyle = a.col || '#ffffff'; c.strokeStyle = INK; c.lineWidth = 3 * u; c.beginPath(); c.arc(x, a.y, 40 * s, 0, 7); c.moveTo(x + 90 * s, a.y + 10 * s); c.arc(x + 50 * s, a.y + 10 * s, 34 * s, 0, 7); c.moveTo(x - 20 * s, a.y + 12 * s); c.arc(x - 50 * s, a.y + 12 * s, 30 * s, 0, 7); c.fill(); },
    ironWall(c, a, t, u) { // زُبَر الحديد بين الجبلين ثم القطر المذاب
      const lvl = a.lvl || 0, hot = a.hot || 0, cu = a.cu || 0, x0 = a.x - a.w / 2, rows = 9, bh = a.h / rows;
      for (let r = 0; r < rows; r++) { const k = clamp(lvl * rows - r); if (k <= 0) break; const y = a.y - (r + 1) * bh; for (let q = 0; q < 6; q++) { const bw = a.w / 6, xx = x0 + q * bw + (r % 2 ? bw / 2 : 0) - (r % 2 && q === 5 ? bw : 0); rr(c, xx + 1.5 * u, y + 1.5 * u, bw - 3 * u, bh * k - 3 * u, 3 * u, mixC(mixC('#9aa3b0', '#ff6a2b', hot), '#d08236', cu), '#4a4f5a', 1 * u); } }
    },
    fire(c, a, t, u) { const s = (a.s || 1) * u, n = a.n || 5; for (let i = 0; i < n; i++) { const x = a.x + (i - (n - 1) / 2) * 40 * s, f = Math.sin(t * 10 + i) * 6 * s; blob(c, [[x - 18 * s, a.y], [x - 10 * s, a.y - 40 * s + f], [x, a.y - 70 * s - f], [x + 10 * s, a.y - 40 * s + f], [x + 18 * s, a.y]], '#ff7a2b', INK, 2 * u); blob(c, [[x - 8 * s, a.y], [x, a.y - 36 * s - f], [x + 8 * s, a.y]], '#ffd34d'); } },
    pour(c, a, t, u) { // تيار من النحاس المذاب
      const k = a.k == null ? 1 : a.k; if (k <= 0) return; c.fillStyle = '#ff9a3a'; c.fillRect(a.x - 10 * u, a.y - a.h, 20 * u, a.h * k); for (let i = 0; i < 6; i++) circ(c, a.x + Math.sin(t * 8 + i) * 12 * u, a.y - a.h + ((t * 300 * u + i * 40 * u) % (a.h * k)), 6 * u, '#ffd34d'); },
    straw(c, a, t, u) { c.strokeStyle = '#c9a85a'; c.lineWidth = 3 * u; const R = rnd(9); for (let i = 0; i < 40; i++) { const x = a.x + (R() - 0.5) * 500 * u, y = a.y - R() * 10 * u, l = (10 + R() * 16) * u, an = R() * 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l * 0.3); c.stroke(); } },
    hoopoe(c, a, t, u) { // الهدهد: جسم بنّي برتقالي وتاج وجناحان مخططان
      const s = (a.s || 1) * u, fly = a.fly, f = fly ? Math.sin(t * 14) : 0, hop = fly ? 0 : Math.abs(Math.sin(t * 3)) * 4 * s;
      c.save(); c.translate(a.x, a.y - hop); c.scale(a.flip ? -1 : 1, 1);
      if (!fly) { c.strokeStyle = '#6b4a2c'; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(-4 * s, -8 * s); c.lineTo(-6 * s, 0); c.moveTo(6 * s, -8 * s); c.lineTo(8 * s, 0); c.stroke(); }
      blob(c, [[22 * s, -22 * s], [46 * s, -30 * s], [44 * s, -16 * s]], '#2b2b2b', INK, 2 * u);
      ell(c, 0, -22 * s, 26 * s, 15 * s, '#d9935a', INK, 2.5 * u);
      c.save(); c.translate(4 * s, -24 * s); c.rotate(fly ? -0.6 - f * 0.6 : 0.15); ell(c, 10 * s, 0, 22 * s, 9 * s, '#2b2b2b', INK, 2 * u); for (let k = 0; k < 3; k++) rr(c, (0 + k * 9) * s, -6 * s, 4 * s, 12 * s, 1 * s, '#f4efe4'); c.restore();
      circ(c, -24 * s, -34 * s, 12 * s, '#d9935a', INK, 2.5 * u);
      for (let k = 0; k < 5; k++) { const an = -2.5 + k * 0.32; c.save(); c.translate(-24 * s, -42 * s); c.rotate(an); ell(c, 0, -12 * s, 4 * s, 12 * s, '#e8a060', INK, 1.5 * u); ell(c, 0, -21 * s, 3 * s, 3 * s, '#2b2b2b'); c.restore(); }
      c.strokeStyle = '#3a2a20'; c.lineWidth = 3 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(-34 * s, -34 * s); c.quadraticCurveTo(-46 * s, -32 * s, -54 * s, -26 * s); c.stroke();
      circ(c, -27 * s, -36 * s, 2.4 * s, INK);
      if (a.letter) { c.save(); c.translate(-50 * s, -24 * s); rr(c, -10 * s, -2 * s, 22 * s, 12 * s, 3 * s, '#f6ecd6', INK, 1.5 * u); c.restore(); }
      c.restore();
    },
    throne(c, a, t, u) { const s = (a.s || 1) * u; c.save(); c.translate(a.x, a.y); rr(c, -50 * s, -190 * s, 100 * s, 150 * s, 24 * s, '#d4a845', INK, 3 * u); rr(c, -38 * s, -176 * s, 76 * s, 120 * s, 18 * s, '#b03a3a', INK, 2 * u); rr(c, -62 * s, -64 * s, 124 * s, 26 * s, 8 * s, '#d4a845', INK, 3 * u); rr(c, -58 * s, -40 * s, 14 * s, 40 * s, 4 * s, '#b88a2e', INK, 2 * u); rr(c, 44 * s, -40 * s, 14 * s, 40 * s, 4 * s, '#b88a2e', INK, 2 * u); [-30, 0, 30].forEach((dx) => circ(c, dx * s, -196 * s, 8 * s, '#f2d06b', INK, 2 * u)); circ(c, 0, -150 * s, 9 * s, '#4fb0e0', INK, 1.5 * u); c.restore(); },
    scroll(c, a, t, u) { const s = (a.s || 1) * u, b = Math.sin(t * 2) * 4 * s; c.save(); c.translate(a.x, a.y - 30 * s + b); if (a.glow) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 90 * s); g.addColorStop(0, 'rgba(255,240,170,.8)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.fillRect(-90 * s, -90 * s, 180 * s, 180 * s); } rr(c, -40 * s, -26 * s, 80 * s, 52 * s, 4 * s, '#f6ecd6', INK, 2.5 * u); ell(c, -40 * s, 0, 8 * s, 28 * s, '#e3d3b0', INK, 2 * u); ell(c, 40 * s, 0, 8 * s, 28 * s, '#e3d3b0', INK, 2 * u); circ(c, 0, 14 * s, 8 * s, '#b03a3a', INK, 1.5 * u); c.strokeStyle = '#a89470'; c.lineWidth = 2 * u; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-26 * s, -14 * s + k * 9 * s); c.lineTo(26 * s, -14 * s + k * 9 * s); c.stroke(); } c.restore(); },
    trench(c, a, t, u) { // الأخدود: شقّ طويل في الأرض تتقد فيه النار (دون تصوير أحد فيه)
      const s = (a.s || 1) * u, big = a.big || 1; ell(c, a.x, a.y, 330 * s, 44 * s, '#3a2418', INK, 3 * u); ell(c, a.x, a.y - 6 * s, 305 * s, 28 * s, '#1e120c');
      if (a.fire) { for (let i = 0; i < 13; i++) { const x = a.x + (i - 6) * 44 * s, f = Math.sin(t * 11 + i * 1.7) * 6 * s, h = (34 + (i % 3) * 12) * s * big; blob(c, [[x - 18 * s, a.y - 4 * s], [x - 8 * s, a.y - h * 0.55 + f], [x, a.y - h - f], [x + 9 * s, a.y - h * 0.55 + f], [x + 18 * s, a.y - 4 * s]], '#ff6a2b', INK, 1.5 * u); blob(c, [[x - 8 * s, a.y - 4 * s], [x, a.y - h * 0.55 - f], [x + 8 * s, a.y - 4 * s]], '#ffd34d'); } const g = c.createRadialGradient(a.x, a.y - 40 * s, 0, a.x, a.y - 40 * s, 360 * s); g.addColorStop(0, 'rgba(255,140,60,.35)'); g.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = g; c.fillRect(a.x - 360 * s, a.y - 400 * s, 720 * s, 440 * s); }
    },
    dam(c, a, t, u) { // سد مأرب بين تلّين، ينكسر عند السيل
      const s = (a.s || 1) * u, w = 280 * s, h = 90 * s; c.save(); c.translate(a.x, a.y);
      blob(c, [[-w * 1.3, 0], [-w * 0.9, -h * 1.6], [-w * 0.45, -h * 1.1], [-w * 0.42, 0]], '#a6886e', INK, 3 * u); blob(c, [[w * 1.3, 0], [w * 0.9, -h * 1.7], [w * 0.45, -h * 1.1], [w * 0.42, 0]], '#a6886e', INK, 3 * u);
      if (!a.broken) { c.fillStyle = '#5bb5e8'; c.fillRect(-w * 0.44, -h * 1.05, w * 0.88, 14 * s); }
      for (let r = 0; r < 4; r++) for (let q = 0; q < 8; q++) { const bw = w * 0.88 / 8, xx = -w * 0.44 + q * bw, yy = -(r + 1) * h / 4; if (a.broken && q >= 3 && q <= 4 + (r > 1 ? 1 : 0)) continue; rr(c, xx + 1.5 * u, yy + 1.5 * u, bw - 3 * u, h / 4 - 3 * u, 3 * u, '#c9a77c', '#6e5038', 1.2 * u); }
      if (a.broken) { c.fillStyle = '#4aa3dc'; c.beginPath(); c.moveTo(-w * 0.1, -h); c.lineTo(w * 0.18, -h); c.lineTo(w * 0.34, 0); c.lineTo(-w * 0.26, 0); c.fill(); }
      c.restore();
    },
    shrub(c, a, t, u) { // شجر الخمط والأثل والسدر: شجيرات شائكة قليلة الثمر
      const s = (a.s || 1) * u; c.save(); c.translate(a.x, a.y); c.strokeStyle = '#6b5a3e'; c.lineWidth = 5 * s; c.lineCap = 'round';
      for (let k = 0; k < 6; k++) { const an = -Math.PI / 2 + (k - 2.5) * 0.35; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(an) * 70 * s, Math.sin(an) * 70 * s); c.stroke(); for (let j = 1; j < 4; j++) { const px = Math.cos(an) * 20 * j * s, py = Math.sin(an) * 20 * j * s; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 8 * s, py - 6 * s); c.stroke(); c.lineWidth = 5 * s; } }
      [[-30, -50], [26, -56], [0, -70], [-12, -34], [18, -30]].forEach(([x, y]) => ell(c, x * s, y * s, 14 * s, 8 * s, a.col || '#8a9a6a', INK, 1.5 * u));
      if (a.berry) circ(c, 10 * s, -62 * s, 5 * s, '#b4561f', INK, 1 * u);
      c.restore();
    },
    sunW(c, a, t, u) { // الشمس تُكوَّر: ينطفئ ضوؤها ويلتف حولها شريط داكن
      const k = a.k || 0, r = (a.r || 60) * u * (1 - 0.25 * k), col = mixC('#ffd34d', '#3a1a12', k);
      c.save(); c.translate(a.x, a.y);
      const g = c.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 3.2); g.addColorStop(0, `rgba(255,170,60,${0.55 * (1 - k)})`); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.fillRect(-r * 3.2, -r * 3.2, r * 6.4, r * 6.4);
      circ(c, 0, 0, r, col, INK, 3 * u);
      c.rotate(t * 1.6); c.strokeStyle = `rgba(20,10,12,${0.35 + 0.6 * k})`; c.lineWidth = r * 0.28 * (0.3 + k); c.lineCap = 'round';
      for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, 0, r * (1.05 + i * 0.12), r * (0.35 + 0.25 * k), i * 1.05, 0.2, Math.PI * (0.6 + k)); c.stroke(); }
      c.restore();
    },
    flower(c, a, t, u) { // رمز الموءودة: زهرة صغيرة يحيط بها نور (لا يُرسم إنسان)
      const s = (a.s || 1) * u, b = Math.sin(t * 1.5) * 3 * s; c.save(); c.translate(a.x, a.y);
      const g = c.createRadialGradient(0, -60 * s, 0, 0, -60 * s, 150 * s); g.addColorStop(0, 'rgba(255,245,200,.7)'); g.addColorStop(1, 'rgba(255,245,200,0)'); c.fillStyle = g; c.fillRect(-150 * s, -210 * s, 300 * s, 300 * s);
      c.strokeStyle = '#4f9a3e'; c.lineWidth = 5 * s; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(6 * s, -40 * s, b, -80 * s); c.stroke(); ell(c, 14 * s, -36 * s, 14 * s, 6 * s, '#5aa84a', INK, 1.5 * u, -0.5);
      for (let k = 0; k < 6; k++) { const an = k / 6 * 6.28 + t * 0.3; ell(c, b + Math.cos(an) * 14 * s, -80 * s + Math.sin(an) * 14 * s, 12 * s, 7 * s, '#f7f2ff', INK, 1.5 * u, an); }
      circ(c, b, -80 * s, 7 * s, '#ffd34d', INK, 1.5 * u); c.restore();
    },
    beasts(c, a, t, u) { // الوحوش محشورة: ظلال حيوانات متقاربة
      const R = rnd(21), L = [['elephant', 0.55], ['camel', 0.6], ['cow', 0.55], ['dog', 0.8], ['cow', 0.5], ['camel', 0.55], ['elephant', 0.5], ['dog', 0.7], ['cow', 0.6]];
      L.forEach(([k, sc], i) => { const x = a.x + (i - 4) * 70 * u + (R() - 0.5) * 30 * u, y = a.y + (i % 3) * 16 * u; A[k](c, { x, y, s: sc, col: ['#3a2c30', '#4a383a', '#2e2428'][i % 3], flip: i % 2 === 0, walk: true, ph: i }, t, u); });
    },
    scale(c, a, t, u) { // ميزان رمزي: كفّتان تميلان حسب الثِّقل (tilt سالب: الكفة اليمنى أثقل)
      const s = (a.s || 1) * u, tl = (a.tilt || 0) * 0.32 + Math.sin(t * 1.4) * 0.015; c.save(); c.translate(a.x, a.y);
      if (a.glow) { const g = c.createRadialGradient(0, -170 * s, 0, 0, -170 * s, 220 * s); g.addColorStop(0, 'rgba(255,236,160,.55)'); g.addColorStop(1, 'rgba(255,236,160,0)'); c.fillStyle = g; c.fillRect(-230 * s, -400 * s, 460 * s, 420 * s); }
      rr(c, -60 * s, -14 * s, 120 * s, 14 * s, 5 * s, '#b88a2e', INK, 2.5 * u); rr(c, -8 * s, -250 * s, 16 * s, 240 * s, 5 * s, '#d4a845', INK, 2.5 * u); circ(c, 0, -258 * s, 14 * s, '#f2d06b', INK, 2.5 * u);
      c.save(); c.translate(0, -240 * s); c.rotate(tl); rr(c, -170 * s, -7 * s, 340 * s, 14 * s, 6 * s, '#d4a845', INK, 2.5 * u);
      for (const sd of [-1, 1]) { const px = sd * 160 * s; c.save(); c.translate(px, 0); c.rotate(-tl); c.strokeStyle = INK; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(0, 0); c.lineTo(-50 * s, 110 * s); c.moveTo(0, 0); c.lineTo(50 * s, 110 * s); c.stroke(); c.beginPath(); c.moveTo(-62 * s, 110 * s); c.quadraticCurveTo(0, 150 * s, 62 * s, 110 * s); c.closePath(); c.fillStyle = '#e8c04a'; c.fill(); c.stroke();
        const load = sd === 1 ? a.right : a.left; if (load) for (let k = 0; k < load; k++) circ(c, (k - (load - 1) / 2) * 20 * s, 104 * s - (k % 2) * 10 * s, 11 * s, sd === 1 ? '#7fd0a0' : '#c46a5a', INK, 1.5 * u); c.restore(); }
      c.restore(); c.restore();
    },
    abyss(c, a, t, u) { // هاوية: حفرة سحيقة مظلمة
      const s = (a.s || 1) * u, k = a.k == null ? 1 : a.k; if (k <= 0.01) return; c.save(); c.translate(a.x, a.y);
      ell(c, 0, 0, 330 * s * k, 70 * s * k, '#3a1a12', INK, 3 * u); for (let i = 1; i < 6; i++) ell(c, 0, 4 * s * i * k, (330 - i * 52) * s * k, (70 - i * 11) * s * k, mixC('#3a1a12', '#000000', i / 5));
      if (a.fire) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 300 * s); g.addColorStop(0, `rgba(255,110,40,${0.55 + 0.15 * Math.sin(t * 6)})`); g.addColorStop(1, 'rgba(255,110,40,0)'); c.fillStyle = g; c.fillRect(-320 * s, -260 * s, 640 * s, 340 * s); for (let i = 0; i < 9; i++) { const x = (i - 4) * 50 * s, f = Math.sin(t * 10 + i * 1.9) * 8 * s, h = (60 + (i % 3) * 22) * s; blob(c, [[x - 20 * s, 10 * s], [x - 8 * s, -h * 0.55 + f], [x, -h - f], [x + 9 * s, -h * 0.55 + f], [x + 20 * s, 10 * s]], '#ff5a22', INK, 1.5 * u); blob(c, [[x - 8 * s, 10 * s], [x, -h * 0.5 - f], [x + 8 * s, 10 * s]], '#ffd34d'); } }
      c.restore();
    },
    pool(c, a, t, u) { ell(c, a.x, a.y, 260 * u, 44 * u, '#3a2e26', INK, 3 * u); ell(c, a.x, a.y - 6 * u, 200 * u, 22 * u, '#5a4636'); },
    kaaba(c, a, t, u) { const s = (a.s || 1) * u; rr(c, a.x - 46 * s, a.y - 90 * s, 92 * s, 90 * s, 2 * s, '#151515', INK, 3 * u); rr(c, a.x - 46 * s, a.y - 72 * s, 92 * s, 10 * s, 0, '#d4a845'); },
    well(c, a, t, u) { const s = (a.s || 1) * u; rr(c, a.x - 50 * s, a.y - 46 * s, 100 * s, 46 * s, 8 * s, '#a49686', INK, 3 * u); rr(c, a.x - 56 * s, a.y - 54 * s, 112 * s, 12 * s, 6 * s, '#8a7c6c', INK, 2 * u); c.strokeStyle = '#6b4a2c'; c.lineWidth = 6 * s; c.beginPath(); c.moveTo(a.x - 40 * s, a.y - 50 * s); c.lineTo(a.x - 40 * s, a.y - 110 * s); c.lineTo(a.x + 40 * s, a.y - 110 * s); c.lineTo(a.x + 40 * s, a.y - 50 * s); c.stroke(); },
    plow(c, a, t, u) { const s = (a.s || 1) * u; c.strokeStyle = '#7a5232'; c.lineWidth = 7 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(a.x - 50 * s, a.y - 50 * s); c.lineTo(a.x + 30 * s, a.y - 6 * s); c.lineTo(a.x + 50 * s, a.y); c.stroke(); },
    treasure(c, a, t, u) { const s = (a.s || 1) * u, sink = a.sink || 0; for (let i = 0; i < (a.n || 3); i++) { const x = a.x + (i - 1) * 70 * s, y = a.y + sink * 120 * s; c.save(); c.beginPath(); c.rect(x - 60 * s, a.y - 200 * s, 120 * s, 200 * s); c.clip(); rr(c, x - 32 * s, y - 44 * s, 64 * s, 44 * s, 6 * s, '#8a4b22', INK, 3 * u); for (let k = 0; k < 6; k++) circ(c, x + (k - 2.5) * 9 * s, y - 48 * s - (k % 2) * 6 * s, 7 * s, '#f2c94c', INK, 1.5 * u); rr(c, x - 32 * s, y - 30 * s, 64 * s, 6 * s, 0, '#d9a441'); c.restore(); } },
    gourd(c, a, t, u) { const s = (a.s || 1) * u, g = a.grow == null ? 1 : a.grow; if (g <= 0) return; c.save(); c.translate(a.x, a.y); c.scale(g, g); c.strokeStyle = '#3f8a3a'; c.lineWidth = 6 * s; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(30 * s, -60 * s, 0, -110 * s); c.stroke(); [[-40, -60, 0.4], [40, -80, -0.4], [-30, -110, 0.2], [30, -130, -0.3]].forEach(([x, y, r]) => ell(c, x * s, y * s, 40 * s, 26 * s, '#58b04a', INK, 2.5 * u, r)); ell(c, 20 * s, -30 * s, 22 * s, 16 * s, '#f2b94a', INK, 2 * u); c.restore(); },
    label(c, a, t, u) { const fs = (a.fs || 40) * u; c.font = `${fs}px AmiriQ, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(a.text).width + 40 * u; rr(c, a.x - w / 2, a.y - fs * 0.75, w, fs * 1.5, fs * 0.5, 'rgba(255,255,255,.9)', INK, 3 * u); c.fillStyle = INK; c.fillText(a.text, a.x, a.y + 2 * u); },
  };

  /* ———— التأثيرات ———— */
  const FX = {
    rain(c, W, H, t, u, k) { c.strokeStyle = 'rgba(120,170,230,.8)'; c.lineWidth = 3 * u; const R = rnd(1); c.beginPath(); for (let i = 0; i < 90 * k; i++) { const x = R() * W, sp = 0.8 + R(); const y = ((R() * H + t * H * sp) % H); c.moveTo(x, y); c.lineTo(x - 6 * u, y + 22 * u); } c.stroke(); },
    hail(c, W, H, t, u, k) { const R = rnd(2); for (let i = 0; i < 50 * k; i++) { const x = R() * W, y = ((R() * H + t * H * 1.4) % H); circ(c, x, y, 5 * u, '#e7f4ff', INK, 1.5 * u); } },
    lightning(c, W, H, t, u, k, ev) { const f = (t * 1.3) % 1; if (f < 0.12) { c.fillStyle = `rgba(255,255,230,${0.5 * (1 - f / 0.12)})`; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff6a8'; c.lineWidth = 7 * u; c.lineJoin = 'round'; c.beginPath(); let x = W * (0.3 + ((Math.floor(t * 1.3) * 0.37) % 0.4)), y = H * 0.05; c.moveTo(x, y); for (let i = 0; i < 6; i++) { x += (i % 2 ? 1 : -1) * 30 * u; y += H * 0.08; c.lineTo(x, y); } c.stroke(); } },
    glow(c, W, H, t, u, k, ev) { const x = (ev.x != null ? ev.x : 0.5) * W, y = (ev.y != null ? ev.y : 0.45) * H, r = W * 0.6; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,240,180,${0.65 * k})`); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.save(); c.globalAlpha = 0.25 * k; c.translate(x, y); c.rotate(t * 0.15); c.fillStyle = '#fff5c8'; for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(r, -18 * u); c.lineTo(r, 18 * u); c.fill(); } c.restore(); },
    dark(c, W, H, t, u, k) { c.fillStyle = `rgba(10,8,20,${0.6 * k})`; c.fillRect(0, 0, W, H); },
    dust(c, W, H, t, u, k, ev) { const R = rnd(6); for (let i = 0; i < 40; i++) { const x = (ev.x || 0.5) * W + (R() - 0.5) * W * 0.8 + Math.sin(t + i) * 20 * u, y = (ev.y || 0.7) * H + (R() - 0.5) * 140 * u; circ(c, x, y, (20 + R() * 40) * u, `rgba(${ev.col || '120,96,80'},${0.25 * k})`); } },
    quake(c, W, H, t, u, k) { /* يُطبَّق كاهتزاز في draw */ },
    sparkle(c, W, H, t, u, k, ev) { const x = (ev.x || 0.5) * W, y = (ev.y || 0.6) * H; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28 + t, r = (40 + ((t * 60 + i * 13) % 90)) * u; c.save(); c.translate(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7); c.rotate(t * 2 + i); c.fillStyle = `rgba(255,236,140,${k})`; c.beginPath(); for (let j = 0; j < 8; j++) { const rr2 = j % 2 ? 3 * u : 10 * u, aa = j * Math.PI / 4; c.lineTo(Math.cos(aa) * rr2, Math.sin(aa) * rr2); } c.fill(); c.restore(); } },
    questions(c, W, H, t, u, k, ev) { c.font = `${44 * u}px AmiriQ, serif`; c.textAlign = 'center'; for (let i = 0; i < 4; i++) { const x = (ev.x || 0.35) * W + (i - 1.5) * 50 * u, y = (ev.y || 0.62) * H - ((t * 40 + i * 25) % 60) * u; c.globalAlpha = k * (0.5 + 0.5 * Math.sin(t * 3 + i)); c.fillStyle = '#ffffff'; c.strokeStyle = INK; c.lineWidth = 6 * u; c.strokeText('؟', x, y); c.fillText('؟', x, y); } c.globalAlpha = 1; },
    zzz(c, W, H, t, u, k, ev) { c.font = `${34 * u}px Plex, sans-serif`; c.textAlign = 'center'; for (let i = 0; i < 3; i++) { const p = ((t * 0.5 + i / 3) % 1); c.globalAlpha = k * (1 - p); c.fillStyle = '#fff'; c.fillText('z', (ev.x || 0.5) * W + p * 60 * u + i * 6 * u, (ev.y || 0.6) * H - p * 90 * u); } c.globalAlpha = 1; },
    years(c, W, H, t, u, k) { // الشمس والقمر يتعاقبان بسرعة: مرور السنين
      const a = t * 2.2, cx = W / 2, cy = H * 0.62, r = W * 0.42; const sx = cx + Math.cos(a) * r, sy = cy + Math.sin(a) * r * 0.5, mx = cx - Math.cos(a) * r, my = cy - Math.sin(a) * r * 0.5;
      c.globalAlpha = k; circ(c, sx, sy, 22 * u, '#ffd34d', INK, 2 * u); circ(c, mx, my, 18 * u, '#f6e7a8', INK, 2 * u); c.globalAlpha = 1;
    },
    stones(c, W, H, t, u, k, ev) { const R = rnd(8); for (let i = 0; i < 30; i++) { const x = (0.05 + R() * 0.5) * W, y = H * (0.42 + ((R() + t * 0.5) % 1) * 0.42); circ(c, x, y, 6 * u, '#7a5a3c', INK, 1.5 * u); } },
    cross(c, W, H, t, u, k, ev) { const x = ev.x * W, y = ev.y * H, r = 34 * u; c.globalAlpha = k; c.strokeStyle = '#e53935'; c.lineWidth = 9 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); c.globalAlpha = 1; },
    flood(c, W, H, t, u, k, ev) { // سيل يجتاح من جهة السد
      const age = clamp(k), lvl = H * (0.78 + 0.1 * (1 - age)); c.fillStyle = `rgba(74,150,210,${0.75 * k})`; c.beginPath(); c.moveTo(0, H); c.lineTo(0, lvl); for (let i = 0; i <= 30; i++) c.lineTo(i / 30 * W, lvl + Math.sin(i * 0.9 + t * 6) * 10 * u); c.lineTo(W, H); c.fill();
      c.strokeStyle = `rgba(230,245,255,${0.8 * k})`; c.lineWidth = 4 * u; for (let r = 0; r < 3; r++) { c.beginPath(); for (let i = 0; i <= 30; i++) { const x = i / 30 * W, y = lvl + 20 * u + r * 30 * u + Math.sin(i * 1.3 + t * 8 + r) * 6 * u; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    },
    starfall(c, W, H, t, u, k) { const R = rnd(31); c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x0 = R() * W * 1.2, sp = 0.4 + R() * 0.6, p = ((t * sp + R()) % 1), x = x0 - p * W * 0.25, y = p * H * 0.75; c.strokeStyle = `rgba(255,240,200,${k * (1 - p)})`; c.lineWidth = 3 * u; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26 * u, y - 70 * u); c.stroke(); circ(c, x, y, 4 * u, `rgba(255,250,220,${k})`); } },
    crack(c, W, H, t, u, k, ev) { // السماء تنفطر/تنشق: شقوق مضيئة تتسع
      const R = rnd(41), g = clamp(k * 1.2); c.strokeStyle = `rgba(255,200,120,${0.9 * k})`; c.lineCap = 'round'; c.lineJoin = 'round';
      for (let b = 0; b < 4; b++) { let x = W * (0.2 + b * 0.2), y = 0; c.lineWidth = (6 - b) * u; c.beginPath(); c.moveTo(x, y); const n = Math.floor(8 * g); for (let i = 0; i < n; i++) { x += (R() - 0.5) * 90 * u; y += H * 0.055; c.lineTo(x, y); } c.stroke(); }
      const gg = c.createLinearGradient(0, 0, 0, H * 0.55); gg.addColorStop(0, `rgba(255,180,90,${0.22 * k})`); gg.addColorStop(1, 'rgba(255,180,90,0)'); c.fillStyle = gg; c.fillRect(0, 0, W, H * 0.55);
    },
    peel(c, W, H, t, u, k) { // السماء تُكشط: تُطوى من أعلاها كالغطاء فيظهر ما وراءها
      const h = H * 0.62 * clamp(k * 1.1); c.fillStyle = '#06040c'; c.fillRect(0, 0, W, h); const R = rnd(4); c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const y = R() * h, x = R() * W; c.globalAlpha = 0.6 * k; c.fillRect(x, y, 2 * u, 2 * u); } c.globalAlpha = 1;
      const g = c.createLinearGradient(0, h - 30 * u, 0, h + 30 * u); g.addColorStop(0, '#8fb6e8'); g.addColorStop(0.5, '#d8ecff'); g.addColorStop(1, '#6a8fc4'); c.fillStyle = g; c.beginPath(); c.ellipse(W / 2, h, W * 0.62, 30 * u, 0, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 2 * u; c.stroke();
    },
    scrolls(c, W, H, t, u, k) { const R = rnd(51); for (let i = 0; i < 22; i++) { const x = (R() * 1.2 - 0.1) * W + Math.sin(t * 1.3 + i) * 40 * u, y = H * (0.15 + ((R() + t * (0.06 + R() * 0.06)) % 1) * 0.7), r = t * (1 + R()) + i; c.save(); c.globalAlpha = k; c.translate(x, y); c.rotate(r); rr(c, -16 * u, -11 * u, 32 * u, 22 * u, 3 * u, '#f3e6c8', INK, 1.5 * u); c.strokeStyle = '#a89470'; c.lineWidth = 1.2 * u; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(-10 * u, -5 * u + j * 5 * u); c.lineTo(10 * u, -5 * u + j * 5 * u); c.stroke(); } c.restore(); } },
    moths(c, W, H, t, u, k) { const R = rnd(61); for (let i = 0; i < 40; i++) { const x = R() * W + Math.sin(t * 2 + i) * 30 * u, y = H * (0.3 + R() * 0.55) + Math.cos(t * 1.7 + i) * 20 * u, f = Math.abs(Math.sin(t * 12 + i)); c.globalAlpha = k * 0.9; const col = ['#f3e6c8', '#e8c87a', '#cfd6e8'][i % 3]; ell(c, x - 6 * u * f, y, 6 * u * f + 1, 8 * u, col); ell(c, x + 6 * u * f, y, 6 * u * f + 1, 8 * u, col); } c.globalAlpha = 1; },
    wool(c, W, H, t, u, k) { const R = rnd(71); for (let i = 0; i < 26; i++) { const x = R() * W + Math.sin(t + i) * 25 * u, y = H * (0.85 - ((R() + t * 0.05) % 1) * 0.6), r = (14 + R() * 18) * u; c.globalAlpha = k * 0.85; circ(c, x, y, r, ['#e85a5a', '#f2b94a', '#8a6fd1', '#e8e2d6', '#5ab0e8'][i % 5]); circ(c, x + r * 0.6, y + r * 0.2, r * 0.7, ['#e85a5a', '#f2b94a', '#8a6fd1', '#e8e2d6', '#5ab0e8'][i % 5]); } c.globalAlpha = 1; },
    waves(c, W, H, t, u, k) { c.lineWidth = 4 * u; for (let i = 0; i < 6; i++) { const p = ((t * 0.5 + i / 6) % 1), r = p * W * 0.9; c.strokeStyle = `rgba(255,236,180,${k * (1 - p) * 0.8})`; c.beginPath(); c.arc(W / 2, H * 0.2, r, 0, Math.PI); c.stroke(); } },
    wind(c, W, H, t, u, k) { c.strokeStyle = `rgba(255,255,255,${0.6 * k})`; c.lineWidth = 3 * u; for (let i = 0; i < 8; i++) { const y = H * (0.45 + i * 0.05), x = ((t * 500 * u + i * 170 * u) % (W * 1.4)) - W * 0.2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 60 * u, y - 14 * u, x + 120 * u, y); c.stroke(); } },
  };

  /* ———— تقييم الخط الزمني ———— */
  // events: [{t, type, ...}] مرتبة زمنياً. الحالة: خلفية، ووقت اليوم، وعناصر بخصائصها (مع الانتقالات)، وتأثيرات نشطة
  function stateAt(ev, t) {
    const S = { bg: 'desert', bgPrev: null, bgT: -9, tod: 'day', todPrev: 'day', todT: -9, actors: {}, fx: [], quake: 0, labels: [] };
    for (const e of ev) {
      if (e.t > t) break;
      const age = t - e.t;
      if (e.type === 'bg') { if (S.bg !== e.bg) { S.bgPrev = S.bg; S.bgT = e.t; } S.bg = e.bg; if (e.tod) { if (S.tod !== e.tod) { S.todPrev = S.tod; S.todT = e.t; } S.tod = e.tod; } S.actors = e.keep ? S.actors : Object.fromEntries(Object.entries(S.actors).filter(([, a]) => a.keep)); }
      else if (e.type === 'tod') { if (S.tod !== e.tod) { S.todPrev = S.tod; S.todT = e.t; } S.tod = e.tod; }
      else if (e.type === 'add') S.actors[e.id] = Object.assign({ kind: e.kind, born: e.t, fx: e.x, fy: e.y }, e.o || {});
      else if (e.type === 'move') { const a = S.actors[e.id]; if (a) { const p = ease(clamp(age / (e.dur || 2))); a.fx = mix(a.fx, e.x, p); if (e.y != null) a.fy = mix(a.fy, e.y, p); if (p < 1 && e.walk !== false) a.moving = true; else a.moving = false; } }
      else if (e.type === 'set') { const a = S.actors[e.id]; if (a) { if (typeof e.v === 'number' && typeof a[e.k] === 'number' && e.dur) a[e.k] = mix(a[e.k], e.v, ease(clamp(age / e.dur))); else a[e.k] = e.v; } }
      else if (e.type === 'del') { const a = S.actors[e.id]; if (a) { a.dying = clamp(age / 0.8); if (a.dying >= 1) delete S.actors[e.id]; } }
      else if (e.type === 'fx') { const k = Math.min(clamp(age / 0.5), 1 - clamp((age - (e.dur || 3)) / 0.6)); if (k > 0) S.fx.push(Object.assign({ k }, e)); if (e.name === 'quake' && k > 0) S.quake = Math.max(S.quake, k); }
      else if (e.type === 'label') { const k = Math.min(clamp(age / 0.4), 1 - clamp((age - (e.dur || 3)) / 0.5)); if (k > 0) S.labels.push({ text: e.text, k, x: e.x, y: e.y }); }
    }
    return S;
  }
  function drawState(c, W, H, t, S) {
    const u0 = Math.min(W, H) / 720, land = W > H, gy = H * 0.8, u = u0 * (land ? 1 : 1.35), ua = u0 * (land ? 1.15 : 1.8); // ua: مقياس العناصر (أكبر في الطولي)
    c.save();
    if (S.quake) c.translate(Math.sin(t * 40) * 8 * u * S.quake, Math.cos(t * 33) * 5 * u * S.quake);
    // السماء (مع انتقال وقت اليوم) ثم الأرض (مع انتقال الخلفية)
    const pT = clamp((t - S.todT) / 1.2);
    BG.sky(c, W, H, t, { tod: S.todPrev }); if (pT < 1) { c.save(); c.globalAlpha = pT; BG.sky(c, W, H, t, { tod: S.tod }); c.restore(); } else BG.sky(c, W, H, t, { tod: S.tod });
    if (S.tod === 'day' || S.tod === 'sea') BG.clouds(c, W, H, t, u);
    const pB = clamp((t - S.bgT) / 1.1), drawBg = (b) => { const f = BG[b]; if (f) f(c, W, H, t, u, gy); };
    if (S.bgPrev && pB < 1) { drawBg(S.bgPrev); c.save(); c.globalAlpha = pB; drawBg(S.bg); c.restore(); } else drawBg(S.bg);
    // العناصر: الأبعد أولاً (حسب الارتفاع)
    const list = Object.entries(S.actors).sort((a, b) => (a[1].z || a[1].fy) - (b[1].z || b[1].fy));
    for (const [, a] of list) {
      const f = A[a.kind]; if (!f) continue;
      const pop = ease(clamp((t - a.born) / 0.5)), alpha = (a.dying ? 1 - a.dying : 1) * (a.alpha == null ? 1 : a.alpha);
      if (alpha <= 0) continue;
      const o = Object.assign({}, a, { x: a.fx * W, y: a.fy * H });
      if (a.kind === 'person' || a.kind === 'crowd') o.pose = a.moving ? 'walk' : a.pose;
      if (a.kind === 'camel' || a.kind === 'elephant') o.walk = a.moving || a.walk;
      if (a.kind === 'ironWall') { o.w = a.w * W; o.h = a.h * H; }
      if (a.kind === 'pour') o.h = a.h * H;
      c.save(); c.globalAlpha = alpha; c.translate(o.x, o.y); const sc = 0.6 + 0.4 * pop + Math.sin(pop * Math.PI) * 0.12; c.scale(sc, sc); c.translate(-o.x, -o.y);
      f(c, o, t, ua); c.restore();
    }
    for (const e of S.fx) { const f = FX[e.name]; if (f) { c.save(); f(c, W, H, t, u, e.k, e); c.restore(); } }
    for (const L of S.labels) { c.save(); c.globalAlpha = L.k; A.label(c, { x: (L.x || 0.5) * W, y: (L.y || 0.48) * H, text: L.text }, t, u); c.restore(); }
    c.restore();
  }

  /* ———— القصص: سيناريو مرتبط بأرقام الآيات وكلماتها ————
     كل خطوة: [الآية، جذر كلمة أو null (بداية الآية)، الحدث]. الأحداث:
       ['bg', خلفية، وقت اليوم]، ['tod', وقت]، ['add', id، نوع، x، y، خصائص]، ['move', id، x، y، مدة]، ['set', id، خاصية، قيمة، مدة]، ['del', id]،
       ['fx', اسم، مدة، خصائص]، ['label', نص، مدة، x، y]
     الأنبياء والملائكة لا يظهرون؛ يُكتفى بأثر أمرهم (ضوء، صوت، نتيجة). */
  const G = 0.8; // خط الأرض للوضع الطولي (يُعدَّل في الأفقي)
  const STORIES = [
    { id: 'baqara', name: 'بقرة بني إسرائيل', s: 2, a1: 67, a2: 73, beats: [
      [67, null, ['bg', 'village', 'day']], [67, null, ['add', 'crowd', 'crowd', 0.3, G + 0.06, { n: 5, s: 0.9 }]],
      [67, 'يامركم', ['fx', 'glow', 2.5, { x: 0.3, y: 0.55 }]], [67, 'بقره', ['add', 'cow', 'cow', 0.72, G + 0.07, { col: '#b98c5e' }]],
      [67, 'اتتخذنا', ['fx', 'questions', 3, { x: 0.3, y: 0.62 }]], [67, 'اتتخذنا', ['set', 'crowd', 'pose', 'argue']],
      [68, 'ادع', ['fx', 'questions', 3, { x: 0.3, y: 0.62 }]], [68, 'فارض', ['add', 'old', 'cow', 0.52, G + 0.03, { col: '#9a8f80', s: 0.8 }]], [68, 'فارض', ['fx', 'cross', 2.5, { x: 0.52, y: G - 0.05 }]],
      [68, 'بكر', ['add', 'calf', 'cow', 0.9, G + 0.08, { col: '#d8b48a', s: 0.55 }]], [68, 'بكر', ['fx', 'cross', 2.5, { x: 0.52, y: G - 0.05 }]], [68, 'عوان', ['fx', 'cross', 2.5, { x: 0.9, y: G - 0.01 }]], [68, 'عوان', ['set', 'cow', 'glow', true]],
      [69, null, ['del', 'old']], [69, null, ['del', 'calf']], [69, null, ['set', 'cow', 'glow', false]], [69, 'لونها', ['fx', 'questions', 2.5, { x: 0.3, y: 0.62 }]],
      [69, 'صفراء', ['set', 'cow', 'col', '#f5c518']], [69, 'فاقع', ['fx', 'sparkle', 3, { x: 0.72, y: G - 0.02 }]], [69, 'تسر', ['set', 'crowd', 'pose', 'stand']],
      [70, 'تشابه', ['add', 'c2', 'cow', 0.55, G + 0.02, { col: '#e9b93a', s: 0.85 }]], [70, 'تشابه', ['add', 'c3', 'cow', 0.9, G + 0.03, { col: '#e3b445', s: 0.85, flip: true }]], [70, 'تشابه', ['fx', 'questions', 2.5, { x: 0.3, y: 0.62 }]],
      [71, null, ['del', 'c2']], [71, null, ['del', 'c3']], [71, 'ذلول', ['add', 'plow', 'plow', 0.88, G + 0.07]], [71, 'ذلول', ['fx', 'cross', 2.2, { x: 0.88, y: G + 0.02 }]],
      [71, 'تسقي', ['del', 'plow']], [71, 'تسقي', ['add', 'well', 'well', 0.9, G + 0.07]], [71, 'تسقي', ['fx', 'cross', 2.2, { x: 0.9, y: G - 0.01 }]],
      [71, 'مسلمه', ['del', 'well']], [71, 'شيه', ['set', 'cow', 'glow', true]], [71, 'شيه', ['fx', 'sparkle', 2.5, { x: 0.72, y: G - 0.02 }]],
      [71, 'فذبحوها', ['fx', 'glow', 3, { x: 0.72, y: 0.7 }]], [71, 'فذبحوها', ['del', 'cow']],
      [72, null, ['tod', 'dusk']], [72, 'قتلتم', ['add', 'victim', 'person', 0.62, G + 0.08, { pose: 'sleep' }]], [72, 'فادار', ['set', 'crowd', 'pose', 'argue']], [72, 'فادار', ['fx', 'questions', 3, { x: 0.3, y: 0.62 }]],
      [73, 'اضربوه', ['fx', 'glow', 3, { x: 0.62, y: 0.75 }]], [73, 'يحي', ['set', 'victim', 'pose', 'stand']], [73, 'يحي', ['fx', 'sparkle', 3, { x: 0.62, y: 0.7 }]], [73, 'اياته', ['set', 'crowd', 'pose', 'raise']],
    ] },
    { id: 'jannatayn', name: 'صاحب الجنتين', s: 18, a1: 32, a2: 44, beats: [
      [32, null, ['bg', 'garden', 'day']], [32, 'جنتين', ['add', 'g1', 'vine', 0.22, G + 0.02, { s: 0.85 }]], [32, 'جنتين', ['add', 'g2', 'vine', 0.78, G + 0.02, { s: 0.85 }]],
      [32, 'نخل', ['add', 'p1', 'palm', 0.05, G + 0.04, { s: 0.9 }]], [32, 'نخل', ['add', 'p2', 'palm', 0.95, G + 0.04, { s: 0.9, ph: 2 }]], [32, 'زرعا', ['add', 'crop', 'crop', 0.5, G + 0.06, { n: 7 }]],
      [33, 'اتت', ['set', 'g1', 'fruit', true]], [33, 'اتت', ['set', 'g2', 'fruit', true]], [33, 'نهرا', ['add', 'river', 'river', 0.5, G + 0.1]],
      [34, 'ثمر', ['fx', 'sparkle', 2, { x: 0.5, y: 0.62 }]], [34, 'لصاحبه', ['add', 'owner', 'person', 0.42, G + 0.1, { s: 1.05, pose: 'proud', rich: true }]], [34, 'لصاحبه', ['add', 'friend', 'person', 0.6, G + 0.1, { flip: true }]],
      [35, 'دخل', ['move', 'owner', 0.3, G + 0.1, 2.5]], [35, 'دخل', ['set', 'owner', 'pose', 'proud']],
      [37, 'صاحبه', ['set', 'friend', 'pose', 'point']], [38, null, ['set', 'friend', 'pose', 'raise']], [39, 'شاء', ['fx', 'glow', 2.5, { x: 0.6, y: 0.6 }]],
      [40, 'حسبانا', ['tod', 'dark']], [40, 'حسبانا', ['fx', 'lightning', 4]], [40, 'حسبانا', ['fx', 'hail', 4]], [40, 'صعيدا', ['set', 'crop', 'dead', true]],
      [41, 'غورا', ['set', 'river', 'dry', true]],
      [42, 'احيط', ['set', 'g1', 'dead', true]], [42, 'احيط', ['set', 'g2', 'dead', true]], [42, 'احيط', ['set', 'p1', 'dead', true]], [42, 'احيط', ['set', 'p2', 'dead', true]],
      [42, 'يقلب', ['set', 'owner', 'pose', 'regret']], [42, 'خاويه', ['set', 'g1', 'fall', 1, 1.5]], [42, 'خاويه', ['set', 'g2', 'fall', 1, 1.5]], [42, 'خاويه', ['fx', 'dust', 3, { y: 0.75 }]],
      [44, null, ['tod', 'dusk']], [44, 'الولايه', ['fx', 'glow', 4, { x: 0.5, y: 0.35 }]],
    ] },
    { id: 'kahf', name: 'أصحاب الكهف', s: 18, a1: 9, a2: 26, beats: [
      [9, null, ['bg', 'mountains', 'day']], [9, null, ['add', 'cave', 'cave', 0.5, G + 0.02, { keep: false }]], [9, 'الرقيم', ['add', 'tab', 'tablet', 0.78, G + 0.05]],
      [10, 'الفتيه', ['add', 'youth', 'crowd', 0.08, G + 0.08, { n: 4, s: 0.8 }]], [10, 'الفتيه', ['move', 'youth', 0.46, G + 0.04, 5]], [10, 'رحمه', ['fx', 'glow', 3, { x: 0.5, y: 0.6 }]],
      [11, 'فضربنا', ['bg', 'caveIn', 'day']], [11, 'فضربنا', ['add', 'sleepers', 'crowd', 0.42, G + 0.06, { n: 4, pose: 'sleep', s: 0.7 }]], [11, 'فضربنا', ['fx', 'zzz', 6, { x: 0.42, y: 0.68 }]], [11, 'سنين', ['fx', 'years', 5]],
      [17, 'الشمس', ['add', 'sun', 'sun', 0.82, 0.48, { r: 30 }]], [17, 'تزاور', ['move', 'sun', 0.95, 0.42, 3, { walk: false }]], [17, 'الكهف', ['fx', 'zzz', 4, { x: 0.42, y: 0.68 }]],
      [18, 'نقلبهم', ['set', 'sleepers', 'flip', true]], [18, 'كلبهم', ['add', 'dog', 'dog', 0.78, G + 0.08, { s: 1.1 }]], [18, 'رقود', ['fx', 'zzz', 4, { x: 0.42, y: 0.68 }]],
      [19, 'بعثناهم', ['set', 'sleepers', 'pose', 'sit']], [19, 'لبثتم', ['fx', 'questions', 3, { x: 0.42, y: 0.62 }]], [19, 'بورقكم', ['add', 'coins', 'coins', 0.55, G + 0.04]],
      [19, 'المدينه', ['bg', 'city', 'day']], [19, 'المدينه', ['add', 'walker', 'person', 0.05, G + 0.08, { s: 0.9 }]], [19, 'المدينه', ['move', 'walker', 0.5, G + 0.08, 6]],
      [21, 'اعثرنا', ['add', 'people', 'crowd', 0.75, G + 0.08, { n: 5, s: 0.85, flip: true }]], [21, 'بنيانا', ['bg', 'mountains', 'day']], [21, 'بنيانا', ['add', 'cave2', 'cave', 0.5, G + 0.02]], [21, 'مسجدا', ['add', 'bld', 'house', 0.8, G + 0.04, { s: 0.8 }]],
      [22, 'ثلاثه', ['label', '٣؟  ٥؟  ٧؟', 4]], [22, 'كلبهم', ['add', 'dog2', 'dog', 0.25, G + 0.08]],
      [25, 'لبثوا', ['bg', 'caveIn', 'night']], [25, 'لبثوا', ['fx', 'years', 6]], [25, 'ثلاث', ['label', '٣٠٠ + ٩ = ٣٠٩ سنين', 5]],
    ] },
    { id: 'qarnayn', name: 'ذو القرنين والسد', s: 18, a1: 83, a2: 98, beats: [
      [83, null, ['bg', 'desert', 'day']], [84, 'مكنا', ['add', 'caravan', 'camel', -0.1, G + 0.06, { s: 0.7, pack: true }]], [84, 'مكنا', ['move', 'caravan', 0.5, G + 0.06, 6]],
      [85, null, ['add', 'caravan2', 'camel', -0.2, G + 0.08, { s: 0.6, pack: true }]], [85, null, ['move', 'caravan2', 0.3, G + 0.08, 5]],
      [86, 'مغرب', ['bg', 'sunsetSpring', 'dusk']], [86, 'مغرب', ['add', 'pool', 'pool', 0.45, G + 0.06, { z: 0.85 }]], [86, 'مغرب', ['add', 'sun', 'sun', 0.45, 0.6, { r: 50, col: '#ff8a3d', z: 0.1 }]], [86, 'تغرب', ['move', 'sun', 0.45, G + 0.05, 5, { walk: false }]], [86, 'قوما', ['add', 'tribe', 'crowd', 0.82, G + 0.09, { n: 4, s: 0.8, flip: true }]],
      [89, null, ['bg', 'desert', 'dawn']], [90, 'مطلع', ['add', 'sun2', 'sun', 0.5, G, { r: 50 }]], [90, 'مطلع', ['move', 'sun2', 0.5, 0.5, 5, { walk: false }]], [90, 'قوم', ['add', 'tribe2', 'crowd', 0.5, G + 0.09, { n: 5, s: 0.8 }]], [90, 'سترا', ['fx', 'glow', 3, { x: 0.5, y: 0.5 }]],
      [93, 'السدين', ['bg', 'gap', 'day']], [93, 'قوما', ['add', 'folk', 'crowd', 0.5, G + 0.1, { n: 5, s: 0.75 }]], [93, 'يفقهون', ['fx', 'questions', 3, { x: 0.5, y: 0.68 }]],
      [94, 'ياجوج', ['fx', 'dust', 5, { x: 0.5, y: 0.45, col: '60,40,40' }]], [94, 'سدا', ['set', 'folk', 'pose', 'raise']],
      [95, 'ردما', ['add', 'wall', 'ironWall', 0.5, G + 0.005, { w: 0.22, h: 0.36, lvl: 0, keep: true, z: 0.5 }]],
      [96, 'زبر', ['set', 'wall', 'lvl', 0.6, 3]], [96, 'الصدفين', ['set', 'wall', 'lvl', 1, 2.5]], [96, 'انفخوا', ['add', 'fire', 'fire', 0.5, G + 0.02, { n: 5 }]], [96, 'انفخوا', ['set', 'wall', 'hot', 1, 2.5]],
      [96, 'قطرا', ['add', 'pour', 'pour', 0.5, G - 0.36, { h: 0.14, k: 1, z: 0.6 }]], [96, 'قطرا', ['set', 'wall', 'cu', 1, 3]], [96, 'قطرا', ['set', 'wall', 'hot', 0, 3]],
      [97, null, ['del', 'pour']], [97, null, ['del', 'fire']], [97, 'اسطاعوا', ['fx', 'dust', 3, { x: 0.5, y: 0.4, col: '60,40,40' }]], [97, 'نقبا', ['fx', 'sparkle', 2.5, { x: 0.5, y: 0.6 }]],
      [98, 'رحمه', ['fx', 'glow', 4, { x: 0.5, y: 0.4 }]],
    ] },
    { id: 'fil', name: 'أصحاب الفيل', s: 105, a1: 1, a2: 5, beats: [
      [1, null, ['bg', 'mecca', 'day']], [1, null, ['add', 'kaaba', 'kaaba', 0.82, G + 0.01, { s: 0.9 }]],
      [1, 'الفيل', ['add', 'el', 'elephant', -0.15, G + 0.07, { s: 0.9, flip: true }]], [1, 'الفيل', ['move', 'el', 0.3, G + 0.07, 5]], [1, 'الفيل', ['add', 'army', 'crowd', -0.3, G + 0.1, { n: 5, s: 0.75, flip: true }]], [1, 'الفيل', ['move', 'army', 0.12, G + 0.1, 5]],
      [2, 'كيدهم', ['set', 'el', 'walk', false]], [3, 'طيرا', ['add', 'birds', 'birds', 1.2, 0.45, { n: 14 }]], [3, 'طيرا', ['move', 'birds', 0.3, 0.45, 4, { walk: false }]],
      [4, 'ترميهم', ['fx', 'stones', 5]], [4, 'سجيل', ['fx', 'dust', 4, { x: 0.25, y: 0.75 }]],
      [5, 'كعصف', ['del', 'el']], [5, 'كعصف', ['del', 'army']], [5, 'ماكول', ['add', 'straw', 'straw', 0.25, G + 0.07]],
    ] },
    { id: 'thamud', name: 'ثمود والناقة', s: 91, a1: 11, a2: 15, beats: [
      [11, null, ['bg', 'rockcity', 'day']], [11, 'ثمود', ['add', 'folk', 'crowd', 0.25, G + 0.09, { n: 5, s: 0.8 }]], [12, 'اشقاها', ['add', 'one', 'person', 0.45, G + 0.1, { pose: 'proud' }]],
      [13, 'ناقه', ['add', 'naqa', 'camel', 0.75, G + 0.07, { col: '#e9b57a' }]], [13, 'سقياها', ['add', 'well', 'well', 0.92, G + 0.07, { s: 0.8 }]],
      [14, 'فعقروها', ['fx', 'dark', 2.5]], [14, 'فعقروها', ['del', 'naqa']], [14, 'فدمدم', ['tod', 'dark']], [14, 'فدمدم', ['fx', 'quake', 4]], [14, 'فدمدم', ['fx', 'lightning', 4]],
      [14, 'فسواها', ['del', 'folk']], [14, 'فسواها', ['del', 'one']], [14, 'فسواها', ['fx', 'dust', 3]],
    ] },
    { id: 'qarun', name: 'قارون', s: 28, a1: 76, a2: 82, beats: [
      [76, null, ['bg', 'city', 'day']], [76, 'قارون', ['add', 'q', 'person', 0.5, G + 0.1, { s: 1.15, pose: 'proud', rich: true }]], [76, 'الكنوز', ['add', 'tr', 'treasure', 0.75, G + 0.08, { n: 3, s: 0.9 }]],
      [76, 'مفاتحه', ['add', 'carriers', 'crowd', 0.2, G + 0.09, { n: 4, s: 0.75 }]], [76, 'تفرح', ['set', 'carriers', 'pose', 'point']],
      [78, 'علم', ['set', 'q', 'pose', 'proud']], [79, 'زينته', ['add', 'pal', 'palace', 0.5, G + 0.02, { s: 0.9, z: -1 }]], [79, 'زينته', ['fx', 'sparkle', 3, { x: 0.5, y: 0.65 }]],
      [79, 'ياليت', ['add', 'watchers', 'crowd', 0.15, G + 0.09, { n: 4, s: 0.75, pose: 'raise' }]],
      [81, 'فخسفنا', ['fx', 'quake', 4]], [81, 'فخسفنا', ['set', 'pal', 'sink', 1, 3.5]], [81, 'فخسفنا', ['set', 'tr', 'sink', 1, 3.5]], [81, 'فخسفنا', ['del', 'q']], [81, 'الارض', ['fx', 'dust', 3, { x: 0.5, y: 0.78 }]],
      [82, null, ['set', 'watchers', 'pose', 'stand']],
    ] },
    { id: 'hut', name: 'الحوت والفُلك المشحون', s: 37, a1: 139, a2: 148, beats: [
      [139, null, ['bg', 'sea', 'sea']], [140, 'الفلك', ['add', 'ship', 'ship', 0.3, G - 0.12, { s: 0.85 }]], [140, 'المشحون', ['move', 'ship', 0.55, G - 0.12, 4, { walk: false }]],
      [141, 'فساهم', ['fx', 'questions', 2.5, { x: 0.55, y: 0.5 }]], [142, 'الحوت', ['add', 'whale', 'whale', 1.3, G + 0.02, { flip: true }]], [142, 'الحوت', ['move', 'whale', 0.6, G + 0.02, 3, { walk: false }]],
      [143, null, ['bg', 'under', 'night']], [143, null, ['add', 'whale2', 'whale', 0.5, 0.65, { s: 1.6, glow: true }]], [143, 'المسبحين', ['fx', 'glow', 4, { x: 0.5, y: 0.65 }]], [144, 'بطنه', ['fx', 'dark', 3]],
      [145, 'فنبذناه', ['bg', 'shore', 'day']], [145, 'فنبذناه', ['add', 'whale3', 'whale', 0.35, G - 0.02, { s: 0.9 }]], [145, 'فنبذناه', ['move', 'whale3', -0.4, G - 0.02, 5, { walk: false }]],
      [146, 'يقطين', ['add', 'gourd', 'gourd', 0.62, G + 0.02, { grow: 0, s: 1.2 }]], [146, 'يقطين', ['set', 'gourd', 'grow', 1, 3]],
      [147, 'ماي', ['bg', 'city', 'day']], [147, 'ماي', ['add', 'nation', 'crowd', 0.5, G + 0.09, { n: 7, s: 0.8 }]], [147, 'الف', ['label', '١٠٠٬٠٠٠ أو يزيدون', 4]], [148, 'فامنوا', ['set', 'nation', 'pose', 'raise']], [148, 'فامنوا', ['fx', 'glow', 3]],
    ] },
    { id: 'qaria', name: 'القارعة', s: 101, a1: 1, a2: 11, beats: [
      [1, null, ['bg', 'plain', 'doom']], [1, 'القارعه', ['fx', 'quake', 2.5]], [1, 'القارعه', ['fx', 'lightning', 5]],
      [2, null, ['fx', 'questions', 3, { x: 0.5, y: 0.6 }]], [3, 'ادر', ['fx', 'dark', 3]], [3, 'القارعه', ['fx', 'lightning', 3]],
      [4, 'الناس', ['add', 'p1', 'crowd', 0.2, G + 0.08, { n: 4, s: 0.55 }]], [4, 'الناس', ['add', 'p2', 'crowd', 0.5, G + 0.04, { n: 5, s: 0.5 }]], [4, 'الناس', ['add', 'p3', 'crowd', 0.8, G + 0.09, { n: 4, s: 0.55, flip: true }]],
      [4, 'فراش', ['fx', 'moths', 7]], [4, 'مبثوث', ['move', 'p1', -0.1, G + 0.12, 3]], [4, 'مبثوث', ['move', 'p3', 1.1, G + 0.12, 3]], [4, 'مبثوث', ['move', 'p2', 0.55, G + 0.13, 3]],
      [5, 'الجبال', ['bg', 'mountains', 'doom']], [5, 'عهن', ['fx', 'wool', 7]], [5, 'منفوش', ['fx', 'quake', 2]], [5, 'منفوش', ['fx', 'dust', 4, { y: 0.55 }]],
      [6, 'ثقلت', ['bg', 'plain', 'void']], [6, 'ثقلت', ['add', 'sc', 'scale', 0.5, G + 0.06, { s: 0.8, right: 5, left: 1 }]], [6, 'ثقلت', ['set', 'sc', 'tilt', 1, 2.5]], [6, 'موازين', ['set', 'sc', 'glow', true]],
      [7, 'عيشه', ['bg', 'garden', 'day']], [7, 'عيشه', ['add', 'rv', 'river', 0.5, G + 0.1]], [7, 'عيشه', ['add', 't1', 'tree', 0.15, G + 0.03, { fruit: true }]], [7, 'عيشه', ['add', 't2', 'palm', 0.42, G + 0.01, { fruit: true }]], [7, 'عيشه', ['add', 't3', 'tree', 0.7, G + 0.02, { fruit: true, fruitCol: '#f29a2e' }]], [7, 'عيشه', ['add', 't4', 'vine', 0.92, G + 0.03, { fruit: true, s: 0.7 }]], [7, 'راضيه', ['fx', 'glow', 4, { x: 0.5, y: 0.5 }]], [7, 'راضيه', ['fx', 'sparkle', 3, { x: 0.5, y: 0.62 }]],
      [8, 'خفت', ['bg', 'plain', 'void']], [8, 'خفت', ['add', 'sc2', 'scale', 0.5, G + 0.06, { s: 0.8, right: 1, left: 5 }]], [8, 'خفت', ['set', 'sc2', 'tilt', -1, 2.5]],
      [9, 'هاويه', ['bg', 'plain', 'dark']], [9, 'هاويه', ['add', 'ab', 'abyss', 0.5, G + 0.06, { s: 1.1, k: 0 }]], [9, 'هاويه', ['set', 'ab', 'k', 1, 2]], [9, 'هاويه', ['fx', 'dark', 3]],
      [10, 'ادر', ['fx', 'questions', 3, { x: 0.5, y: 0.55 }]],
      [11, 'نار', ['set', 'ab', 'fire', true]], [11, 'حاميه', ['tod', 'doom']], [11, 'حاميه', ['fx', 'glow', 3, { x: 0.5, y: 0.8 }]],
    ] },
    { id: 'zalzala', name: 'الزلزلة', s: 99, a1: 1, a2: 8, beats: [
      [1, null, ['bg', 'desert', 'doom']], [1, 'زلزلت', ['fx', 'quake', 5]], [1, 'زلزال', ['fx', 'dust', 5, { y: 0.78 }]], [1, 'زلزال', ['fx', 'crack', 4]],
      [2, 'اخرجت', ['fx', 'dust', 5, { y: 0.82 }]], [2, 'اثقال', ['add', 'rise', 'crowd', 0.5, G + 0.14, { n: 6, s: 0.6, pose: 'raise' }]], [2, 'اثقال', ['move', 'rise', 0.5, G + 0.09, 3, { walk: false }]],
      [3, 'الانسان', ['add', 'man', 'person', 0.22, G + 0.1, { s: 0.9 }]], [3, 'لها', ['fx', 'questions', 3, { x: 0.22, y: 0.62 }]],
      [4, 'تحدث', ['fx', 'glow', 4, { x: 0.5, y: 0.92 }]], [4, 'اخبار', ['fx', 'sparkle', 3, { x: 0.5, y: 0.82 }]],
      [5, 'اوحي', ['fx', 'glow', 4, { x: 0.5, y: 0.25 }]],
      [6, 'يصدر', ['bg', 'plain', 'dusk']], [6, 'يصدر', ['add', 'g1', 'crowd', 0.5, G + 0.1, { n: 3, s: 0.6 }]], [6, 'يصدر', ['add', 'g2', 'crowd', 0.5, G + 0.1, { n: 3, s: 0.6, flip: true }]], [6, 'اشتاتا', ['move', 'g1', 0.15, G + 0.08, 3]], [6, 'اشتاتا', ['move', 'g2', 0.85, G + 0.12, 3]], [6, 'اعمال', ['fx', 'scrolls', 5]],
      [7, 'مثقال', ['bg', 'plain', 'void']], [7, 'مثقال', ['add', 'sc', 'scale', 0.5, G + 0.06, { s: 0.8, right: 1, left: 0, glow: true }]], [7, 'ذره', ['fx', 'sparkle', 3, { x: 0.7, y: 0.55 }]], [7, 'خيرا', ['set', 'sc', 'tilt', 0.4, 2]],
      [8, 'مثقال', ['add', 'sc2', 'scale', 0.5, G + 0.06, { s: 0.8, right: 0, left: 1 }]], [8, 'مثقال', ['del', 'sc']], [8, 'شرا', ['set', 'sc2', 'tilt', -0.4, 2]], [8, 'يره', ['fx', 'dark', 2.5]],
    ] },
    { id: 'quraysh', name: 'قريش ورحلتا الشتاء والصيف', s: 106, a1: 1, a2: 4, beats: [
      [1, null, ['bg', 'mecca', 'day']], [1, null, ['add', 'kaaba', 'kaaba', 0.8, G + 0.02, { s: 0.9, keep: true }]], [1, 'قريش', ['add', 'qr', 'crowd', 0.22, G + 0.08, { n: 4, s: 0.7 }]], [1, 'ايلاف', ['fx', 'glow', 2.5, { x: 0.5, y: 0.6 }]],
      [2, 'رحله', ['add', 'c1', 'camel', 0.55, G + 0.11, { pack: true, s: 0.95, z: 2 }]], [2, 'رحله', ['add', 'c2', 'camel', 0.75, G + 0.12, { pack: true, s: 0.9, z: 2.1 }]],
      [2, 'الشتاء', ['tod', 'dark']], [2, 'الشتاء', ['add', 'cl', 'cloud', 0.3, 0.48, { col: '#c9d3e0', s: 1.2 }]], [2, 'الشتاء', ['fx', 'rain', 3]], [2, 'الشتاء', ['move', 'c1', -0.3, G + 0.11, 4]], [2, 'الشتاء', ['move', 'c2', -0.2, G + 0.12, 4]], [2, 'الشتاء', ['label', 'رحلة الشتاء', 2.6, 0.5, 0.42]],
      [2, 'الصيف', ['tod', 'day']], [2, 'الصيف', ['del', 'cl']], [2, 'الصيف', ['add', 'sun', 'sun', 0.75, 0.47, { r: 50 }]], [2, 'الصيف', ['add', 'c3', 'camel', -0.15, G + 0.11, { pack: true, s: 0.95, z: 2, flip: true }]], [2, 'الصيف', ['add', 'c4', 'camel', -0.35, G + 0.12, { pack: true, s: 0.9, z: 2.1, flip: true }]], [2, 'الصيف', ['move', 'c3', 1.3, G + 0.11, 4.5]], [2, 'الصيف', ['move', 'c4', 1.2, G + 0.12, 4.5]], [2, 'الصيف', ['label', 'رحلة الصيف', 2.6, 0.5, 0.42]],
      [3, null, ['del', 'sun']], [3, 'فليعبد', ['move', 'qr', 0.55, G + 0.1, 2.5]], [3, 'فليعبد', ['set', 'qr', 'pose', 'raise']], [3, 'بيت', ['fx', 'glow', 3.5, { x: 0.8, y: 0.72 }]],
      [4, 'اطعمهم', ['add', 'p1', 'palm', 0.1, G + 0.03, { fruit: true, s: 0.8 }]], [4, 'اطعمهم', ['add', 'cp', 'crop', 0.3, G + 0.12, { n: 6, s: 0.8 }]], [4, 'جوع', ['fx', 'sparkle', 2.5, { x: 0.2, y: 0.7 }]],
      [4, 'امنهم', ['add', 'bd', 'birds', 0.5, 0.5, { n: 7, col: '#ffffff' }]], [4, 'امنهم', ['set', 'qr', 'pose', 'stand']], [4, 'خوف', ['fx', 'glow', 4, { x: 0.5, y: 0.55 }]],
    ] },
    { id: 'saba', name: 'سبأ وسيل العرم', s: 34, a1: 15, a2: 19, beats: [
      [15, null, ['bg', 'field', 'day']], [15, 'سبا', ['add', 'dam', 'dam', 0.5, G - 0.1, { s: 0.75, z: 0.05 }]], [15, 'مسكن', ['add', 'h1', 'house', 0.42, G + 0.02, { s: 0.6, z: 0.3 }]], [15, 'مسكن', ['add', 'h2', 'house', 0.58, G + 0.03, { s: 0.6, z: 0.31, col: '#e0b88a' }]],
      [15, 'جنتان', ['add', 't1', 'tree', 0.08, G + 0.04, { fruit: true, s: 0.8 }]], [15, 'جنتان', ['add', 't2', 'tree', 0.24, G + 0.06, { fruit: true, fruitCol: '#f29a2e', s: 0.75 }]], [15, 'جنتان', ['add', 't3', 'tree', 0.76, G + 0.06, { fruit: true, s: 0.75 }]], [15, 'جنتان', ['add', 't4', 'tree', 0.92, G + 0.04, { fruit: true, fruitCol: '#f29a2e', s: 0.8 }]],
      [15, 'يمين', ['fx', 'sparkle', 2, { x: 0.16, y: 0.66 }]], [15, 'شمال', ['fx', 'sparkle', 2, { x: 0.84, y: 0.66 }]], [15, 'كلوا', ['add', 'folk', 'crowd', 0.5, G + 0.11, { n: 4, s: 0.8 }]], [15, 'اشكروا', ['set', 'folk', 'pose', 'raise']], [15, 'بلده', ['fx', 'glow', 3, { x: 0.5, y: 0.55 }]],
      [16, 'اعرضوا', ['set', 'folk', 'pose', 'proud']], [16, 'اعرضوا', ['set', 'folk', 'flip', true]], [16, 'سيل', ['set', 'dam', 'broken', true]], [16, 'سيل', ['fx', 'flood', 4.5]], [16, 'العرم', ['fx', 'quake', 2]],
      [16, 'بدلناهم', ['del', 't1']], [16, 'بدلناهم', ['del', 't2']], [16, 'بدلناهم', ['del', 't3']], [16, 'بدلناهم', ['del', 't4']], [16, 'بدلناهم', ['set', 'folk', 'pose', 'regret']],
      [16, 'خمط', ['add', 's1', 'shrub', 0.12, G + 0.05, { s: 0.9 }]], [16, 'اثل', ['add', 's2', 'shrub', 0.86, G + 0.05, { s: 0.9, col: '#9aa58a' }]], [16, 'سدر', ['add', 's3', 'shrub', 0.28, G + 0.07, { s: 0.6, berry: true }]], [16, 'قليل', ['label', 'وشيءٍ من سدرٍ قليل', 3]],
      [17, null, ['tod', 'dusk']],
      [18, 'القري', ['bg', 'desert', 'day']], [18, 'القري', ['add', 'v1', 'house', 0.1, G + 0.02, { s: 0.55 }]], [18, 'ظاهره', ['add', 'v2', 'house', 0.5, G + 0.0, { s: 0.45 }]], [18, 'ظاهره', ['add', 'v3', 'house', 0.9, G + 0.02, { s: 0.55 }]],
      [18, 'سير', ['add', 'car', 'camel', -0.1, G + 0.08, { pack: true, s: 0.55 }]], [18, 'سير', ['move', 'car', 0.75, G + 0.08, 9]], [18, 'ليالي', ['tod', 'night']], [18, 'ايام', ['tod', 'day']], [18, 'امنين', ['fx', 'glow', 3, { x: 0.5, y: 0.6 }]],
      [19, 'باعد', ['fx', 'questions', 3, { x: 0.5, y: 0.62 }]], [19, 'احاديث', ['add', 'f1', 'crowd', 0.42, G + 0.1, { n: 3, s: 0.75 }]], [19, 'احاديث', ['add', 'f2', 'crowd', 0.58, G + 0.1, { n: 3, s: 0.75, flip: true }]],
      [19, 'مزقناهم', ['move', 'f1', -0.3, G + 0.1, 3.5]], [19, 'مزقناهم', ['move', 'f2', 1.3, G + 0.1, 3.5]], [19, 'مزقناهم', ['fx', 'dust', 3, { y: 0.78 }]], [19, 'صبار', ['fx', 'glow', 3, { x: 0.5, y: 0.45 }]],
    ] },
    { id: 'hudhud', name: 'الهدهد وملكة سبأ', s: 27, a1: 20, a2: 31, beats: [
      [20, null, ['bg', 'garden', 'day']], [20, 'تفقد', ['add', 'birds', 'birds', 0.5, 0.52, { n: 12 }]], [20, 'هدهد', ['fx', 'questions', 3, { x: 0.5, y: 0.62 }]], [20, 'غايبين', ['label', 'أين الهدهد؟', 2.5]],
      [22, 'مكث', ['add', 'hud', 'hoopoe', 1.2, 0.5, { fly: true, s: 1.2 }]], [22, 'مكث', ['move', 'hud', 0.6, G + 0.06, 3, { walk: false }]], [22, 'احطت', ['set', 'hud', 'fly', false]], [22, 'سبا', ['fx', 'sparkle', 2.5, { x: 0.6, y: 0.72 }]],
      [23, 'وجدت', ['bg', 'city', 'day']], [23, 'وجدت', ['add', 'pal', 'palace', 0.5, G + 0.02, { s: 0.9, z: 0.1 }]], [23, 'شيء', ['fx', 'sparkle', 2.5, { x: 0.5, y: 0.6 }]], [23, 'عرش', ['add', 'th', 'throne', 0.5, G + 0.08, { s: 0.85, z: 0.95 }]], [23, 'عظيم', ['fx', 'glow', 2.5, { x: 0.5, y: 0.66 }]],
      [24, 'يسجدون', ['add', 'folk', 'crowd', 0.25, G + 0.11, { n: 4, s: 0.75, pose: 'sit' }]], [24, 'شمس', ['add', 'sun', 'sun', 0.85, 0.5, { r: 40 }]], [24, 'يهتدون', ['fx', 'dark', 2.5]],
      [25, 'يخرج', ['fx', 'glow', 3, { x: 0.5, y: 0.5 }]], [26, null, ['fx', 'glow', 4, { x: 0.5, y: 0.35 }]], [27, 'سننظر', ['fx', 'questions', 3, { x: 0.5, y: 0.6 }]],
      [28, 'كتابي', ['bg', 'garden', 'day']], [28, 'كتابي', ['add', 'hud2', 'hoopoe', 0.5, G + 0.06, { s: 1.2, letter: true }]], [28, 'فالقه', ['set', 'hud2', 'fly', true]], [28, 'فالقه', ['move', 'hud2', -0.3, 0.45, 3.5, { walk: false }]],
      [29, null, ['bg', 'city', 'day']], [29, null, ['add', 'pal2', 'palace', 0.5, G + 0.02, { s: 0.9, z: 0.1 }]], [29, 'الملو', ['add', 'mala', 'crowd', 0.22, G + 0.11, { n: 5, s: 0.75 }]], [29, 'كتاب', ['add', 'sc', 'scroll', 0.62, G + 0.04, { s: 1.1, glow: true, z: 0.95 }]],
      [30, 'بسم', ['label', 'بسم الله الرحمن الرحيم', 4.5]], [31, null, ['fx', 'glow', 3, { x: 0.6, y: 0.62 }]],
    ] },
    { id: 'ukhdud', name: 'أصحاب الأخدود', s: 85, a1: 1, a2: 10, beats: [
      [1, null, ['bg', 'desert', 'night']], [1, 'بروج', ['fx', 'sparkle', 3, { x: 0.5, y: 0.5 }]], [2, 'موعود', ['fx', 'glow', 3, { x: 0.5, y: 0.4 }]], [3, 'شاهد', ['fx', 'glow', 2.5, { x: 0.5, y: 0.6 }]],
      [4, 'اخدود', ['add', 'tr', 'trench', 0.5, G + 0.1, { z: 0.6, s: 0.55 }]], [5, 'النار', ['set', 'tr', 'fire', true]], [5, 'وقود', ['set', 'tr', 'big', 1.3, 1.5]],
      [6, 'قعود', ['add', 'k1', 'crowd', 0.1, G + 0.12, { n: 2, s: 0.7, pose: 'sit', z: 0.9 }]], [6, 'قعود', ['add', 'k2', 'crowd', 0.9, G + 0.12, { n: 2, s: 0.7, pose: 'sit', flip: true, z: 0.9 }]],
      [7, 'مومنين', ['add', 'mu', 'crowd', 0.5, G - 0.08, { n: 4, s: 0.55, z: 0.3 }]], [7, 'مومنين', ['fx', 'glow', 3, { x: 0.5, y: 0.6 }]], [7, 'شهود', ['set', 'k1', 'pose', 'point']],
      [8, 'يومنوا', ['set', 'mu', 'pose', 'raise']], [8, 'يومنوا', ['fx', 'glow', 4, { x: 0.5, y: 0.58 }]], [8, 'الحميد', ['fx', 'sparkle', 2.5, { x: 0.5, y: 0.58 }]],
      [9, 'ملك', ['fx', 'glow', 4, { x: 0.5, y: 0.3 }]], [10, 'فتنوا', ['fx', 'dark', 3]],
    ] },
  ];

  /* ———— مركّب المشهد لكلمات أي آية ———— */
  // [جذر, نوع]: place = تغيير المكان، sky = جسم سماوي، prop = عنصر على الأرض، fx = تأثير، tod = وقت اليوم، crowd = ناس
  const WORDS = [
    ['=البحر', 'place', 'sea', 'sea'], ['بحر', 'place', 'sea', 'sea'], ['=اليم', 'place', 'sea', 'sea'], ['جبال', 'place', 'mountains'], ['=الجبل', 'place', 'mountains'], ['كهف', 'place', 'mountains'],
    ['=جنات', 'place', 'garden'], ['=الجنه', 'place', 'garden'], ['جنه', 'place', 'garden'], ['=القريه', 'place', 'village'], ['=قريه', 'place', 'village'], ['=المدينه', 'place', 'city'], ['مساكن', 'place', 'village'], ['=بيوت', 'place', 'village'], ['=البلد', 'place', 'village'],
    ['=الارض', 'place', 'field'], ['=ارض', 'place', 'field'], ['=الصحراء', 'place', 'desert'], ['=الواد', 'place', 'desert'], ['=بواد', 'place', 'desert'],
    ['شمس', 'sky', 'sun'], ['=الضحي', 'sky', 'sun'], ['قمر', 'sky', 'moon'], ['=ليل', 'tod', 'night'], ['=الليل', 'tod', 'night'], ['=ليال', 'tod', 'night'], ['نهار', 'tod', 'day'], ['فجر', 'tod', 'dawn'], ['=الصبح', 'tod', 'dawn'], ['=اصباح', 'tod', 'dawn'], ['نجوم', 'tod', 'night'], ['=النجم', 'tod', 'night'], ['سحاب', 'sky', 'cloud'],
    ['=ماء', 'fx', 'rain'], ['=ماءا', 'fx', 'rain'], ['مطر', 'fx', 'rain'], ['غيث', 'fx', 'rain'], ['ودق', 'fx', 'rain'], ['برق', 'fx', 'lightning'], ['رعد', 'fx', 'lightning'], ['صاعقه', 'fx', 'lightning'], ['ريح', 'fx', 'wind'], ['رياح', 'fx', 'wind'], ['زلزل', 'fx', 'quake'], ['=نور', 'fx', 'glow'], ['=النور', 'fx', 'glow'], ['ظلمات', 'fx', 'dark'],
    ['نبات', 'prop', 'crop'], ['زرع', 'prop', 'crop'], ['حب', 'prop', 'crop'], ['سنابل', 'prop', 'crop'], ['نخل', 'prop', 'palm'], ['شجر', 'prop', 'tree'], ['=الزيتون', 'prop', 'tree', { col: '#7a9a4a', fruit: true, fruitCol: '#3d4a1f' }], ['رمان', 'prop', 'tree', { fruit: true }], ['اعناب', 'prop', 'vine', { fruit: true }], ['عنب', 'prop', 'vine', { fruit: true }], ['فاكه', 'prop', 'tree', { fruit: true, fruitCol: '#f29a2e' }], ['ثمر', 'prop', 'tree', { fruit: true }],
    ['=ابل', 'prop', 'camel'], ['=الابل', 'prop', 'camel'], ['ناقه', 'prop', 'camel'], ['=بقره', 'prop', 'cow'], ['=البقر', 'prop', 'cow'], ['انعام', 'prop', 'cow'], ['كلب', 'prop', 'dog'], ['=طير', 'prop', 'birds'], ['=الطير', 'prop', 'birds'], ['=حوت', 'prop', 'whale'], ['هدهد', 'prop', 'hoopoe'], ['سيل', 'fx', 'flood'], ['=الحوت', 'prop', 'whale'],
    ['فلك', 'prop', 'ship'], ['سفين', 'prop', 'ship'], ['=بيت', 'prop', 'house'], ['قصور', 'prop', 'palace'], ['=نار', 'prop', 'fire'], ['=النار', 'prop', 'fire'], ['=نهر', 'prop', 'river'], ['انهار', 'prop', 'river'], ['عيون', 'prop', 'river'], ['كنوز', 'prop', 'treasure'], ['ذهب', 'prop', 'treasure'], ['حديد', 'prop', 'ironWall'],
    ['=الناس', 'crowd', 'crowd'], ['=قوم', 'crowd', 'crowd'], ['=قوما', 'crowd', 'crowd'], ['=رجل', 'crowd', 'person'], ['=رجلين', 'crowd', 'person'], ['=رجال', 'crowd', 'crowd'], ['فتيه', 'crowd', 'crowd'],
  ];
  const SKYPOS = { sun: [0.78, 0.5], moon: [0.8, 0.5], cloud: [0.25, 0.48] };
  function compose(segs, hit, norm) {
    const ev = [], slots = [0.2, 0.8, 0.5, 0.35, 0.65, 0.08, 0.92]; let si = 0, nP = 0, first = true, bgSet = false;
    const W = []; segs.forEach((g) => g.toks.forEach((tk) => { if (!tk.num) W.push({ tk, w: norm(tk.t).replace(/\s+/g, '') }); }));
    const live = [];
    W.forEach(({ tk, w }) => {
      const e = WORDS.find(([k]) => hit(w, k)); if (!e) return;
      const t = Math.max(0, tk.at - 0.2), [, ty, v, o] = e;
      const wgt = ty === 'crowd' || (ty === 'place' && v === 'field') ? 0.4 : 1;
      if (ty === 'place') { if (!bgSet || first) { ev.push({ t: first ? 0 : t, type: 'bg', bg: v, tod: o }); bgSet = true; } else ev.push({ t, type: 'bg', bg: v, tod: o }); first = false; live.length = 0; nP += wgt; return; }
      if (ty === 'tod') { ev.push({ t, type: 'tod', tod: v }); if (v === 'night') ev.push({ t, type: 'add', id: 'moon' + t, kind: 'moon', x: 0.8, y: 0.5, o: { keep: true } }); nP++; return; }
      if (ty === 'sky') { const [x, y] = SKYPOS[v] || [0.5, 0.5]; ev.push({ t, type: 'add', id: v + t, kind: v, x, y, o: { keep: true } }); nP++; return; }
      if (ty === 'fx') { ev.push({ t, type: 'fx', name: v, dur: 4 }); nP++; return; }
      if (live.some((z) => z.kind === v)) return; // لا نكرر العنصر نفسه
      const id = v + '_' + t.toFixed(2), fx = slots[si++ % slots.length], G2 = 0.8 + (si % 2) * 0.05;
      const props = Object.assign({}, o || {});
      if (v === 'ship') ev.push({ t, type: 'add', id, kind: 'ship', x: fx, y: G2 - 0.14, o: props });
      else if (v === 'whale') ev.push({ t, type: 'add', id, kind: 'whale', x: fx, y: G2 - 0.05, o: props });
      else if (v === 'birds') ev.push({ t, type: 'add', id, kind: 'birds', x: fx, y: 0.5, o: props });
      else if (v === 'river') ev.push({ t, type: 'add', id, kind: 'river', x: 0.5, y: 0.86, o: props });
      else if (v === 'ironWall') ev.push({ t, type: 'add', id, kind: 'ironWall', x: fx, y: G2, o: { w: 0.2, h: 0.2, lvl: 1 } });
      else if (v === 'crowd') ev.push({ t, type: 'add', id, kind: 'crowd', x: fx, y: G2 + 0.05, o: { n: 4, s: 0.75 } });
      else if (v === 'person') ev.push({ t, type: 'add', id, kind: 'person', x: fx, y: G2 + 0.05, o: { s: 0.9 } });
      else ev.push({ t, type: 'add', id, kind: v, x: fx, y: G2, o: Object.assign({ s: v === 'palm' || v === 'tree' ? 0.8 : 0.85 }, props) });
      live.push({ id, t, kind: v }); nP += wgt;
      if (live.length > 5) { const old = live.shift(); ev.push({ t: t + 0.01, type: 'del', id: old.id }); }
    });
    // بلا كلمة مكان: أرض خضراء إن ذُكر نبات، وإلا أفق بسيط لا يضيف معنى من عندنا
    const plant = ev.some((e) => e.type === 'add' && /^(crop|palm|tree|vine)$/.test(e.kind));
    if (!ev.length || ev[0].type !== 'bg') ev.unshift({ t: 0, type: 'bg', bg: plant ? 'field' : 'plain', tod: 'day' });
    ev.sort((a, b) => a.t - b.t);
    return { ev, n: nP };
  }

  /* ———— أهوال يوم القيامة: مشهد لكل آية ————
     لكل آية أول كلمة دالّة فيها تفتح مشهداً جديداً بأحداثه؛ وما عليه علامة cont يضيف إلى المشهد القائم دون تغيير المكان */
  const D = 0.8;
  const HW = [
    ['كورت', () => [['bg', 'desert', 'doom'], ['add', 'sun', 'sunW', 0.5, 0.52, { r: 70 }], ['set', 'sun', 'k', 1, 5]]],
    ['=جمع', () => [['bg', 'plain', 'void'], ['add', 'sun', 'sunW', 0.38, 0.52, { r: 50, k: 0.6 }], ['add', 'moon', 'moon', 0.62, 0.52, { r: 46, bg: '#18122a' }], ['move', 'sun', 0.47, 0.52, 4], ['move', 'moon', 0.53, 0.52, 4]]],
    ['خسف', () => [['bg', 'plain', 'void'], ['add', 'moon', 'moon', 0.5, 0.5, { r: 56, bg: '#18122a' }], ['fx', 'dark', 5]]],
    ['انكدرت', () => [['bg', 'mountains', 'night'], ['fx', 'starfall', 7]]],
    ['انتثرت', () => [['bg', 'plain', 'night'], ['fx', 'starfall', 7]]],
    ['طمست', () => [['bg', 'plain', 'void'], ['fx', 'starfall', 5]]],
    ['انفطرت', () => [['bg', 'plain', 'night'], ['fx', 'crack', 7]]],
    ['انشقت', () => [['bg', 'plain', 'night'], ['fx', 'crack', 7]]],
    ['فرجت', () => [['bg', 'plain', 'night'], ['fx', 'crack', 7]]],
    ['كشطت', () => [['bg', 'plain', 'doom'], ['add', 'cr', 'crowd', 0.5, G + 0.1, { n: 7, s: 0.6 }], ['fx', 'peel', 7]]],
    ['سيرت', () => [['bg', 'mountains', 'doom'], ['fx', 'quake', 4], ['fx', 'dust', 6, { y: 0.6 }]]],
    ['نسفت', () => [['bg', 'mountains', 'doom'], ['fx', 'quake', 3], ['fx', 'dust', 6, { y: 0.55 }]]],
    ['بست', () => [['bg', 'mountains', 'doom'], ['fx', 'dust', 6, { y: 0.55 }]]],
    ['كالعهن', () => [['bg', 'plain', 'doom'], ['fx', 'wool', 7]]],
    ['=العهن', () => [['bg', 'plain', 'doom'], ['fx', 'wool', 7]]],
    ['عطلت', () => [['bg', 'desert', 'doom'], ['add', 'c1', 'camel', 0.25, G + 0.06, { s: 0.75 }], ['add', 'c2', 'camel', 0.62, G + 0.03, { s: 0.6, flip: true }], ['add', 'c3', 'camel', 0.85, G + 0.08, { s: 0.7 }]]],
    ['حشرت', () => [['bg', 'desert', 'doom'], ['add', 'bs', 'beasts', 0.5, G + 0.08]]],
    ['سجرت', () => [['bg', 'sea', 'doom'], ['add', 'f1', 'fire', 0.25, G - 0.06, { n: 4, s: 1.1 }], ['add', 'f2', 'fire', 0.72, G - 0.02, { n: 5, s: 1.2 }]]],
    ['فجرت', () => [['bg', 'sea', 'doom'], ['fx', 'flood', 6]]],
    ['زوجت', () => [['bg', 'plain', 'doom'], ['add', 'g1', 'crowd', 0.15, G + 0.06, { n: 3, s: 0.6 }], ['add', 'g2', 'crowd', 0.5, G + 0.02, { n: 4, s: 0.55 }], ['add', 'g3', 'crowd', 0.85, G + 0.06, { n: 3, s: 0.6, flip: true }], ['add', 'g4', 'crowd', 0.33, G + 0.12, { n: 3, s: 0.7 }], ['add', 'g5', 'crowd', 0.68, G + 0.12, { n: 3, s: 0.7, flip: true }]]],
    ['موء', () => [['bg', 'desert', 'dusk'], ['add', 'fl', 'flower', 0.5, G + 0.06, { s: 1.4 }]]],
    ['=ذنب', () => [['fx', 'questions', 4, { x: 0.5, y: 0.6 }]], true],
    ['نشرت', () => [['bg', 'plain', 'doom'], ['add', 'cr', 'crowd', 0.5, G + 0.1, { n: 6, s: 0.6 }], ['fx', 'scrolls', 7]]],
    ['سعرت', () => [['bg', 'desert', 'dark'], ['add', 'tr', 'trench', 0.5, G + 0.1, { s: 0.8, fire: true, big: 1.6 }], ['fx', 'glow', 3, { x: 0.5, y: 0.8 }]]],
    ['برزت', () => [['bg', 'desert', 'dark'], ['add', 'tr', 'trench', 0.5, G + 0.1, { s: 0.8, fire: true, big: 1.4 }]]],
    ['ازلفت', () => [['bg', 'garden', 'day'], ['add', 'rv', 'river', 0.5, G + 0.1], ['add', 't1', 'tree', 0.15, G + 0.04, { fruit: true }], ['add', 't2', 'palm', 0.38, G + 0.02, { fruit: true }], ['add', 't3', 'tree', 0.65, G + 0.03, { fruit: true, fruitCol: '#f29a2e' }], ['add', 't4', 'palm', 0.88, G + 0.04, { fruit: true }], ['fx', 'glow', 4, { x: 0.5, y: 0.45 }]]],
    ['احضرت', () => [['add', 'sc', 'scroll', 0.5, G - 0.08, { s: 1.2, glow: true, z: 2 }]], true],
    ['قدمت', () => [['add', 'sc', 'scroll', 0.5, G - 0.08, { s: 1.2, glow: true, z: 2 }]], true],
    ['بعثرت', () => [['bg', 'desert', 'doom'], ['fx', 'dust', 6, { y: 0.8 }], ['add', 'cr', 'crowd', 0.5, G + 0.12, { n: 6, s: 0.6, pose: 'raise' }]]],
    ['زلزلت', () => [['bg', 'desert', 'doom'], ['fx', 'quake', 5], ['fx', 'dust', 6, { y: 0.75 }]]],
    ['اثقال', () => [['fx', 'dust', 5, { y: 0.8 }]], true],
    ['=القارعه', () => [['bg', 'plain', 'doom'], ['add', 'cr', 'crowd', 0.5, G + 0.1, { n: 7, s: 0.55 }], ['fx', 'quake', 3], ['fx', 'lightning', 5]]],
    ['=القت', () => [['bg', 'desert', 'doom'], ['fx', 'dust', 6, { y: 0.8 }], ['add', 'cr', 'crowd', 0.5, G + 0.12, { n: 6, s: 0.6, pose: 'raise' }]]],
    ['=الفراش', () => [['bg', 'plain', 'doom'], ['fx', 'moths', 7], ['add', 'cr', 'crowd', 0.5, G + 0.1, { n: 7, s: 0.55 }]]],
    ['نفخ', () => [['bg', 'plain', 'void'], ['fx', 'waves', 7]]],
    ['=الطامه', () => [['bg', 'plain', 'doom'], ['fx', 'quake', 4], ['fx', 'dark', 4]]],
    ['=الصاخه', () => [['bg', 'plain', 'void'], ['fx', 'waves', 6]]],
    ['=مدت', () => [['bg', 'plain', 'doom']]],
    ['ثقلت', () => [['bg', 'plain', 'void'], ['add', 'sc', 'scale', 0.5, G + 0.06, { s: 0.8, right: 5, left: 1, glow: true }], ['set', 'sc', 'tilt', 1, 2.5]]],
    ['خفت', () => [['bg', 'plain', 'void'], ['add', 'sc', 'scale', 0.5, G + 0.06, { s: 0.8, right: 1, left: 5 }], ['set', 'sc', 'tilt', -1, 2.5]]],
    ['=الموازين', () => [['bg', 'plain', 'void'], ['add', 'sc', 'scale', 0.5, G + 0.06, { s: 0.8, right: 3, left: 3, glow: true }]]],
    ['راضيه', () => [['bg', 'garden', 'day'], ['add', 'rv', 'river', 0.5, G + 0.1], ['add', 't1', 'tree', 0.18, G + 0.03, { fruit: true }], ['add', 't2', 'palm', 0.8, G + 0.02, { fruit: true }], ['fx', 'glow', 4, { x: 0.5, y: 0.5 }]]],
    ['هاويه', () => [['bg', 'plain', 'dark'], ['add', 'ab', 'abyss', 0.5, G + 0.06, { s: 1.1 }]]],
    ['حاميه', () => [['bg', 'plain', 'doom'], ['add', 'ab', 'abyss', 0.5, G + 0.06, { s: 1.1, fire: true }]]],
  ];
  function composeH(segs, hit, norm) {
    const ev = []; let n = 0, k = 0;
    for (const g of segs) {
      const ws = g.toks.filter((x) => !x.num); let done = false;
      for (const tk of ws) {
        const w = norm(tk.t).replace(/\s+/g, ''), e = HW.find(([st]) => hit(w, st)); if (!e) continue;
        const cont = !!e[2]; if (done && !cont) continue;
        const t = Math.max(g.start, tk.at - 0.3), base = 'h' + k++ + '_';
        for (const [type, ...p] of e[1]()) {
          if (type === 'bg') { // تنويع المكان والسماء بين السور حتى لا يتكرر المشهد نفسه: المعنى واحد والمكان والسماء مختلفان
            const sd = g.s * 7 + k * 3, B = { plain: ['plain', 'desert', 'rockcity', 'plain', 'gap'], desert: ['desert', 'rockcity', 'desert', 'plain'] }, T = { doom: ['doom', 'dark', 'doom', 'dusk', 'void'] };
            const bg = B[p[0]] ? B[p[0]][sd % B[p[0]].length] : p[0], tod = T[p[1]] ? T[p[1]][(sd >> 1) % T[p[1]].length] : p[1];
            ev.push({ t, type, bg, tod });
          }
          else if (type === 'add') ev.push({ t, type, id: base + p[0], kind: p[1], x: p[2], y: p[3], o: p[4] });
          else if (type === 'set') ev.push({ t: t + 0.4, type, id: base + p[0], k: p[1], v: p[2], dur: p[3] });
          else if (type === 'move') ev.push({ t: t + 0.4, type, id: base + p[0], x: p[1], y: p[2], dur: p[3], walk: false });
          else if (type === 'fx') ev.push(Object.assign({ t, type, name: p[0], dur: p[1] }, p[2] || {}));
        }
        if (!cont) { done = true; n++; }
      }
    }
    // يبدأ الفيديو بمكان المشهد الأول وسمائه من اللحظة الأولى
    const fb = ev.find((e) => e.type === 'bg'); ev.unshift({ t: 0, type: 'bg', bg: fb ? fb.bg : 'plain', tod: fb ? fb.tod : 'doom' });
    ev.forEach((e, i) => { e.i = i; }); ev.sort((a, b) => a.t - b.t || a.i - b.i);
    return { ev, n };
  }

  /* ———— بناء الخط الزمني من الآيات المختارة ———— */
  function storyFor(list) { // القصة التي تتقاطع مع الآيات المختارة
    let best = null, bn = 0;
    for (const S of STORIES) { const n = list.filter(([s, a]) => s === S.s && a >= S.a1 && a <= S.a2).length; if (n > bn) { bn = n; best = S; } }
    return best && bn >= Math.min(2, list.length) ? best : null;
  }
  function build(segs, hit, norm) {
    const story = storyFor(segs.map((g) => [g.s, g.a]));
    if (!story) { const h = composeH(segs, hit, norm); if (h.n >= 2) return { story: null, hereafter: true, ev: h.ev, n: h.n }; const c = compose(segs, hit, norm); return { story: null, ev: c.ev, n: c.n }; }
    const ev = [], land = false;
    // الآيات الأولى من القصة قبل المختارة: تُطبَّق أحداثها عند الزمن صفر حتى يبدأ المشهد من حالته الصحيحة
    const first = segs[0].a, bySeg = new Map(segs.filter((g) => g.s === story.s).map((g) => [g.a, g]));
    for (const [a, stem, act] of story.beats) {
      let t;
      if (a < first) t = 0;
      else { const g = bySeg.get(a); if (!g) continue; t = g.start; if (stem) { const w = g.toks.filter((x) => !x.num).find((x) => hit(norm(x.t).replace(/\s+/g, ''), stem.startsWith('=') ? stem : stem)); if (w) t = Math.max(g.start, w.at - 0.15); } }
      const [type, ...p] = act;
      if (type === 'bg') ev.push({ t, type, bg: p[0], tod: p[1] });
      else if (type === 'tod') ev.push({ t, type, tod: p[0] });
      else if (type === 'add') ev.push({ t, type, id: p[0], kind: p[1], x: p[2], y: p[3], o: p[4] });
      else if (type === 'move') ev.push({ t, type, id: p[0], x: p[1], y: p[2], dur: p[3], walk: p[4] && p[4].walk === false ? false : true });
      else if (type === 'set') ev.push({ t, type, id: p[0], k: p[1], v: p[2], dur: p[3] });
      else if (type === 'del') ev.push({ t, type, id: p[0] });
      else if (type === 'fx') ev.push(Object.assign({ t, type, name: p[0], dur: p[1] }, p[2] || {}));
      else if (type === 'label') ev.push({ t, type, text: p[0], dur: p[1], x: p[2], y: p[3] });
    }
    if (!ev.length || ev[0].type !== 'bg') ev.unshift({ t: 0, type: 'bg', bg: 'desert', tod: 'day' });
    // ترتيب ثابت: الأحداث المتساوية زمناً تبقى بترتيب كتابتها
    ev.forEach((e, i) => { e.i = i; }); ev.sort((a, b) => a.t - b.t || a.i - b.i);
    return { story, ev, n: ev.length };
  }
  function draw(c, W, H, t, job) { drawState(c, W, H, t, stateAt(job.ev, t)); }
  // وصف السيناريو بالعربية لصفحة «فيديو من آية»
  const KN = { person: 'رجل (ظلّ)', crowd: 'جماعة من الناس (ظلال)', cow: 'بقرة', camel: 'ناقة', elephant: 'فيل', dog: 'كلب', birds: 'طيور', whale: 'حوت', ship: 'سفينة', palm: 'نخلة', tree: 'شجرة', vine: 'كرمة عنب', crop: 'زرع', river: 'نهر', house: 'بيت', palace: 'قصر', cave: 'الكهف', tablet: 'الرقيم', coins: 'دراهم', sun: 'الشمس', moon: 'القمر', cloud: 'سحاب', ironWall: 'زُبَر الحديد', fire: 'نار', pour: 'القِطْر المذاب', straw: 'عصف مأكول', kaaba: 'الكعبة', well: 'بئر', plow: 'محراث', treasure: 'كنوز', gourd: 'شجرة اليقطين', pool: 'عين حمئة', hoopoe: 'الهدهد', throne: 'العرش', scroll: 'الكتاب', trench: 'الأخدود', dam: 'السد', shrub: 'شجر شائك', scale: 'الميزان', abyss: 'الهاوية', sunW: 'الشمس تُكوَّر', flower: 'زهرة مضيئة (رمز الموءودة)', beasts: 'الوحوش محشورة' };
  const BN = { village: 'قرية', field: 'أرض خضراء', garden: 'بستان', desert: 'صحراء', mountains: 'جبال', caveIn: 'داخل الكهف', city: 'مدينة', rockcity: 'بيوت منحوتة في الجبال', sea: 'البحر', under: 'ظلمات البحر', shore: 'شاطئ', gap: 'بين السدّين', mecca: 'وادي مكة', sunsetSpring: 'مغرب الشمس' };
  const FN = { rain: 'مطر', hail: 'بَرَد', lightning: 'برق', glow: 'نور', dark: 'ظلمة', dust: 'غبار', quake: 'زلزلة', sparkle: 'لمعان', questions: 'تساؤل', zzz: 'نوم', years: 'مرور السنين', stones: 'حجارة', cross: 'نفي (ليست هي)', wind: 'ريح', flood: 'سيل', starfall: 'نجوم تتساقط', crack: 'السماء تنشقّ', peel: 'السماء تُكشط', scrolls: 'صحف تتطاير', moths: 'فراش مبثوث', wool: 'جبال كالعهن', waves: 'نفخ في الصور' };
  const TN = { doom: 'سماء مظلمة حمراء', void: 'ظلام', night: 'يحلّ الليل', day: 'نهار', dawn: 'فجر', dusk: 'غروب', dark: 'إظلام', sea: 'نهار' };
  function describe(segs, hit, norm) {
    const b = build(segs, hit, norm), out = [];
    const desc = (e) => e.type === 'bg' ? 'المكان: ' + (BN[e.bg] || e.bg) : e.type === 'tod' ? TN[e.tod] || '' : e.type === 'add' ? 'يظهر: ' + (KN[e.kind] || e.kind) : e.type === 'fx' ? (FN[e.name] || '') : e.type === 'label' ? e.text : e.type === 'del' ? 'يختفي' : e.type === 'move' ? 'حركة' : 'تغيّر';
    const at = (t) => { let w = null; segs.forEach((g) => g.toks.forEach((tk) => { if (!tk.num && tk.at <= t + 0.2) w = { a: g.a, t: tk.t }; })); return w; };
    for (const e of b.ev) { if (e.type === 'set' || e.type === 'del' || e.type === 'move') continue; const d = desc(e); if (!d) continue; const w = at(e.t); const k = w ? w.a + '|' + w.t : 'start'; const last = out[out.length - 1]; if (last && last.k === k) { if (!last.d.includes(d)) last.d.push(d); } else out.push({ k, a: w ? w.a : segs[0].a, w: w ? w.t : '', d: [d] }); }
    return { story: b.story, hereafter: b.hereafter, rows: out };
  }
  window.QCartoon = { build, draw, STORIES, storyFor, WORDS, compose, composeH, describe };
})();
