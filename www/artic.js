'use strict';
/* رسم تشريحي متحرك لمخارج الحروف: مقطع جانبي في منتصف الرأس (الوجه إلى اليمين).
   تتحرك فيه الشفتان والفك واللسان والحنك اللين (اللهاة) والوتران الصوتيان، ويجري الهواء من الرئة إلى المخرج.
   الأوضاع تقريبية تعليمية، مبنية على تعيين المخارج في «المقدمة الجزرية» وعلى علم الأصوات. */
(function () {
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const PIV = [176, 168]; // مفصل الفك
  // اللسان في الراحة: الجذر ← أقصى ← وسط ← مقدّم ← نصل ← قرب الطرف ← الطرف
  const TG0 = [[200, 290], [200, 255], [209, 223], [233, 205], [262, 203], [284, 210], [298, 220]];
  const TW = [0.2, 0.3, 0.45, 0.6, 0.8, 0.92, 1];
  const UNDER = [[296, 231], [282, 242], [255, 256], [228, 268], [209, 282]];
  const EMPH = { 1: [196, 232], 2: [206, 194] }; // التفخيم: يرتفع أقصى اللسان نحو الحنك اللين
  // الأهداف: tg نقاط لسان مطلقة، jaw فتح الفك، lip شكل الشفتين، vel انخفاض الحنك اللين (للغنة)، glot انغلاق المزمار
  const T = {
    'ء': { jaw: 0.35, glot: 1, man: 'stop', at: [190, 309] },
    'ه': { jaw: 0.4, glot: 0.45, man: 'fric', at: [190, 309] },
    'ع': { jaw: 0.4, tg: { 0: [190, 288], 1: [187, 250], 2: [200, 220] }, man: 'approx', at: [184, 250] },
    'ح': { jaw: 0.4, tg: { 0: [191, 288], 1: [189, 250], 2: [201, 220] }, man: 'fric', at: [185, 250] },
    'غ': { jaw: 0.3, tg: { 1: [195, 225], 2: [200, 190], 3: [228, 200] }, man: 'fric', at: [193, 184] },
    'خ': { jaw: 0.3, tg: { 1: [195, 225], 2: [200, 190], 3: [228, 200] }, man: 'fric', at: [193, 184] },
    'ق': { jaw: 0.25, tg: { 1: [194, 222], 2: [199, 182], 3: [226, 196] }, man: 'stop', at: [196, 180], emph: 1 },
    'ك': { jaw: 0.22, tg: { 2: [214, 177], 3: [238, 184], 4: [264, 198] }, man: 'stop', at: [216, 174] },
    'ج': { jaw: 0.18, tg: { 2: [214, 196], 3: [246, 178], 4: [270, 182], 5: [288, 200] }, man: 'stop', at: [252, 176] },
    'ش': { jaw: 0.18, tg: { 2: [214, 196], 3: [246, 180], 4: [270, 184], 5: [288, 202] }, man: 'fric', at: [256, 178] },
    'ي': { jaw: 0.18, tg: { 2: [214, 196], 3: [246, 181], 4: [270, 185], 5: [288, 203] }, man: 'approx', at: [256, 178] },
    'ض': { jaw: 0.18, tg: { 3: [244, 184], 4: [268, 185], 5: [290, 196], 6: [303, 205] }, man: 'stop', at: [262, 183], emph: 1, side: 1 },
    'ل': { jaw: 0.2, tg: { 4: [268, 200], 5: [292, 195], 6: [305, 192] }, man: 'lat', at: [305, 191] },
    'ن': { jaw: 0.18, vel: 1, tg: { 4: [268, 200], 5: [292, 196], 6: [305, 193] }, man: 'nasal', at: [305, 192] },
    'ر': { jaw: 0.2, tg: { 4: [270, 200], 5: [292, 198], 6: [303, 194] }, man: 'trill', at: [303, 193], emph: 1 },
    'ط': { jaw: 0.16, tg: { 4: [268, 201], 5: [294, 199], 6: [308, 197] }, man: 'stop', at: [308, 196], emph: 1 },
    'د': { jaw: 0.16, tg: { 4: [268, 201], 5: [294, 199], 6: [308, 197] }, man: 'stop', at: [308, 196] },
    'ت': { jaw: 0.16, tg: { 4: [268, 201], 5: [294, 199], 6: [308, 197] }, man: 'stop', at: [308, 196] },
    'ص': { jaw: 0.14, tg: { 4: [268, 204], 5: [294, 204], 6: [305, 215] }, man: 'fric', at: [310, 211], emph: 1 },
    'ز': { jaw: 0.14, tg: { 4: [268, 204], 5: [294, 204], 6: [305, 215] }, man: 'fric', at: [310, 211] },
    'س': { jaw: 0.14, tg: { 4: [268, 204], 5: [294, 204], 6: [305, 215] }, man: 'fric', at: [310, 211] },
    'ظ': { jaw: 0.2, tg: { 4: [268, 206], 5: [298, 207], 6: [316, 212] }, man: 'fric', at: [315, 210], emph: 1 },
    'ذ': { jaw: 0.2, tg: { 4: [268, 206], 5: [298, 207], 6: [316, 212] }, man: 'fric', at: [315, 210] },
    'ث': { jaw: 0.2, tg: { 4: [268, 206], 5: [298, 207], 6: [316, 212] }, man: 'fric', at: [315, 210] },
    'ف': { jaw: 0.08, lip: 'f', man: 'fric', at: [314, 213] },
    'ب': { jaw: 0.06, lip: 'c', man: 'stop', at: [334, 214] },
    'م': { jaw: 0.06, lip: 'c', vel: 1, man: 'nasal', at: [334, 214] },
    'و': { jaw: 0.18, lip: 'r', tg: { 1: [197, 235], 2: [206, 200] }, man: 'approx', at: [340, 214] },
    'ا': { jaw: 0.9, tg: { 1: [196, 262], 2: [206, 232], 3: [234, 220], 4: [262, 220], 5: [284, 224] }, man: 'vowel', at: [250, 200], long: 1 },
  };
  T['وم'] = { jaw: 0.3, lip: 'r', tg: { 1: [196, 240], 2: [205, 205], 3: [230, 205] }, man: 'vowel', at: [250, 196], long: 1 };
  T['يم'] = { jaw: 0.2, tg: { 2: [214, 200], 3: [244, 188], 4: [270, 190], 5: [290, 205] }, man: 'vowel', at: [250, 196], long: 1 };
  T['نّ'] = Object.assign({}, T['ن'], { long: 1, ghunna: 1 });
  T['مّ'] = Object.assign({}, T['م'], { long: 1, ghunna: 1 });
  const ORAL = [[190, 420], [190, 312], [192, 290], [190, 250], [190, 205], [205, 190], [240, 189], [275, 192], [300, 202], [318, 213], [345, 214], [372, 214]];
  const NASAL = [[190, 420], [190, 312], [192, 290], [190, 245], [188, 195], [188, 160], [202, 146], [250, 139], [300, 146], [330, 162], [346, 178], [372, 192]];
  const plen = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return L; };
  const OL = plen(ORAL), NL = plen(NASAL);
  function along(P, L, s) { const d = s * L[L.length - 1]; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const t = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [lerp(P[i - 1][0], P[i][0], t), lerp(P[i - 1][1], P[i][1], t)]; }
  function nearS(P, L, pt) { let best = 0, bd = 1e9; for (let k = 0; k <= 300; k++) { const s = k / 300, q = along(P, L, s), d = Math.hypot(q[0] - pt[0], q[1] - pt[1]); if (d < bd) { bd = d; best = s; } } return best; }
  const rot = (p, ang, w = 1) => { const a = ang * w, c = Math.cos(a), s = Math.sin(a), dx = p[0] - PIV[0], dy = p[1] - PIV[1]; return [PIV[0] + dx * c - dy * s, PIV[1] + dx * s + dy * c]; };
  const mixP = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  function spline(x, P, move) { if (move) x.moveTo(P[0][0], P[0][1]); for (let i = 0; i < P.length - 1; i++) { const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2; x.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]); } }
  function poly(x, P) { x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); }
  function smooth(x, P) { x.beginPath(); spline(x, P.concat([P[0]]), true); x.closePath(); }

  function create(cv, opts) {
    opts = opts || {};
    const x = cv.getContext('2d');
    let anim = null, raf = 0, labels = opts.labels !== false, onEnd = null;
    const parts = []; for (let i = 0; i < 60; i++) parts.push({ s: Math.random(), v: 0.2 + Math.random() * 0.12, o: (Math.random() - 0.5) * 7 });
    function phase(now) {
      if (!anim) return { p: 'rest', w: 0 };
      const t = now - anim.t0, { a, h, r, b } = anim;
      if (t < a) return { p: 'in', w: ease(t / a) };
      if (t < a + h) return { p: 'hold', w: 1, t: t - a, k: (t - a) / h };
      if (t < a + h + r) return { p: 'rel', w: 1, k: (t - a - h) / r };
      if (t < a + h + r + b) return { p: 'out', w: 1 - ease((t - a - h - r) / b) };
      return { p: 'done', w: 0 };
    }
    function state(tg, w, ph) {
      tg = tg || {};
      const s = { jaw: lerp(0.12, tg.jaw == null ? 0.12 : tg.jaw, w), vel: lerp(0.75, tg.vel || 0, w), glot: lerp(0, tg.glot || 0, w), lip: tg.lip, lw: w };
      const ang = s.jaw * 0.22; s.ang = ang;
      s.tongue = TG0.map((p, i) => { const base = rot(p, ang, TW[i]); const t = (tg.tg && tg.tg[i]) || (tg.emph && EMPH[i]); return t ? mixP(base, t, w) : base; });
      if (ph && ph.p === 'hold' && tg.man === 'trill') { const v = Math.sin(ph.t * 2 * Math.PI * 9); s.tongue[6] = [s.tongue[6][0] - v * 1.5, s.tongue[6][1] + Math.max(0, v) * 6]; s.tongue[5][1] += Math.max(0, v) * 2.5; }
      if (ph && ph.p === 'rel' && tg.man === 'stop') { const k = ease(ph.k); if (tg.glot) s.glot = 1 - k; else if (tg.lip === 'c') s.lipOpen = k; else s.tongue = s.tongue.map((p, i) => (tg.tg && tg.tg[i] ? [p[0], p[1] + k * 7 * TW[i]] : p)); }
      return s;
    }
    function play(L, slow, cb) {
      const tg = T[L]; if (!tg) return false;
      const k = slow ? 2.3 : 1, hold = (tg.long ? 1.3 : tg.man === 'stop' ? 0.55 : 0.8) * k;
      anim = { tg, L, t0: performance.now() / 1000, a: 0.42 * k, h: hold, r: (tg.man === 'stop' ? 0.22 : 0.12) * k, b: 0.5 * k };
      onEnd = cb || null;
      if (!raf) raf = requestAnimationFrame(loop);
      return true;
    }
    function loop() {
      const now = performance.now() / 1000, ph = phase(now);
      draw(now, ph);
      if (ph.p === 'done') { anim = null; raf = 0; draw(now, { p: 'rest', w: 0 }); if (onEnd) { const f = onEnd; onEnd = null; f(); } return; }
      raf = requestAnimationFrame(loop);
    }
    function draw(now, ph) {
      const tg = anim ? anim.tg : null, S = state(tg, ph.w, ph);
      const W = cv.width, H = cv.height, VX = 92, VY = 92, VW = 284, VH = 300, sc = Math.min(W / VW, H / VH);
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
      x.setTransform(sc, 0, 0, sc, (W - VW * sc) / 2 - VX * sc, (H - VH * sc) / 2 - VY * sc);
      x.lineJoin = 'round'; x.lineCap = 'round';
      const J = (p, w = 1) => rot(p, S.ang, w);
      const SKIN = '#efc6a7', SKIN_E = '#b9825f', TIS = '#e8a39b', TIS2 = '#d98c86', AIR = '#2a141b', BONE = '#f3e6c9', BONE_E = '#c9b58c', MUC = '#d9737c', MUC_E = '#9f434d';
      // الرأس والرقبة
      const g = x.createLinearGradient(100, 80, 360, 330); g.addColorStop(0, '#f4d3ba'); g.addColorStop(1, '#e6b493');
      const chin = [[333, 236], [337, 250], [334, 266], [322, 282], [298, 290], [262, 296]].map((p) => J(p));
      x.fillStyle = g; x.strokeStyle = SKIN_E; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(122, 420); x.bezierCurveTo(104, 350, 92, 260, 100, 190); x.bezierCurveTo(108, 120, 160, 80, 230, 78);
      x.bezierCurveTo(300, 78, 332, 108, 336, 140); x.bezierCurveTo(338, 152, 352, 164, 362, 172); x.bezierCurveTo(366, 178, 358, 184, 345, 183);
      x.bezierCurveTo(338, 183, 334, 186, 334, 192); x.lineTo(338, 204); x.lineTo(334, 214);
      x.lineTo(J([336, 222])[0], J([336, 222])[1]);
      chin.forEach((p) => x.lineTo(p[0], p[1]));
      x.bezierCurveTo(252, 320, 248, 370, 250, 420); x.closePath(); x.fill(); x.stroke();
      // سطح المقطع (نسيج)
      x.fillStyle = TIS;
      x.beginPath(); x.moveTo(140, 128); x.bezierCurveTo(200, 112, 280, 112, 318, 140); x.lineTo(330, 168); x.lineTo(332, 192); x.lineTo(336, 204); x.lineTo(332, 214);
      const jl = [[334, 224], [333, 240], [326, 262], [312, 276], [286, 282], [252, 286], [226, 296]].map((p) => J(p, 0.95)); jl.forEach((p) => x.lineTo(p[0], p[1]));
      x.lineTo(214, 330); x.lineTo(212, 420); x.lineTo(138, 420); x.closePath(); x.fill();
      // الفقرات
      x.fillStyle = BONE; x.strokeStyle = BONE_E; x.lineWidth = 1;
      for (let i = 0; i < 6; i++) { x.beginPath(); x.roundRect(142, 150 + i * 44, 26, 38, 7); x.fill(); x.stroke(); }
      // التجويف الأنفي (الخيشوم)
      x.fillStyle = AIR;
      smooth(x, [[183, 182], [184, 150], [205, 132], [250, 124], [298, 130], [326, 150], [344, 176], [334, 181], [318, 170], [296, 166], [240, 165], [214, 166]]); x.fill();
      x.strokeStyle = 'rgba(232,163,155,.55)'; x.lineWidth = 2.2; for (const y of [140, 152]) { x.beginPath(); x.moveTo(228, y + 2); x.quadraticCurveTo(268, y - 6, 306, y + 6); x.stroke(); }
      // تجويف الفم والحلق والحنجرة
      const LT = S.tongue;
      x.fillStyle = AIR;
      x.beginPath(); x.moveTo(182, 172); x.lineTo(214, 170); x.bezierCurveTo(250, 172, 285, 176, 304, 186); x.lineTo(318, 200); x.lineTo(336, 213);
      const lo = J([326, 220], 1); x.lineTo(lo[0], lo[1]); const fl = [[296, 236], [280, 248], [254, 262], [226, 274], [206, 288]].map((p, i) => J(p, 0.9 - i * 0.15)); fl.forEach((p) => x.lineTo(p[0], p[1]));
      x.lineTo(203, 300); x.lineTo(198, 420); x.lineTo(182, 420); x.lineTo(181, 300); x.bezierCurveTo(179, 260, 179, 210, 182, 172); x.closePath(); x.fill();
      // الحنك الصلب
      x.fillStyle = BONE; x.strokeStyle = BONE_E; x.lineWidth = 1.1;
      smooth(x, [[226, 164], [270, 164], [306, 170], [322, 186], [314, 192], [300, 184], [268, 176], [226, 172]]); x.fill(); x.stroke();
      x.fillStyle = MUC; x.beginPath(); x.moveTo(300, 184); x.quadraticCurveTo(316, 186, 317, 197); x.lineTo(308, 197); x.closePath(); x.fill(); // اللثة
      // الحنك اللين واللهاة
      const tip = mixP([187, 176], [204, 210], S.vel), mid = mixP([206, 164], [216, 188], S.vel);
      x.fillStyle = MUC; x.strokeStyle = MUC_E; x.lineWidth = 1.1;
      x.beginPath(); x.moveTo(230, 163); x.quadraticCurveTo(mid[0] - 2, mid[1] - 7, tip[0] - 2, tip[1]); x.quadraticCurveTo(tip[0] + 1, tip[1] + 8, tip[0] + 7, tip[1] + 2); x.quadraticCurveTo(mid[0] + 9, mid[1] + 7, 230, 174); x.closePath(); x.fill(); x.stroke();
      // الفك السفلي (عظم) والأسنان
      x.fillStyle = BONE; x.strokeStyle = BONE_E;
      poly(x, [[300, 242], [313, 246], [322, 262], [312, 276], [282, 280], [270, 270], [292, 256]].map((p) => J(p))); x.fill(); x.stroke();
      x.fillStyle = '#fffdf7'; x.strokeStyle = '#bdb29b'; x.lineWidth = 1;
      poly(x, [[306, 190], [315, 193], [316, 208], [312, 215], [307, 207]]); x.fill(); x.stroke();
      poly(x, [[302, 240], [310, 238], [312, 224], [309, 216], [304, 223]].map((p) => J(p))); x.fill(); x.stroke();
      // اللسان
      const under = UNDER.map((p, i) => J(p, [0.95, 0.85, 0.7, 0.55, 0.35][i]));
      const tgG = x.createLinearGradient(195, 200, 300, 270); tgG.addColorStop(0, '#c24f5a'); tgG.addColorStop(0.55, '#dd6e78'); tgG.addColorStop(1, '#c2525c');
      x.fillStyle = tgG; x.strokeStyle = MUC_E; x.lineWidth = 1.3;
      x.beginPath(); spline(x, LT, true); spline(x, [LT[6]].concat(under).concat([LT[0]]), false); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 2; x.beginPath(); spline(x, LT.slice(2, 6).map((p) => [p[0], p[1] + 4]), true); x.stroke();
      // لسان المزمار
      x.fillStyle = '#e48b93'; x.strokeStyle = MUC_E; x.lineWidth = 1;
      x.beginPath(); x.moveTo(204, 296); x.quadraticCurveTo(190, 284, 192, 266); x.quadraticCurveTo(200, 276, 207, 293); x.closePath(); x.fill(); x.stroke();
      // الحنجرة والوتران
      x.strokeStyle = 'rgba(232,163,155,.6)'; x.lineWidth = 1; for (let y = 330; y < 420; y += 12) { x.beginPath(); x.moveTo(183, y); x.lineTo(197, y); x.stroke(); }
      const gq = 1 + S.glot * 6;
      x.fillStyle = '#e0959b'; x.strokeStyle = MUC_E;
      x.beginPath(); x.moveTo(181, 302); x.lineTo(181 + gq, 309); x.lineTo(181, 316); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(199, 302); x.lineTo(199 - gq, 309); x.lineTo(199, 316); x.closePath(); x.fill(); x.stroke();
      // الشفتان
      const lw = S.lw;
      let ul = [[316, 194], [330, 194], [339, 203], [337, 212], [318, 212]];
      let ll = [[316, 218], [334, 218], [339, 228], [332, 238], [316, 236]].map((p) => J(p));
      if (tg && tg.lip === 'r') { ul = ul.map((p, i) => (i && i < 4 ? [p[0] + 6 * lw, p[1] + (i === 3 ? 1 : 0) * lw] : p)); ll = ll.map((p, i) => (i && i < 4 ? [p[0] + 6 * lw, p[1] - (i === 1 ? 1 : 0) * lw] : p)); }
      if (tg && tg.lip === 'c') { const open = S.lipOpen || 0, dy = (213 - ll[1][1]) * lw * (1 - open); ll = ll.map((p) => [p[0], p[1] + dy]); ul = ul.map((p, i) => (i === 3 || i === 4 ? [p[0], p[1] + 1.5 * lw * (1 - open)] : p)); }
      if (tg && tg.lip === 'f') { const dx = (312 - ll[0][0]) * lw, dy = (212 - ll[1][1]) * lw; ll = ll.map((p, i) => [p[0] + dx - (i === 1 || i === 2 ? 8 * lw : 0), p[1] + dy]); }
      x.fillStyle = '#d9807a'; x.strokeStyle = '#a2554e'; x.lineWidth = 1.2;
      smooth(x, ul); x.fill(); x.stroke(); smooth(x, ll); x.fill(); x.stroke();
      // الهواء
      if (tg && ph.p !== 'rest') air(now, ph, tg, S);
      // موضع المخرج
      if (tg && ph.p !== 'rest') {
        const at = tg.at, k = ph.w, r = 8 + Math.sin(now * 6) * 1.6;
        x.save(); x.globalAlpha = 0.9 * k; const rg = x.createRadialGradient(at[0], at[1], 0, at[0], at[1], r * 2.3); rg.addColorStop(0, 'rgba(255,214,90,.95)'); rg.addColorStop(1, 'rgba(255,214,90,0)'); x.fillStyle = rg; x.beginPath(); x.arc(at[0], at[1], r * 2.3, 0, 7); x.fill();
        if (tg.side) { x.strokeStyle = '#ffd65a'; x.setLineDash([3, 3]); x.lineWidth = 1.4; x.beginPath(); x.ellipse(262, 190, 26, 7, -0.08, 0, 7); x.stroke(); x.setLineDash([]); }
        if (S.vel > 0.6 && (tg.man === 'nasal')) { const g2 = x.createRadialGradient(262, 148, 0, 262, 148, 56); g2.addColorStop(0, 'rgba(255,175,80,.75)'); g2.addColorStop(1, 'rgba(255,175,80,0)'); x.globalAlpha = 0.7 * k * (tg.ghunna ? 1 : 0.7); x.fillStyle = g2; x.beginPath(); x.arc(262, 148, 56, 0, 7); x.fill(); }
        x.restore();
      }
      if (labels) {
        x.font = '600 9.5px Plex, "Noto Naskh Arabic", sans-serif'; x.textAlign = 'center'; x.direction = 'rtl';
        const LB = [['الخيشوم', 262, 108, 262, 138], ['الحنك الصلب', 262, 160, 262, 168], ['اللهاة', 226, 204, mid[0], mid[1] + 4], ['اللسان', 248, 238, 248, 222], ['الحلق', 124, 236, 184, 236], ['الحنجرة', 222, 322, 192, 310], ['الشفتان', 362, 232, 340, 222], ['الأسنان', 316, 252, 309, 228]];
        for (const [t, lx, ly, px, py] of LB) { x.strokeStyle = 'rgba(30,20,20,.5)'; x.lineWidth = 0.7; x.beginPath(); x.moveTo(lx, ly); x.lineTo(px, py); x.stroke(); x.fillStyle = 'rgba(255,255,255,.9)'; const w = x.measureText(t).width + 8; x.beginPath(); x.roundRect(lx - w / 2, ly - 8, w, 12.5, 4); x.fill(); x.fillStyle = '#222'; x.fillText(t, lx, ly + 2); }
      }
    }
    function air(now, ph, tg, S) {
      const nasal = tg.man === 'nasal', P = nasal ? NASAL : ORAL, L = nasal ? NL : OL;
      const sc = nearS(ORAL, OL, tg.at), scN = nasal ? 1 : sc;
      const held = tg.man === 'stop' && (ph.p === 'in' || ph.p === 'hold');
      const burst = ph.p === 'rel';
      const al = ph.p === 'in' ? ph.w : ph.p === 'out' ? ph.w : 1;
      for (const q of parts) {
        q.s += q.v * 0.016 * (burst ? 3.5 : 1);
        let s = q.s % 1;
        if (held) s = Math.min(s, sc - 0.012 - Math.abs(q.o) * 0.0025);
        const [px, py] = along(P, L, s);
        let ox = 0, oy = q.o * 0.55;
        if (!nasal && s > sc - 0.03) {
          if (tg.man === 'fric') { ox = (Math.random() - 0.5) * 4; oy = (Math.random() - 0.5) * 3.5; }
          else oy *= 0.5;
        }
        const pressed = held && s >= sc - 0.05;
        x.fillStyle = pressed ? `rgba(255,236,160,${0.85 * al})` : `rgba(150,215,255,${0.75 * al})`;
        x.beginPath(); x.arc(px + ox, py + oy, pressed ? 2 : 1.5, 0, 7); x.fill();
      }
      if (tg.man === 'fric' && ph.p === 'hold') { const [ax, ay] = along(ORAL, OL, Math.min(0.995, sc + 0.035)); x.strokeStyle = 'rgba(150,215,255,.85)'; x.lineWidth = 1.1; for (let i = 0; i < 3; i++) { x.beginPath(); const y0 = ay - 4 + i * 4; x.moveTo(ax, y0); for (let k = 1; k <= 6; k++) x.lineTo(ax + k * 3, y0 + (k % 2 ? -1.7 : 1.7) * (1 + Math.sin(now * 40 + i))); x.stroke(); } }
      if (burst && tg.man === 'stop') { const [ax, ay] = tg.at; x.strokeStyle = `rgba(255,226,120,${1 - ph.k})`; x.lineWidth = 1.5; for (let i = 0; i < 5; i++) { const a = -0.55 + i * 0.27, r1 = 6 + ph.k * 16; x.beginPath(); x.moveTo(ax + Math.cos(a) * 5, ay + Math.sin(a) * 5); x.lineTo(ax + Math.cos(a) * r1, ay + Math.sin(a) * r1); x.stroke(); } }
      if (tg.man === 'lat' && ph.p === 'hold') { x.strokeStyle = 'rgba(150,215,255,.8)'; x.lineWidth = 1.2; x.setLineDash([2, 3]); x.beginPath(); x.ellipse(286, 202, 18, 9, 0, 0.25, 2.9); x.stroke(); x.setLineDash([]); }
      if (scN && nasal && ph.p === 'hold') { /* الهواء يخرج من الأنف فقط */ }
    }
    function resize() { const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.max(200, Math.round(r.width * d)); cv.height = Math.max(200, Math.round(r.height * d)); if (!raf) draw(performance.now() / 1000, { p: 'rest', w: 0 }); }
    resize();
    if (window.ResizeObserver) { let rq = 0; new ResizeObserver(() => { cancelAnimationFrame(rq); rq = requestAnimationFrame(resize); }).observe(cv); }
    return { play, resize, setLabels(v) { labels = v; if (!raf) draw(0, { p: 'rest', w: 0 }); }, has: (L) => !!T[L], busy: () => !!anim,
      // للاختبار: رسم الحرف في لحظة الثبات
      still(L) { const tg = T[L]; anim = { tg, t0: 0, a: 0, h: 1, r: 0, b: 0 }; draw(0.5, { p: 'hold', w: 1, t: 0.02, k: 0.3 }); anim = null; } };
  }
  window.QArtic = { create, LETTERS: Object.keys(T), info: (L) => T[L] };
})();
